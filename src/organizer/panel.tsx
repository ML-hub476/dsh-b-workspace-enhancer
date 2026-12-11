/**
 * The "Git changes" page in the right sidebar, tied to the open session.
 *
 * It reads the session's working directory (or the workspace the left sidebar
 * pointed at), asks the Host which workspace and repos hold it (GET /for-path),
 * and shows for one repo at a time:
 *  - branch, plain-language status, Update / Commit / Push / Check buttons and
 *    "Open in" (Finder, VS Code, …);
 *  - ComparePane (compare.tsx): this computer vs GitHub's main, as a folder tree
 *    with old/new code side by side, and a clear label for which side you see.
 *
 * Also exports SessionGitChip: a small status chip in the session header that
 * opens this page.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import clsx from 'clsx'
import { fileAddressFor } from '@deepseek-ai/dsh-util-workspace-path'
import { api, type ForPathPayload, type RepoStatus } from './api.ts'
import { dialog, git, gitActions, panelTarget, useObservable } from './stores.ts'
import { notify, openChangesPage, PANEL_KIND, relativeTime, tr, useTr } from './runtime.ts'
import { BadgeBody, changeCount, repoDetailParts } from './ui.tsx'
import { ComparePane, OpenInMenu } from './compare.tsx'

export { PANEL_KIND }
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
/* One repo                                                            */
/* ------------------------------------------------------------------ */

function RepoSection({ repo, workspaceId, onChanged, onOpenFile }: {
  repo: RepoStatus; workspaceId: string | undefined; onChanged: () => void; onOpenFile: (absolutePath: string) => void
}) {
  const t = useTr()
  const pending = useObservable(git).pending[repo.id]
  const [checking, setChecking] = useState(false)
  const signature = `${repo.checkedAt ?? 0}:${changeCount(repo)}:${repo.ahead}:${repo.behind}:${repo.lastFetchAt ?? 0}`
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
          <OpenInMenu repo={repo.id} />
        </div>
      </div>
      <ComparePane repo={repo.id} signature={signature} onOpenFile={(relative) => { onOpenFile(`${repo.path}/${relative}`) }} />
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
  const sessionCwd = props.useSessions(state => state.byId[props.sessionId]?.cwd)
  // The left sidebar can point this page at another workspace. The first
  // session page that sees the request owns it; another session ignores it.
  const target = useObservable(panelTarget)
  useEffect(() => {
    if (target !== null && target.claimedBy === undefined && tab.visible) panelTarget.set({ ...target, claimedBy: props.sessionId })
  }, [target, tab.visible, props.sessionId])
  const pointed = target !== null && (target.claimedBy === undefined || target.claimedBy === props.sessionId) ? target : null
  const cwd = pointed?.path ?? sessionCwd
  const { data, reload } = useSessionGit(cwd, tab.visible)
  const [chosen, setChosen] = useState<string | null>(null)
  useEffect(() => { if (pointed?.repoId !== undefined) setChosen(pointed.repoId) }, [pointed?.repoId, pointed?.path])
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
      {pointed !== null && (
        <div className="bwo-pointed" role="status">
          <span>{t('panel.pointed', { name: pointed.label })}</span>
          <button type="button" className="bwo-pBtn bwo-pBtnQuiet" onClick={() => { panelTarget.set(null) }}>{t('panel.backToSession')}</button>
        </div>
      )}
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
      onClick={() => { openChangesPage() }}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <BadgeBody repos={repos} busy={false} />
    </button>
  )
}
