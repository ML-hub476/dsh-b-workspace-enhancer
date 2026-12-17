/**
 * The enhancer's own state, kept outside the shipped workspace store:
 *  - folders and which Workspace sits in which folder (saved on the Host, so
 *    every browser window sees the same layout; cached in localStorage so the
 *    first paint does not wait for the network);
 *  - the git status of every Workspace (polled from the Host);
 *  - which dialog is open.
 *
 * Every store is a tiny "observable": `get()` returns an immutable snapshot and
 * `subscribe()` tells React when it changed. Components read them with
 * `useSyncExternalStore`, so a change re-renders only what reads it.
 */
import { useSyncExternalStore } from 'react'
import { api, type Folder, type PluginUpdateOutcome, type PluginUpdatesPayload, type EnhancerState, type RepoStatus, type StatusPayload, type WorkspaceGit } from './api.ts'

/* ------------------------------------------------------------------ */
/* A minimal observable                                                */
/* ------------------------------------------------------------------ */

export interface Observable<T> {
  get(): T
  set(next: T): void
  subscribe(listener: () => void): () => void
}

export function observable<T>(initial: T): Observable<T> {
  let value = initial
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next) {
      if (Object.is(next, value)) return
      value = next
      for (const listener of [...listeners]) listener()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => { listeners.delete(listener) }
    },
  }
}

export function useObservable<T>(source: Observable<T>): T {
  return useSyncExternalStore(source.subscribe, source.get, source.get)
}

/* ------------------------------------------------------------------ */
/* Folder layout                                                       */
/* ------------------------------------------------------------------ */

const CACHE_KEY = 'b-dsh-workspace-enhancer.state.v1'
/** The key used before the plugin was renamed from "Workspace Organizer"; read only when the new one is empty. */
const LEGACY_CACHE_KEY = 'b-dsh-workspace-organizer.state.v1'
const EMPTY: EnhancerState = { version: 1, folders: [], placement: {}, folderExpanded: {}, sectionCollapsed: false, levelOrder: {} }

function sanitize(raw: unknown): EnhancerState {
  if (typeof raw !== 'object' || raw === null) return EMPTY
  const input = raw as Partial<EnhancerState>
  const folders = Array.isArray(input.folders)
    ? input.folders.filter((f): f is Folder => typeof f === 'object' && f !== null
      && typeof f.id === 'string' && typeof f.name === 'string'
      && (f.parentId === null || typeof f.parentId === 'string') && typeof f.order === 'number')
    : []
  const ids = new Set(folders.map(f => f.id))
  // A folder whose parent vanished moves to the top level instead of disappearing.
  const repaired = folders.map(f => (f.parentId !== null && !ids.has(f.parentId) ? { ...f, parentId: null } : f))
  const placement: Record<string, string> = {}
  if (typeof input.placement === 'object' && input.placement !== null) {
    for (const [workspaceId, folderId] of Object.entries(input.placement)) {
      if (typeof folderId === 'string' && ids.has(folderId)) placement[workspaceId] = folderId
    }
  }
  const folderExpanded: Record<string, boolean> = {}
  if (typeof input.folderExpanded === 'object' && input.folderExpanded !== null) {
    for (const [id, open] of Object.entries(input.folderExpanded)) {
      if (typeof open === 'boolean' && ids.has(id)) folderExpanded[id] = open
    }
  }
  const levelOrder: Record<string, string[]> = {}
  if (typeof input.levelOrder === 'object' && input.levelOrder !== null) {
    for (const [level, order] of Object.entries(input.levelOrder)) {
      if (Array.isArray(order)) levelOrder[level] = order.filter((id): id is string => typeof id === 'string')
    }
  }
  return { version: 1, folders: repaired, placement, folderExpanded, sectionCollapsed: input.sectionCollapsed === true, levelOrder }
}

function readCache(): EnhancerState {
  try {
    const raw = (globalThis.localStorage?.getItem(CACHE_KEY) ?? globalThis.localStorage?.getItem(LEGACY_CACHE_KEY))
    return raw == null ? EMPTY : sanitize(JSON.parse(raw))
  } catch {
    return EMPTY
  }
}

export const layout = observable<EnhancerState>(readCache())

let saveTimer: ReturnType<typeof setTimeout> | undefined
let hostAvailable = true

/** Replace the layout, cache it, and save it on the Host shortly after. */
function commit(next: EnhancerState): void {
  const clean = sanitize(next)
  layout.set(clean)
  try { globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(clean)) } catch { /* storage full or blocked */ }
  if (!hostAvailable) return
  if (saveTimer !== undefined) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = undefined
    api.writeState(layout.get()).catch((error: unknown) => {
      console.warn('[b-dsh-workspace-enhancer] could not save the folder layout on the Host', error)
    })
  }, 400)
}

/** Load the Host copy once; it wins over the local cache. */
export async function loadLayout(): Promise<void> {
  try {
    const state = await api.readState()
    const clean = sanitize(state)
    layout.set(clean)
    try { globalThis.localStorage?.setItem(CACHE_KEY, JSON.stringify(clean)) } catch { /* ignore */ }
    hostAvailable = true
  } catch (error) {
    hostAvailable = false
    console.warn('[b-dsh-workspace-enhancer] Host layout unavailable; using this browser\'s copy', error)
  }
}

export function flushLayout(): void {
  if (saveTimer === undefined) return
  clearTimeout(saveTimer)
  saveTimer = undefined
  api.writeState(layout.get()).catch(() => { /* best effort while unloading */ })
}

function newId(): string {
  return `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

/** All folder ids below `id` (not including it). */
export function descendantsOf(state: EnhancerState, id: string): Set<string> {
  const out = new Set<string>()
  const walk = (parent: string): void => {
    for (const folder of state.folders) {
      if (folder.parentId === parent && !out.has(folder.id)) {
        out.add(folder.id)
        walk(folder.id)
      }
    }
  }
  walk(id)
  return out
}

/** Folders under one parent, in display order. */
export function childFolders(state: EnhancerState, parentId: string | null): Folder[] {
  return state.folders
    .filter(folder => folder.parentId === parentId)
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
}

/** "Research / Protein design" style label for menus. */
export function folderPath(state: EnhancerState, id: string): string {
  const names: string[] = []
  const byId = new Map(state.folders.map(f => [f.id, f]))
  for (let folder = byId.get(id); folder !== undefined; folder = folder.parentId === null ? undefined : byId.get(folder.parentId)) {
    names.unshift(folder.name)
    if (names.length > 32) break
  }
  return names.join(' / ')
}

export const folders = {
  create(name: string, parentId: string | null, placeWorkspaceId?: string): string {
    const state = layout.get()
    const id = newId()
    const siblings = childFolders(state, parentId)
    const order = siblings.length === 0 ? 0 : Math.max(...siblings.map(f => f.order)) + 1
    const placement = placeWorkspaceId === undefined ? state.placement : { ...state.placement, [placeWorkspaceId]: id }
    const folderExpanded = parentId === null ? state.folderExpanded : { ...state.folderExpanded, [parentId]: true }
    commit({ ...state, folders: [...state.folders, { id, name: name.trim(), parentId, order }], placement, folderExpanded })
    return id
  },
  rename(id: string, name: string): void {
    const state = layout.get()
    commit({ ...state, folders: state.folders.map(f => (f.id === id ? { ...f, name: name.trim() } : f)) })
  },
  /** Delete one folder; its subfolders and Workspaces move up to its parent. */
  remove(id: string): void {
    const state = layout.get()
    const target = state.folders.find(f => f.id === id)
    if (target === undefined) return
    const parent = target.parentId
    const nextFolders = state.folders
      .filter(f => f.id !== id)
      .map(f => (f.parentId === id ? { ...f, parentId: parent } : f))
    const placement: Record<string, string> = {}
    for (const [workspaceId, folderId] of Object.entries(state.placement)) {
      if (folderId !== id) placement[workspaceId] = folderId
      else if (parent !== null) placement[workspaceId] = parent
    }
    const { [id]: _dropped, ...folderExpanded } = state.folderExpanded
    commit({ ...state, folders: nextFolders, placement, folderExpanded })
  },
  /** Move a folder under another (null = top level); refuses to create a loop. */
  move(id: string, parentId: string | null): void {
    const state = layout.get()
    if (parentId === id || (parentId !== null && descendantsOf(state, id).has(parentId))) return
    const siblings = childFolders(state, parentId).filter(f => f.id !== id)
    const order = siblings.length === 0 ? 0 : Math.max(...siblings.map(f => f.order)) + 1
    commit({ ...state, folders: state.folders.map(f => (f.id === id ? { ...f, parentId, order } : f)) })
  },
  place(workspaceId: string, folderId: string | null): void {
    const state = layout.get()
    const placement = { ...state.placement }
    if (folderId === null) delete placement[workspaceId]
    else placement[workspaceId] = folderId
    const folderExpanded = folderId === null ? state.folderExpanded : { ...state.folderExpanded, [folderId]: true }
    commit({ ...state, placement, folderExpanded })
  },
  setExpanded(id: string, expanded: boolean): void {
    const state = layout.get()
    commit({ ...state, folderExpanded: { ...state.folderExpanded, [id]: expanded } })
  },
  setSectionCollapsed(collapsed: boolean): void {
    commit({ ...layout.get(), sectionCollapsed: collapsed })
  },
  /** Save the manual order of some levels, leaving the others as they are. */
  setLevelOrders(orders: Readonly<Record<string, readonly string[]>>): void {
    const state = layout.get()
    commit({ ...state, levelOrder: { ...state.levelOrder, ...Object.fromEntries(Object.entries(orders).map(([level, ids]) => [level, [...ids]])) } })
  },
  /** Forget every manual order (Order by went back to Last updated). */
  clearLevelOrders(): void {
    const state = layout.get()
    if (Object.keys(state.levelOrder).length > 0) commit({ ...state, levelOrder: {} })
  },
}

/* ------------------------------------------------------------------ */
/* Row order: what the list shows now, for the Move up / Move down menus */
/* ------------------------------------------------------------------ */

/**
 * The list reports here, every time it draws, the order of each level and which level each row is in,
 * so a menu can move a row one place without knowing how the list ordered it.
 */
export const levelBridge: {
  shown: Record<string, string[]>
  levelOf: Map<string, string>
  orderBy: 'updated' | 'manual'
  /** Select Manual order (keeping the session orders on screen). */
  toManual: () => void
} = { shown: {}, levelOf: new Map(), orderBy: 'updated', toManual: () => {} }

/** Whether a folder or Workspace row (`f:…` / `w:…`) has a neighbour to swap with in that direction. */
export function canMoveItem(itemId: string, delta: -1 | 1): boolean {
  const level = levelBridge.levelOf.get(itemId)
  const shown = level === undefined ? undefined : levelBridge.shown[level]
  const at = shown?.indexOf(itemId) ?? -1
  return shown !== undefined && at !== -1 && shown[at + delta] !== undefined
}

/** Move a row one place up or down in its level. Moving a row means Manual order, as dragging does. */
export function moveItem(itemId: string, delta: -1 | 1): void {
  const level = levelBridge.levelOf.get(itemId)
  const shown = level === undefined ? undefined : levelBridge.shown[level]
  if (level === undefined || shown === undefined || !canMoveItem(itemId, delta)) return
  const at = shown.indexOf(itemId)
  const next = [...shown]
  ;[next[at], next[at + delta]] = [next[at + delta]!, next[at]!]
  if (levelBridge.orderBy === 'updated') {
    levelBridge.toManual()
    folders.setLevelOrders({ ...levelBridge.shown, [level]: next })
  } else {
    folders.setLevelOrders({ [level]: next })
  }
}

/* ------------------------------------------------------------------ */
/* Git status                                                          */
/* ------------------------------------------------------------------ */

export interface GitSnapshot {
  phase: 'idle' | 'loading' | 'ready' | 'unavailable'
  byWorkspace: Readonly<Record<string, WorkspaceGit>>
  fetchIntervalMinutes: number
  /** Repo path → a local action in flight from this window. */
  pending: Readonly<Record<string, 'pull' | 'commit' | 'push' | 'refresh'>>
}

export const git = observable<GitSnapshot>({ phase: 'idle', byWorkspace: {}, fetchIntervalMinutes: 10, pending: {} })

function applyStatus(payload: StatusPayload): void {
  const current = git.get()
  git.set({
    ...current,
    phase: 'ready',
    byWorkspace: payload.workspaces ?? {},
    fetchIntervalMinutes: payload.fetchIntervalMinutes ?? current.fetchIntervalMinutes,
  })
}

/** Replace one repo inside the snapshot after an action answered with its fresh status. */
function applyRepo(repo: RepoStatus): void {
  const current = git.get()
  const byWorkspace: Record<string, WorkspaceGit> = {}
  for (const [id, workspace] of Object.entries(current.byWorkspace)) {
    if (!workspace.repos.some(r => r.id === repo.id)) {
      byWorkspace[id] = workspace
      continue
    }
    const repos = workspace.repos.map(r => (r.id === repo.id ? repo : r))
    byWorkspace[id] = { ...workspace, repos, summary: { state: worstState(repos.map(r => r.state)), repoCount: repos.length } }
  }
  git.set({ ...current, byWorkspace })
}

const SEVERITY = ['error', 'conflict', 'diverged', 'behind', 'dirty', 'ahead', 'no-upstream', 'no-remote', 'clean', 'none'] as const

export function worstState(states: readonly string[]): WorkspaceGit['summary']['state'] {
  let best: number = SEVERITY.length - 1
  for (const state of states) {
    const rank = SEVERITY.indexOf(state as typeof SEVERITY[number])
    if (rank !== -1 && rank < best) best = rank
  }
  return SEVERITY[best]
}

function setPending(repo: string, kind: GitSnapshot['pending'][string] | null): void {
  const current = git.get()
  const pending = { ...current.pending }
  if (kind === null) delete pending[repo]
  else pending[repo] = kind
  git.set({ ...current, pending })
}

let polling: AbortController | undefined

export async function pollStatus(): Promise<void> {
  polling?.abort()
  const controller = new AbortController()
  polling = controller
  if (git.get().phase === 'idle') git.set({ ...git.get(), phase: 'loading' })
  try {
    applyStatus(await api.status(controller.signal))
  } catch (error) {
    if (controller.signal.aborted) return
    if (git.get().phase !== 'ready') git.set({ ...git.get(), phase: 'unavailable' })
    console.warn('[b-dsh-workspace-enhancer] git status unavailable', error)
  }
}

/** Start polling while the page is visible; returns the stop function. */
export function startPolling(intervalMs = 20_000): () => void {
  void pollStatus()
  const timer = setInterval(() => {
    if (document.visibilityState === 'visible') void pollStatus()
  }, intervalMs)
  const onVisible = (): void => { if (document.visibilityState === 'visible') void pollStatus() }
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
    polling?.abort()
  }
}

export interface ActionOutcome { ok: boolean; output: string }

async function runAction(repo: string, kind: 'pull' | 'commit' | 'push', call: () => Promise<{ ok: boolean; output: string; repo?: RepoStatus }>): Promise<ActionOutcome> {
  setPending(repo, kind)
  try {
    const result = await call()
    if (result.repo !== undefined) applyRepo(result.repo)
    return { ok: result.ok, output: result.output ?? '' }
  } catch (error) {
    return { ok: false, output: error instanceof Error ? error.message : String(error) }
  } finally {
    setPending(repo, null)
    void pollStatus()
  }
}

export const gitActions = {
  pull: (repo: string) => runAction(repo, 'pull', () => api.pull(repo)),
  push: (repo: string) => runAction(repo, 'push', () => api.push(repo)),
  commit: (repo: string, message: string) => runAction(repo, 'commit', () => api.commit(repo, message)),
  async refresh(workspaceId?: string, fetchRemote = true): Promise<void> {
    try {
      applyStatus(await api.refresh(workspaceId, fetchRemote))
    } catch (error) {
      console.warn('[b-dsh-workspace-enhancer] refresh failed', error)
    }
  },
}

export function findRepo(path: string): RepoStatus | undefined {
  for (const workspace of Object.values(git.get().byWorkspace)) {
    const repo = workspace.repos.find(r => r.id === path)
    if (repo !== undefined) return repo
  }
  return undefined
}

/* ------------------------------------------------------------------ */
/* Dialogs                                                             */
/* ------------------------------------------------------------------ */

export type DialogRequest =
  | { kind: 'commit'; repo: string; repoLabel: string; pushAfter?: boolean }
  | { kind: 'folder-new'; parentId: string | null; placeWorkspaceId?: string }
  | { kind: 'folder-rename'; folderId: string }
  | { kind: 'folder-delete'; folderId: string }
  | { kind: 'git-output'; title: string; output: string }

export const dialog = observable<DialogRequest | null>(null)

/* ------------------------------------------------------------------ */
/* Which folder the right-sidebar Git page shows                       */
/* ------------------------------------------------------------------ */

/**
 * Set when the left sidebar says "show me this workspace's changes". The page
 * then shows that folder instead of the open session's folder, until the user
 * clicks "back to this session" or opens a different session.
 * `claimedBy` is the session whose page picked the request up first.
 */
export interface PanelTarget {
  path: string
  /** Repo to select inside the workspace, when one was named. */
  repoId?: string
  /** Name shown in the banner. */
  label: string
  claimedBy?: string
}
export const panelTarget = observable<PanelTarget | null>(null)

/* ------------------------------------------------------------------ */
/* Are the plugins up to date? (the Plugins row in the sidebar)        */
/* ------------------------------------------------------------------ */

export interface PluginUpdatesSnapshot {
  /** `idle` before the first answer; `error` when the Host could not be asked. */
  phase: 'idle' | 'checking' | 'ready' | 'error'
  data: PluginUpdatesPayload | null
}
export const pluginUpdates = observable<PluginUpdatesSnapshot>({ phase: 'idle', data: null })

let pluginCheck: Promise<void> | null = null

/** Ask the Host whether every installed plugin is up to date; one question at a time. */
export function checkPluginUpdates(force = false): Promise<void> {
  if (pluginCheck !== null) return pluginCheck
  const before = pluginUpdates.get()
  pluginUpdates.set({ ...before, phase: before.data === null ? 'checking' : 'ready' })
  pluginCheck = api.pluginUpdates(force).then((data) => {
    pluginUpdates.set({ phase: 'ready', data })
  }).catch((error: unknown) => {
    console.warn('[b-dsh-workspace-enhancer] plugin update check failed', error)
    pluginUpdates.set({ phase: pluginUpdates.get().data === null ? 'error' : 'ready', data: pluginUpdates.get().data })
  }).finally(() => { pluginCheck = null })
  return pluginCheck
}

/**
 * Keep the plugin check fresh: shortly after start, every 15 minutes, and when the window
 * comes back into view after 10 minutes away. The Host reuses an answer for 20 minutes,
 * so asking often costs nothing.
 */
export function startPluginUpdates(): () => void {
  const START_DELAY_MS = 4_000
  const EVERY_MS = 15 * 60_000
  const STALE_MS = 10 * 60_000
  const first = setTimeout(() => { void checkPluginUpdates() }, START_DELAY_MS)
  const timer = setInterval(() => { if (document.visibilityState === 'visible') void checkPluginUpdates() }, EVERY_MS)
  const onVisible = (): void => {
    const at = pluginUpdates.get().data?.checkedAt
    if (document.visibilityState === 'visible' && (at === undefined || Date.now() - at > STALE_MS)) void checkPluginUpdates()
  }
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearTimeout(first)
    clearInterval(timer)
    document.removeEventListener('visibilitychange', onVisible)
  }
}

/** The update being applied now (one at a time), and what each one that ran said. */
export interface PluginUpdateRun {
  /** The plugin being updated, or null. */
  name: string | null
  /** Package name → the outcome of its last update, shown beside its row. */
  outcomes: Readonly<Record<string, PluginUpdateOutcome>>
}
export const pluginUpdateRun = observable<PluginUpdateRun>({ name: null, outcomes: {} })

/** Apply one plugin's update, then check again so the list shows the new state. */
export async function updatePlugin(name: string): Promise<PluginUpdateOutcome> {
  const { [name]: _forgotten, ...rest } = pluginUpdateRun.get().outcomes
  pluginUpdateRun.set({ name, outcomes: rest })
  let outcome: PluginUpdateOutcome
  try {
    outcome = await api.pluginUpdate(name)
  } catch (error) {
    outcome = { ok: false, restartRequired: false, message: error instanceof Error ? error.message : String(error) }
  }
  pluginUpdateRun.set({ name: null, outcomes: { ...pluginUpdateRun.get().outcomes, [name]: outcome } })
  await checkPluginUpdates(true)
  return outcome
}

/** Apply several updates one after another; a failure does not stop the rest. */
export async function updatePlugins(names: readonly string[]): Promise<void> {
  for (const name of names) await updatePlugin(name)
}

export function forgetUpdateOutcomes(): void {
  pluginUpdateRun.set({ name: pluginUpdateRun.get().name, outcomes: {} })
}
