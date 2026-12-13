/**
 * B-dsh Workspace Organizer — browser half (entry), DSH 0.3.0 slim edition.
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
import type { ComponentType } from 'react'
import { registerMenus } from '../organizer/menus.ts'
import { en, followLocale, NS, runtime, tr, zh } from '../organizer/runtime.ts'
import { startPolling } from '../organizer/stores.ts'
import { OrganizerDialogs } from '../organizer/ui.tsx'
import { GitGuideArt, GitPanelBody, PANEL_ID, PANEL_KIND, SessionGitChip } from '../organizer/panel.tsx'

export const name = 'b-dsh-workspace-organizer'
// Every service this plugin reads must be declared here, as DeepSeek's own plugins do.
export const inject = ['slots', 'contextMenus', 'locale', 'sessions', 'sidebarRight', 'sidebarRightTabs']

declare const __BWO_CSS__: string
const PACKAGE = '@ml-hub476/b-dsh-workspace-organizer'

type Dispose = () => void
type Slots = {
  register(options: Record<string, unknown>, component: unknown): Dispose
  inject(name: string, fn: () => undefined | Dispose | Iterable<Dispose>): void
}
type Ctx = { get(name: string): unknown; effect(fn: () => Dispose, label?: string): void } & Record<string, unknown>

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
}

export function apply(ctx: Ctx): void {
  const slots = ctx.get('slots') as Slots | undefined
  if (slots === undefined) return
  runtime.locale = ctx.get('locale') as typeof runtime.locale
  runtime.contextMenus = ctx.get('contextMenus') as typeof runtime.contextMenus
  runtime.get = (service: string) => {
    try { return ctx[service] ?? ctx.get(service) } catch { return undefined }
  }

  // Styles: our CSS, removed again on unload.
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

  // Git status polling.
  ctx.effect(() => startPolling(), 'b-organizer: git polling')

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
}
