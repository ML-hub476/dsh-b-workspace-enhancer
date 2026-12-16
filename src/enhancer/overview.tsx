/**
 * Workspace overview — the open session's workspace and its git state, plus
 * the DSH Connectors (official connectors and custom MCP servers) of this
 * profile.
 *
 * The same component is mounted in two places:
 *  - a Conversation View tab, beside Chat / Trajectory / Context / Fleet;
 *  - a right-sidebar page type with its own card in the sidebar's guide.
 *
 * Git data comes from the Host's /for-path route (shared with the Git changes
 * page); connector state comes from GET /connectors, which reads DSH's own
 * plugin manager and Host `connectors` service. The overview never changes a
 * connector — switches and server editing stay in Plugins → Connectors.
 */
import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import clsx from 'clsx'
import { api, type ConnectorSummary, type CustomConnectorInfo, type OfficialConnectorInfo, type RepoStatus } from './api.ts'
import { dialog, git, gitActions, useObservable } from './stores.ts'
import { notify, openChangesPage, openConnectorsPage, runtime, tr, useSessionCwd, useTr } from './runtime.ts'
import { BadgeBody, changeCount, repoDetailParts } from './ui.tsx'
import { useSessionGit } from './panel.tsx'

export const OVERVIEW_PANEL_ID = '@ml-hub476/b-dsh-workspace-enhancer/workspace'
export const OVERVIEW_PANEL_KIND = 'b-enhancer-workspace'

type Variant = 'view' | 'sidebar'

function baseName(path: string): string {
  const trimmed = path.replace(/[\\/]+$/, '')
  const cut = Math.max(trimmed.lastIndexOf('/'), trimmed.lastIndexOf('\\'))
  return cut === -1 ? trimmed : trimmed.slice(cut + 1)
}

/* ------------------------------------------------------------------ */
/* Connector data                                                      */
/* ------------------------------------------------------------------ */

interface ConnectorState {
  phase: 'idle' | 'loading' | 'ready' | 'error'
  summary: ConnectorSummary | null
  error: string | null
}

function useConnectorSummary(active: boolean, tick: number): ConnectorState {
  const [state, setState] = useState<ConnectorState>({ phase: 'idle', summary: null, error: null })
  useEffect(() => {
    if (!active) return
    const controller = new AbortController()
    setState(prev => ({ ...prev, phase: prev.summary === null ? 'loading' : prev.phase }))
    api.connectors(controller.signal).then((summary) => {
      if (controller.signal.aborted) return
      setState({ phase: 'ready', summary, error: null })
    }).catch((error: unknown) => {
      if (controller.signal.aborted) return
      setState(prev => ({
        ...prev,
        phase: prev.summary === null ? 'error' : 'ready',
        error: error instanceof Error ? error.message : String(error),
      }))
    })
    return () => { controller.abort() }
  }, [active, tick])
  return state
}

function stateText(state: string, t: typeof tr): string {
  switch (state) {
    case 'enabled':
    case 'on': return t('overview.connectors.on')
    case 'installed':
    case 'off': return t('overview.connectors.off')
    case 'missing': return t('overview.connectors.missing')
    case 'failed': return t('overview.connectors.failed')
    default: return t('overview.connectors.unknown')
  }
}

function stateTone(state: string): string {
  switch (state) {
    case 'enabled':
    case 'on': return 'bwe-ovStateOn'
    case 'installed':
    case 'off': return 'bwe-ovStateOff'
    case 'failed': return 'bwe-ovStateFailed'
    default: return 'bwe-ovStateMuted'
  }
}

function ConnectorStateChip({ state }: { state: string }): ReactNode {
  const t = useTr()
  return <span className={clsx('bwe-ovState', stateTone(state))}>{stateText(state, t)}</span>
}

/* ------------------------------------------------------------------ */
/* Small glyphs                                                        */
/* ------------------------------------------------------------------ */

function GitGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function LinkGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path d="M6.8 9.2 L9.2 6.8 M5.6 11.3 l-1 1 a1.9 1.9 0 0 1 -2.7 -2.7 l2.1 -2.1 a1.9 1.9 0 0 1 2.7 0 M10.4 4.7 l1 -1 a1.9 1.9 0 0 1 2.7 2.7 l-2.1 2.1 a1.9 1.9 0 0 1 -2.7 0" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Git: one repo of the session's workspace                            */
/* ------------------------------------------------------------------ */

function OverviewRepo({ repo, workspacePath, workspaceName, onChanged }: {
  repo: RepoStatus
  workspacePath: string
  workspaceName: string
  onChanged: () => void
}): ReactNode {
  const t = useTr()
  const snapshot = useObservable(git)
  const pending = snapshot.pending[repo.id]
  const busy = pending !== undefined || repo.busy !== null
  const label = repo.relative === '' ? repo.name : repo.relative
  const canPull = !busy && repo.upstream !== null && repo.behind > 0 && repo.state !== 'conflict'
  const canCommit = !busy && changeCount(repo) > 0 && repo.conflicted === 0
  const canPush = !busy && repo.hasRemote && !repo.detached && (repo.upstream === null || repo.ahead > 0) && repo.state !== 'conflict'
  const busyText = pending !== undefined
    ? tr(`git.busy.${pending === 'refresh' ? 'fetch' : pending}`)
    : repo.busy !== null ? tr(`git.busy.${repo.busy}`) : null
  const run = async (kind: 'pull' | 'push'): Promise<void> => {
    const result = kind === 'pull' ? await gitActions.pull(repo.id) : await gitActions.push(repo.id)
    notify(result.ok ? tr(`git.done.${kind}`, { name: label }) : tr(`git.failed.${kind}`, { name: label }),
      result.ok, result.ok ? undefined : result.output)
    onChanged()
  }
  return (
    <article className="bwe-ovRepo">
      <div className="bwe-ovRepoTop">
        <span className="bwe-ovRepoName" title={repo.path}>{label}</span>
        <span className="bwe-pBranch">{repo.detached ? t('panel.detached') : repo.branch ?? '—'}</span>
        <span className="bwe-badge bwe-badgeStatic"><BadgeBody repos={[repo]} busy={busy} /></span>
      </div>
      <div className={clsx('bwe-ovRepoStatus', repo.state === 'error' && 'bwe-error')} title={repo.error ?? undefined}>
        {busyText ?? repoDetailParts(repo).join(' · ')}
      </div>
      {changeCount(repo) > 0 && (
        <div className="bwe-ovCounts">
          {t('git.changesSummary', { staged: repo.staged, unstaged: repo.unstaged, untracked: repo.untracked })}
          {repo.conflicted > 0 && <> · {t('panel.group.conflict')}: {repo.conflicted}</>}
        </div>
      )}
      <div className="bwe-ovRepoActions">
        <button type="button" className="bwe-pBtn" disabled={!canPull} onClick={() => { void run('pull') }}>{t('git.update')}</button>
        <button type="button" className="bwe-pBtn bwe-pBtnPrimary" disabled={!canCommit}
          onClick={() => { dialog.set({ kind: 'commit', repo: repo.id, repoLabel: label }) }}>{t('git.commit')}</button>
        <button type="button" className="bwe-pBtn" disabled={!canPush} onClick={() => { void run('push') }}>{t('git.push')}</button>
        <button type="button" className="bwe-pBtn bwe-pBtnQuiet"
          onClick={() => { openChangesPage({ path: workspacePath, label: workspaceName, repoId: repo.id }) }}>
          {t('overview.repo.changes')} →
        </button>
      </div>
    </article>
  )
}

/* ------------------------------------------------------------------ */
/* Connectors                                                          */
/* ------------------------------------------------------------------ */

function OfficialConnectorRow({ item }: { item: OfficialConnectorInfo }): ReactNode {
  const t = useTr()
  return (
    <li className="bwe-ovRow">
      <span className="bwe-ovName">{t(`connector.${item.id}`)}</span>
      <ConnectorStateChip state={item.state} />
    </li>
  )
}

function CustomConnectorRow({ server }: { server: CustomConnectorInfo }): ReactNode {
  const t = useTr()
  const transport = server.transport === null
    ? null
    : t(server.transport === 'stdio' ? 'overview.connectors.transport.stdio' : 'overview.connectors.transport.http')
  return (
    <li className="bwe-ovServer">
      <div className="bwe-ovRow">
        <span className="bwe-ovName" title={server.name}>{server.name}</span>
        {transport !== null && <span className="bwe-ovTransport">{transport}</span>}
        <ConnectorStateChip state={server.state} />
      </div>
      {server.state === 'failed' && server.error !== null && server.error !== '' && (
        <div className="bwe-ovError">{server.error}</div>
      )}
    </li>
  )
}

function ConnectorsCard({ state, onRetry }: { state: ConnectorState; onRetry: () => void }): ReactNode {
  const t = useTr()
  const summary = state.summary
  const official = summary?.official
  const custom = summary?.custom
  let body: ReactNode
  if (state.phase === 'idle' || (state.phase === 'loading' && summary === null)) {
    body = <p className="bwe-pEmpty">{t('overview.connectors.loading')}</p>
  } else if (summary === null) {
    body = (
      <div className="bwe-ovErrorBlock" role="alert">
        <div className="bwe-error">{state.error ?? t('overview.connectors.error')}</div>
        <button type="button" className="bwe-pBtn" onClick={onRetry}>{t('overview.connectors.retry')}</button>
      </div>
    )
  } else {
    body = (
      <>
        {!summary.connectorsAvailable && (
          <div className="bwe-ovNotice" role="status">{t('overview.connectors.disabled')}</div>
        )}
        {state.error !== null && <div className="bwe-ovError">{state.error}</div>}
        {summary.errors.length > 0 && <div className="bwe-ovError" title={summary.errors.join('\n')}>{summary.errors[0]}</div>}
        {official !== undefined && official.available ? (
          <>
            <h3 className="bwe-ovH3">{t('overview.connectors.official')}</h3>
            <ul className="bwe-ovList">
              {official.items.map(item => <OfficialConnectorRow key={item.id} item={item} />)}
            </ul>
          </>
        ) : (
          <p className="bwe-note">{t('overview.connectors.officialUnavailable')}</p>
        )}
        <h3 className="bwe-ovH3">{t('overview.connectors.custom')}</h3>
        {custom !== undefined && custom.available ? (
          custom.items.length === 0
            ? <p className="bwe-ovQuiet">{t('overview.connectors.none')}</p>
            : <ul className="bwe-ovList">{custom.items.map(server => <CustomConnectorRow key={server.id} server={server} />)}</ul>
        ) : (
          <p className="bwe-note">{t('overview.connectors.customUnavailable')}</p>
        )}
      </>
    )
  }
  return (
    <section className="bwe-ovCard" aria-label={t('overview.connectors.title')}>
      <div className="bwe-ovCardHead">
        <div className="bwe-ovHeading">
          <span className="bwe-ovGlyph" aria-hidden="true"><LinkGlyph /></span>
          <h2 className="bwe-ovH2">{t('overview.connectors.title')}</h2>
        </div>
        <button type="button" className="bwe-pBtn bwe-pBtnQuiet" onClick={() => { openConnectorsPage() }}>
          {t('overview.connectors.open')} ↗
        </button>
      </div>
      <div className="bwe-ovBody">
        <p className="bwe-ovHint">{t('overview.connectors.hint')}</p>
        {body}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* The page                                                            */
/* ------------------------------------------------------------------ */

function openOverviewSidebar(): void {
  const sidebar = runtime.get('sidebarRight') as {
    openTab?: (kind: string, options?: Record<string, unknown>) => void
    isExpanded?: () => boolean
    toggleExpanded?: () => void
  } | undefined
  if (sidebar?.openTab === undefined) {
    notify(tr('overview.cantOpen'), false, 'The right sidebar service is not available (sidebarRight).')
    return
  }
  try {
    sidebar.openTab(OVERVIEW_PANEL_KIND)
    if (sidebar.isExpanded?.() === false) sidebar.toggleExpanded?.()
  } catch (error) {
    notify(tr('overview.cantOpen'), false, error instanceof Error ? error.message : String(error))
  }
}

function WorkspaceOverview({ sessionId, active, variant }: { sessionId: string; active: boolean; variant: Variant }): ReactNode {
  const t = useTr()
  const cwd = useSessionCwd(sessionId)
  const { data, reload: reloadGit } = useSessionGit(cwd, active)
  const [tick, setTick] = useState(0)
  const connectors = useConnectorSummary(active, tick)
  const refresh = useCallback(() => {
    reloadGit()
    setTick(n => n + 1)
  }, [reloadGit])
  const payload = data.payload
  const workspacePath = payload?.workspacePath ?? cwd
  const workspaceName = workspacePath === undefined ? t('overview.eyebrow') : (baseName(workspacePath) || workspacePath)
  const ordered = payload === null
    ? []
    : [...payload.repos].sort((a, b) => Number(b.id === payload.focusRepo) - Number(a.id === payload.focusRepo))

  let gitBody: ReactNode
  if (cwd === undefined) {
    gitBody = <p className="bwe-pEmpty">{t('panel.noSession')}</p>
  } else if (data.phase === 'loading' && payload === null) {
    gitBody = <p className="bwe-pEmpty">{t('panel.loading')}</p>
  } else if (payload === null) {
    gitBody = <p className="bwe-pEmpty bwe-error">{data.error ?? t('git.state.error')}</p>
  } else if (payload.repos.length === 0) {
    gitBody = <p className="bwe-pEmpty">{payload.workspaceId === null ? t('panel.outside') : t('panel.noRepo')}</p>
  } else {
    gitBody = (
      <div className="bwe-ovRepos">
        {ordered.map(repo => (
          <OverviewRepo key={repo.id} repo={repo} workspacePath={workspacePath ?? cwd}
            workspaceName={workspaceName} onChanged={reloadGit} />
        ))}
      </div>
    )
  }

  return (
    <div data-bwe-overview={variant} className={clsx('bwe-ovRoot', variant === 'view' ? 'bwe-ovRootView' : 'bwe-ovRootSidebar')}>
      <div className="bwe-ovInner">
        <header className="bwe-ovHero">
          <div className="bwe-ovHeroMain">
            <div className="bwe-ovEyebrow">{t('overview.eyebrow')}</div>
            <h1 className="bwe-ovTitle">{workspaceName}</h1>
            {cwd !== undefined && <div className="bwe-ovPath" title={cwd}>{cwd}</div>}
          </div>
          <div className="bwe-ovHeroActions">
            {variant === 'view' && (
              <button type="button" className="bwe-pBtn" onClick={() => { openOverviewSidebar() }}>{t('overview.openSide')}</button>
            )}
            <button type="button" className="bwe-pBtn" onClick={refresh}>{t('overview.refresh')}</button>
          </div>
        </header>
        <div className="bwe-ovGrid">
          <section className="bwe-ovCard" aria-label={t('overview.git.title')}>
            <div className="bwe-ovCardHead">
              <div className="bwe-ovHeading">
                <span className="bwe-ovGlyph" aria-hidden="true"><GitGlyph /></span>
                <h2 className="bwe-ovH2">{t('overview.git.title')}</h2>
                {payload !== null && payload.repos.length > 0 && (
                  <span className="bwe-ovPill">
                    {t(payload.repos.length === 1 ? 'overview.git.repoCountOne' : 'overview.git.repoCount', { n: payload.repos.length })}
                  </span>
                )}
              </div>
              <button type="button" className="bwe-pBtn bwe-pBtnQuiet" onClick={() => { openChangesPage() }}>
                {t('overview.git.open')} ↗
              </button>
            </div>
            <div className="bwe-ovBody">{gitBody}</div>
          </section>
          <ConnectorsCard state={connectors} onRetry={() => { setTick(n => n + 1) }} />
        </div>
      </div>
    </div>
  )
}

/** The guide card artwork for the right sidebar's Workspace overview page. */
export function OverviewGuideArt(): ReactNode {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <rect x="4" y="4" width="32" height="32" rx="8" fill="var(--dsw-alias-bg-layer-2)" />
      <rect x="10" y="11" width="9" height="18" rx="2.5" fill="none" stroke="var(--dsw-alias-brand-primary)" strokeWidth="1.8" />
      <rect x="22" y="11" width="9" height="9" rx="2.5" fill="none" stroke="var(--dsw-alias-state-success-primary)" strokeWidth="1.8" />
      <path d="M24 25 H28 M26 23 V27" fill="none" stroke="var(--dsw-alias-label-secondary)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

/** Conversation View entry (`conversation.view`). The slot supplies sessionId. */
export function WorkspaceOverviewView({ sessionId }: { sessionId: string }): ReactNode {
  return <WorkspaceOverview sessionId={sessionId} active variant="view" />
}

/** Right-sidebar page body (`sidebar.right.pane.tab`), with the standard useTabInfo hook. */
export function OverviewPanelBody({ sessionId, useTabInfo }: {
  sessionId: string
  useTabInfo: () => { tab: { visible: boolean } }
}): ReactNode {
  const { tab } = useTabInfo()
  return <WorkspaceOverview sessionId={sessionId} active={tab.visible} variant="sidebar" />
}
