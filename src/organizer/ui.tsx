/**
 * Visible pieces the organizer adds to the shipped workspace list:
 *  - GitBadge: the small status chip on a Workspace row (and a summary on a
 *    folder row); clicking it opens the Git menu;
 *  - FolderRow: one user folder in the tree;
 *  - SectionFold: the arrow that folds the whole Workspaces section;
 *  - OrganizerDialogs: commit, folder name, delete and git-output dialogs,
 *    rendered once in the frame-wide `shell.overlay` layer.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, DragEvent, MouseEvent as ReactMouseEvent } from 'react'
import clsx from 'clsx'
import {
  Button, IconFolderCloseRegular, IconFolderOpenRegular, IconTriangleRightFillRegular, Modal,
} from '@deepseek-ai/dsh-client-ui-primitives'
import { api, type ChangedFile, type GitState, type RepoStatus, type WorkspaceGit } from './api.ts'
import { dialog, folders, git, gitActions, layout, useObservable, worstState } from './stores.ts'
import { notify, openChangesPage, runtime, tr, useTr } from './runtime.ts'
import rowCss from '../browser/rows/Rows.module.css'

export const GIT_TARGET = 'b-organizer-git'
export const FOLDER_TARGET = 'b-organizer-folder'

/* ------------------------------------------------------------------ */
/* Git status wording                                                  */
/* ------------------------------------------------------------------ */

export function changeCount(repo: RepoStatus): number {
  return repo.staged + repo.unstaged + repo.untracked + repo.conflicted
}

/** One plain-language line describing a repo's state. */
export function repoStatusText(repo: RepoStatus): string {
  switch (repo.state) {
    case 'behind': return tr('git.state.behind', { n: repo.behind })
    case 'ahead': return tr('git.state.ahead', { n: repo.ahead })
    case 'dirty': return tr('git.state.dirty', { n: changeCount(repo) })
    default: return tr(`git.state.${repo.state}`)
  }
}

/** Everything a repo needs, joined: "↓2 new on GitHub · 3 uncommitted · 1 not pushed". */
export function repoDetailParts(repo: RepoStatus): string[] {
  const parts: string[] = []
  if (repo.state === 'error' || repo.state === 'conflict' || repo.state === 'diverged'
    || repo.state === 'no-remote' || repo.state === 'no-upstream') parts.push(repoStatusText(repo))
  if (repo.behind > 0 && repo.state !== 'diverged') parts.push(tr('git.state.behind', { n: repo.behind }))
  if (changeCount(repo) > 0) parts.push(tr('git.state.dirty', { n: changeCount(repo) }))
  if (repo.ahead > 0 && repo.state !== 'diverged') parts.push(tr('git.state.ahead', { n: repo.ahead }))
  if (parts.length === 0) parts.push(tr('git.state.clean'))
  return parts
}

interface Tokens { behind: number; dirty: number; ahead: number; problem: boolean; noUpstream: boolean; local: boolean }

function tokensOf(repos: readonly RepoStatus[]): Tokens {
  const tokens: Tokens = { behind: 0, dirty: 0, ahead: 0, problem: false, noUpstream: false, local: false }
  for (const repo of repos) {
    tokens.behind += repo.behind
    tokens.ahead += repo.ahead
    tokens.dirty += changeCount(repo)
    if (repo.state === 'error' || repo.state === 'conflict' || repo.state === 'diverged') tokens.problem = true
    if (repo.state === 'no-upstream') tokens.noUpstream = true
    if (repo.state === 'no-remote') tokens.local = true
  }
  return tokens
}

const TONE: Record<GitState, string> = {
  clean: 'bwo-tone-ok',
  behind: 'bwo-tone-info',
  ahead: 'bwo-tone-warn',
  dirty: 'bwo-tone-warn',
  diverged: 'bwo-tone-bad',
  conflict: 'bwo-tone-bad',
  'no-upstream': 'bwo-tone-warn',
  'no-remote': 'bwo-tone-quiet',
  error: 'bwo-tone-bad',
  none: 'bwo-tone-quiet',
}

/* Small inline glyphs (16px grid, currentColor). */
const Arrow = ({ up }: { up: boolean }) => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d={up ? 'M5 1.5 L5 8.5 M2 4.5 L5 1.5 L8 4.5' : 'M5 8.5 L5 1.5 M2 5.5 L5 8.5 L8 5.5'} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Pencil = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <circle cx="5" cy="5" r="3" fill="currentColor" />
  </svg>
)
const Check = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M2 5.2 L4.2 7.4 L8 2.8" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const Bang = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M5 1.5 L5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <circle cx="5" cy="8.3" r="0.9" fill="currentColor" />
  </svg>
)
const Spinner = () => (
  <svg className="bwo-spin" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <path d="M5 1 A4 4 0 1 1 1 5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
)
const Ring = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
    <circle cx="5" cy="5" r="3.2" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </svg>
)

export function BadgeBody({ repos, busy }: { repos: readonly RepoStatus[]; busy: boolean }) {
  const tokens = tokensOf(repos)
  const pieces: JSX.Element[] = []
  if (busy) pieces.push(<span key="busy" className="bwo-token"><Spinner /></span>)
  if (tokens.problem) pieces.push(<span key="problem" className="bwo-token"><Bang /></span>)
  if (tokens.behind > 0) pieces.push(<span key="behind" className="bwo-token"><Arrow up={false} />{tokens.behind}</span>)
  if (tokens.dirty > 0) pieces.push(<span key="dirty" className="bwo-token"><Pencil />{tokens.dirty}</span>)
  if (tokens.ahead > 0) pieces.push(<span key="ahead" className="bwo-token"><Arrow up />{tokens.ahead}</span>)
  else if (tokens.noUpstream) pieces.push(<span key="pub" className="bwo-token"><Arrow up /></span>)
  if (pieces.length === 0) pieces.push(<span key="state" className="bwo-token">{tokens.local ? <Ring /> : <Check />}</span>)
  return <>{pieces}</>
}

function openGitMenu(event: ReactMouseEvent<HTMLElement>, workspaceId: string, title: string): void {
  event.preventDefault()
  event.stopPropagation()
  const rect = event.currentTarget.getBoundingClientRect()
  runtime.contextMenus?.open(
    { kind: GIT_TARGET, value: { workspaceId, displayTitle: title } },
    { x: rect.left, y: rect.bottom + 2 },
  )
}

/** The chip on a Workspace row. Renders nothing when the folder holds no git repo. */
export function GitBadge({ workspaceId, title }: { workspaceId: string | undefined; title: string }) {
  useTr()
  const snapshot = useObservable(git)
  if (workspaceId === undefined) return null
  const entry: WorkspaceGit | undefined = snapshot.byWorkspace[workspaceId]
  if (entry === undefined || entry.repos.length === 0) return null
  const busy = entry.repos.some(repo => repo.busy !== null || snapshot.pending[repo.id] !== undefined)
  const state = entry.summary.state
  const status = entry.repos.length === 1
    ? repoDetailParts(entry.repos[0]!).join(' · ')
    : entry.repos.map(repo => `${repo.relative || repo.name}: ${repoDetailParts(repo).join(', ')}`).join('\n')
  return (
    <button
      type="button"
      className={clsx('bwo-badge', TONE[state])}
      title={`${status}\n${tr('git.badge.hint')}`}
      aria-label={tr('git.badge.aria', { name: title, status })}
      onClick={(event) => {
        // One click: open the right sidebar on this workspace's changes.
        event.preventDefault()
        event.stopPropagation()
        openChangesPage({ path: entry.path, label: title })
      }}
      onContextMenu={(event) => { openGitMenu(event, workspaceId, title) }}
      onPointerDown={(event) => { event.stopPropagation() }}
      draggable={false}
    >
      <BadgeBody repos={entry.repos} busy={busy} />
      {entry.repos.length > 1 && <span className="bwo-count">×{entry.repos.length}</span>}
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Folder row                                                          */
/* ------------------------------------------------------------------ */

export interface FolderRowProps {
  folderId: string
  name: string
  expanded: boolean
  depth: number
  /** Workspaces anywhere below this folder, for the count and the git summary. */
  workspaceIds: readonly string[]
  containsCurrent: boolean
  /** True while a Workspace row is being dragged in this tree. */
  acceptsDrop: boolean
  onDropWorkspace: () => void
  getTriggerProps: (target: unknown) => Record<string, unknown>
  renderMenuButton: (target: unknown, label: string, className: string) => React.ReactNode
}

export function FolderRow(props: FolderRowProps) {
  const t = useTr()
  const snapshot = useObservable(git)
  const [dropHover, setDropHover] = useState(false)
  const { folderId, name, expanded, depth, workspaceIds } = props
  const repos = useMemo(
    () => workspaceIds.flatMap(id => snapshot.byWorkspace[id]?.repos ?? []),
    [snapshot.byWorkspace, workspaceIds],
  )
  const target = { kind: FOLDER_TARGET, value: { folderId, displayTitle: name } }
  const onDragOver = (event: DragEvent<HTMLDivElement>): void => {
    if (!props.acceptsDrop) return
    event.preventDefault()
    event.stopPropagation()
    event.dataTransfer.dropEffect = 'move'
    if (!dropHover) setDropHover(true)
  }
  const onDrop = (event: DragEvent<HTMLDivElement>): void => {
    if (!props.acceptsDrop) return
    event.preventDefault()
    event.stopPropagation()
    setDropHover(false)
    props.onDropWorkspace()
  }
  return (
    <div
      className={clsx(rowCss.projectRow, 'bwo-folderRow', dropHover && 'bwo-dropTarget')}
      style={{ '--dsh-workspace-indent': `${depth * 12}px` } as CSSProperties}
      data-row-key={`folder:${folderId}`}
      role="treeitem"
      aria-expanded={expanded}
      title={t('folder.count', { n: workspaceIds.length })}
      onClick={() => { folders.setExpanded(folderId, !expanded) }}
      onDragOver={onDragOver}
      onDragLeave={() => { setDropHover(false) }}
      onDrop={onDrop}
      {...props.getTriggerProps(target)}
    >
      <span className={clsx(rowCss.slot, rowCss.folder, 'bwo-folderIcon', props.containsCurrent && !expanded && rowCss.folderActive)}>
        {expanded ? <IconFolderOpenRegular /> : <IconFolderCloseRegular />}
      </span>
      <span className={clsx(rowCss.slot, rowCss.chevron)}>
        <IconTriangleRightFillRegular className={clsx(rowCss.arrow, expanded && rowCss.arrowOpen)} />
      </span>
      <span className={rowCss.projectText}>
        <span className={clsx(rowCss.title, 'bwo-folderTitle')}>{name}</span>
      </span>
      {!expanded && workspaceIds.length > 0 && <span className="bwo-folderCount">{workspaceIds.length}</span>}
      {repos.length > 0 && !expanded && (
        <span className={clsx('bwo-badge', 'bwo-badgeStatic', TONE[worstState(repos.map(r => r.state))])} aria-hidden="true">
          <BadgeBody repos={repos} busy={false} />
        </span>
      )}
      <span className={rowCss.rowActions}>
        {props.renderMenuButton(target, t('folder.menu', { name }), rowCss.iconButton as string)}
      </span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Section fold                                                        */
/* ------------------------------------------------------------------ */

export function SectionFoldButton({ label, labelClassName }: { label: string; labelClassName: string }) {
  const t = useTr()
  const collapsed = useObservable(layout).sectionCollapsed
  return (
    <button
      type="button"
      className={clsx(labelClassName, 'bwo-sectionFold')}
      aria-expanded={!collapsed}
      title={collapsed ? t('section.unfold') : t('section.fold')}
      onClick={() => { folders.setSectionCollapsed(!collapsed) }}
    >
      <IconTriangleRightFillRegular className={clsx('bwo-sectionArrow', !collapsed && 'bwo-sectionArrowOpen')} />
      <span>{label}</span>
    </button>
  )
}

/* ------------------------------------------------------------------ */
/* Dialogs                                                             */
/* ------------------------------------------------------------------ */

function FolderNameDialog({ mode, folderId, parentId, placeWorkspaceId }: {
  mode: 'new' | 'rename'; folderId?: string; parentId?: string | null; placeWorkspaceId?: string
}) {
  const t = useTr()
  const state = useObservable(layout)
  const existing = folderId === undefined ? undefined : state.folders.find(f => f.id === folderId)
  const [draft, setDraft] = useState(existing?.name ?? '')
  const composing = useRef(false)
  const trimmed = draft.trim()
  const blocked = trimmed === '' || trimmed.length > 80 || (mode === 'rename' && trimmed === existing?.name)
  const close = () => { dialog.set(null) }
  const confirm = () => {
    if (blocked) return
    if (mode === 'new') folders.create(trimmed, parentId ?? null, placeWorkspaceId)
    else if (folderId !== undefined) folders.rename(folderId, trimmed)
    close()
  }
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('close')}
      title={mode === 'new' ? t('folder.dialog.newTitle') : t('folder.dialog.renameTitle')}
      footer={(
        <>
          <Button variant="outline" onClick={close}>{t('cancel')}</Button>
          <Button variant="primary" disabled={blocked} onClick={confirm}>
            {mode === 'new' ? t('folder.dialog.create') : t('folder.dialog.save')}
          </Button>
        </>
      )}
    >
      <input
        className="bwo-input"
        value={draft}
        maxLength={80}
        placeholder={t('folder.dialog.placeholder')}
        aria-label={t('folder.dialog.name')}
        data-modal-autofocus
        onFocus={(e) => { e.target.select() }}
        onChange={(e) => { setDraft(e.target.value) }}
        onCompositionStart={() => { composing.current = true }}
        onCompositionEnd={() => { composing.current = false }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !composing.current) {
            e.preventDefault()
            confirm()
          }
        }}
      />
    </Modal>
  )
}

function FolderDeleteDialog({ folderId }: { folderId: string }) {
  const t = useTr()
  const state = useObservable(layout)
  const folder = state.folders.find(f => f.id === folderId)
  const close = () => { dialog.set(null) }
  if (folder === undefined) return null
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('close')}
      title={t('folder.dialog.deleteTitle', { name: folder.name })}
      description={t('folder.dialog.deleteBody')}
      footer={(
        <>
          <Button variant="outline" onClick={close}>{t('cancel')}</Button>
          <Button variant="outline" className="bwo-danger" onClick={() => { folders.remove(folderId); close() }}>
            {t('folder.dialog.delete')}
          </Button>
        </>
      )}
    >
      {null}
    </Modal>
  )
}

const FILE_LIMIT = 12

function CommitDialog({ repo, repoLabel, pushAfter }: { repo: string; repoLabel: string; pushAfter?: boolean }) {
  const t = useTr()
  const [files, setFiles] = useState<ChangedFile[] | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    api.changes(repo, controller.signal).then((result) => {
      setFiles(result.files)
    }).catch((error: unknown) => {
      if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : String(error))
    })
    return () => { controller.abort() }
  }, [repo])
  const close = () => { if (!busy) dialog.set(null) }
  const trimmed = message.trim()
  const blocked = busy || trimmed === '' || files === null || files.length === 0
  const run = async (andPush: boolean) => {
    if (blocked) return
    setBusy(true)
    const committed = await gitActions.commit(repo, trimmed)
    if (!committed.ok) {
      setBusy(false)
      notify(tr('git.failed.commit', { name: repoLabel }), false, committed.output)
      return
    }
    if (andPush) {
      const pushed = await gitActions.push(repo)
      notify(pushed.ok ? tr('git.done.push', { name: repoLabel }) : tr('git.failed.push', { name: repoLabel }), pushed.ok, pushed.ok ? undefined : pushed.output)
    } else {
      notify(tr('git.done.commit', { name: repoLabel }), true)
    }
    setBusy(false)
    dialog.set(null)
  }
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('close')}
      title={t('commit.title', { name: repoLabel })}
      description={t('commit.description')}
      footer={(
        <>
          <Button variant="outline" disabled={busy} onClick={close}>{t('cancel')}</Button>
          <Button variant="outline" disabled={blocked} onClick={() => { void run(false) }}>{t('commit.confirm')}</Button>
          <Button variant="primary" disabled={blocked} onClick={() => { void run(true) }}>{t('commit.confirmPush')}</Button>
        </>
      )}
    >
      <div className="bwo-commit">
        {loadError !== null && <div className="bwo-error" role="alert">{loadError}</div>}
        {files === null && loadError === null && <div className="bwo-muted">{t('commit.loading')}</div>}
        {files !== null && files.length === 0 && <div className="bwo-muted">{t('commit.none')}</div>}
        {files !== null && files.length > 0 && (
          <ul className="bwo-files">
            {files.slice(0, FILE_LIMIT).map(file => (
              <li key={file.path} className="bwo-file">
                <span className={clsx('bwo-fileKind', `bwo-kind-${file.kind}`)}>{file.kind[0]!.toUpperCase()}</span>
                <span className="bwo-filePath" title={file.path}>{file.path}</span>
              </li>
            ))}
            {files.length > FILE_LIMIT && <li className="bwo-muted">{t('commit.more', { n: files.length - FILE_LIMIT })}</li>}
          </ul>
        )}
        <textarea
          className="bwo-input bwo-textarea"
          value={message}
          rows={3}
          maxLength={5000}
          placeholder={t('commit.placeholder')}
          aria-label={t('commit.message')}
          data-modal-autofocus
          disabled={busy}
          onChange={(e) => { setMessage(e.target.value) }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              void run(pushAfter === true)
            }
          }}
        />
      </div>
    </Modal>
  )
}

function OutputDialog({ title, output }: { title: string; output: string }) {
  const t = useTr()
  const close = () => { dialog.set(null) }
  return (
    <Modal
      open
      onClose={close}
      closeLabel={t('close')}
      title={title}
      footer={<Button variant="primary" onClick={close}>{t('close')}</Button>}
    >
      <pre className="bwo-output">{output}</pre>
    </Modal>
  )
}

/** Rendered once in `shell.overlay`; shows whichever dialog was requested. */
export function OrganizerDialogs() {
  const request = useObservable(dialog)
  if (request === null) return null
  switch (request.kind) {
    case 'commit':
      return <CommitDialog key={request.repo} repo={request.repo} repoLabel={request.repoLabel} pushAfter={request.pushAfter} />
    case 'folder-new':
      return <FolderNameDialog key="new" mode="new" parentId={request.parentId} placeWorkspaceId={request.placeWorkspaceId} />
    case 'folder-rename':
      return <FolderNameDialog key={request.folderId} mode="rename" folderId={request.folderId} />
    case 'folder-delete':
      return <FolderDeleteDialog folderId={request.folderId} />
    case 'git-output':
      return <OutputDialog title={request.title} output={request.output} />
  }
}
