/**
 * The enhancer service: keeps git status for every workspace, runs the
 * background fetch, and answers the HTTP routes. It needs no DSH runtime —
 * `index.js` hands it a function that lists workspaces, so tests can do the same.
 *
 * Routes (all below /b-workspace-enhancer, all JSON, all need the request
 * header `x-b-workspace-enhancer: 1`):
 *   GET  /status            status of every workspace and repo (cached 10 s)
 *   POST /refresh           { workspaceId?, fetch? } recompute now (optionally fetch first)
 *   GET  /changes?repo=…    changed files of one repo
 *   POST /pull              { repo }            git pull --ff-only
 *   POST /commit            { repo, message }   git add -A + git commit -m message
 *   POST /push              { repo }            git push (or push -u for a new branch); never --force
 *   GET  /for-path?path=…   the workspace (and its repos) that holds a directory — used by the session Git panel
 *   GET  /diff?repo=…&file=… one file's changes as unified diff text
 *   GET  /compare?repo=…&base=online|head   files that differ between GitHub's copy (or the last commit) and this computer
 *   GET  /compare-diff?repo=…&file=…&base=…&view=local|incoming&full=1   one file, old vs new
 *   GET  /file?repo=…&file=…&at=local|online   one file's whole text, from this computer or from GitHub
 *   GET  /tree?repo=…       every file, for the "all files" tree
 *   GET  /plugin-updates[?refresh=1]  is every installed plugin up to date? (registry, Git and linked plugins)
 *   POST /plugin-update     { name } apply the update the last check found for one plugin
 *   GET  /apps              which apps can open a folder or file (Finder, VS Code, …)
 *   POST /open              { repo, file?, app, reveal? } open it in that app
 *   GET  /state             saved enhancer layout
 *   PUT  /state             replace the saved enhancer layout
 *   GET  /connectors        the profile's DSH Connectors summary for the Workspace overview
 */
import { isAbsolute, relative as relativePath, resolve as resolvePath, sep } from 'node:path'
import { realpath, stat } from 'node:fs/promises'
import { killAll, messageOf, setGitExecutable } from './exec.js'
import {
  commitRepo,
  computeState,
  discoverRepos,
  fetchRepo,
  fileDiff,
  listChanges,
  pullRepo,
  pushRepo,
  readRepoStatus,
  worstState,
} from './git.js'
import { compareDiff, compareWithCounts, listAllFiles, readFileAt } from './compare.js'
import { listApps, openIn } from './openers.js'
import { createUpdateChecker } from './updates.js'
import { createStateStore, resolveStateFile } from './state.js'
import { emptyConnectorSummary } from './connectors.js'

export const ROUTE_PREFIX = '/b-workspace-enhancer'
export const REQUEST_HEADER = 'x-b-workspace-enhancer'
const MAX_REQUEST_BYTES = 1024 * 1024
const DISCOVERY_TTL_MS = 15_000
const STATUS_TTL_MS = 10_000
const STATUS_CONCURRENCY = 4
const FETCH_CONCURRENCY = 2
const STARTUP_FETCH_DELAY_MS = 20_000
const MAX_COMMIT_MESSAGE = 5000

/** A failure with an HTTP status the browser can act on. */
export class RouteError extends Error {
  /**
   * @param {number} status - HTTP status code.
   * @param {string} message - shown to the user.
   */
  constructor(status, message) {
    super(message)
    this.name = 'RouteError'
    this.status = status
  }
}

/**
 * Read the plugin's optional settings, filling in defaults.
 * @param {any} config - whatever DSH passed (may be undefined).
 */
export function normalizeConfig(config) {
  const raw = config && typeof config === 'object' ? config : {}
  const minutes = Number(raw.fetchIntervalMinutes)
  return {
    fetchIntervalMinutes: Number.isFinite(minutes) && minutes >= 0 ? minutes : 10,
    scanChildren: raw.scanChildren !== false,
    stateFile: resolveStateFile(raw.stateFile),
    gitPath: typeof raw.gitPath === 'string' ? raw.gitPath : undefined,
  }
}

/**
 * Create the enhancer.
 * @param {object} options
 * @param {() => Array<{ id: string, path?: string }>} options.listWorkspaces - current registered workspaces.
 * @param {any} [options.config] - raw plugin config.
 * @param {number} [options.startupFetchDelayMs] - delay of the first background fetch (tests shorten it).
 * @param {(app: string, path: string, opts: object) => Promise<{ ok: boolean, output: string }>} [options.opener] - starts another app (tests replace it).
 * @param {() => Array<{ id: string, label: string }>} [options.appList] - which apps to offer (tests replace it).
 * @param {() => any} [options.getPluginManager] - the Host plugin manager, when it runs (for the plugin update check).
 * @param {{ check: (o?: { force?: boolean }) => Promise<any>, update: (name: unknown) => Promise<any> }} [options.updateChecker] - tests replace the update check.
 * @param {() => Promise<any>} [options.readConnectors] - reads the DSH Connectors summary (official bundles + custom MCP servers).
 */
export function createEnhancer(options) {
  const config = normalizeConfig(options.config)
  setGitExecutable(config.gitPath)
  const store = createStateStore(config.stateFile)
  const startupDelay = options.startupFetchDelayMs ?? STARTUP_FETCH_DELAY_MS
  const opener = options.opener ?? openIn
  const appList = options.appList ?? listApps
  const readConnectors = options.readConnectors ?? (() => Promise.resolve(emptyConnectorSummary()))
  const updateChecker = options.updateChecker ?? createUpdateChecker({ getPluginManager: options.getPluginManager ?? (() => undefined) })

  /** Last discovery result and when it was made. */
  let discovery = { at: 0, value: null, inflight: null }
  /** repo path → { status, checkedAt } from the last `git status`. */
  const raw = new Map()
  /** repo path → { lastFetchAt, fetchError }. */
  const fetchInfo = new Map()
  /** repo path → the action running right now ('fetch' | 'pull' | 'commit' | 'push'). */
  const busy = new Map()
  /** repo path → promise that settles when the repo's queued actions are done. */
  const locks = new Map()
  /** When every repo was last recomputed together, and the running recompute. */
  let fullStatus = { at: 0, inflight: null }
  let fetchRoundRunning = false
  let disposed = false

  // ---- discovery ---------------------------------------------------------

  /** The registered workspaces as `{ id, path }`; never throws. */
  function workspaces() {
    let list = []
    try {
      list = options.listWorkspaces() ?? []
    } catch {
      list = []
    }
    return list
      .filter((workspace) => workspace && workspace.id !== undefined)
      .map((workspace) => ({
        id: String(workspace.id),
        path: String(workspace.path ?? workspace.directory ?? workspace.cwd ?? workspace.root ?? ''),
      }))
  }

  /**
   * Workspaces with their repos; cached for 15 s unless `force`.
   * @param {boolean} [force]
   */
  async function discover(force = false) {
    if (!force && discovery.value !== null && Date.now() - discovery.at < DISCOVERY_TTL_MS) return discovery.value
    if (discovery.inflight !== null) return discovery.inflight
    const inflight = discoverRepos(workspaces(), { scanChildren: config.scanChildren })
      .then((value) => {
        discovery = { at: Date.now(), value, inflight: null }
        return value
      })
      .catch((error) => {
        discovery = { ...discovery, inflight: null }
        throw error
      })
    discovery = { ...discovery, inflight }
    return inflight
  }

  /** repo path → its RepoRef (the first workspace that lists it). */
  function repoRefs(value) {
    const refs = new Map()
    for (const workspace of value) for (const repo of workspace.repos) if (!refs.has(repo.path)) refs.set(repo.path, repo)
    return refs
  }

  /**
   * Check that `value` names a repo this plugin discovered; return its path.
   * Anything else is refused, so the routes can never run git elsewhere.
   * @param {unknown} value
   */
  async function requireRepo(value) {
    if (typeof value !== 'string' || value === '' || !isAbsolute(value)) {
      throw new RouteError(400, '"repo" must be the absolute path of a discovered repository.')
    }
    const candidates = [value]
    try {
      const real = await realpath(value)
      if (real !== value) candidates.push(real)
    } catch {
      /* a path that does not exist cannot match anyway */
    }
    for (const force of [false, true]) {
      const refs = repoRefs(await discover(force))
      for (const candidate of candidates) if (refs.has(candidate)) return refs.get(candidate)
    }
    throw new RouteError(400, `Unknown repository: ${value} is not in any registered workspace.`)
  }

  // ---- status ------------------------------------------------------------

  /**
   * Run `git status` for these repos (4 at a time) and remember the results.
   * @param {string[]} paths
   */
  async function refreshRepos(paths) {
    await mapLimit(paths, STATUS_CONCURRENCY, async (path) => {
      const status = await readRepoStatus(path)
      raw.set(path, { status, checkedAt: Date.now() })
    })
  }

  /** Recompute every discovered repo, sharing one run between callers. */
  async function refreshAll(value) {
    if (fullStatus.inflight !== null) return fullStatus.inflight
    const inflight = refreshRepos([...repoRefs(value).keys()]).finally(() => {
      fullStatus = { at: Date.now(), inflight: null }
    })
    fullStatus = { ...fullStatus, inflight }
    return inflight
  }

  /**
   * The full repo JSON the browser receives.
   * @param {import('./git.js').RepoRef} ref
   */
  function repoJson(ref) {
    const entry = raw.get(ref.path)
    const status = entry?.status ?? { error: 'Not checked yet.' }
    const fetched = fetchInfo.get(ref.path)
    return {
      id: ref.id,
      path: ref.path,
      relative: ref.relative,
      name: ref.name,
      branch: status.branch ?? null,
      detached: status.detached === true,
      upstream: status.upstream ?? null,
      ahead: status.ahead ?? 0,
      behind: status.behind ?? 0,
      staged: status.staged ?? 0,
      unstaged: status.unstaged ?? 0,
      untracked: status.untracked ?? 0,
      conflicted: status.conflicted ?? 0,
      hasRemote: status.hasRemote === true,
      remoteUrl: status.remoteUrl ?? null,
      state: computeState({ staged: 0, unstaged: 0, untracked: 0, conflicted: 0, ahead: 0, behind: 0, ...status }),
      lastFetchAt: fetched?.lastFetchAt ?? null,
      fetchError: fetched?.fetchError ?? null,
      busy: busy.get(ref.path) ?? null,
      error: status.error ?? null,
      checkedAt: entry?.checkedAt ?? null,
    }
  }

  /** Build the `/status` response from what is known now. */
  function statusResponse(value) {
    const result = { generatedAt: Date.now(), fetchIntervalMinutes: config.fetchIntervalMinutes, workspaces: {} }
    for (const workspace of value) {
      const repos = workspace.repos.map(repoJson)
      result.workspaces[workspace.workspaceId] = {
        workspaceId: workspace.workspaceId,
        path: workspace.path,
        summary: { state: worstState(repos.map((repo) => repo.state)), repoCount: repos.length },
        repos,
      }
    }
    return result
  }

  /**
   * GET /status: reuse results younger than 10 s, else recompute everything.
   * @param {{ maxAgeMs?: number }} [opts]
   */
  async function getStatus(opts = {}) {
    const maxAge = opts.maxAgeMs ?? STATUS_TTL_MS
    const value = await discover()
    const paths = [...repoRefs(value).keys()]
    const stale = Date.now() - fullStatus.at >= maxAge || paths.some((path) => !raw.has(path))
    if (stale) await refreshAll(value)
    return statusResponse(value)
  }

  /**
   * POST /refresh: rediscover, optionally fetch, recompute (one workspace or all).
   * @param {{ workspaceId?: string, fetch?: boolean }} request
   */
  async function refresh(request) {
    const value = await discover(true)
    let targets
    if (typeof request.workspaceId === 'string' && request.workspaceId !== '') {
      const workspace = value.find((entry) => entry.workspaceId === request.workspaceId)
      if (workspace === undefined) throw new RouteError(404, `Unknown workspace: ${request.workspaceId}`)
      targets = workspace.repos.map((repo) => repo.path)
    } else targets = [...repoRefs(value).keys()]

    if (request.fetch === true) {
      await refreshRepos(targets.filter((path) => !raw.has(path)))
      await mapLimit(
        targets.filter((path) => raw.get(path)?.status.hasRemote === true),
        FETCH_CONCURRENCY,
        (path) => fetchOne(path, true),
      )
    }
    await refreshRepos(targets)
    if (targets.length === repoRefs(value).size) fullStatus = { ...fullStatus, at: Date.now() }
    // Repos outside the target that were never checked still need a first look.
    await refreshRepos([...repoRefs(value).keys()].filter((path) => !raw.has(path)))
    return statusResponse(value)
  }

  /**
   * GET /for-path: the registered workspace that holds `path` (the deepest one
   * when several nest), with its repos and the repo that contains `path`.
   * A directory outside every workspace answers `workspaceId: null`.
   * @param {string} path
   */
  async function forPath(path) {
    if (typeof path !== 'string' || !isAbsolute(path)) throw new RouteError(400, '"path" must be an absolute directory.')
    let real = path
    try { real = await realpath(path) } catch { /* keep the path as given */ }
    const inside = (dir, root) => {
      if (root === '') return false
      const rel = relativePath(root, dir)
      return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))
    }
    const value = await discover()
    let best = null
    for (const workspace of value) {
      if (!inside(path, workspace.path) && !inside(real, workspace.path)) continue
      if (best === null || workspace.path.length > best.path.length) best = workspace
    }
    if (best === null) return { path, workspaceId: null, workspacePath: null, repos: [], focusRepo: null }
    const stale = best.repos.filter((repo) => {
      const entry = raw.get(repo.path)
      return entry === undefined || Date.now() - entry.checkedAt >= STATUS_TTL_MS
    })
    await refreshRepos(stale.map((repo) => repo.path))
    const repos = best.repos.map(repoJson)
    // The repo that contains the directory itself, deepest first.
    const focus = [...best.repos]
      .sort((a, b) => b.path.length - a.path.length)
      .find((repo) => inside(path, repo.path) || inside(real, repo.path))
    return { path, workspaceId: best.workspaceId, workspacePath: best.path, repos, focusRepo: focus?.path ?? null }
  }

  /**
   * GET /diff: validate the file stays inside the repo, then diff it.
   * @param {unknown} repoValue
   * @param {unknown} fileValue
   */
  async function diff(repoValue, fileValue) {
    const ref = await requireRepo(repoValue)
    if (typeof fileValue !== 'string' || fileValue === '' || isAbsolute(fileValue) || fileValue.includes('\0')) {
      throw new RouteError(400, '"file" must be a path relative to the repository.')
    }
    const full = resolvePath(ref.path, fileValue)
    if (!full.startsWith(ref.path + sep)) throw new RouteError(400, '"file" must stay inside the repository.')
    const result = await fileDiff(ref.path, relativePath(ref.path, full).split(sep).join('/'))
    if (result.error !== null) throw new RouteError(500, result.error)
    return { repo: ref.path, file: fileValue, ...result }
  }

  /**
   * Validate a repo-relative file name and return it in '/' form.
   * @param {import('./git.js').RepoRef} ref
   * @param {unknown} fileValue
   */
  function requireFile(ref, fileValue) {
    if (typeof fileValue !== 'string' || fileValue === '' || isAbsolute(fileValue) || fileValue.includes('\0')) {
      throw new RouteError(400, '"file" must be a path relative to the repository.')
    }
    const full = resolvePath(ref.path, fileValue)
    if (!full.startsWith(ref.path + sep)) throw new RouteError(400, '"file" must stay inside the repository.')
    return { full, rel: relativePath(ref.path, full).split(sep).join('/') }
  }

  /** @param {unknown} value */
  function requireBase(value) {
    if (value === undefined || value === null || value === '') return 'online'
    if (value === 'online' || value === 'head') return value
    throw new RouteError(400, '"base" must be "online" or "head".')
  }

  /** POST /open: start Finder, VS Code, … on the repo folder or one file in it. */
  async function openInApp(body) {
    const ref = await requireRepo(body.repo)
    const available = appList().map((app) => app.id)
    if (typeof body.app !== 'string' || !available.includes(body.app)) {
      throw new RouteError(400, `"app" must be one of: ${available.join(', ')}.`)
    }
    let target = ref.path
    let isDirectory = true
    if (typeof body.file === 'string' && body.file !== '') {
      const { full } = requireFile(ref, body.file)
      // A deleted file has nothing to open: fall back to its nearest folder that still exists.
      let candidate = full
      for (;;) {
        const info = await stat(candidate).catch(() => null)
        if (info !== null) { target = candidate; isDirectory = info.isDirectory(); break }
        const parent = resolvePath(candidate, '..')
        if (parent === candidate || !parent.startsWith(ref.path)) break
        candidate = parent
      }
    }
    return opener(body.app, target, { reveal: body.reveal === true, isDirectory })
  }

  // ---- locking and fetching ---------------------------------------------

  /**
   * Run `work` for a repo only after every earlier action on that repo has
   * finished, and show `op` as the repo's `busy` value while it runs.
   * @template T
   * @param {string} path
   * @param {'fetch'|'pull'|'commit'|'push'} op
   * @param {() => Promise<T>} work
   * @returns {Promise<T>}
   */
  function withLock(path, op, work) {
    const previous = locks.get(path) ?? Promise.resolve()
    const run = async () => {
      busy.set(path, op)
      try {
        return await work()
      } finally {
        busy.delete(path)
      }
    }
    const next = previous.then(run, run)
    const tail = next.then(
      () => {},
      () => {},
    )
    locks.set(path, tail)
    tail.then(() => {
      if (locks.get(path) === tail) locks.delete(path)
    })
    return next
  }

  /**
   * Fetch one repo. A background fetch is skipped while anything else is
   * running or queued on the repo; a requested one waits its turn.
   * @param {string} path
   * @param {boolean} [wait]
   */
  async function fetchOne(path, wait = false) {
    if (disposed) return
    if (locks.has(path) && (!wait || busy.get(path) === 'fetch')) return
    await withLock(path, 'fetch', async () => {
      const result = await fetchRepo(path)
      const previous = fetchInfo.get(path)
      fetchInfo.set(path, {
        lastFetchAt: result.ok ? Date.now() : (previous?.lastFetchAt ?? null),
        fetchError: result.ok ? null : result.error,
      })
    })
  }

  /** One background round: fetch every repo with a remote (2 at a time), then refresh its status. */
  async function fetchRound() {
    if (fetchRoundRunning || disposed) return
    fetchRoundRunning = true
    try {
      const value = await discover()
      const paths = [...repoRefs(value).keys()]
      await refreshRepos(paths.filter((path) => !raw.has(path)))
      await mapLimit(
        paths.filter((path) => raw.get(path)?.status.hasRemote === true),
        FETCH_CONCURRENCY,
        async (path) => {
          await fetchOne(path)
          if (!disposed) await refreshRepos([path])
        },
      )
    } catch {
      /* the next round tries again */
    } finally {
      fetchRoundRunning = false
    }
  }

  /**
   * Start the background fetch timers.
   * @returns {() => void} stops them.
   */
  function start() {
    if (config.fetchIntervalMinutes <= 0) return () => {}
    const first = setTimeout(() => void fetchRound(), startupDelay)
    const every = setInterval(() => void fetchRound(), config.fetchIntervalMinutes * 60_000)
    first.unref?.()
    every.unref?.()
    return () => {
      clearTimeout(first)
      clearInterval(every)
    }
  }

  // ---- actions -----------------------------------------------------------

  /**
   * Run one action under the repo lock, then return `{ ok, output, repo }`.
   * @param {unknown} repoValue
   * @param {'pull'|'commit'|'push'} op
   * @param {(path: string) => Promise<{ ok: boolean, output: string }>} work
   */
  async function action(repoValue, op, work) {
    const ref = await requireRepo(repoValue)
    let result
    try {
      result = await withLock(ref.path, op, () => work(ref.path))
    } catch (error) {
      result = { ok: false, output: messageOf(error) }
    }
    await refreshRepos([ref.path])
    return { ok: result.ok, output: result.output, repo: repoJson(ref) }
  }

  // ---- HTTP --------------------------------------------------------------

  /**
   * Answer one request below /b-workspace-enhancer.
   * @param {import('node:http').IncomingMessage} request
   * @param {import('node:http').ServerResponse} response
   */
  async function handle(request, response) {
    try {
      if (request.headers?.[REQUEST_HEADER] !== '1') {
        return sendJson(response, 403, { error: 'This endpoint only answers the B-dsh Workspace Enhancer.' })
      }
      const url = new URL(request.url ?? '/', 'http://127.0.0.1')
      const route = (url.pathname.startsWith(ROUTE_PREFIX) ? url.pathname.slice(ROUTE_PREFIX.length) : url.pathname) || '/'
      const method = (request.method ?? 'GET').toUpperCase()

      if (method === 'GET' && route === '/status') return sendJson(response, 200, await getStatus())
      if (method === 'POST' && route === '/refresh') {
        const body = await readJsonBody(request)
        return sendJson(response, 200, await refresh({ workspaceId: body.workspaceId, fetch: body.fetch === true }))
      }
      if (method === 'GET' && route === '/changes') {
        const ref = await requireRepo(url.searchParams.get('repo') ?? '')
        const changes = await listChanges(ref.path)
        if (changes.error !== null) throw new RouteError(500, changes.error)
        return sendJson(response, 200, { repo: ref.path, files: changes.files, truncated: changes.truncated })
      }
      if (method === 'POST' && route === '/pull') {
        const body = await readJsonBody(request)
        return sendJson(response, 200, await action(body.repo, 'pull', pullRepo))
      }
      if (method === 'POST' && route === '/commit') {
        const body = await readJsonBody(request)
        const message = typeof body.message === 'string' ? body.message.trim() : ''
        if (message === '') throw new RouteError(400, 'A commit message is required.')
        if (message.length > MAX_COMMIT_MESSAGE) throw new RouteError(400, `The commit message is longer than ${MAX_COMMIT_MESSAGE} characters.`)
        return sendJson(response, 200, await action(body.repo, 'commit', (path) => commitRepo(path, message)))
      }
      if (method === 'POST' && route === '/push') {
        const body = await readJsonBody(request)
        return sendJson(response, 200, await action(body.repo, 'push', (path) => pushRepo(path)))
      }
      if (method === 'GET' && route === '/for-path') return sendJson(response, 200, await forPath(url.searchParams.get('path') ?? ''))
      if (method === 'GET' && route === '/diff') {
        return sendJson(response, 200, await diff(url.searchParams.get('repo') ?? '', url.searchParams.get('file') ?? ''))
      }
      if (method === 'GET' && route === '/compare') {
        const ref = await requireRepo(url.searchParams.get('repo') ?? '')
        const result = await compareWithCounts(ref.path, requireBase(url.searchParams.get('base')))
        if (result.error !== null) throw new RouteError(500, result.error)
        return sendJson(response, 200, { repo: ref.path, ...result })
      }
      if (method === 'GET' && route === '/compare-diff') {
        const ref = await requireRepo(url.searchParams.get('repo') ?? '')
        const { rel } = requireFile(ref, url.searchParams.get('file') ?? '')
        const view = url.searchParams.get('view') === 'incoming' ? 'incoming' : 'local'
        const result = await compareDiff(ref.path, rel, {
          base: requireBase(url.searchParams.get('base')), view, full: url.searchParams.get('full') === '1',
        })
        if (result.error !== null) throw new RouteError(500, result.error)
        return sendJson(response, 200, { repo: ref.path, file: rel, view, ...result })
      }
      if (method === 'GET' && route === '/file') {
        const ref = await requireRepo(url.searchParams.get('repo') ?? '')
        const { rel } = requireFile(ref, url.searchParams.get('file') ?? '')
        const at = url.searchParams.get('at') === 'online' ? 'online' : 'local'
        const result = await readFileAt(ref.path, rel, at)
        if (result.error !== null) throw new RouteError(500, result.error)
        return sendJson(response, 200, { repo: ref.path, file: rel, ...result })
      }
      if (method === 'GET' && route === '/tree') {
        const ref = await requireRepo(url.searchParams.get('repo') ?? '')
        const result = await listAllFiles(ref.path)
        if (result.error !== null) throw new RouteError(500, result.error)
        return sendJson(response, 200, { repo: ref.path, ...result })
      }
      if (method === 'GET' && route === '/apps') return sendJson(response, 200, { apps: appList() })
      if (method === 'GET' && route === '/connectors') return sendJson(response, 200, await readConnectors())
      if (method === 'POST' && route === '/plugin-update') {
        const body = await readJsonBody(request)
        return sendJson(response, 200, await updateChecker.update(body.name))
      }
      if (method === 'GET' && route === '/plugin-updates') {
        return sendJson(response, 200, await updateChecker.check({ force: url.searchParams.get('refresh') === '1' }))
      }
      if (method === 'POST' && route === '/open') {
        const body = await readJsonBody(request)
        const result = await openInApp(body)
        return sendJson(response, result.ok ? 200 : 500, result.ok ? result : { error: result.output || 'Could not open it.' })
      }
      if (method === 'GET' && route === '/state') return sendJson(response, 200, await store.read())
      if (method === 'PUT' && route === '/state') {
        const body = await readJsonBody(request)
        if (typeof body !== 'object' || body === null || Array.isArray(body)) throw new RouteError(400, 'The state must be a JSON object.')
        return sendJson(response, 200, await store.write(body))
      }
      return sendJson(response, 404, { error: `Unknown route ${method} ${route}` })
    } catch (error) {
      const status = error instanceof RouteError ? error.status : 500
      return sendJson(response, status, { error: messageOf(error) })
    }
  }

  /** Stop background work and any git command still running. */
  function dispose() {
    disposed = true
    killAll()
  }

  return { config, handle, start, dispose, fetchRound, getStatus, refresh, discover }
}

/**
 * Run `fn` over `items` with at most `limit` running at once. A failure of
 * one item does not stop the others.
 * @template T
 * @param {T[]} items
 * @param {number} limit
 * @param {(item: T) => Promise<unknown>} fn
 */
export async function mapLimit(items, limit, fn) {
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const item = items[next]
      next += 1
      try {
        await fn(item)
      } catch {
        /* one repo's failure must not break the others */
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
}

/**
 * Read a JSON request body of at most 1 MiB. An empty body reads as `{}`.
 * @param {AsyncIterable<Buffer | string>} request
 */
export async function readJsonBody(request) {
  const chunks = []
  let bytes = 0
  for await (const chunk of request) {
    const buffer = typeof chunk === 'string' ? Buffer.from(chunk) : chunk
    bytes += buffer.length
    if (bytes > MAX_REQUEST_BYTES) throw new RouteError(413, 'The request body is larger than 1 MiB.')
    chunks.push(buffer)
  }
  if (chunks.length === 0) return {}
  const text = Buffer.concat(chunks).toString('utf8')
  if (text.trim() === '') return {}
  let value
  try {
    value = JSON.parse(text)
  } catch {
    throw new RouteError(400, 'The request body is not valid JSON.')
  }
  return value ?? {}
}

/**
 * Write one JSON response (no caching).
 * @param {import('node:http').ServerResponse} response
 * @param {number} status
 * @param {unknown} value
 */
export function sendJson(response, status, value) {
  if (response.headersSent || response.writableEnded) return
  const body = JSON.stringify(value)
  response.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
  })
  response.end(body)
}
