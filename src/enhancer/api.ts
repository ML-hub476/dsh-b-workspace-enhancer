/**
 * Talks to this plugin's Host half (index.js) over plain HTTP.
 *
 * The Host serves every route below `/b-workspace-enhancer`. Each request
 * carries a custom header so an ordinary web page (which cannot add one
 * without a CORS preflight) cannot read or trigger anything here.
 */

export const ROUTE = '/b-workspace-enhancer'
const HEADERS = { 'x-b-workspace-enhancer': '1' }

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

/** What the old side of a comparison is. */
export type CompareBase = 'online' | 'head'

export interface CommitInfo {
  sha: string
  short: string
  subject: string
  /** ISO 8601 */
  date: string
  author: string
}

export interface CompareFile {
  path: string
  /** From the side that changed it: A new, M changed, D removed. */
  status: 'A' | 'M' | 'D'
  /** Who changed it since the two sides last agreed. */
  side: 'local' | 'online' | 'both'
  /** The change is not committed yet. */
  uncommitted: boolean
  added: number
  deleted: number
  binary: boolean
}

export interface ComparePayload {
  repo: string
  base: CompareBase
  /** The old side: 'origin/main', or 'HEAD'. null when there is none. */
  ref: string | null
  kind: 'upstream' | 'default' | null
  reason: 'no-online' | 'no-commits' | null
  online: CommitInfo | null
  local: CommitInfo | null
  branch: string | null
  mergeBase: string | null
  /** Commits only this computer has / only GitHub has. */
  ahead: number
  behind: number
  files: CompareFile[]
  truncated: boolean
}

export interface CompareDiffPayload {
  repo: string
  file: string
  view: 'local' | 'incoming'
  diff: string
  truncated: boolean
  binary: boolean
  untracked: boolean
  oldRef: string | null
}

export interface FilePayload {
  repo: string
  file: string
  at: 'local' | 'online'
  ref: string | null
  exists: boolean
  content: string
  truncated: boolean
  binary: boolean
  size: number
}

export interface AppInfo { id: string; label: string }

/** How one official connector bundle is doing in this profile. */
export type OfficialConnectorState = 'enabled' | 'installed' | 'missing' | 'unknown'
export type CustomConnectorState = 'on' | 'off' | 'failed'

export interface OfficialConnectorInfo {
  id: string
  packageName: string
  state: OfficialConnectorState
}

export interface CustomConnectorInfo {
  id: string
  name: string
  state: CustomConnectorState
  /** Present only when state is 'failed'. */
  error: string | null
  inherited: boolean
  transport: 'stdio' | 'streamable-http' | null
}

/** DSH Connectors as the Workspace overview shows them. */
export interface ConnectorSummary {
  checkedAt: number
  /** The Connectors bundle's Host service is running. */
  connectorsAvailable: boolean
  official: { available: boolean; items: OfficialConnectorInfo[] }
  custom: { available: boolean; items: CustomConnectorInfo[] }
  errors: string[]
}

/** One installed plugin's answer to "is there a newer version?". */
export interface PluginUpdateItem {
  name: string
  title: string
  /** `other`: installed in a way the check cannot compare. */
  kind: 'registry' | 'git' | 'link' | 'other'
  /** The installed version. */
  version: string | null
  /** `untracked`: listed with its version, but not compared. */
  state: 'current' | 'update' | 'unknown' | 'untracked'
  /** The newest version known: the installed one when current, the newer one when there is one, null when unknown. */
  latest: string | null
  /** For a GitHub-installed plugin that moved on: the short commit it is now at. */
  latestCommit?: string
  /** For an `update` item: whether the Update button can apply it. */
  canUpdate?: boolean
  /** When it cannot: `diverged` (the folder has commits GitHub lacks), `no-new-version` (new commits, same version number), `unknown-spec`. */
  updateBlock?: 'diverged' | 'no-new-version' | 'unknown-spec'
  /** For a linked folder: commits GitHub has that it lacks. */
  behind?: number
  /** One English sentence; used for the reason a check failed. */
  detail: string
}

/** What happened when an update was applied. */
export interface PluginUpdateOutcome {
  ok: boolean
  message: string
  /** DSH or the plugin must be restarted or reloaded before the new code runs. */
  restartRequired: boolean
  output?: string
}

export interface PluginUpdatesPayload {
  /** False when the Host's plugin manager is not running: nothing can be said. */
  available: boolean
  checkedAt: number
  tracked: number
  updates: number
  unknown: number
  items: PluginUpdateItem[]
}

export interface Folder {
  id: string
  name: string
  parentId: string | null
  order: number
}

export interface EnhancerState {
  version: 1
  folders: Folder[]
  /** Workspace id → folder id. A Workspace absent here sits at the top level. */
  placement: Record<string, string>
  /** Folder id → expanded. Absent means expanded. */
  folderExpanded: Record<string, boolean>
  /** Whether the whole Workspaces section is folded shut. */
  sectionCollapsed: boolean
  /**
   * The manual order of the rows at each level (`top`, `f:<folderId>`, `w:<workspaceId>`), each a list of
   * item ids (`f:<folderId>` / `w:<workspaceId>`). Only used while Order by is Manual.
   */
  levelOrder: Record<string, string[]>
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
    throw new HostError(`The enhancer service answered ${response.status} without JSON.`, response.status)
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
  compare: (repo: string, base: CompareBase, signal?: AbortSignal) =>
    request<ComparePayload>('GET', `/compare?repo=${encodeURIComponent(repo)}&base=${base}`, undefined, signal),
  compareDiff: (repo: string, file: string, base: CompareBase, view: 'local' | 'incoming', full: boolean, signal?: AbortSignal) =>
    request<CompareDiffPayload>('GET', `/compare-diff?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}&base=${base}&view=${view}${full ? '&full=1' : ''}`, undefined, signal),
  file: (repo: string, file: string, at: 'local' | 'online', signal?: AbortSignal) =>
    request<FilePayload>('GET', `/file?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}&at=${at}`, undefined, signal),
  tree: (repo: string, signal?: AbortSignal) =>
    request<{ repo: string; paths: string[]; truncated: boolean }>('GET', `/tree?repo=${encodeURIComponent(repo)}`, undefined, signal),
  pluginUpdates: (refresh = false, signal?: AbortSignal) =>
    request<PluginUpdatesPayload>('GET', `/plugin-updates${refresh ? '?refresh=1' : ''}`, undefined, signal),
  pluginUpdate: (name: string) => request<PluginUpdateOutcome>('POST', '/plugin-update', { name }),
  apps: (signal?: AbortSignal) => request<{ apps: AppInfo[] }>('GET', '/apps', undefined, signal),
  connectors: (signal?: AbortSignal) => request<ConnectorSummary>('GET', '/connectors', undefined, signal),
  open: (repo: string, app: string, file?: string, reveal = false) =>
    request<{ ok: boolean }>('POST', '/open', { repo, app, ...(file === undefined ? {} : { file }), reveal }),
  readState: () => request<EnhancerState>('GET', '/state'),
  writeState: (state: EnhancerState) => request<EnhancerState>('PUT', '/state', state),
}
