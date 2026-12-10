/**
 * Everything this plugin knows about git, with no DSH dependency so it can be
 * tested on its own.
 *
 *  - discoverRepos(workspaces, opts)  find the git repositories in each workspace
 *  - parsePorcelainV2(text)           read `git status --porcelain=v2 --branch -z`
 *  - readRepoStatus(repo)             branch, ahead/behind, change counts, remote
 *  - computeState(status)             one word such as 'clean' or 'behind'
 *  - worstState(states)               the most urgent state of a list
 *  - listChanges(repo)                the changed files, for the detail view
 *  - fetchRepo / pullRepo / commitRepo / pushRepo   the actions
 *
 * No function here throws because git failed; failures come back as data.
 */
import { existsSync } from 'node:fs'
import { readdir, realpath, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { messageOf, runGit } from './exec.js'

export const STATUS_TIMEOUT_MS = 15_000
export const FETCH_TIMEOUT_MS = 60_000
export const NETWORK_TIMEOUT_MS = 120_000
/** Longest action output returned to the browser. */
export const MAX_ACTION_OUTPUT = 4000
/** Most changed files `listChanges` returns. */
export const MAX_CHANGED_FILES = 500

/**
 * Severity order of workspace summaries: earlier entries need attention first.
 * (A repo's own state uses a slightly different first-match order; see computeState.)
 */
export const SEVERITY = ['error', 'conflict', 'diverged', 'behind', 'dirty', 'ahead', 'no-upstream', 'no-remote', 'clean']

// ---------------------------------------------------------------------------
// Discovery
// ---------------------------------------------------------------------------

/**
 * @typedef {object} RepoRef
 * @property {string} id - the repository's absolute real path (also its id).
 * @property {string} path - same as id.
 * @property {string} relative - '' for the workspace's own repo, else the child folder name.
 * @property {string} name - the folder name of the repository.
 */

/**
 * @typedef {object} WorkspaceRepos
 * @property {string} workspaceId
 * @property {string} path - the workspace folder as registered.
 * @property {RepoRef[]} repos
 */

/**
 * Find the git repositories belonging to each workspace.
 *
 * 1. If the workspace folder is inside a git work tree, that tree's top folder
 *    is a repo (relative '').
 * 2. If `scanChildren`, every direct child folder holding a `.git` entry is a
 *    repo too (relative = the child folder name). Hidden folders and
 *    node_modules are skipped.
 *
 * A workspace whose folder is missing simply gets no repos.
 *
 * @param {Array<{ id: string, path: string }>} workspaces
 * @param {{ scanChildren?: boolean }} [options]
 * @returns {Promise<WorkspaceRepos[]>}
 */
export async function discoverRepos(workspaces, options = {}) {
  const scanChildren = options.scanChildren !== false
  const result = []
  for (const workspace of workspaces) {
    const entry = { workspaceId: String(workspace.id), path: String(workspace.path ?? ''), repos: [] }
    result.push(entry)
    try {
      entry.repos = await reposOfFolder(entry.path, scanChildren)
    } catch {
      /* an unreadable workspace has no repos */
    }
  }
  return result
}

/**
 * The repos of one workspace folder.
 * @param {string} folder
 * @param {boolean} scanChildren
 * @returns {Promise<RepoRef[]>}
 */
async function reposOfFolder(folder, scanChildren) {
  if (folder === '' || !existsSync(folder)) return []
  const repos = []
  const seen = new Set()
  const add = (path, relative) => {
    if (seen.has(path)) return
    seen.add(path)
    repos.push({ id: path, path, relative, name: basename(path) })
  }

  const top = await runGit(['-C', folder, 'rev-parse', '--show-toplevel'], { timeoutMs: STATUS_TIMEOUT_MS })
  if (top.code === 0) {
    const line = top.stdout.trim()
    if (line !== '') add(await realOrSame(line), '')
  }

  if (scanChildren) {
    let children = []
    try {
      children = await readdir(folder, { withFileTypes: true })
    } catch {
      children = []
    }
    children.sort((a, b) => a.name.localeCompare(b.name))
    for (const child of children) {
      if (child.name.startsWith('.') || child.name === 'node_modules') continue
      const childPath = join(folder, child.name)
      let isDir = child.isDirectory()
      if (!isDir && child.isSymbolicLink()) {
        try {
          isDir = (await stat(childPath)).isDirectory()
        } catch {
          isDir = false
        }
      }
      if (!isDir || !existsSync(join(childPath, '.git'))) continue
      add(await realOrSame(childPath), child.name)
    }
  }
  return repos
}

/** @returns {Promise<string>} the real path, or the input when it cannot be resolved. */
async function realOrSame(path) {
  try {
    return await realpath(path)
  } catch {
    return path
  }
}

// ---------------------------------------------------------------------------
// Status
// ---------------------------------------------------------------------------

/**
 * @typedef {object} ChangedFile
 * @property {string} path - file path relative to the repo root.
 * @property {string} [origPath] - the old path of a rename or copy.
 * @property {string} index - X: the staged change letter ('.' = none, '?' untracked).
 * @property {string} worktree - Y: the unstaged change letter.
 * @property {'modified'|'added'|'deleted'|'renamed'|'untracked'|'conflict'} kind
 * @property {'1'|'2'|'u'|'?'} type - the porcelain entry type.
 */

/**
 * @typedef {object} ParsedStatus
 * @property {string | null} branch - branch name, null when detached.
 * @property {boolean} detached
 * @property {string | null} oid - current commit, null before the first commit.
 * @property {string | null} upstream
 * @property {number} ahead
 * @property {number} behind
 * @property {ChangedFile[]} entries
 */

/**
 * Read the output of `git status --porcelain=v2 --branch -z`.
 * (Without `-z` it also works for paths that need no quoting.)
 *
 * Header lines start with `# branch.`; entry lines start with
 * `1 ` (changed), `2 ` (renamed/copied), `u ` (conflict), `? ` (untracked).
 * @param {string} text
 * @returns {ParsedStatus}
 */
export function parsePorcelainV2(text) {
  const nul = text.includes('\0')
  const tokens = nul ? text.split('\0') : text.split('\n')
  /** @type {ParsedStatus} */
  const parsed = { branch: null, detached: false, oid: null, upstream: null, ahead: 0, behind: 0, entries: [] }
  for (let i = 0; i < tokens.length; i += 1) {
    const line = tokens[i].replace(/\r$/, '')
    if (line === '') continue
    if (line.startsWith('# ')) {
      const space = line.indexOf(' ', 2)
      const key = space === -1 ? line.slice(2) : line.slice(2, space)
      const value = space === -1 ? '' : line.slice(space + 1)
      if (key === 'branch.oid') parsed.oid = value === '(initial)' ? null : value
      else if (key === 'branch.head') {
        if (value === '(detached)') {
          parsed.detached = true
          parsed.branch = null
        } else parsed.branch = value
      } else if (key === 'branch.upstream') parsed.upstream = value
      else if (key === 'branch.ab') {
        const match = /^\+(\d+) -(\d+)$/.exec(value)
        if (match) {
          parsed.ahead = Number(match[1])
          parsed.behind = Number(match[2])
        }
      }
      continue
    }
    const type = line[0]
    if (type === '1') {
      // 1 XY sub mH mI mW hH hI path
      const fields = splitFields(line, 8)
      if (fields === null) continue
      parsed.entries.push(entryOf('1', fields[1], fields[8]))
    } else if (type === '2') {
      // 2 XY sub mH mI mW hH hI Xscore path<sep>origPath
      const fields = splitFields(line, 9)
      if (fields === null) continue
      let path = fields[9]
      let origPath
      if (nul) {
        origPath = tokens[i + 1]
        i += 1
      } else {
        const tab = path.indexOf('\t')
        if (tab !== -1) {
          origPath = path.slice(tab + 1)
          path = path.slice(0, tab)
        }
      }
      parsed.entries.push({ ...entryOf('2', fields[1], path), origPath })
    } else if (type === 'u') {
      // u XY sub m1 m2 m3 mW h1 h2 h3 path
      const fields = splitFields(line, 10)
      if (fields === null) continue
      parsed.entries.push(entryOf('u', fields[1], fields[10]))
    } else if (type === '?') {
      parsed.entries.push({ type: '?', path: line.slice(2), index: '?', worktree: '?', kind: 'untracked' })
    }
    // '!' (ignored) lines are not requested and are skipped.
  }
  return parsed
}

/**
 * Split `count` space-separated fields off the front of a line; the rest
 * (which may itself contain spaces) is the last element.
 * @returns {string[] | null}
 */
function splitFields(line, count) {
  const fields = []
  let start = 0
  for (let n = 0; n < count; n += 1) {
    const space = line.indexOf(' ', start)
    if (space === -1) return null
    fields.push(line.slice(start, space))
    start = space + 1
  }
  fields.push(line.slice(start))
  return fields
}

/**
 * Build one changed-file record from its type, XY letters, and path.
 * @returns {ChangedFile}
 */
function entryOf(type, xy, path) {
  const index = xy[0] ?? '.'
  const worktree = xy[1] ?? '.'
  let kind = 'modified'
  if (type === 'u') kind = 'conflict'
  else if (type === '2') kind = 'renamed'
  else if (index === 'A') kind = 'added'
  else if (index === 'D' || worktree === 'D') kind = 'deleted'
  return { type, path, index, worktree, kind }
}

/**
 * Count staged / unstaged / untracked / conflicted entries.
 * @param {ChangedFile[]} entries
 */
export function countEntries(entries) {
  let staged = 0
  let unstaged = 0
  let untracked = 0
  let conflicted = 0
  for (const entry of entries) {
    if (entry.type === '?') untracked += 1
    else if (entry.type === 'u') conflicted += 1
    else {
      if (entry.index !== '.') staged += 1
      if (entry.worktree !== '.') unstaged += 1
    }
  }
  return { staged, unstaged, untracked, conflicted }
}

/**
 * Remove a user name or password from a remote URL so it is safe to show.
 * `https://user:token@host/x` becomes `https://host/x`. For ssh-style URLs only
 * a password is removed (`git@host:x` stays as it is).
 * @param {string | null} url
 * @returns {string | null}
 */
export function stripCredentials(url) {
  if (typeof url !== 'string' || url === '') return null
  const match = /^([a-zA-Z][a-zA-Z0-9+.-]*:\/\/)([^/@]*@)(.*)$/.exec(url)
  if (!match) return url
  const [, scheme, userinfo, rest] = match
  if (/^(https?|ftps?):\/\//i.test(scheme)) return scheme + rest
  const user = userinfo.slice(0, -1).split(':')[0]
  return `${scheme}${user}@${rest}`
}

/**
 * Parse `git remote -v` into remote name → fetch URL.
 * @param {string} text
 * @returns {Map<string, string>}
 */
export function parseRemotes(text) {
  const remotes = new Map()
  for (const line of text.split('\n')) {
    const match = /^(\S+)\t(.*?)(?: \((fetch|push)\))?$/.exec(line.trim())
    if (!match) continue
    const [, name, url, kind] = match
    if (!remotes.has(name) || kind === 'fetch') remotes.set(name, url)
  }
  return remotes
}

/**
 * Which remote an upstream such as `origin/main` belongs to (longest match,
 * because remote names may contain slashes).
 * @param {string | null} upstream
 * @param {string[]} names
 * @returns {string | null}
 */
export function remoteOfUpstream(upstream, names) {
  if (!upstream) return null
  let best = null
  for (const name of names) {
    if (upstream.startsWith(`${name}/`) && (best === null || name.length > best.length)) best = name
  }
  return best
}

/** Absolute .git folder per repo, so it is looked up only once. */
const gitDirCache = new Map()

/**
 * The repository's absolute git folder (`.git`, or the target of a `.git` file).
 * @param {string} repo
 * @returns {Promise<string | null>}
 */
async function gitDirOf(repo) {
  if (gitDirCache.has(repo)) return gitDirCache.get(repo)
  const result = await runGit(['-C', repo, 'rev-parse', '--absolute-git-dir'], { timeoutMs: STATUS_TIMEOUT_MS })
  const dir = result.code === 0 ? result.stdout.trim() || null : null
  if (dir !== null) gitDirCache.set(repo, dir)
  return dir
}

/**
 * True while a merge or rebase is stopped half-way in this repo.
 * @param {string} repo
 */
async function operationInProgress(repo) {
  const dir = await gitDirOf(repo)
  if (dir === null) return false
  return ['MERGE_HEAD', 'rebase-merge', 'rebase-apply'].some((name) => existsSync(join(dir, name)))
}

/**
 * @typedef {object} GitStatus
 * @property {string | null} branch
 * @property {boolean} detached
 * @property {string | null} upstream
 * @property {number} ahead
 * @property {number} behind
 * @property {number} staged
 * @property {number} unstaged
 * @property {number} untracked
 * @property {number} conflicted
 * @property {boolean} hasRemote
 * @property {string | null} remoteUrl - credentials already removed.
 * @property {string[]} remotes - remote names.
 * @property {string | null} upstreamRemote - remote of the upstream branch.
 * @property {boolean} inProgress - a merge or rebase is in progress.
 * @property {string | null} error - why status could not be read.
 */

/**
 * Read one repository's git status. Never throws: a failure is in `error`.
 * @param {string} repo - absolute path of the repository.
 * @returns {Promise<GitStatus>}
 */
export async function readRepoStatus(repo) {
  /** @type {GitStatus} */
  const status = {
    branch: null,
    detached: false,
    upstream: null,
    ahead: 0,
    behind: 0,
    staged: 0,
    unstaged: 0,
    untracked: 0,
    conflicted: 0,
    hasRemote: false,
    remoteUrl: null,
    remotes: [],
    upstreamRemote: null,
    inProgress: false,
    error: null,
  }
  try {
    const [result, remoteResult, inProgress] = await Promise.all([
      runGit(['-C', repo, 'status', '--porcelain=v2', '--branch', '-z'], { timeoutMs: STATUS_TIMEOUT_MS }),
      runGit(['-C', repo, 'remote', '-v'], { timeoutMs: STATUS_TIMEOUT_MS }),
      operationInProgress(repo),
    ])
    if (result.code !== 0) {
      status.error = failureMessage(result, 'git status failed')
      return status
    }
    const parsed = parsePorcelainV2(result.stdout)
    Object.assign(status, {
      branch: parsed.branch,
      detached: parsed.detached,
      upstream: parsed.upstream,
      ahead: parsed.ahead,
      behind: parsed.behind,
      ...countEntries(parsed.entries),
      inProgress,
    })
    if (remoteResult.code === 0) {
      const remotes = parseRemotes(remoteResult.stdout)
      const names = [...remotes.keys()]
      status.remotes = names
      status.hasRemote = names.length > 0
      status.upstreamRemote = remoteOfUpstream(parsed.upstream, names)
      const chosen = status.upstreamRemote ?? (remotes.has('origin') ? 'origin' : names[0])
      status.remoteUrl = chosen === undefined ? null : stripCredentials(remotes.get(chosen) ?? null)
    }
  } catch (error) {
    status.error = messageOf(error)
  }
  return status
}

/**
 * Turn a status into one word. The first rule that matches wins:
 * error → conflict → diverged → behind → dirty → ahead → no-remote → no-upstream → clean.
 * @param {GitStatus} status
 * @returns {string}
 */
export function computeState(status) {
  if (status.error) return 'error'
  if (status.conflicted > 0 || status.inProgress) return 'conflict'
  if (status.ahead > 0 && status.behind > 0) return 'diverged'
  if (status.behind > 0) return 'behind'
  if (status.staged + status.unstaged + status.untracked > 0) return 'dirty'
  if (status.ahead > 0) return 'ahead'
  if (!status.hasRemote) return 'no-remote'
  if (status.branch && !status.upstream) return 'no-upstream'
  return 'clean'
}

/**
 * The most urgent of several states (see SEVERITY); 'none' for an empty list.
 * @param {string[]} states
 */
export function worstState(states) {
  let best = -1
  for (const state of states) {
    const rank = SEVERITY.indexOf(state)
    const effective = rank === -1 ? 0 : rank // an unknown state is treated as an error
    if (best === -1 || effective < best) best = effective
  }
  return best === -1 ? 'none' : SEVERITY[best]
}

/**
 * The changed files of one repository.
 * @param {string} repo
 * @returns {Promise<{ files: Array<{ path: string, index: string, worktree: string, kind: string, origPath?: string }>, truncated: boolean, error: string | null }>}
 */
export async function listChanges(repo) {
  // `--untracked-files=all` lists each new file instead of only its new folder.
  // (The status counts use git's default, which counts a new folder once.)
  const result = await runGit(['-C', repo, 'status', '--porcelain=v2', '-z', '--untracked-files=all'], {
    timeoutMs: STATUS_TIMEOUT_MS,
  })
  if (result.code !== 0) return { files: [], truncated: false, error: failureMessage(result, 'git status failed') }
  const entries = parsePorcelainV2(result.stdout).entries
  const files = entries.slice(0, MAX_CHANGED_FILES).map((entry) => {
    const file = { path: entry.path, index: entry.index, worktree: entry.worktree, kind: entry.kind }
    if (entry.origPath !== undefined) file.origPath = entry.origPath
    return file
  })
  return { files, truncated: entries.length > MAX_CHANGED_FILES, error: null }
}

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

/**
 * @typedef {object} ActionResult
 * @property {boolean} ok
 * @property {string} output - git's own words, trimmed to MAX_ACTION_OUTPUT characters.
 */

/**
 * `git fetch --prune --quiet`.
 * @param {string} repo
 * @returns {Promise<{ ok: boolean, error: string | null }>}
 */
export async function fetchRepo(repo) {
  const result = await runGit(['-C', repo, 'fetch', '--prune', '--quiet'], { timeoutMs: FETCH_TIMEOUT_MS })
  return result.code === 0 ? { ok: true, error: null } : { ok: false, error: failureMessage(result, 'git fetch failed') }
}

/**
 * `git pull --ff-only`: only moves forward; never creates a merge.
 * @param {string} repo
 * @returns {Promise<ActionResult>}
 */
export async function pullRepo(repo) {
  return actionResult(await runGit(['-C', repo, 'pull', '--ff-only'], { timeoutMs: NETWORK_TIMEOUT_MS }), NETWORK_TIMEOUT_MS)
}

/**
 * Stage everything (`git add -A`) and commit it with `message`.
 * The message is passed as one argument, never through a shell.
 * @param {string} repo
 * @param {string} message
 * @returns {Promise<ActionResult>}
 */
export async function commitRepo(repo, message) {
  const add = await runGit(['-C', repo, 'add', '-A'], { timeoutMs: NETWORK_TIMEOUT_MS })
  if (add.code !== 0) return actionResult(add, NETWORK_TIMEOUT_MS)
  return actionResult(await runGit(['-C', repo, 'commit', '-m', message], { timeoutMs: NETWORK_TIMEOUT_MS }), NETWORK_TIMEOUT_MS)
}

/**
 * Push the current branch. Never forces.
 * - With an upstream: plain `git push`.
 * - Without one: `git push -u <origin, or the only remote> <branch>`.
 * - Detached HEAD, no remote, or several remotes without `origin`: refused.
 * @param {string} repo
 * @param {GitStatus} [known] - a fresh status, to avoid reading it again.
 * @returns {Promise<ActionResult>}
 */
export async function pushRepo(repo, known) {
  const status = known ?? (await readRepoStatus(repo))
  if (status.error) return { ok: false, output: status.error }
  if (status.detached || !status.branch) {
    return { ok: false, output: 'HEAD is detached (not on a branch). Check out a branch before pushing.' }
  }
  if (status.upstream) {
    return actionResult(await runGit(['-C', repo, 'push'], { timeoutMs: NETWORK_TIMEOUT_MS }), NETWORK_TIMEOUT_MS)
  }
  if (status.remotes.length === 0) return { ok: false, output: 'This repository has no remote to push to.' }
  const remote = status.remotes.includes('origin') ? 'origin' : status.remotes.length === 1 ? status.remotes[0] : null
  if (remote === null) {
    return {
      ok: false,
      output: `The branch has no upstream and there are several remotes (${status.remotes.join(', ')}) but no "origin". Set an upstream first.`,
    }
  }
  return actionResult(
    await runGit(['-C', repo, 'push', '-u', remote, status.branch], { timeoutMs: NETWORK_TIMEOUT_MS }),
    NETWORK_TIMEOUT_MS,
  )
}

/**
 * Turn a finished git command into `{ ok, output }`.
 * @param {import('./exec.js').GitResult} result
 * @param {number} timeoutMs - only used to word the timeout message.
 * @returns {ActionResult}
 */
function actionResult(result, timeoutMs) {
  const parts = [result.stdout.trim(), result.stderr.trim()].filter((part) => part !== '')
  if (result.spawnError) parts.push(`Could not start git: ${result.spawnError}`)
  if (result.timedOut) parts.push(`git did not finish within ${Math.round(timeoutMs / 1000)} s and was stopped.`)
  let output = parts.join('\n')
  if (output.length > MAX_ACTION_OUTPUT) output = `…${output.slice(output.length - MAX_ACTION_OUTPUT + 1)}`
  return { ok: result.code === 0 && !result.timedOut, output }
}

/**
 * A short, single-line reason for a failed git command.
 * Prefers the `fatal:` / `error:` line git prints.
 * @param {import('./exec.js').GitResult} result
 * @param {string} fallback
 */
export function failureMessage(result, fallback) {
  if (result.spawnError) return `Could not start git: ${result.spawnError}`
  if (result.timedOut) return 'git timed out'
  const lines = `${result.stderr}\n${result.stdout}`
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
  const chosen = lines.find((line) => /^(fatal|error):/i.test(line)) ?? lines[0] ?? fallback
  return chosen.length > 300 ? `${chosen.slice(0, 299)}…` : chosen
}

// ---------------------------------------------------------------------------
// One file's diff (for the right-sidebar Git panel)
// ---------------------------------------------------------------------------

/** Diffs above this many characters are cut, so a huge file cannot flood the page. */
export const MAX_DIFF_CHARS = 200_000
/** New (untracked) files above this size are not shown inline. */
const MAX_NEW_FILE_BYTES = 256 * 1024

/**
 * What changed in one file, as unified diff text.
 * Tracked files: `git diff HEAD -- file` (staged and unstaged together).
 * New files: the whole file, every line marked as added.
 * @param {string} repo - absolute repository root (already validated).
 * @param {string} file - path relative to the repository root (already validated).
 * @returns {Promise<{ diff: string, truncated: boolean, binary: boolean, untracked: boolean, error: string | null }>}
 */
export async function fileDiff(repo, file) {
  const hasHead = (await runGit(['-C', repo, 'rev-parse', '--verify', '--quiet', 'HEAD'], { timeoutMs: STATUS_TIMEOUT_MS })).code === 0
  const base = hasHead ? ['diff', 'HEAD'] : ['diff', '--cached']
  const tracked = await runGit(['-C', repo, ...base, '--no-color', '--no-ext-diff', '--', file], { timeoutMs: STATUS_TIMEOUT_MS })
  if (tracked.code !== 0) return { diff: '', truncated: false, binary: false, untracked: false, error: failureMessage(tracked, 'git diff failed') }
  if (tracked.stdout.trim() !== '') {
    const binary = /^Binary files .* differ$/m.test(tracked.stdout)
    return { ...cut(tracked.stdout), binary, untracked: false, error: null }
  }
  // Nothing tracked changed: maybe a new file git does not know yet.
  const others = await runGit(['-C', repo, 'ls-files', '--others', '--exclude-standard', '-z', '--', file], { timeoutMs: STATUS_TIMEOUT_MS })
  if (others.code === 0 && others.stdout.split('\0').includes(file)) {
    const { readFile, stat } = await import('node:fs/promises')
    const { join } = await import('node:path')
    const full = join(repo, file)
    const info = await stat(full).catch(() => null)
    if (info === null || !info.isFile()) return { diff: '', truncated: false, binary: false, untracked: true, error: null }
    if (info.size > MAX_NEW_FILE_BYTES) return { diff: '', truncated: true, binary: false, untracked: true, error: null }
    const bytes = await readFile(full)
    if (bytes.includes(0)) return { diff: '', truncated: false, binary: true, untracked: true, error: null }
    const lines = bytes.toString('utf8').split('\n')
    if (lines[lines.length - 1] === '') lines.pop()
    const text = `--- /dev/null\n+++ b/${file}\n@@ -0,0 +1,${lines.length} @@\n${lines.map((line) => `+${line}`).join('\n')}\n`
    return { ...cut(text), binary: false, untracked: true, error: null }
  }
  return { diff: '', truncated: false, binary: false, untracked: false, error: null }
}

function cut(text) {
  return text.length > MAX_DIFF_CHARS
    ? { diff: text.slice(0, MAX_DIFF_CHARS), truncated: true }
    : { diff: text, truncated: false }
}
