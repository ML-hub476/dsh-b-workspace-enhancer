/**
 * Updates for the installed plugins, on DSH's own Plugins page:
 *
 *  - PluginsUpdatesTab  an **Updates** tab beside Installed / Discover: every plugin with the version it has
 *                       now, the newest version known, its status, and an **Update** button where an update
 *                       can be applied right there (and **Update all**).
 *  - PluginVersionBadge a tag beside a plugin's title on its own page: "Newest: 0.96.0" or "Latest version".
 *
 * Both read the same answer as the Plugins row's indicator in the sidebar (see pluginmark.tsx).
 */
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import clsx from 'clsx'
import type { PluginUpdateItem } from './api.ts'
import { commitsText, updatesSummary } from './pluginmark.tsx'
import { relativeTime, useTr } from './runtime.ts'
import {
  checkPluginUpdates, forgetUpdateOutcomes, pluginUpdateRun, pluginUpdates, updatePlugin, updatePlugins, useObservable,
} from './stores.ts'

/** Ask again when the answer on screen is older than this. */
const STALE_MS = 5 * 60_000

type Translate = (key: string, params?: Record<string, string | number>) => string

/** What the "Newest" column says for one plugin. */
export function newestText(item: PluginUpdateItem, t: Translate): string {
  if (item.state === 'update') {
    if (item.latest !== null) return item.latest
    if (item.kind === 'link') return commitsText(item.behind ?? 1, t)
    return t('versions.newerCommit', { c: item.latestCommit ?? '?' })
  }
  if (item.state === 'current') return item.latest ?? item.version ?? '—'
  return '—'
}

const KIND_KEY: Record<PluginUpdateItem['kind'], string> = {
  registry: 'versions.source.registry',
  git: 'versions.source.git',
  link: 'versions.source.link',
  other: 'versions.source.other',
}

/** What the Update button will do, for its hover text. */
export function updateTip(item: PluginUpdateItem, t: Translate): string {
  if (item.kind === 'link') return t('updates.tip.link')
  return t('updates.tip.replace', { from: item.version ?? '?', to: item.latest ?? '?' })
}

function StatusChip({ item }: { item: PluginUpdateItem }): ReactNode {
  const t = useTr()
  return (
    <span className={clsx('bwe-pvChip', `bwe-pvChip-${item.state}`)} title={item.detail}>
      {t(`versions.status.${item.state}`)}
    </span>
  )
}

/** The Action cell of one row: Update, Updating…, or why it cannot be updated here. */
function ActionCell({ item, busyName, onOpen }: { item: PluginUpdateItem; busyName: string | null; onOpen: () => void }): ReactNode {
  const t = useTr()
  if (item.state !== 'update') return null
  if (busyName === item.name) return <span className="bwe-pvBusy" role="status">{t('updates.updating')}</span>
  if (item.canUpdate === true) {
    return (
      <button type="button" className="bwe-pBtn bwe-pBtnPrimary" disabled={busyName !== null} title={updateTip(item, t)}
        onClick={() => { void updatePlugin(item.name) }}>
        {t('updates.action')}
      </button>
    )
  }
  return (
    <div className="bwe-pvBlock">
      <div>{t(`updates.block.${item.updateBlock ?? 'unknown-spec'}`)}</div>
      <button type="button" className="bwe-pBtn bwe-pBtnQuiet" onClick={onOpen}>{t('updates.open')}</button>
    </div>
  )
}

/** The body of the Updates tab. `openPackage` is the Plugins page's own way to open a plugin's page. */
export function PluginsUpdatesTab({ openPackage }: { openPackage: (packageName: string) => void }): ReactNode {
  const t = useTr()
  const { phase, data } = useObservable(pluginUpdates)
  const { name: busyName, outcomes } = useObservable(pluginUpdateRun)
  useEffect(() => {
    if (data === null || Date.now() - data.checkedAt > STALE_MS) void checkPluginUpdates()
    // Only when the tab opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const checking = phase === 'checking'
  const updatable = (data?.items ?? []).filter(item => item.state === 'update' && item.canUpdate === true)
  return (
    <div className="bwe-pv">
      <div className="bwe-pvHead">
        <div className="bwe-pvHeadline">
          {data === null
            ? (phase === 'error' ? t('plugins.failed') : t('versions.checking'))
            : data.available ? updatesSummary(data).split('\n')[0] : t('versions.unavailable')}
          {data !== null && <span className="bwe-pvWhen"> · {t('plugins.checked', { when: relativeTime(data.checkedAt) })}</span>}
        </div>
        <div className="bwe-pvHeadBtns">
          {updatable.length > 1 && (
            <button type="button" className="bwe-pBtn bwe-pBtnPrimary" disabled={busyName !== null || checking}
              onClick={() => { void updatePlugins(updatable.map(item => item.name)) }}>
              {t('updates.updateAll', { n: updatable.length })}
            </button>
          )}
          <button type="button" className="bwe-pBtn" disabled={checking || busyName !== null}
            onClick={() => { forgetUpdateOutcomes(); void checkPluginUpdates(true) }}>
            {checking ? t('versions.checking') : t('versions.checkAgain')}
          </button>
        </div>
      </div>
      {data !== null && data.items.length === 0 && <div className="bwe-pEmpty">{t('versions.empty')}</div>}
      {data !== null && data.items.length > 0 && (
        <table className="bwe-pvTable">
          <thead>
            <tr>
              <th scope="col">{t('versions.col.plugin')}</th>
              <th scope="col">{t('versions.col.installed')}</th>
              <th scope="col">{t('versions.col.newest')}</th>
              <th scope="col">{t('versions.col.status')}</th>
              <th scope="col">{t('versions.col.source')}</th>
              <th scope="col">{t('versions.col.action')}</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map(item => {
              const outcome = outcomes[item.name]
              return (
                <tr key={item.name} className={clsx(item.state === 'update' && 'bwe-pvRowUpdate')}>
                  <td>
                    <button type="button" className="bwe-pvName" title={item.name} onClick={() => { openPackage(item.name) }}>{item.title}</button>
                    <div className="bwe-pvPkg">{item.name}</div>
                    {outcome !== undefined && (
                      <div className={clsx('bwe-pvOutcome', outcome.ok ? 'bwe-pvOutcome-ok' : 'bwe-pvOutcome-bad')} role="status">
                        {outcome.ok ? '✓ ' : '✕ '}{outcome.message}
                      </div>
                    )}
                  </td>
                  <td className="bwe-pvVer">{item.version ?? '—'}</td>
                  <td className={clsx('bwe-pvVer', item.state === 'update' && 'bwe-pvNewer')}>{newestText(item, t)}</td>
                  <td><StatusChip item={item} /></td>
                  <td>{t(KIND_KEY[item.kind])}</td>
                  <td><ActionCell item={item} busyName={busyName} onOpen={() => { openPackage(item.name) }} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
      <div className="bwe-pvHow">
        <div className="bwe-pvHowTitle">{t('versions.how.title')}</div>
        <ul>
          <li>{t('versions.how.registry')}</li>
          <li>{t('versions.how.git')}</li>
          <li>{t('versions.how.link')}</li>
        </ul>
      </div>
    </div>
  )
}

/** The tag beside a plugin's title on its own page: the newest version, or that it is the latest. */
export function PluginVersionBadge({ subject }: { subject: { kind: string; pkg?: { name: string } } }): ReactNode {
  const t = useTr()
  const { data } = useObservable(pluginUpdates)
  if (subject.kind !== 'bundle' || subject.pkg === undefined || data === null) return null
  const item = data.items.find(candidate => candidate.name === subject.pkg?.name)
  if (item === undefined) return null
  if (item.state === 'update') {
    return <span className="bwe-pvBadge bwe-pvBadge-update" title={item.detail}>{t('versions.badge.newest', { v: newestText(item, t) })}</span>
  }
  if (item.state === 'current') return <span className="bwe-pvBadge bwe-pvBadge-ok" title={item.detail}>{t('versions.badge.latest')}</span>
  return null
}
