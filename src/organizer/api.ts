/**
 * Talks to this plugin's Host half (index.js) over plain HTTP.
 *
 * The Host serves every route below `/b-workspace-organizer`. Each request
 * carries a custom header so an ordinary web page (which cannot add one
 * without a CORS preflight) cannot read or trigger anything here.
 */

export const ROUTE = '/b-workspace-organizer'
const HEADERS = { 'x-b-workspace-organizer': '1' }

/** One git repository found in (or one folder below) a Workspace. */
export interface RepoStatus {
  id: string
  path: string
  /** '' for the Workspace folder itself, otherwise the child folder name. */
  relative: string
  name: string
  branch: string | null
  detached: boolean
  upstream: string | null
  ahead: number
  behind: number
  staged: number
  unstaged: number
  untracked: number
  conflicted: number
  hasRemote: boolean
  remoteUrl: string | null
  state: GitState
  lastFetchAt: number | null
  fetchError: string | null
  busy: null | 'fetch' | 'pull' | 'commit' | 'push'
  error: string | null
  checkedAt?: number
}

export type GitState =
  | 'clean' | 'behind' | 'ahead' | 'dirty' | 'diverged' | 'conflict'
  | 'no-upstream' | 'no-remote' | 'error' | 'none'

export interface WorkspaceGit {
  workspaceId: string
  path: string
  summary: { state: GitState; repoCount: number }
  repos: RepoStatus[]
}

export interface StatusPayload {
  generatedAt: number
  fetchIntervalMinutes: number
  workspaces: Record<string, WorkspaceGit>
}

export interface ActionResult {
  ok: boolean
  output: string
  repo?: RepoStatus
}

export interface ChangedFile {
  path: string
  index: string
  worktree: string
  kind: 'modified' | 'added' | 'deleted' | 'renamed' | 'untracked' | 'conflict'
}

export interface ForPathPayload {
  path: string
  workspaceId: string | null
  workspacePath: string | null
  repos: RepoStatus[]
  /** The repo that contains the directory itself, when one does. */
  focusRepo: string | null
}

export interface DiffPayload {
  repo: string
  file: string
  diff: string
  truncated: boolean
  binary: boolean
  untracked: boolean
}

export interface Folder {
  id: string
  name: string
  parentId: string | null
  order: number
}

export interface OrganizerState {
  version: 1
  folders: Folder[]
  /** Workspace id → folder id. A Workspace absent here sits at the top level. */
  placement: Record<string, string>
  /** Folder id → expanded. Absent means expanded. */
  folderExpanded: Record<string, boolean>
  /** Whether the whole Workspaces section is folded shut. */
  sectionCollapsed: boolean
}

/** A failure with the Host's own message. */
export class HostError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
    this.name = 'HostError'
  }
}

async function request<T>(method: string, path: string, body?: unknown, signal?: AbortSignal): Promise<T> {
  const init: RequestInit = {
    method,
    headers: body === undefined ? HEADERS : { ...HEADERS, 'content-type': 'application/json' },
    cache: 'no-store',
    credentials: 'same-origin',
  }
  if (body !== undefined) init.body = JSON.stringify(body)
  if (signal !== undefined) init.signal = signal
  const response = await fetch(ROUTE + path, init)
  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new HostError(`The organizer service answered ${response.status} without JSON.`, response.status)
  }
  if (!response.ok) {
    const message = typeof (payload as { error?: unknown })?.error === 'string'
      ? (payload as { error: string }).error
      : `Request failed (${response.status}).`
    throw new HostError(message, response.status)
  }
  return payload as T
}

export const api = {
  status: (signal?: AbortSignal) => request<StatusPayload>('GET', '/status', undefined, signal),
  refresh: (workspaceId?: string, fetchRemote = false) =>
    request<StatusPayload>('POST', '/refresh', { ...(workspaceId === undefined ? {} : { workspaceId }), fetch: fetchRemote }),
  changes: (repo: string, signal?: AbortSignal) =>
    request<{ repo: string; files: ChangedFile[]; truncated?: boolean }>('GET', `/changes?repo=${encodeURIComponent(repo)}`, undefined, signal),
  pull: (repo: string) => request<ActionResult>('POST', '/pull', { repo }),
  push: (repo: string) => request<ActionResult>('POST', '/push', { repo }),
  commit: (repo: string, message: string) => request<ActionResult>('POST', '/commit', { repo, message }),
  forPath: (path: string, signal?: AbortSignal) =>
    request<ForPathPayload>('GET', `/for-path?path=${encodeURIComponent(path)}`, undefined, signal),
  diff: (repo: string, file: string, signal?: AbortSignal) =>
    request<DiffPayload>('GET', `/diff?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}`, undefined, signal),
  readState: () => request<OrganizerState>('GET', '/state'),
  writeState: (state: OrganizerState) => request<OrganizerState>('PUT', '/state', state),
}
