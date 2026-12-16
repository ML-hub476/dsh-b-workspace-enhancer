/**
 * "Is every plugin up to date?" — one answer for the Plugins row in the sidebar.
 *
 * DSH's own Plugins page only checks plugins installed from the npm registry. Most of
 * Bing's are installed another way, so this asks each way its own question:
 *
 *   registry  (installed from npm)         DSH's own `listVersions`: is a newer, compatible version published?
 *   git       (github:owner/repo#commit)   `git ls-remote`: has the repository moved past the pinned commit?
 *   link      (link:/path/to/folder)       the folder's git repository: does GitHub have commits it lacks?
 *
 * Plugins installed any other way are listed as `untracked`: they never count as "up to date"
 * or "outdated". Plugins shipped with DSH follow the DSH version and are not listed at all.
 *
 * Nothing here changes a plugin. The only write is `git fetch` in a linked plugin's own
 * repository, which updates its remote-tracking copy and nothing else.
 *
 *   createUpdateChecker({ pluginManager, ... }).check({ force })
 *
 * Every outside dependency is injectable so the tests need no network.
 */
import { realpath } from 'node:fs/promises'
import { relative, sep } from 'node:path'
import { runGit } from './exec.js'
import { fetchRepo, readRepoStatus } from './git.js'

/** A result younger than this is reused unless the caller forces a new check. */
export const CACHE_MS = 20 * 60_000
const LS_REMOTE_TIMEOUT_MS = 20_000
const SHOW_TIMEOUT_MS = 10_000
const RAW_TIMEOUT_MS = 8_000
/** Most bundles checked at the same time. */
const CONCURRENCY = 3

/**
 * @typedef {object} UpdateItem
 * @property {string} name - package name.
 * @property {string} title - display name.
 * @property {'registry'|'git'|'link'|'other'} kind - how the plugin is installed (`other`: a way this check cannot compare).
 * @property {string | null} version - the installed version.
 * @property {'current'|'update'|'unknown'|'untracked'} state
 * @property {string | null} latest - the newest version known: the installed one when it is current, the newer one when there is one, null when it cannot be told.
 * @property {string} [latestCommit] - for a GitHub-installed plugin that has moved on: the short commit it is now at.
 * @property {number} [behind] - for a linked plugin: how many commits GitHub has that this folder lacks.
 * @property {string} detail - one plain sentence.
 */

/**
 * Read a Git spec the plugin manager saved: `github:owner/repo#<commit>` or `git+https://host/path#<commit>`.
 * @param {string} source
 * @returns {{ url: string, commit: string } | null}
 */
export function parseGitSpec(source) {
  if (typeof source !== 'string') return null
  const github = /^(?:github:)?([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?#([0-9a-f]{7,40})$/.exec(source)
  if (github) return { url: `https://github.com/${github[1]}.git`, commit: github[2] }
  const https = /^git\+(https:\/\/[^\s#]+?)(?:\.git)?#([0-9a-f]{7,40})$/.exec(source)
  if (https) return { url: `${https[1]}.git`, commit: https[2] }
  return null
}

/**
 * The first version DSH itself would offer as an update: newest first, must declare a bundle,
 * accept the running DSH, and be neither deprecated nor a prerelease.
 * @param {any} list - a `PluginVersionList`.
 * @returns {string | null}
 */
export function pickCandidate(list) {
  if (!list || list.status !== 'listed' || !Array.isArray(list.versions)) return null
  const found = list.versions.find((version) => version.bundle === true && version.incompatible === undefined
    && version.deprecated === undefined && version.prerelease !== true)
  return found === undefined ? null : found.version
}

/**
 * A display name from the bundle's metadata title (a string or a per-language map), else its package name.
 * @param {any} bundle
 */
export function titleOf(bundle) {
  const title = bundle?.meta?.title
  if (typeof title === 'string' && title !== '') return title
  if (title && typeof title === 'object') {
    const first = title.en ?? Object.values(title).find((value) => typeof value === 'string')
    if (typeof first === 'string' && first !== '') return first
  }
  return String(bundle?.name ?? '').replace(/^@[^/]+\//, '')
}

/** The default git operations; tests replace them. */
const realGit = {
  /** @returns {Promise<string | null>} the remote's HEAD commit, or null. */
  async lsRemote(url) {
    const result = await runGit(['ls-remote', url, 'HEAD'], { timeoutMs: LS_REMOTE_TIMEOUT_MS })
    if (result.code !== 0) return null
    const sha = result.stdout.trim().split(/\s+/)[0]
    return /^[0-9a-f]{40}$/.test(sha ?? '') ? sha : null
  },
  async topLevel(dir) {
    const result = await runGit(['-C', dir, 'rev-parse', '--show-toplevel'], { timeoutMs: SHOW_TIMEOUT_MS })
    return result.code === 0 ? result.stdout.trim() || null : null
  },
  /** The `version` in a GitHub repository's package.json at a commit, or null. Reads GitHub's raw file service only. */
  async remoteVersion(url, commit) {
    const match = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+?)(?:\.git)?$/.exec(url)
    if (match === null) return null
    try {
      const response = await fetch(`https://raw.githubusercontent.com/${match[1]}/${commit}/package.json`, { signal: AbortSignal.timeout(RAW_TIMEOUT_MS) })
      if (!response.ok) return null
      const version = JSON.parse(await response.text()).version
      return typeof version === 'string' ? version : null
    } catch {
      return null
    }
  },
  fetch: fetchRepo,
  status: readRepoStatus,
  /** The text of a file at the upstream commit, or null. */
  async showUpstream(repo, file) {
    const result = await runGit(['-C', repo, 'show', `@{u}:${file}`], { timeoutMs: SHOW_TIMEOUT_MS })
    return result.code === 0 ? result.stdout : null
  },
}

/**
 * @param {object} deps
 * @param {() => any} deps.getPluginManager - the Host plugin manager, when it runs.
 * @param {() => number} [deps.now]
 * @param {Partial<typeof realGit>} [deps.git]
 * @param {(path: string) => Promise<string>} [deps.resolvePath]
 */
export function createUpdateChecker({ getPluginManager, now = Date.now, git = {}, resolvePath = realpath }) {
  const ops = { ...realGit, ...git }
  /** @type {{ at: number, value: any } | null} */
  let cache = null
  /** @type {Promise<any> | null} */
  let inflight = null

  /** One linked folder. */
  async function checkLink(bundle, base) {
    const path = bundle.source.slice('link:'.length)
    let dir
    const untracked = (detail) => ({ ...base, state: 'untracked', latest: null, detail })
    try { dir = await resolvePath(path) } catch { return untracked('The folder is not there.') }
    const top = await ops.topLevel(dir)
    if (top === null) return untracked('A folder that is not a git repository, so there is no GitHub copy to compare with.')
    const before = await ops.status(top)
    if (before.error || !before.upstream) return untracked('A git folder with no GitHub copy to compare with.')
    const fetched = await ops.fetch(top)
    const status = fetched.ok ? await ops.status(top) : before
    if (status.error) return untracked('Could not read the folder\'s git state.')
    const note = fetched.ok ? '' : ' (could not reach GitHub just now; based on the last check)'
    if (status.behind > 0) {
      let latest = null
      const rel = relative(top, dir).split(sep).join('/')
      const text = await ops.showUpstream(top, rel === '' ? 'package.json' : `${rel}/package.json`)
      try {
        const version = text === null ? null : JSON.parse(text).version
        if (typeof version === 'string' && version !== base.version) latest = version
      } catch { /* the upstream package.json is not readable: no version to show */ }
      const commits = status.behind === 1 ? '1 new commit' : `${status.behind} new commits`
      return { ...base, state: 'update', latest, behind: status.behind, detail: `${commits} on GitHub${latest === null ? '' : ` (version ${latest})`}${note}` }
    }
    return { ...base, state: fetched.ok ? 'current' : 'unknown', latest: fetched.ok ? base.version : null, detail: fetched.ok ? 'Matches GitHub.' : `Could not reach GitHub${note}` }
  }

  /** One bundle saved as a Git spec. */
  async function checkGit(bundle, base) {
    const spec = parseGitSpec(bundle.source)
    if (spec === null) return { ...base, state: 'unknown', latest: null, detail: 'The saved address is not one this check understands.' }
    const head = await ops.lsRemote(spec.url)
    if (head === null) return { ...base, state: 'unknown', latest: null, detail: 'Could not reach the repository.' }
    if (head.startsWith(spec.commit) || spec.commit.startsWith(head)) {
      return { ...base, state: 'current', latest: base.version, detail: 'Matches the repository.' }
    }
    const version = await ops.remoteVersion(spec.url, head)
    return {
      ...base, state: 'update', latest: version, latestCommit: head.slice(0, 7),
      detail: `The repository has moved on: now at ${head.slice(0, 7)}${version === null ? '' : ` (version ${version})`}, installed ${spec.commit.slice(0, 7)}.`,
    }
  }

  /** One bundle installed from the npm registry. */
  async function checkRegistry(pm, bundle, base) {
    let list
    try { list = await pm.listVersions(bundle.name, {}) } catch (error) {
      return { ...base, state: 'unknown', latest: null, detail: `Could not check: ${error instanceof Error ? error.message : String(error)}` }
    }
    if (list?.status === 'refused') {
      if (list.problem === 'not-updatable') return { ...base, state: 'untracked', latest: null, detail: 'DSH does not offer updates for this plugin on its own.' }
      return { ...base, state: 'unknown', latest: null, detail: `Could not check: ${list.reason ?? list.problem}` }
    }
    const candidate = pickCandidate(list)
    if (candidate !== null) return { ...base, state: 'update', latest: candidate, detail: `Version ${candidate} is available.` }
    return { ...base, state: 'current', latest: base.version, detail: 'This is the newest version.' }
  }

  async function run() {
    const pm = getPluginManager()
    if (pm === undefined || pm === null || typeof pm.listBundles !== 'function') {
      return { available: false, checkedAt: now(), tracked: 0, updates: 0, unknown: 0, items: [] }
    }
    const bundles = (await pm.listBundles({})).filter((bundle) => bundle.installed === true && typeof bundle.source === 'string')
    /** @type {UpdateItem[]} */
    const items = []
    let next = 0
    const worker = async () => {
      while (next < bundles.length) {
        const bundle = bundles[next]
        next += 1
        const kind = bundle.source.startsWith('link:') ? 'link' : bundle.update === 'git' ? 'git' : bundle.update === 'registry' ? 'registry' : 'other'
        const base = { name: bundle.name, title: titleOf(bundle), kind, version: bundle.version ?? null }
        let item = null
        try {
          item = kind === 'other'
            ? { ...base, state: 'untracked', latest: null, detail: 'Installed in a way this check cannot compare with a newer version.' }
            : kind === 'link' ? await checkLink(bundle, base) : kind === 'git' ? await checkGit(bundle, base) : await checkRegistry(pm, bundle, base)
        } catch (error) {
          item = { ...base, state: 'unknown', latest: null, detail: `Could not check: ${error instanceof Error ? error.message : String(error)}` }
        }
        if (item !== null) items.push(item)
      }
    }
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, bundles.length) }, worker))
    const rank = { update: 0, unknown: 1, current: 2, untracked: 3 }
    items.sort((a, b) => rank[a.state] - rank[b.state] || a.title.localeCompare(b.title))
    return {
      available: true,
      checkedAt: now(),
      tracked: items.filter((item) => item.state !== 'untracked').length,
      updates: items.filter((item) => item.state === 'update').length,
      unknown: items.filter((item) => item.state === 'unknown').length,
      items,
    }
  }

  return {
    /**
     * @param {{ force?: boolean }} [options]
     */
    async check({ force = false } = {}) {
      if (!force && cache !== null && now() - cache.at < CACHE_MS) return cache.value
      if (inflight === null) {
        inflight = run().then((value) => { cache = { at: now(), value }; return value }).finally(() => { inflight = null })
      }
      return inflight
    },
  }
}
