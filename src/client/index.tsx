/**
 * B-dsh Workspace Enhancer — browser half (entry), DSH 0.3.0 slim edition.
 *
 * DSH 0.3.0 ships its own Workspaces list (grouping, tree, session actions),
 * so this plugin no longer replaces the list. It adds the git features on top:
 *  - a "Git changes" page in the right sidebar (tab type + guide entry),
 *  - a git status chip in the session header that opens that page,
 *  - a Git submenu on every Workspace's context menu (status + Update / Commit / Push),
 *  - the commit dialog and git-output dialog in the frame-wide overlay layer.
 *
 * Every surface it touches is a DSH 0.3.0 extension seat; when a seat is
 * unavailable the feature is skipped with a console warning, never an error.
 */
import { Component, createElement, type ComponentType, type ReactNode } from 'react'
import { WorkspaceBrowser } from '../browser/client/rows/WorkspaceBrowser.tsx'
import { registerMenus } from '../enhancer/menus.ts'
import { en, followLocale, NS, runtime, tr, zh } from '../enhancer/runtime.ts'
import { flushLayout, loadLayout, startPluginUpdates, startPolling } from '../enhancer/stores.ts'
import { PLUGINS_PANEL_ID, PluginsUpdateMark } from '../enhancer/pluginmark.tsx'
import { PluginsUpdatesTab, PluginVersionBadge } from '../enhancer/pluginupdates.tsx'
import { EnhancerDialogs } from '../enhancer/ui.tsx'
import { GitGuideArt, GitPanelBody, PANEL_ID, PANEL_KIND, SessionGitChip } from '../enhancer/panel.tsx'
import {
  OverviewGuideArt, OverviewPanelBody, WorkspaceOverviewView, OVERVIEW_PANEL_ID, OVERVIEW_PANEL_KIND,
} from '../enhancer/overview.tsx'

export const name = 'b-dsh-workspace-enhancer'
// Every service this plugin reads must be declared here, as DeepSeek's own plugins do.
export const inject = ['slots', 'contextMenus', 'locale', 'sessions', 'workspaces', 'uiWorkspace', 'sidebarRight', 'sidebarRightTabs']

declare const __BWE_CSS__: string
const PACKAGE = '@ml-hub476/b-dsh-workspace-enhancer'
const SLOT = 'sidebar.workspaces'

type Dispose = () => void
type SlotEntry = { component: unknown; options?: { id?: string } }
type Slots = {
  entries(name: string): SlotEntry[]
  subscribe(name: string, fn: () => void): () => void
  register(options: Record<string, unknown>, component: unknown): Dispose
  inject(name: string, fn: () => undefined | Dispose | Iterable<Dispose>): void
}
type Ctx = { get(name: string): unknown; effect(fn: () => Dispose, label?: string): void } & Record<string, unknown>
type AnyProps = Record<string, unknown>

class SeatBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError(): { failed: boolean } { return { failed: true } }
  override componentDidCatch(error: unknown): void {
    console.error('[b-dsh-workspace-enhancer] the enhanced list crashed; showing the built-in list instead', error)
  }
  override render(): ReactNode { return this.state.failed ? this.props.fallback : this.props.children }
}

/* Menu glyphs (16px, currentColor). */
const glyph = (d: string) => function Glyph() {
  return (
    <span className="bwe-menuIcon">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
const ICONS: Record<string, ComponentType> = {
  'b-enhancer.pull': glyph('M8 2.5 V11 M4.5 7.5 L8 11 L11.5 7.5 M3 13.5 H13'),
  'b-enhancer.push': glyph('M8 13 V4.5 M4.5 8 L8 4.5 L11.5 8 M3 2.5 H13'),
  'b-enhancer.commit': glyph('M2 8 H5.5 M10.5 8 H14 M8 5.5 A2.5 2.5 0 1 1 8 10.5 A2.5 2.5 0 1 1 8 5.5'),
  'b-enhancer.check': glyph('M13 8 A5 5 0 1 1 11.5 4.4 M13 2.5 V5 H10.5'),
  'b-enhancer.changes': glyph('M2.5 3 H13.5 V13 H2.5 Z M10 3 V13 M4.5 6.5 H7.5 M4.5 9.5 H7.5'),
  'b-enhancer.repo': glyph('M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11'),
}

export function apply(ctx: Ctx): void {
  const slots = ctx.get('slots') as Slots | undefined
  if (slots === undefined) return
  runtime.locale = ctx.get('locale') as typeof runtime.locale
  runtime.contextMenus = ctx.get('contextMenus') as typeof runtime.contextMenus
  runtime.get = (service: string) => {
    // ctx.get() reads a service without the inject requirement; the property
    // form only exists for services this plugin declares. Either may throw.
    let fromGet: unknown
    try { fromGet = ctx.get(service) } catch { fromGet = undefined }
    if (fromGet !== undefined) return fromGet
    try { return ctx[service] } catch { return undefined }
  }

  // Styles: our CSS, removed again on unload.
  ctx.effect(() => {
    const tag = document.createElement('style')
    tag.dataset.plugin = PACKAGE
    tag.textContent = __BWE_CSS__
    document.head.appendChild(tag)
    return () => { tag.remove() }
  }, 'b-enhancer: styles')

  // Locale.
  const locale = runtime.locale
  if (locale !== undefined) {
    ctx.effect(() => {
      const offs = [locale.register(NS, 'en', en), locale.register(NS, 'zh', zh)]
      return () => { for (const off of offs) off() }
    }, 'b-enhancer: locale')
    ctx.effect(followLocale, 'b-enhancer: follow language')
  }

  // Folder layout and git status.
  void loadLayout()
  ctx.effect(() => startPolling(), 'b-enhancer: git polling')
  ctx.effect(() => startPluginUpdates(), 'b-enhancer: plugin update check')
  ctx.effect(() => {
    const onHide = (): void => { flushLayout() }
    window.addEventListener('pagehide', onHide)
    return () => { window.removeEventListener('pagehide', onHide); flushLayout() }
  }, 'b-enhancer: save layout on close')

  // Menus and their glyphs.
  const menus = ctx.get('contextMenus') as Parameters<typeof registerMenus>[0] | undefined
  if (menus !== undefined) ctx.effect(() => registerMenus(menus), 'b-enhancer: menus')
  try {
    slots.inject('contextMenu.icon', function* () {
      for (const [key, Icon] of Object.entries(ICONS)) yield slots.register({ name: 'contextMenu.icon', key }, Icon)
    } as never)
  } catch (error) {
    console.warn('[b-dsh-workspace-enhancer] menu icon seat unavailable', error)
  }

  // Dialogs live in the frame-wide overlay layer.
  try {
    slots.inject('shell.overlay', () => slots.register({ name: 'shell.overlay', id: 'b-enhancer.dialogs' }, EnhancerDialogs))
  } catch (error) {
    console.warn('[b-dsh-workspace-enhancer] overlay seat unavailable', error)
  }

  // Right sidebar: a "Git changes" page tied to the open session.
  const tabs = runtime.get('sidebarRightTabs') as { register(definition: Record<string, unknown>): Dispose } | undefined
  if (tabs !== undefined) {
    ctx.effect(() => tabs.register({
      id: PANEL_ID,
      kind: PANEL_KIND,
      priority: 'extension',
      title: () => tr('panel.title'),
      guide: [{ id: 'changes', order: 35, title: () => tr('panel.title'), description: () => tr('panel.guide'), icon: GitGuideArt }],
    }), 'b-enhancer: git page type')
    ctx.effect(() => tabs.register({
      id: OVERVIEW_PANEL_ID,
      kind: OVERVIEW_PANEL_KIND,
      priority: 'extension',
      title: () => tr('overview.tab'),
      guide: [{ id: 'workspace', order: 30, title: () => tr('overview.tab'), description: () => tr('overview.guide'), icon: OverviewGuideArt }],
    }), 'b-enhancer: workspace overview type')
    try {
      slots.inject('sidebar.right.pane.tab', () => slots.register({ name: 'sidebar.right.pane.tab', key: PANEL_ID }, GitPanelBody))
      slots.inject('sidebar.right.pane.tab', () => slots.register({ name: 'sidebar.right.pane.tab', key: OVERVIEW_PANEL_ID }, OverviewPanelBody))
    } catch (error) {
      console.warn('[b-dsh-workspace-enhancer] right sidebar seat unavailable', error)
    }
  }

  // Conversation View tab: "Workspace", beside Chat / Trajectory / Context / Fleet.
  try {
    slots.inject('conversation.view', () => slots.register({
      name: 'conversation.view',
      id: 'b-enhancer-workspace',
      order: 40,
      label: () => tr('overview.tab'),
    }, WorkspaceOverviewView))
  } catch (error) {
    console.warn('[b-dsh-workspace-enhancer] conversation view seat unavailable', error)
  }

  // Sidebar: "are the plugins up to date?" at the end of the Plugins row.
  try {
    slots.inject('sidebar.panellist.trailing', () => slots.register(
      { name: 'sidebar.panellist.trailing', id: PLUGINS_PANEL_ID }, PluginsUpdateMark,
    ))
  } catch (error) {
    console.warn('[b-dsh-workspace-enhancer] sidebar row seat unavailable', error)
  }

  // Plugins page: an Updates tab (installed / newest version of every plugin, with Update buttons) and a tag on each plugin's own page.
  try {
    slots.inject('plugins.tab', () => slots.register(
      { name: 'plugins.tab', id: 'b-enhancer-updates', label: () => tr('versions.tab') }, PluginsUpdatesTab,
    ))
    slots.inject('plugins.detail.badge', () => slots.register(
      { name: 'plugins.detail.badge', id: 'b-enhancer.version-badge' }, PluginVersionBadge,
    ))
  } catch (error) {
    console.warn('[b-dsh-workspace-enhancer] Plugins page seats unavailable', error)
  }

  // Session header: a git chip that opens that page.
  try {
    slots.inject('conversation.session.header.utilities', () => slots.register(
      { name: 'conversation.session.header.utilities', id: 'b-enhancer.git-chip', order: 40 }, SessionGitChip,
    ))
  } catch (error) {
    console.warn('[b-dsh-workspace-enhancer] session header seat unavailable', error)
  }

  // Seat swap: DSH's own workspace package keeps owning every service, dialog
  // and menu; only the component drawn in the `sidebar.workspaces` seat is
  // replaced by our enhanced copy. If ours throws, an error boundary draws
  // the built-in component instead; on unload the original is put back.
  const seated = new Map<SlotEntry, unknown>()
  const repaint = (): void => {
    try {
      const off = slots.register({ name: SLOT, id: 'b-enhancer-repaint', priority: 9999 }, () => null)
      off()
    } catch { /* best effort */ }
  }
  const seat = (): void => {
    const entry = slots.entries(SLOT)[0]
    if (entry === undefined || seated.has(entry)) return
    const Shipped = entry.component as ComponentType<AnyProps>
    if (typeof Shipped !== 'function') return
    const Organized = (props: AnyProps): ReactNode =>
      createElement(SeatBoundary, { fallback: createElement(Shipped, props) },
        createElement(WorkspaceBrowser as unknown as ComponentType<AnyProps>, props))
    seated.set(entry, Shipped)
    entry.component = Organized
    repaint()
  }
  seat()
  const timer = setTimeout(seat, 1200)
  ctx.effect(() => slots.subscribe(SLOT, seat), 'b-enhancer: seat watcher')
  ctx.effect(() => () => {
    clearTimeout(timer)
    for (const [entry, Shipped] of seated) entry.component = Shipped
    seated.clear()
    repaint()
  }, 'b-enhancer: restore the built-in list')
}
