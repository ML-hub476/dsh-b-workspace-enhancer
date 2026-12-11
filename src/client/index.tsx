/**
 * B-dsh Workspace Organizer — browser half (entry).
 *
 * How it plugs in without breaking DSH:
 *  - DSH's own workspace package (`@deepseek-ai/dsh-client-ui-workspace`)
 *    stays loaded. It keeps owning every service, shortcut, dialog and menu.
 *  - We swap only the *component* drawn in the `sidebar.workspaces` seat for
 *    our copy of DeepSeek's WorkspaceBrowser (MIT) with folders, git chips and
 *    the section fold added. Our copy receives exactly the props DSH's own
 *    component would have received.
 *  - If our copy throws, an error boundary draws DSH's original component
 *    instead. If this plugin is disabled, the original is put back.
 *
 * The seat-swap technique follows GarinZ/dsh-sidebar-view (MIT).
 */
import { Component, createElement, type ComponentType, type ReactNode } from 'react'
import { WorkspaceBrowser } from '../browser/rows/WorkspaceBrowser.tsx'
import { registerMenus } from '../organizer/menus.ts'
import { en, followLocale, NS, runtime, zh } from '../organizer/runtime.ts'
import { flushLayout, loadLayout, startPolling } from '../organizer/stores.ts'
import { OrganizerDialogs } from '../organizer/ui.tsx'
import { GitGuideArt, GitPanelBody, PANEL_ID, PANEL_KIND, SessionGitChip } from '../organizer/panel.tsx'
import { tr } from '../organizer/runtime.ts'

export const name = 'b-dsh-workspace-organizer'
// Every service this plugin reads must be declared here, as DeepSeek's own plugins do.
export const inject = ['slots', 'contextMenus', 'locale', 'sidebarRight', 'sidebarRightTabs', 'uiWorkspace', 'workspaces']

declare const __BWO_CSS__: string
const PACKAGE = '@ml-hub476/b-dsh-workspace-organizer'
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
    console.error('[b-dsh-workspace-organizer] the organized list crashed; showing the built-in list instead', error)
  }
  override render(): ReactNode { return this.state.failed ? this.props.fallback : this.props.children }
}

/* Menu glyphs (16px, currentColor). */
const glyph = (d: string) => function Glyph() {
  return (
    <span className="bwo-menuIcon">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={d} fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  )
}
const ICONS: Record<string, ComponentType> = {
  'b-organizer.pull': glyph('M8 2.5 V11 M4.5 7.5 L8 11 L11.5 7.5 M3 13.5 H13'),
  'b-organizer.push': glyph('M8 13 V4.5 M4.5 8 L8 4.5 L11.5 8 M3 2.5 H13'),
  'b-organizer.commit': glyph('M2 8 H5.5 M10.5 8 H14 M8 5.5 A2.5 2.5 0 1 1 8 10.5 A2.5 2.5 0 1 1 8 5.5'),
  'b-organizer.check': glyph('M13 8 A5 5 0 1 1 11.5 4.4 M13 2.5 V5 H10.5'),
  'b-organizer.changes': glyph('M2.5 3 H13.5 V13 H2.5 Z M10 3 V13 M4.5 6.5 H7.5 M4.5 9.5 H7.5'),
  'b-organizer.repo': glyph('M4.5 3 V13 M4.5 5.5 A1.5 1.5 0 1 0 4.5 2.5 M11.5 6 A1.5 1.5 0 1 0 11.5 3 M11.5 6 C11.5 9 4.5 8 4.5 11'),
  'b-organizer.add': glyph('M8 3 V13 M3 8 H13'),
  'b-organizer.folder': glyph('M2 4.5 a1 1 0 0 1 1-1 h3.2 l1.3 1.4 H13 a1 1 0 0 1 1 1 V12 a1 1 0 0 1-1 1 H3 a1 1 0 0 1-1-1 Z'),
}

export function apply(ctx: Ctx): void {
  const slots = ctx.get('slots') as Slots | undefined
  if (slots === undefined) return
  runtime.locale = ctx.get('locale') as typeof runtime.locale
  runtime.contextMenus = ctx.get('contextMenus') as typeof runtime.contextMenus
  runtime.get = (service: string) => {
    try { return ctx[service] ?? ctx.get(service) } catch { return undefined }
  }

  // Styles: our CSS plus the copied CSS modules, removed again on unload.
  ctx.effect(() => {
    const tag = document.createElement('style')
    tag.dataset.plugin = PACKAGE
    tag.textContent = __BWO_CSS__
    document.head.appendChild(tag)
    return () => { tag.remove() }
  }, 'b-organizer: styles')

  // Locale.
  const locale = runtime.locale
  if (locale !== undefined) {
    ctx.effect(() => {
      const offs = [locale.register(NS, 'en', en), locale.register(NS, 'zh', zh)]
      return () => { for (const off of offs) off() }
    }, 'b-organizer: locale')
    ctx.effect(followLocale, 'b-organizer: follow language')
  }

  // Folder layout and git status.
  void loadLayout()
  ctx.effect(() => startPolling(), 'b-organizer: git polling')
  ctx.effect(() => {
    const onHide = (): void => { flushLayout() }
    window.addEventListener('pagehide', onHide)
    return () => { window.removeEventListener('pagehide', onHide); flushLayout() }
  }, 'b-organizer: save layout on close')

  // Menus and their glyphs.
  const menus = ctx.get('contextMenus') as Parameters<typeof registerMenus>[0] | undefined
  if (menus !== undefined) ctx.effect(() => registerMenus(menus), 'b-organizer: menus')
  try {
    slots.inject('contextMenu.icon', function* () {
      for (const [key, Icon] of Object.entries(ICONS)) yield slots.register({ name: 'contextMenu.icon', key }, Icon)
    } as never)
  } catch (error) {
    console.warn('[b-dsh-workspace-organizer] menu icon seat unavailable', error)
  }

  // Dialogs live in the frame-wide overlay layer.
  try {
    slots.inject('shell.overlay', () => slots.register({ name: 'shell.overlay', id: 'b-organizer.dialogs' }, OrganizerDialogs))
  } catch (error) {
    console.warn('[b-dsh-workspace-organizer] overlay seat unavailable', error)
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
    }), 'b-organizer: git page type')
    try {
      slots.inject('sidebar.right.pane.tab', () => slots.register({ name: 'sidebar.right.pane.tab', key: PANEL_ID }, GitPanelBody))
    } catch (error) {
      console.warn('[b-dsh-workspace-organizer] right sidebar seat unavailable', error)
    }
  }
  // Session header: a git chip that opens that page.
  try {
    slots.inject('conversation.session.header.utilities', () => slots.register(
      { name: 'conversation.session.header.utilities', id: 'b-organizer.git-chip', order: 40 }, SessionGitChip,
    ))
  } catch (error) {
    console.warn('[b-dsh-workspace-organizer] session header seat unavailable', error)
  }

  // Seat swap.
  const seated = new Map<SlotEntry, unknown>()
  const repaint = (): void => {
    try {
      const off = slots.register({ name: SLOT, id: 'b-organizer-repaint', priority: 9999 }, () => null)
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
  ctx.effect(() => slots.subscribe(SLOT, seat), 'b-organizer: seat watcher')
  ctx.effect(() => () => {
    clearTimeout(timer)
    for (const [entry, Shipped] of seated) entry.component = Shipped
    seated.clear()
    repaint()
  }, 'b-organizer: restore the built-in list')
}
