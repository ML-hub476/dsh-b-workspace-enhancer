/**
 * The "Git changes" page in the right sidebar, tied to the open session.
 *
 * It reads the session's working directory, asks the Host which workspace and
 * repos hold it (GET /for-path), and shows for one repo at a time:
 *  - branch, plain-language status, and Update / Commit / Push / Check buttons;
 *  - every changed file, grouped (conflicts, staged, changed, new), with its
 *    folder shown dimmed so you can see *where* it is;
 *  - click a file to see what changed in it (GET /diff), or open it in the
 *    sidebar's own file viewer.
 *
 * Also exports SessionGitChip: a small status chip in the session header that
 * opens this page.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import clsx from 'clsx'
import { fileAddressFor } from '@deepseek-ai/dsh-util-workspace-path'
import { api, type ChangedFile, type DiffPayload, type ForPathPayload, type RepoStatus } from './api.ts'
import { dialog, git, gitActions, useObservable } from './stores.ts'
import { notify, relativeTime, runtime, tr, useTr } from './runtime.ts'
import { BadgeBody, changeCount, repoDetailParts } from './ui.tsx'

export const PANEL_KIND = 'b-organizer-git'
export const PANEL_ID = '@ml-hub476/b-dsh-workspace-organizer/git'

/* ------------------------------------------------------------------ */
/* Data: one session's repos, refreshed while visible                  */
/* ------------------------------------------------------------------ */

interface PanelData {
  phase: 'loading' | 'ready' | 'error'
  payload: ForPathPayload | null
  error: string | null
}

function useSessionGit(cwd: string | undefined, active: boolean): { data: PanelData; reload: () => void } {
  const [data, setData] = useState<PanelData>({ phase: 'loading', payload: null, error: null })
  const [tick, setTick] = useState(0)
  // The sidebar chips refresh too: when they change, reload this page.
  const generation = useObservable(git)
  const reload = useCallback(() => { setTick(n => n + 1) }, [])
  useEffect(() => {
    if (cwd === undefined || !active) return
    const controller = new AbortController()
    api.forPath(cwd, controller.signal).then((payload) => {
      setData({ phase: 'ready', payload, error: null })
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      setData(prev => ({ ...prev, phase: prev.payload === null ? 'error' : 'ready', error: error instanceof Error ? error.message : String(error) }))
    })
    return () => { controller.abort() }
  }, [cwd, active, tick, generation.byWorkspace])
  return { data, reload }
}

/* ------------------------------------------------------------------ */
/* Files                                                               */
/* ------------------------------------------------------------------ */

type Group = 'conflict' | 'staged' | 'changed' | 'new'
const GROUP_ORDER: Group[] = ['conflict', 'staged', 'changed', 'new']

function groupsOf(files: readonly ChangedFile[]): Map<Group, ChangedFile[]> {
  const out = new Map<Group, ChangedFile[]>()
  const push = (group: Group, file: ChangedFile) => {
    const list = out.get(group)
    if (list === undefined) out.set(group, [file])
    else list.push(file)
  }
  for (const file of files) {
    if (file.kind === 'conflict') push('conflict', file)
    else if (file.kind === 'untracked') push('new', file)
    else {
      if (file.index !== '.' && file.index !== '?' && file.index !== ' ') push('staged', file)
      if (file.worktree !== '.' && file.worktree !== ' ') push('changed', file)
    }
  }
  return out
}

function splitPath(path: string): { dir: string; name: string } {
  const at = path.lastIndexOf('/')
  return at === -1 ? { dir: '', name: path } : { dir: path.slice(0, at + 1), name: path.slice(at + 1) }
}

function DiffView({ repo, file }: { repo: string; file: string }) {
  const t = useTr()
  const [state, setState] = useState<{ payload: DiffPayload | null; error: string | null }>({ payload: null, error: null })
  useEffect(() => {
    const controller = new AbortController()
    api.diff(repo, file, controller.signal).then((payload) => { setState({ payload, error: null }) })
      .catch((error: unknown) => { if (!controller.signal.aborted) setState({ payload: null, error: error instanceof Error ? error.message : String(error) }) })
    return () => { controller.abort() }
  }, [repo, file])
  if (state.error !== null) return <div className="bwo-diffNote bwo-error">{state.error}</div>
  if (state.payload === null) return <div className="bwo-diffNote">{t('panel.diffLoading')}</div>
  const { diff, binary, truncated } = state.payload
  if (binary) return <div className="bwo-diffNote">{t('panel.binary')}</div>
  if (diff === '') return <div className="bwo-diffNote">{truncated ? t('panel.tooBig') : t('panel.noDiff')}</div>
  const lines = diff.split('\n').filter(line => !/^(diff --git|index |--- |\+\+\+ |new file mode|deleted file mode|similarity index|rename (from|to) )/.test(line))
  return (
    <div className="bwo-diff" role="region" aria-label={t('panel.diffOf', { name: file })}>
      {lines.map((line, index) => (
        <div
          key={index}
          className={clsx('bwo-diffLine',
            line.startsWith('@@') && 'bwo-diffHunk',
            line.startsWith('+') && 'bwo-diffAdd',
            line.startsWith('-') && 'bwo-diffDel')}
        >
          {line === '' ? ' ' : line}
        </div>
      ))}
      {truncated && <div className="bwo-diffNote">{t('panel.truncated')}</div>}
    </div>
  )
}

function FileRow({ file, repo, open, onToggle, onOpenFile }: {
  file: ChangedFile; repo: string; open: boolean; onToggle: () => void; onOpenFile: () => void
}) {
  const t = useTr()
  const { dir, name } = splitPath(file.path)
  return (
    <li className="bwo-pFile">
      <div className={clsx('bwo-pFileRow', open && 'bwo-pFileRowOpen')}>
        <button type="button" className="bwo-pFileMain" aria-expanded={open} onClick={onToggle} title={file.path}>
          <span className={clsx('bwo-fileKind', `bwo-kind-${file.kind}`)}>{t(`panel.kind.${file.kind}`)}</span>
          <span className="bwo-pFileName">{name}</span>
          {dir !== '' && <span className="bwo-pFileDir">{dir}</span>}
        </button>
        {file.kind !== 'deleted' && (
          <button type="button" className="bwo-pIcon" title={t('panel.openFile')} aria-label={t('panel.openFileNamed', { name })} onClick={onOpenFile}>
            <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M9 3 H13 V7 M13 3 L7.5 8.5 M11 9.5 V12.5 a.5 .5 0 0 1-.5.5 H3.5 a.5 .5 0 0 1-.5-.5 V5.5 a.5 .5 0 0 1 .5-.5 H6.5" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
      {open && <DiffView repo={repo} file={file.path} />}
    </li>
  )
}

/* ------------------------------------------------------------------ */
/* One repo                                                            */
/* ------------------------------------------------------------------ */

function RepoSection({ repo, workspaceId, onChanged, onOpenFile }: {
  repo: RepoStatus; workspaceId: string | undefined; onChanged: () => void; onOpenFile: (absolutePath: string) => void
}) {
  const t = useTr()
  const pending = useObservable(git).pending[repo.id]
  const [files, setFiles] = useState<ChangedFile[] | null>(null)
  const [openFile, setOpenFile] = useState<string | null>(null)
  const [checking, setChecking] = useState(false)
  const signature = `${repo.checkedAt ?? 0}:${changeCount(repo)}:${repo.ahead}:${repo.behind}`
  useEffect(() => {
    if (changeCount(repo) === 0) { setFiles([]); return }
    const controller = new AbortController()
    api.changes(repo.id, controller.signal).then(result => { setFiles(result.files) }).catch(() => { if (!controller.signal.aborted) setFiles(null) })
    return () => { controller.abort() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo.id, signature])
  const busy = pending !== undefined || repo.busy !== null || checking
  const label = repo.relative === '' ? repo.name : repo.relative
  const run = async (kind: 'pull' | 'push') => {
    const result = kind === 'pull' ? await gitActions.pull(repo.id) : await gitActions.push(repo.id)
    notify(result.ok ? tr(`git.done.${kind}`, { name: label }) : tr(`git.failed.${kind}`, { name: label }), result.ok, result.ok ? undefined : result.output)
    onChanged()
  }
  const canPull = !busy && repo.upstream !== null && repo.behind > 0 && repo.state !== 'conflict'
  const canCommit = !busy && changeCount(repo) > 0 && repo.conflicted === 0
  const canPush = !busy && repo.hasRemote && !repo.detached && (repo.upstream === null || repo.ahead > 0) && repo.state !== 'conflict'
  const groups = useMemo(() => groupsOf(files ?? []), [files])
  const busyText = pending !== undefined ? tr(`git.busy.${pending === 'refresh' ? 'fetch' : pending}`) : repo.busy !== null ? tr(`git.busy.${repo.busy}`) : checking ? tr('git.busy.fetch') : null
  return (
    <section className="bwo-pRepo">
      <div className="bwo-pRepoHead">
        <div className="bwo-pRepoTitle">
          <span className="bwo-pRepoName" title={repo.path}>{label}</span>
          <span className="bwo-pBranch">{repo.detached ? t('panel.detached') : repo.branch ?? '—'}</span>
          <span className={clsx('bwo-badge', 'bwo-badgeStatic')}><BadgeBody repos={[repo]} busy={busy} /></span>
        </div>
        <div className="bwo-pStatus">{busyText ?? repoDetailParts(repo).join(' · ')}</div>
        <div className="bwo-pActions">
          <button type="button" className="bwo-pBtn" disabled={!canPull} onClick={() => { void run('pull') }}>{t('git.update')}</button>
          <button type="button" className="bwo-pBtn bwo-pBtnPrimary" disabled={!canCommit}
            onClick={() => { dialog.set({ kind: 'commit', repo: repo.id, repoLabel: label }) }}>{t('git.commit')}</button>
          <button type="button" className="bwo-pBtn" disabled={!canPush} onClick={() => { void run('push') }}>{t('git.push')}</button>
          <button type="button" className="bwo-pBtn bwo-pBtnQuiet" disabled={busy}
            onClick={() => {
              setChecking(true)
              void gitActions.refresh(workspaceId, true).finally(() => { setChecking(false); onChanged() })
            }}>{t('git.check')}</button>
        </div>
      </div>
      {changeCount(repo) === 0
        ? <div className="bwo-pEmpty">{t('panel.noChanges')}</div>
        : files === null
          ? <div className="bwo-pEmpty">{t('commit.loading')}</div>
          : GROUP_ORDER.filter(group => groups.has(group)).map(group => (
            <div key={group} className="bwo-pGroup">
              <div className="bwo-pGroupHead">{t(`panel.group.${group}`)} <span className="bwo-pGroupCount">{groups.get(group)!.length}</span></div>
              <ul className="bwo-pFiles">
                {groups.get(group)!.map(file => {
                  const key = `${group}:${file.path}`
                  return (
                    <FileRow
                      key={key}
                      file={file}
                      repo={repo.id}
                      open={openFile === key}
                      onToggle={() => { setOpenFile(current => (current === key ? null : key)) }}
                      onOpenFile={() => { onOpenFile(`${repo.path}/${file.path}`) }}
                    />
                  )
                })}
              </ul>
            </div>
          ))}
      <div className="bwo-pFoot">
        {repo.lastFetchAt === null ? t('git.neverChecked') : t('git.lastChecked', { when: relativeTime(repo.lastFetchAt) })}
        {repo.remoteUrl !== null && <> · <span className="bwo-pRemote" title={repo.remoteUrl}>{repo.remoteUrl.replace(/^https?:\/\//, '').replace(/\.git$/, '')}</span></>}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* The page body                                                       */
/* ------------------------------------------------------------------ */

type TabInfo = {
  tab: {
    visible: boolean
    actions: {
      openResource: (address: string, options?: Record<string, unknown>) => void
      bindCommands?: (commands: { refresh?: () => void }) => () => void
    }
  }
  panel: { id: string; isFloating: boolean }
}
type BodyProps = {
  sessionId: string
  useTabInfo: () => TabInfo
  useSessions: <T>(select: (state: { byId: Record<string, { cwd?: string } | undefined> }) => T) => T
}

export function GitPanelBody(props: BodyProps): ReactNode {
  const t = useTr()
  const { tab, panel } = props.useTabInfo()
  const cwd = props.useSessions(state => state.byId[props.sessionId]?.cwd)
  const { data, reload } = useSessionGit(cwd, tab.visible)
  const [chosen, setChosen] = useState<string | null>(null)
  const reloadRef = useRef(reload)
  reloadRef.current = reload
  useEffect(() => tab.actions.bindCommands?.({ refresh: () => { reloadRef.current() } }), [tab.actions])
  const onOpenFile = useCallback((absolutePath: string) => {
    const address = fileAddressFor(props.sessionId, cwd, absolutePath)
    try {
      if (panel.isFloating) tab.actions.openResource(address)
      else tab.actions.openResource(address, { paneId: panel.id })
    } catch (error) {
      notify(tr('panel.openFailed'), false, error instanceof Error ? error.message : String(error))
    }
  }, [props.sessionId, cwd, panel.id, panel.isFloating, tab.actions])

  if (cwd === undefined) return <div className="bwo-panel"><div className="bwo-pEmpty">{t('panel.noSession')}</div></div>
  if (data.phase === 'loading' && data.payload === null) return <div className="bwo-panel"><div className="bwo-pEmpty">{t('panel.loading')}</div></div>
  if (data.payload === null) return <div className="bwo-panel"><div className="bwo-pEmpty bwo-error">{data.error ?? t('git.state.error')}</div></div>
  const payload = data.payload
  if (payload.repos.length === 0) {
    return (
      <div className="bwo-panel">
        <div className="bwo-pPath" title={cwd}>{cwd}</div>
        <div className="bwo-pEmpty">{payload.workspaceId === null ? t('panel.outside') : t('panel.noRepo')}</div>
      </div>
    )
  }
  // Show the repo holding the session's folder first, then the rest.
  const ordered = [...payload.repos].sort((a, b) => Number(b.id === payload.focusRepo) - Number(a.id === payload.focusRepo))
  const selected = ordered.find(repo => repo.id === chosen) ?? ordered[0]!
  return (
    <div className="bwo-panel">
      <div className="bwo-pPath" title={cwd}>{payload.workspacePath ?? cwd}</div>
      {ordered.length > 1 && (
        <div className="bwo-pTabs" role="tablist" aria-label={t('panel.repos')}>
          {ordered.map(repo => (
            <button
              key={repo.id}
              type="button"
              role="tab"
              aria-selected={repo.id === selected.id}
              className={clsx('bwo-pTab', repo.id === selected.id && 'bwo-pTabOn')}
              title={repoDetailParts(repo).join(' · ')}
              onClick={() => { setChosen(repo.id) }}
            >
              <span>{repo.relative === '' ? repo.name : repo.relative}</span>
              <span className="bwo-badge bwo-badgeStatic"><BadgeBody repos={[repo]} busy={false} /></span>
            </button>
          ))}
        </div>
      )}
      <RepoSection key={selected.id} repo={selected} workspaceId={payload.workspaceId ?? undefined} onChanged={reload} onOpenFile={onOpenFile} />
    </div>
  )
}

/** The guide card artwork (the sidebar's "Start" page). */
export function GitGuideArt(): ReactNode {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="4" y="4" width="32" height="32" rx="8" fill="var(--dsw-alias-bg-layer-2)" />
      <circle cx="14" cy="13" r="3" fill="none" stroke="var(--dsw-alias-brand-primary)" strokeWidth="2" />
      <circle cx="14" cy="27" r="3" fill="none" stroke="var(--dsw-alias-brand-primary)" strokeWidth="2" />
      <circle cx="26" cy="17" r="3" fill="none" stroke="var(--dsw-alias-state-warn-primary)" strokeWidth="2" />
      <path d="M14 16 V24 M26 20 C26 24 18 23 15.5 25" fill="none" stroke="var(--dsw-alias-label-secondary)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Session header chip                                                 */
/* ------------------------------------------------------------------ */

type ChipProps = {
  sessionId?: string
  useSessions?: BodyProps['useSessions']
}

/** Small git chip in the session header; click opens the Git changes page. */
export function SessionGitChip(props: ChipProps): ReactNode {
  useTr()
  const cwd = props.useSessions?.(state => (props.sessionId === undefined ? undefined : state.byId[props.sessionId]?.cwd))
  const snapshot = useObservable(git)
  const repos = useMemo(() => {
    if (cwd === undefined) return []
    // The deepest workspace that holds the session's folder.
    let best: { path: string; repos: RepoStatus[] } | undefined
    for (const workspace of Object.values(snapshot.byWorkspace)) {
      const inside = cwd === workspace.path || cwd.startsWith(`${workspace.path}/`)
      if (inside && (best === undefined || workspace.path.length > best.path.length)) best = workspace
    }
    return best?.repos ?? []
  }, [cwd, snapshot.byWorkspace])
  if (repos.length === 0) return null
  const status = repos.map(repo => `${repo.relative || repo.name}: ${repoDetailParts(repo).join(', ')}`).join('\n')
  return (
    <button
      type="button"
      className="bwo-headerChip"
      title={`${tr('panel.title')}\n${status}`}
      aria-label={tr('panel.openAria', { status })}
      onClick={() => {
        const sidebar = runtime.get('sidebarRight') as { openTab?: (kind: string, options?: Record<string, unknown>) => void } | undefined
        try { sidebar?.openTab?.(PANEL_KIND) } catch (error) { console.warn('[b-dsh-workspace-organizer] could not open the Git page', error) }
      }}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <BadgeBody repos={repos} busy={false} />
    </button>
  )
}
