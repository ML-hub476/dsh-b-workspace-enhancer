/**
 * Run git safely.
 *
 * Every git command in this plugin goes through `runGit`. It:
 *  - starts git directly with an argument array (never through a shell, so a
 *    commit message or path can never be read as shell syntax);
 *  - turns off every interactive prompt (`GIT_TERMINAL_PROMPT=0`) and forces
 *    English output (`LC_ALL=C`) so the plugin can read it;
 *  - kills git (and the helpers it started, such as ssh) when it runs too long;
 *  - stops collecting output after 2 MiB so a huge answer cannot fill memory.
 *
 * It never throws for a git failure: the caller reads `code`, `stdout`,
 * `stderr`, and `timedOut` from the result instead.
 */
import { spawn } from 'node:child_process'

/** The largest amount of stdout (and, separately, stderr) kept per command. */
export const MAX_OUTPUT_BYTES = 2 * 1024 * 1024

/** Child processes still running, so `killAll` can stop them on unload. */
const running = new Set()

/** Which git executable to start. `setGitExecutable` can change it. */
let gitExecutable = 'git'

/**
 * Choose the git program to run (for example `/usr/bin/git`).
 * @param {string | undefined} path - an executable path or name; empty keeps the current one.
 */
export function setGitExecutable(path) {
  if (typeof path === 'string' && path.trim() !== '') gitExecutable = path.trim()
}

/**
 * @typedef {object} GitResult
 * @property {number | null} code - git's exit code; null when it was killed or never started.
 * @property {string} stdout - what git printed on standard output.
 * @property {string} stderr - what git printed on standard error.
 * @property {boolean} timedOut - true when the time limit stopped it.
 * @property {string | null} spawnError - why git could not start at all, if it could not.
 */

/**
 * Run one git command and collect its output.
 * @param {string[]} args - git arguments, e.g. `['-C', repo, 'status']`.
 * @param {{ timeoutMs?: number, cwd?: string }} [options]
 * @returns {Promise<GitResult>}
 */
export function runGit(args, options = {}) {
  const timeoutMs = options.timeoutMs ?? 15_000
  return new Promise((resolve) => {
    let child
    try {
      child = spawn(gitExecutable, args, {
        cwd: options.cwd,
        env: {
          ...process.env,
          GIT_TERMINAL_PROMPT: '0',
          GIT_OPTIONAL_LOCKS: '0',
          LC_ALL: 'C',
        },
        stdio: ['ignore', 'pipe', 'pipe'],
        // Its own process group lets a timeout kill git *and* its helpers.
        detached: process.platform !== 'win32',
        windowsHide: true,
        shell: false,
      })
    } catch (error) {
      resolve({ code: null, stdout: '', stderr: '', timedOut: false, spawnError: messageOf(error) })
      return
    }
    running.add(child)
    const out = collector()
    const err = collector()
    child.stdout.on('data', out.push)
    child.stderr.on('data', err.push)
    let timedOut = false
    let settled = false
    let hardKill
    const timer = setTimeout(() => {
      timedOut = true
      killTree(child, 'SIGTERM')
      hardKill = setTimeout(() => killTree(child, 'SIGKILL'), 2_000)
    }, timeoutMs)

    const finish = (code, spawnError) => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      clearTimeout(hardKill)
      running.delete(child)
      resolve({ code, stdout: out.text(), stderr: err.text(), timedOut, spawnError })
    }
    child.on('error', (error) => finish(null, messageOf(error)))
    child.on('close', (code) => finish(code, null))
  })
}

/** Stop every git command this module started (used when the plugin unloads). */
export function killAll() {
  for (const child of running) killTree(child, 'SIGKILL')
  running.clear()
}

/**
 * Send a signal to a child and, on macOS/Linux, to its whole process group.
 * @param {import('node:child_process').ChildProcess} child
 * @param {NodeJS.Signals} signal
 */
function killTree(child, signal) {
  if (child.exitCode !== null || child.signalCode !== null) return
  try {
    if (process.platform !== 'win32' && typeof child.pid === 'number') process.kill(-child.pid, signal)
    else child.kill(signal)
  } catch {
    try {
      child.kill(signal)
    } catch {
      /* already gone */
    }
  }
}

/** Collect a stream's bytes up to MAX_OUTPUT_BYTES. */
function collector() {
  const chunks = []
  let size = 0
  return {
    push: (chunk) => {
      if (size >= MAX_OUTPUT_BYTES) return
      const room = MAX_OUTPUT_BYTES - size
      const piece = chunk.length > room ? chunk.subarray(0, room) : chunk
      chunks.push(piece)
      size += piece.length
    },
    text: () => Buffer.concat(chunks).toString('utf8'),
  }
}

/** @returns {string} a readable message for any thrown value. */
export function messageOf(error) {
  if (error instanceof Error && error.message.length > 0) return error.message
  return String(error)
}
