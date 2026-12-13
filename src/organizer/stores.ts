/**
 * The organizer's own state, kept outside the shipped workspace store:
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
import { api, type RepoStatus, type StatusPayload, type WorkspaceGit } from './api.ts'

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
    console.warn('[b-dsh-workspace-organizer] git status unavailable', error)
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
      console.warn('[b-dsh-workspace-organizer] refresh failed', error)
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
