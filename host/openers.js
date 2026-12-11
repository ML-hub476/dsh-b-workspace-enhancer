/**
 * Open a repo folder or file in another app on this computer.
 *
 *   listApps()                    which apps can be offered here
 *   openIn(app, path, { reveal }) start one; never through a shell
 *
 * Apps: 'finder' (the file manager), 'vscode', 'cursor', 'terminal', 'default'
 * (whatever the system opens that file with). macOS is the tested platform;
 * Windows and Linux get the closest plain command.
 *
 * The caller must already have checked that `path` is inside a discovered repo.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

/** macOS app bundles to look for. */
const MAC_APPS = {
  vscode: ['Visual Studio Code'],
  cursor: ['Cursor'],
  terminal: ['Utilities/Terminal', 'Terminal'],
}

function macInstalled(names) {
  const roots = ['/Applications', join(homedir(), 'Applications'), '/System/Applications']
  for (const root of roots) for (const name of names) if (existsSync(join(root, `${name}.app`))) return name.split('/').pop()
  return null
}

/**
 * @param {NodeJS.Platform} [platform]
 * @returns {Array<{ id: string, label: string }>}
 */
export function listApps(platform = process.platform) {
  const apps = [{ id: 'finder', label: platform === 'darwin' ? 'Finder' : platform === 'win32' ? 'File Explorer' : 'File manager' }]
  if (platform === 'darwin') {
    if (macInstalled(MAC_APPS.vscode)) apps.push({ id: 'vscode', label: 'VS Code' })
    if (macInstalled(MAC_APPS.cursor)) apps.push({ id: 'cursor', label: 'Cursor' })
    apps.push({ id: 'terminal', label: 'Terminal' })
  } else {
    apps.push({ id: 'vscode', label: 'VS Code' })
  }
  apps.push({ id: 'default', label: 'Default app' })
  return apps
}

/** The command line for one app, or null when this platform cannot do it. */
export function commandFor(app, path, { reveal = false, isDirectory = false } = {}, platform = process.platform) {
  if (platform === 'darwin') {
    if (app === 'finder') return { command: 'open', args: reveal && !isDirectory ? ['-R', path] : [path] }
    if (app === 'default') return { command: 'open', args: [path] }
    if (app === 'terminal') return { command: 'open', args: ['-a', macInstalled(MAC_APPS.terminal) ?? 'Terminal', isDirectory ? path : join(path, '..')] }
    if (app === 'vscode' || app === 'cursor') {
      const name = macInstalled(MAC_APPS[app])
      return name === null ? null : { command: 'open', args: ['-a', name, path] }
    }
    return null
  }
  if (platform === 'win32') {
    if (app === 'finder') return { command: 'explorer.exe', args: reveal && !isDirectory ? [`/select,${path}`] : [path] }
    if (app === 'default') return { command: 'explorer.exe', args: [path] }
    if (app === 'vscode') return { command: 'code.cmd', args: [path] }
    return null
  }
  if (app === 'finder' || app === 'default') return { command: 'xdg-open', args: [isDirectory ? path : join(path, '..')] }
  if (app === 'vscode') return { command: 'code', args: [path] }
  return null
}

/**
 * Start the app and wait briefly for it to say whether it could start.
 * @param {string} app
 * @param {string} path - absolute, validated.
 * @param {{ reveal?: boolean, isDirectory?: boolean }} [options]
 * @returns {Promise<{ ok: boolean, output: string }>}
 */
export function openIn(app, path, options = {}) {
  const spec = commandFor(app, path, options)
  if (spec === null) return Promise.resolve({ ok: false, output: `“${app}” is not available on this computer.` })
  return new Promise((resolve) => {
    let child
    let stderr = ''
    let done = false
    const finish = (value) => {
      if (done) return
      done = true
      resolve(value)
    }
    try {
      child = spawn(spec.command, spec.args, { stdio: ['ignore', 'ignore', 'pipe'], detached: true })
    } catch (error) {
      return finish({ ok: false, output: error instanceof Error ? error.message : String(error) })
    }
    child.stderr?.on('data', (chunk) => { stderr = (stderr + chunk.toString()).slice(-500) })
    child.on('error', (error) => finish({ ok: false, output: `Could not start ${spec.command}: ${error.message}` }))
    child.on('close', (code) => finish(code === 0 ? { ok: true, output: '' } : { ok: false, output: stderr.trim() || `${spec.command} exited with code ${code}` }))
    // Apps such as VS Code's CLI can stay running: after 4 s call it a success.
    const timer = setTimeout(() => { child.unref(); finish({ ok: true, output: '' }) }, 4000)
    timer.unref?.()
  })
}
