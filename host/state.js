/**
 * The enhancer's saved UI layout (folders, which workspace sits in which
 * folder, which folders are open), kept in one JSON file.
 *
 *  - defaultState()          the empty layout
 *  - sanitizeState(value)    keep only well-formed parts of any input
 *  - createStateStore(file)  read() / write(value), writes are atomic and in order
 */
import { randomBytes } from 'node:crypto'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

export const MAX_FOLDERS = 500
const MAX_MAP_ENTRIES = 10_000
const MAX_TEXT = 1000

/** Where the layout is saved when the config does not say otherwise. */
export const DEFAULT_STATE_FILE = join(homedir(), '.dsh', 'b-workspace-enhancer', 'state.json')

/**
 * Where the layout lived before this plugin was renamed from "Workspace Organizer".
 * It is read once, when the new file does not exist yet, so nobody loses their folders;
 * the next save writes the new file. The old file is never changed or deleted.
 */
export const LEGACY_STATE_FILE = join(homedir(), '.dsh', 'b-workspace-organizer', 'state.json')

/** @returns {{ version: 1, folders: any[], placement: Record<string,string>, folderExpanded: Record<string,boolean>, sectionCollapsed: boolean, levelOrder: Record<string,string[]> }} */
export function defaultState() {
  return { version: 1, folders: [], placement: {}, folderExpanded: {}, sectionCollapsed: false, levelOrder: {} }
}

/**
 * Expand a leading `~` and make the path absolute.
 * @param {unknown} path
 */
export function resolveStateFile(path) {
  if (typeof path !== 'string' || path.trim() === '') return DEFAULT_STATE_FILE
  const text = path.trim()
  if (text === '~') return homedir()
  if (text.startsWith('~/')) return join(homedir(), text.slice(2))
  return resolve(text)
}

/**
 * Keep only the well-formed parts of a layout; drop everything else.
 * - folders: `{ id, name, parentId, order }`, at most 500, unique ids; a
 *   parent that does not exist (or would make a loop) becomes null.
 * - placement: workspace id → folder id (strings only).
 * - folderExpanded: folder id → true/false.
 * - sectionCollapsed: true/false.
 * - levelOrder: level key → list of row ids (the manual order of that level).
 * @param {unknown} value
 */
export function sanitizeState(value) {
  const state = defaultState()
  if (!isObject(value)) return state

  if (Array.isArray(value.folders)) {
    const ids = new Set()
    for (const folder of value.folders) {
      if (state.folders.length >= MAX_FOLDERS) break
      if (!isObject(folder)) continue
      if (typeof folder.id !== 'string' || folder.id === '' || folder.id.length > MAX_TEXT || ids.has(folder.id)) continue
      if (typeof folder.name !== 'string' || folder.name.length > MAX_TEXT) continue
      ids.add(folder.id)
      state.folders.push({
        id: folder.id,
        name: folder.name,
        parentId: typeof folder.parentId === 'string' ? folder.parentId : null,
        order: typeof folder.order === 'number' && Number.isFinite(folder.order) ? folder.order : state.folders.length,
      })
    }
    const byId = new Map(state.folders.map((folder) => [folder.id, folder]))
    for (const folder of state.folders) {
      if (folder.parentId !== null && !byId.has(folder.parentId)) folder.parentId = null
    }
    // Break parent loops (a folder inside itself, directly or through others).
    for (const folder of state.folders) {
      const seen = new Set([folder.id])
      let parent = folder.parentId
      while (parent !== null) {
        if (seen.has(parent)) {
          folder.parentId = null
          break
        }
        seen.add(parent)
        parent = byId.get(parent)?.parentId ?? null
      }
    }
  }

  if (isObject(value.placement)) {
    for (const [key, target] of Object.entries(value.placement).slice(0, MAX_MAP_ENTRIES)) {
      if (typeof target === 'string' && key.length <= MAX_TEXT && target.length <= MAX_TEXT) state.placement[key] = target
    }
  }
  if (isObject(value.folderExpanded)) {
    for (const [key, open] of Object.entries(value.folderExpanded).slice(0, MAX_MAP_ENTRIES)) {
      if (typeof open === 'boolean' && key.length <= MAX_TEXT) state.folderExpanded[key] = open
    }
  }
  if (typeof value.sectionCollapsed === 'boolean') state.sectionCollapsed = value.sectionCollapsed
  if (isObject(value.levelOrder)) {
    for (const [level, order] of Object.entries(value.levelOrder).slice(0, MAX_MAP_ENTRIES)) {
      if (level.length > MAX_TEXT || !Array.isArray(order)) continue
      state.levelOrder[level] = order.filter((id) => typeof id === 'string' && id.length <= MAX_TEXT).slice(0, MAX_MAP_ENTRIES)
    }
  }
  return state
}

/**
 * A small store for the layout file.
 * @param {string} file - absolute path of the JSON file.
 */
export function createStateStore(file) {
  let queue = Promise.resolve()
  return {
    file,
    /** Read the saved layout; a missing or broken file gives the default layout. */
    async read() {
      await queue.catch(() => {})
      try {
        return sanitizeState(JSON.parse(await readFile(file, 'utf8')))
      } catch {
        if (file !== DEFAULT_STATE_FILE) return defaultState()
        try {
          return sanitizeState(JSON.parse(await readFile(LEGACY_STATE_FILE, 'utf8')))
        } catch {
          return defaultState()
        }
      }
    },
    /**
     * Save a layout atomically: write a temporary file next to it, then rename.
     * Writes run one after another, in the order they were asked for.
     * @returns {Promise<ReturnType<typeof defaultState>>} the layout actually saved.
     */
    write(value) {
      const state = sanitizeState(value)
      const run = async () => {
        await mkdir(dirname(file), { recursive: true })
        const temp = `${file}.${process.pid}.${randomBytes(4).toString('hex')}.tmp`
        try {
          await writeFile(temp, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
          await rename(temp, file)
        } catch (error) {
          await unlink(temp).catch(() => {})
          throw error
        }
        return state
      }
      const next = queue.then(run, run)
      queue = next.catch(() => {})
      return next
    },
  }
}

/** @returns {value is Record<string, any>} true for a plain (non-array) object. */
function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
