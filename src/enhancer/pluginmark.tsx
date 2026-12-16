/**
 * The small indicator at the end of the **Plugins** row in the left sidebar:
 *
 *   green check   every plugin that can be checked is up to date
 *   blue ↓ n      n plugins have a newer version (hover for which, and from what to what)
 *   grey ?        some could not be checked (offline, or a repository is private), or the check failed
 *   nothing       before the first answer, or while DSH's plugin manager is not running
 *
 * It is registered into DSH's `sidebar.panellist.trailing` seat for the panel `plugins`. The collapsed
 * rail has room for a few pixels only, so it shows a single dot, and only when something is outdated.
 */
import type { ReactNode } from 'react'
import type { PluginUpdateItem, PluginUpdatesPayload } from './api.ts'
import { relativeTime, tr, useTr } from './runtime.ts'
import { pluginUpdates, useObservable } from './stores.ts'

/** The panel id DSH gives the Plugins page. */
export const PLUGINS_PANEL_ID = 'plugins'

/** At most this many plugins are named in the hover text; the rest are counted. */
const MAX_LISTED = 8

/** "1 new commit" / "3 new commits". */
export function commitsText(n: number, t: (key: string, params?: Record<string, string | number>) => string): string {
  return n === 1 ? t('versions.newCommit.one') : t('versions.newCommits', { n })
}

/** One plugin's line in the hover text. */
export function updateLine(item: PluginUpdateItem): string {
  if (item.kind === 'registry') return tr('plugins.line.registry', { title: item.title, from: item.version ?? '?', to: item.latest ?? '?' })
  if (item.kind === 'git') {
    return item.latest === null
      ? tr('plugins.line.git', { title: item.title, to: item.latestCommit ?? '?' })
      : tr('plugins.line.registry', { title: item.title, from: item.version ?? '?', to: item.latest })
  }
  const commits = commitsText(item.behind ?? 1, tr)
  return item.latest === null
    ? tr('plugins.line.link', { title: item.title, commits })
    : tr('plugins.line.linkVersion', { title: item.title, commits, from: item.version ?? '?', to: item.latest })
}

/** The hover text for a whole answer: a headline, then who is outdated or unchecked. */
export function updatesSummary(data: PluginUpdatesPayload): string {
  const lines: string[] = []
  if (data.updates > 0) lines.push(tr('plugins.updates', { n: data.updates }))
  else if (data.unknown > 0) lines.push(tr('plugins.unknown', { n: data.unknown }))
  else lines.push(tr('plugins.upToDate', { n: data.tracked }))
  const outdated = data.items.filter(item => item.state === 'update')
  for (const item of outdated.slice(0, MAX_LISTED)) lines.push(`• ${updateLine(item)}`)
  if (outdated.length > MAX_LISTED) lines.push(tr('plugins.more', { n: outdated.length - MAX_LISTED }))
  if (data.updates > 0 && data.unknown > 0) lines.push(tr('plugins.unknown', { n: data.unknown }))
  const unchecked = data.items.filter(item => item.state === 'unknown')
  for (const item of unchecked.slice(0, MAX_LISTED)) lines.push(`• ${item.title}: ${item.detail}`)
  lines.push(tr('plugins.checked', { when: relativeTime(data.checkedAt) }))
  return lines.join('\n')
}

export function PluginsUpdateMark({ wide = true }: { wide?: boolean }): ReactNode {
  useTr()
  const { phase, data } = useObservable(pluginUpdates)
  if (data === null) {
    if (phase !== 'error') return null
    return wide ? <span className="bwe-pmark bwe-pmark-unknown" role="img" aria-label={tr('plugins.failed')} title={tr('plugins.failed')}>?</span> : null
  }
  if (!data.available || data.tracked === 0) return null
  const text = updatesSummary(data)
  if (!wide) {
    return data.updates > 0 ? <span className="bwe-pmark bwe-pmark-dot" role="img" aria-label={text} title={text} /> : null
  }
  if (data.updates > 0) {
    return (
      <span className="bwe-pmark bwe-pmark-update" role="img" aria-label={text} title={text}>
        <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M5 1.5 V8.5 M2 5.5 L5 8.5 L8 5.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {data.updates}
      </span>
    )
  }
  if (data.unknown > 0) return <span className="bwe-pmark bwe-pmark-unknown" role="img" aria-label={text} title={text}>?</span>
  return (
    <span className="bwe-pmark bwe-pmark-ok" role="img" aria-label={text} title={text}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <circle cx="6" cy="6" r="6" fill="currentColor" />
        <path d="M3.3 6.2 L5.2 8 L8.8 4.2" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
