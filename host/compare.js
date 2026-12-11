/**
 * "This computer vs GitHub": what differs between a repo's local files and the
 * online copy of its main branch. No DSH dependency, so it is tested on its own.
 *
 *  - resolveBase(repo, base)        which commit is "online" (or HEAD), and the merge base
 *  - compareRepo(repo, base)        the files that differ, each tagged local / online / both
 *  - compareDiff(repo, file, opts)  one file as unified diff text (old vs new)
 *  - readFileAt(repo, file, at)     one file's full text, from the local disk or from GitHub
 *  - listAllFiles(repo)             every file, so the browser can draw the whole tree
 *
 * Vocabulary (kept the same in the browser):
 *  - "online"  = the remote-tracking copy of the branch (usually origin/main) as
 *                of the last fetch. It is read from the local object store; no network.
 *  - "local"   = the files on disk now (committed or not).
 *  - side      = who changed a file since the two sides last agreed (the merge base):
 *                'local'  only this computer did,
 *                'online' only GitHub did (an Update brings it in),
 *                'both'   both did.
 *
 * Nothing here throws because git failed; failures come back as `error`.
 */
import { readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { failureMessage, MAX_DIFF_CHARS, parsePorcelainV2 } from './git.js'
import { runGit } from './exec.js'

const T = 15_000
/** Most files `compareRepo` lists. */
export const MAX_COMPARE_FILES = 2000
/** Most paths `listAllFiles` returns. */
export const MAX_TREE_FILES = 8000
/** Files above this many bytes are not shown whole. */
export const MAX_VIEW_BYTES = 512 * 1024
/** New files above this are not line-counted. */
const MAX_COUNT_BYTES = 256 * 1024

/**
 * @typedef {object} CommitInfo
 * @property {string} sha
 * @property {string} short
 * @property {string} subject
 * @property {string} date - ISO 8601 commit date.
 * @property {string} author
 */

/** Run git, return trimmed stdout or null on failure. */
async function out(repo, args) {
  const result = await runGit(['-C', repo, ...args], { timeoutMs: T })
  return result.code === 0 ? result.stdout.trim() : null
}

/** @returns {Promise<CommitInfo | null>} */
async function commitInfo(repo, rev) {
  const text = await out(repo, ['log', '-1', '--format=%H%x1f%h%x1f%s%x1f%cI%x1f%an', rev, '--'])
  if (text === null || text === '') return null
  const [sha, short, subject, date, author] = text.split('\x1f')
  return { sha, short, subject, date, author }
}

/**
 * Which ref is "the online copy" of this repo's main line?
 *  1. the current branch's upstream (origin/main when you are on main);
 *  2. else the remote's default branch (origin/HEAD);
 *  3. else origin/main or origin/master if they exist.
 * @param {string} repo
 * @returns {Promise<{ ref: string, kind: 'upstream' | 'default' } | null>}
 */
export async function findOnlineRef(repo) {
  const upstream = await out(repo, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}'])
  if (upstream !== null && upstream !== '' && (await out(repo, ['rev-parse', '--verify', '--quiet', `${upstream}^{commit}`])) !== null) {
    return { ref: upstream, kind: 'upstream' }
  }
  const remotes = (await out(repo, ['remote'])) ?? ''
  const names = remotes.split('\n').filter((name) => name !== '')
  const remote = names.includes('origin') ? 'origin' : names[0]
  if (remote === undefined) return null
  const head = await out(repo, ['symbolic-ref', '--short', `refs/remotes/${remote}/HEAD`])
  if (head !== null && head !== '') return { ref: head, kind: 'default' }
  for (const branch of ['main', 'master']) {
    const ref = `${remote}/${branch}`
    if ((await out(repo, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`])) !== null) return { ref, kind: 'default' }
  }
  return null
}

/**
 * Decide what the "old side" of a comparison is.
 * @param {string} repo
 * @param {'online' | 'head'} base - 'online': GitHub's copy; 'head': the last local commit (uncommitted changes only).
 * @returns {Promise<{ base: string, ref: string | null, kind: string | null, online: CommitInfo | null, mergeBase: string | null, reason: string | null }>}
 */
export async function resolveBase(repo, base) {
  if (base === 'online') {
    const found = await findOnlineRef(repo)
    if (found === null) return { base, ref: null, kind: null, online: null, mergeBase: null, reason: 'no-online' }
    const online = await commitInfo(repo, found.ref)
    if (online === null) return { base, ref: null, kind: null, online: null, mergeBase: null, reason: 'no-online' }
    const mergeBase = await out(repo, ['merge-base', 'HEAD', found.ref])
    return { base, ref: found.ref, kind: found.kind, online, mergeBase: mergeBase === '' ? null : mergeBase, reason: null }
  }
  const head = await commitInfo(repo, 'HEAD')
  if (head === null) return { base, ref: null, kind: null, online: null, mergeBase: null, reason: 'no-commits' }
  return { base, ref: 'HEAD', kind: null, online: null, mergeBase: head.sha, reason: null }
}

/**
 * Parse `git diff --name-status -z --no-renames` output.
 * @param {string} text
 * @returns {Map<string, string>} path → A | M | D | T
 */
export function parseNameStatus(text) {
  const result = new Map()
  const parts = text.split('\0')
  for (let i = 0; i + 1 < parts.length; i += 2) {
    const status = parts[i]
    const path = parts[i + 1]
    if (status === '' || path === undefined || path === '') continue
    result.set(path, status[0] === 'T' ? 'M' : status[0])
  }
  return result
}

/**
 * Parse `git diff --numstat -z --no-renames` output.
 * @param {string} text
 * @returns {Map<string, { added: number, deleted: number, binary: boolean }>}
 */
export function parseNumstat(text) {
  const result = new Map()
  for (const record of text.split('\0')) {
    if (record === '') continue
    const first = record.indexOf('\t')
    const second = record.indexOf('\t', first + 1)
    if (first === -1 || second === -1) continue
    const a = record.slice(0, first)
    const d = record.slice(first + 1, second)
    const path = record.slice(second + 1)
    const binary = a === '-' || d === '-'
    result.set(path, { added: binary ? 0 : Number(a), deleted: binary ? 0 : Number(d), binary })
  }
  return result
}

async function listUntracked(repo) {
  const result = await runGit(['-C', repo, 'ls-files', '--others', '--exclude-standard', '-z'], { timeoutMs: T })
  return result.code === 0 ? result.stdout.split('\0').filter((path) => path !== '') : []
}

async function countLines(repo, file) {
  try {
    const info = await stat(join(repo, file))
    if (!info.isFile() || info.size > MAX_COUNT_BYTES) return { added: 0, deleted: 0, binary: false }
    const bytes = await readFile(join(repo, file))
    if (bytes.includes(0)) return { added: 0, deleted: 0, binary: true }
    const text = bytes.toString('utf8')
    if (text === '') return { added: 0, deleted: 0, binary: false }
    return { added: text.split('\n').length - (text.endsWith('\n') ? 1 : 0), deleted: 0, binary: false }
  } catch {
    return { added: 0, deleted: 0, binary: false }
  }
}

/**
 * @typedef {object} CompareFile
 * @property {string} path
 * @property {'A'|'M'|'D'} status - from the side that changed it: A = new, M = changed, D = removed.
 * @property {'local'|'online'|'both'} side - who changed it (see the file header).
 * @property {boolean} uncommitted - the change is not committed yet (only on this computer).
 * @property {number} added - lines added by `side`'s change.
 * @property {number} deleted - lines removed by `side`'s change.
 * @property {boolean} binary
 */

/**
 * The files that differ between the old side (GitHub's copy, or HEAD) and the files on disk.
 * @param {string} repo
 * @param {'online' | 'head'} base
 */
export async function compareRepo(repo, base) {
  const resolved = await resolveBase(repo, base)
  const local = await commitInfo(repo, 'HEAD')
  const branch = await out(repo, ['symbolic-ref', '--short', '-q', 'HEAD'])
  const empty = (error) => ({ ...shape(resolved, local, branch), files: [], truncated: false, error })
  if (resolved.ref === null) return empty(null)

  // Which paths differ from the old side, as the files on disk are now.
  const diffNames = await runGit(['-C', repo, 'diff', '--name-status', '-z', '--no-renames', '--no-ext-diff', resolved.ref, '--'], { timeoutMs: T })
  if (diffNames.code !== 0) return empty(failureMessage(diffNames, 'git diff failed'))
  const current = parseNameStatus(diffNames.stdout) // old side → disk
  const untracked = await listUntracked(repo)
  for (const path of untracked) current.set(path, current.get(path) === 'D' ? 'M' : 'A')

  // Who changed what since the two sides last agreed.
  let localSet = null
  let onlineSet = null
  if (base === 'online' && resolved.mergeBase !== null) {
    const [l, o] = await Promise.all([
      runGit(['-C', repo, 'diff', '--name-status', '-z', '--no-renames', '--no-ext-diff', resolved.mergeBase, '--'], { timeoutMs: T }),
      runGit(['-C', repo, 'diff', '--name-status', '-z', '--no-renames', '--no-ext-diff', resolved.mergeBase, resolved.ref, '--'], { timeoutMs: T }),
    ])
    localSet = l.code === 0 ? new Set([...parseNameStatus(l.stdout).keys(), ...untracked]) : null
    onlineSet = o.code === 0 ? new Set(parseNameStatus(o.stdout).keys()) : null
  }

  // Which of those are not committed yet.
  const statusResult = await runGit(['-C', repo, 'status', '--porcelain=v2', '-z', '--untracked-files=all'], { timeoutMs: T })
  const dirty = new Set(statusResult.code === 0 ? parsePorcelainV2(statusResult.stdout).entries.map((entry) => entry.path) : [])

  const numstat = await runGit(['-C', repo, 'diff', '--numstat', '-z', '--no-renames', '--no-ext-diff', resolved.ref, '--'], { timeoutMs: T })
  const counts = numstat.code === 0 ? parseNumstat(numstat.stdout) : new Map()

  const files = []
  const paths = [...current.keys()].sort((a, b) => a.localeCompare(b))
  for (const path of paths.slice(0, MAX_COMPARE_FILES)) {
    const status = current.get(path)
    const inLocal = localSet === null ? true : localSet.has(path)
    const inOnline = onlineSet === null ? false : onlineSet.has(path)
    const side = base !== 'online' ? 'local' : inLocal && inOnline ? 'both' : inOnline ? 'online' : 'local'
    let count = counts.get(path) ?? { added: 0, deleted: 0, binary: false }
    if (untracked.includes(path) && !counts.has(path)) count = await countLines(repo, path)
    // For a file only GitHub changed, report GitHub's change: the view is flipped.
    const flipped = side === 'online'
    files.push({
      path,
      status: flipped ? (status === 'A' ? 'D' : status === 'D' ? 'A' : 'M') : status,
      side,
      uncommitted: dirty.has(path),
      added: flipped ? count.deleted : count.added,
      deleted: flipped ? count.added : count.deleted,
      binary: count.binary,
    })
  }
  return { ...shape(resolved, local, branch), files, truncated: paths.length > MAX_COMPARE_FILES, error: null }
}

async function aheadBehind(repo, ref) {
  const text = await out(repo, ['rev-list', '--left-right', '--count', `HEAD...${ref}`])
  if (text === null) return { ahead: 0, behind: 0 }
  const [ahead, behind] = text.split(/\s+/).map(Number)
  return { ahead: ahead || 0, behind: behind || 0 }
}

function shape(resolved, local, branch) {
  return {
    base: resolved.base,
    ref: resolved.ref,
    kind: resolved.kind,
    reason: resolved.reason,
    online: resolved.online,
    local,
    branch,
    mergeBase: resolved.mergeBase,
  }
}

/**
 * compareRepo plus how many commits each side has the other does not.
 * @param {string} repo
 * @param {'online' | 'head'} base
 */
export async function compareWithCounts(repo, base) {
  const result = await compareRepo(repo, base)
  const counts = base === 'online' && result.ref !== null ? await aheadBehind(repo, result.ref) : { ahead: 0, behind: 0 }
  return { ...result, ...counts }
}

/**
 * One file's change as unified diff text.
 *
 *  view 'local'    old = the old side (GitHub's copy, or HEAD), new = the file on disk
 *  view 'incoming' old = what you both had, new = GitHub's copy (what an Update would bring)
 *
 * @param {string} repo
 * @param {string} file - repo-relative, already validated.
 * @param {{ base: 'online' | 'head', view?: 'local' | 'incoming', full?: boolean }} options
 * @returns {Promise<{ diff: string, truncated: boolean, binary: boolean, untracked: boolean, oldRef: string | null, error: string | null }>}
 */
export async function compareDiff(repo, file, options) {
  const resolved = await resolveBase(repo, options.base)
  const blank = { diff: '', truncated: false, binary: false, untracked: false, oldRef: resolved.ref }
  if (resolved.ref === null) return { ...blank, error: null }
  const context = options.full === true ? '-U100000' : '-U3'
  const flags = ['--no-color', '--no-ext-diff', '--no-renames', context]
  let args
  if (options.view === 'incoming' && resolved.mergeBase !== null) {
    args = ['diff', ...flags, resolved.mergeBase, resolved.ref, '--', file]
  } else {
    args = ['diff', ...flags, resolved.ref, '--', file]
  }
  const result = await runGit(['-C', repo, ...args], { timeoutMs: T })
  if (result.code !== 0) return { ...blank, error: failureMessage(result, 'git diff failed') }
  if (result.stdout.trim() !== '') {
    const binary = /^Binary files .* differ$/m.test(result.stdout)
    return { ...cut(result.stdout), binary, untracked: false, oldRef: resolved.ref, error: null }
  }
  if (options.view !== 'incoming') {
    // A new file git does not track yet: every line is an addition.
    const untracked = await listUntracked(repo)
    if (untracked.includes(file)) {
      const info = await stat(join(repo, file)).catch(() => null)
      if (info !== null && info.isFile()) {
        if (info.size > MAX_COUNT_BYTES) return { ...blank, truncated: true, untracked: true, error: null }
        const bytes = await readFile(join(repo, file))
        if (bytes.includes(0)) return { ...blank, binary: true, untracked: true, error: null }
        const lines = bytes.toString('utf8').split('\n')
        if (lines[lines.length - 1] === '') lines.pop()
        const text = `--- /dev/null\n+++ b/${file}\n@@ -0,0 +1,${lines.length} @@\n${lines.map((line) => `+${line}`).join('\n')}\n`
        return { ...cut(text), binary: false, untracked: true, oldRef: resolved.ref, error: null }
      }
    }
  }
  return { ...blank, error: null }
}

function cut(text) {
  return text.length > MAX_DIFF_CHARS ? { diff: text.slice(0, MAX_DIFF_CHARS), truncated: true } : { diff: text, truncated: false }
}

/**
 * One file's whole text.
 * @param {string} repo
 * @param {string} file - repo-relative, already validated.
 * @param {'local' | 'online'} at - 'local': the file on disk; 'online': GitHub's copy (read-only).
 * @returns {Promise<{ at: string, ref: string | null, exists: boolean, content: string, truncated: boolean, binary: boolean, size: number, error: string | null }>}
 */
export async function readFileAt(repo, file, at) {
  const blank = { at, ref: null, exists: false, content: '', truncated: false, binary: false, size: 0, error: null }
  if (at === 'online') {
    const found = await findOnlineRef(repo)
    if (found === null) return { ...blank, error: 'This repository has no online copy to read.' }
    const result = await runGit(['-C', repo, 'cat-file', '-s', `${found.ref}:${file}`], { timeoutMs: T })
    if (result.code !== 0) return { ...blank, ref: found.ref }
    const size = Number(result.stdout.trim())
    if (size > MAX_VIEW_BYTES) return { ...blank, ref: found.ref, exists: true, truncated: true, size }
    const blob = await runGit(['-C', repo, 'show', `${found.ref}:${file}`], { timeoutMs: T })
    if (blob.code !== 0) return { ...blank, ref: found.ref, error: failureMessage(blob, 'git show failed') }
    if (blob.stdout.includes('\0')) return { ...blank, ref: found.ref, exists: true, binary: true, size }
    return { at, ref: found.ref, exists: true, content: blob.stdout, truncated: false, binary: false, size, error: null }
  }
  const info = await stat(join(repo, file)).catch(() => null)
  if (info === null || !info.isFile()) return blank
  if (info.size > MAX_VIEW_BYTES) return { ...blank, exists: true, truncated: true, size: info.size }
  const bytes = await readFile(join(repo, file))
  if (bytes.includes(0)) return { ...blank, exists: true, binary: true, size: info.size }
  return { at, ref: null, exists: true, content: bytes.toString('utf8'), truncated: false, binary: false, size: info.size, error: null }
}

/**
 * Every file the browser may show in the "all files" tree: tracked files plus
 * new ones git does not ignore.
 * @param {string} repo
 * @returns {Promise<{ paths: string[], truncated: boolean, error: string | null }>}
 */
export async function listAllFiles(repo) {
  const result = await runGit(['-C', repo, 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], { timeoutMs: T })
  if (result.code !== 0) return { paths: [], truncated: false, error: failureMessage(result, 'git ls-files failed') }
  const all = [...new Set(result.stdout.split('\0').filter((path) => path !== ''))].sort((a, b) => a.localeCompare(b))
  return { paths: all.slice(0, MAX_TREE_FILES), truncated: all.length > MAX_TREE_FILES, error: null }
}
