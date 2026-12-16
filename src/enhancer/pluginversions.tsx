/**
 * Versions of the installed plugins, on DSH's own Plugins page:
 *
 *  - PluginsVersionsTab  a **Versions** tab beside Installed / Discover: every plugin with the version it
 *                        has now, the newest version known, and whether it can be updated.
 *  - PluginVersionBadge  a tag beside a plugin's title on its own page: "Newest: 0.96.0" or "Latest version".
 *
 * Both read the same answer as the Plugins row's indicator in the sidebar (see pluginmark.tsx).
 */
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import clsx from 'clsx'
import type { PluginUpdateItem } from './api.ts'
import { commitsText, updatesSummary } from './pluginmark.tsx'
import { relativeTime, useTr } from './runtime.ts'
import { checkPluginUpdates, pluginUpdates, useObservable } from './stores.ts'

/** Ask again when the answer on screen is older than this. */
const STALE_MS = 5 * 60_000

/** What the "Newest" column says for one plugin. */
export function newestText(item: PluginUpdateItem, t: (key: string, params?: Record<string, string | number>) => string): string {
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

function StatusChip({ item }: { item: PluginUpdateItem }): ReactNode {
  const t = useTr()
  return (
    <span className={clsx('bwe-pvChip', `bwe-pvChip-${item.state}`)} title={item.detail}>
      {t(`versions.status.${item.state}`)}
    </span>
  )
}

/** The body of the Versions tab. `openPackage` is the Plugins page's own way to open a plugin's page. */
export function PluginsVersionsTab({ openPackage }: { openPackage: (packageName: string) => void }): ReactNode {
  const t = useTr()
  const { phase, data } = useObservable(pluginUpdates)
  useEffect(() => {
    if (data === null || Date.now() - data.checkedAt > STALE_MS) void checkPluginUpdates()
    // Only when the tab opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const checking = phase === 'checking'
  return (
    <div className="bwe-pv">
      <div className="bwe-pvHead">
        <div className="bwe-pvHeadline">
          {data === null
            ? (phase === 'error' ? t('plugins.failed') : t('versions.checking'))
            : data.available ? updatesSummary(data).split('\n')[0] : t('versions.unavailable')}
          {data !== null && <span className="bwe-pvWhen"> · {t('plugins.checked', { when: relativeTime(data.checkedAt) })}</span>}
        </div>
        <button type="button" className="bwe-pBtn" disabled={checking} onClick={() => { void checkPluginUpdates(true) }}>
          {checking ? t('versions.checking') : t('versions.checkAgain')}
        </button>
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
            </tr>
          </thead>
          <tbody>
            {data.items.map(item => (
              <tr key={item.name} className={clsx(item.state === 'update' && 'bwe-pvRowUpdate')}>
                <td>
                  <button type="button" className="bwe-pvName" title={item.name} onClick={() => { openPackage(item.name) }}>{item.title}</button>
                  <div className="bwe-pvPkg">{item.name}</div>
                </td>
                <td className="bwe-pvVer">{item.version ?? '—'}</td>
                <td className={clsx('bwe-pvVer', item.state === 'update' && 'bwe-pvNewer')}>{newestText(item, t)}</td>
                <td><StatusChip item={item} /></td>
                <td>{t(KIND_KEY[item.kind])}</td>
              </tr>
            ))}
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
