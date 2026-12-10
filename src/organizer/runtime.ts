/**
 * Shared handles to the Client services this plugin uses, plus its locale.
 * Set once in `apply`; components read them through the helpers below.
 */
import { useSyncExternalStore } from 'react'
import { dialog } from './stores.ts'

export const NS = 'bWorkspaceOrganizer'

type Params = Record<string, string | number>
type LocaleService = {
  bind(ns: string): (key: string, params?: Params) => string
  register(ns: string, locale: string, dict: Record<string, string>): () => void
  subscribe(fn: () => void): () => void
  getSnapshot(): unknown
}
type ContextMenusService = {
  open(target: { kind: string; value: unknown }, point: { x: number; y: number }, options?: { button: string }): void
  notify(text: string, success?: boolean, action?: { label: string; run: () => void | Promise<void>; failureLabel: string }): void
}

type UiWorkspaceService = {
  pickDirectory(): Promise<string | null>
  openWorkspace(workspaceId: string): Promise<void>
}
type WorkspacesService = {
  create(input: { path: string }): Promise<{ workspaceId: string; title?: string }>
}

export const runtime: {
  locale: LocaleService | undefined
  contextMenus: ContextMenusService | undefined
  /** Resolved lazily: the shipped workspace package provides these. */
  get: (name: string) => unknown
} = { locale: undefined, contextMenus: undefined, get: () => undefined }

export function uiWorkspace(): UiWorkspaceService | undefined {
  return runtime.get('uiWorkspace') as UiWorkspaceService | undefined
}
export function workspacesService(): WorkspacesService | undefined {
  return runtime.get('workspaces') as WorkspacesService | undefined
}

export const en: Record<string, string> = {
  'meta.title': 'Workspace organizer',
  'section.fold': 'Fold the workspace list',
  'section.unfold': 'Show the workspace list',
  'section.hiddenCount': '{n} hidden',
  'folder.new': 'New folder…',
  'folder.addWorkspace': 'Add workspace here…',
  'folder.addWorkspaceFailed': 'Could not add that folder as a workspace.',
  'folder.addWorkspaceDone': 'Added {name} to this folder.',
  'folder.newSub': 'New subfolder…',
  'folder.rename': 'Rename folder…',
  'folder.delete': 'Delete folder…',
  'folder.moveUp': 'Move up',
  'folder.moveDown': 'Move down',
  'folder.moveTo': 'Move folder to',
  'folder.topLevel': 'Top level',
  'folder.menu': 'Folder actions for {name}',
  'folder.count': '{n} workspaces',
  'folder.emptyHint': 'Empty — right-click a workspace and choose Move to folder.',
  'folder.dialog.newTitle': 'New folder',
  'folder.dialog.renameTitle': 'Rename folder',
  'folder.dialog.name': 'Folder name',
  'folder.dialog.placeholder': 'For example: Research',
  'folder.dialog.create': 'Create',
  'folder.dialog.save': 'Save',
  'folder.dialog.deleteTitle': 'Delete folder “{name}”?',
  'folder.dialog.deleteBody': 'Its workspaces and subfolders move up one level. No files or sessions are deleted.',
  'folder.dialog.delete': 'Delete folder',
  'workspace.moveTo': 'Move to folder',
  'workspace.moveToNew': 'New folder with this workspace…',
  'workspace.noFolder': 'No folder (top level)',
  'git.menu': 'Git',
  'git.update': 'Update (pull)',
  'git.commit': 'Commit…',
  'git.push': 'Push',
  'git.check': 'Check now',
  'git.repoHeader': '{name} · {branch}',
  'git.state.clean': 'Up to date',
  'git.state.behind': '{n} new on GitHub — update available',
  'git.state.ahead': '{n} commits not pushed',
  'git.state.dirty': '{n} uncommitted changes',
  'git.state.diverged': 'Both sides changed — needs a merge',
  'git.state.conflict': 'Conflict — finish or abort the merge',
  'git.state.no-upstream': 'Branch not on GitHub yet — push to publish',
  'git.state.no-remote': 'Local only — no remote',
  'git.state.error': 'Could not read git status',
  'git.state.none': 'Not a git repository',
  'git.badge.aria': 'Git status for {name}: {status}. Open git actions.',
  'git.busy.pull': 'Updating…',
  'git.busy.push': 'Pushing…',
  'git.busy.commit': 'Committing…',
  'git.busy.fetch': 'Checking GitHub…',
  'git.done.pull': '{name} is up to date.',
  'git.done.push': '{name} pushed.',
  'git.done.commit': '{name}: changes committed.',
  'git.failed.pull': 'Update of {name} stopped.',
  'git.failed.push': 'Push of {name} failed.',
  'git.failed.commit': 'Commit in {name} failed.',
  'git.showDetails': 'Details',
  'git.lastChecked': 'Checked GitHub {when}',
  'git.neverChecked': 'Not checked with GitHub yet',
  'git.changesSummary': '{staged} staged · {unstaged} changed · {untracked} new',
  'commit.title': 'Commit changes in {name}',
  'commit.description': 'Every changed file below is saved into git with your message. Nothing is uploaded until you push.',
  'commit.message': 'Commit message',
  'commit.placeholder': 'What did you change? e.g. “Add figure 3 draft”',
  'commit.loading': 'Reading changed files…',
  'commit.none': 'Nothing to commit — no changed files.',
  'commit.more': '…and {n} more',
  'commit.confirm': 'Commit',
  'commit.confirmPush': 'Commit and push',
  'output.title': 'Git said',
  'panel.title': 'Git changes',
  'panel.guide': 'What changed in this session\'s workspace, file by file, with Update, Commit and Push.',
  'panel.openAria': 'Open Git changes. {status}',
  'panel.noSession': 'Open a session to see its git changes.',
  'panel.loading': 'Reading git…',
  'panel.outside': 'This session\'s folder is not inside a registered workspace.',
  'panel.noRepo': 'No git repository in this workspace.',
  'panel.repos': 'Repositories in this workspace',
  'panel.detached': 'detached',
  'panel.noChanges': 'No uncommitted changes.',
  'panel.group.conflict': 'Conflicts',
  'panel.group.staged': 'Staged',
  'panel.group.changed': 'Changed',
  'panel.group.new': 'New files',
  'panel.kind.modified': 'M',
  'panel.kind.added': 'A',
  'panel.kind.deleted': 'D',
  'panel.kind.renamed': 'R',
  'panel.kind.untracked': 'N',
  'panel.kind.conflict': '!',
  'panel.openFile': 'Open file',
  'panel.openFileNamed': 'Open {name}',
  'panel.openFailed': 'Could not open the file.',
  'panel.diffOf': 'Changes in {name}',
  'panel.diffLoading': 'Loading changes…',
  'panel.binary': 'Binary file — no text diff.',
  'panel.tooBig': 'File too large to show here.',
  'panel.noDiff': 'No line changes (only mode or rename).',
  'panel.truncated': '…cut here — the change is too long to show in full.',
  'close': 'Close',
  'cancel': 'Cancel',
  'time.justNow': 'just now',
  'time.minutes': '{n} min ago',
  'time.hours': '{n} h ago',
  'time.days': '{n} d ago',
}

export const zh: Record<string, string> = {
  'meta.title': '工作区整理',
  'section.fold': '收起工作区列表',
  'section.unfold': '展开工作区列表',
  'section.hiddenCount': '已收起 {n} 个',
  'folder.new': '新建文件夹…',
  'folder.addWorkspace': '在这里添加工作区…',
  'folder.addWorkspaceFailed': '无法把这个文件夹添加为工作区。',
  'folder.addWorkspaceDone': '已把 {name} 加入这个文件夹。',
  'folder.newSub': '新建子文件夹…',
  'folder.rename': '重命名文件夹…',
  'folder.delete': '删除文件夹…',
  'folder.moveUp': '上移',
  'folder.moveDown': '下移',
  'folder.moveTo': '把文件夹移到',
  'folder.topLevel': '最上层',
  'folder.menu': '{name} 的文件夹操作',
  'folder.count': '{n} 个工作区',
  'folder.emptyHint': '空文件夹——右键工作区，选择“移到文件夹”。',
  'folder.dialog.newTitle': '新建文件夹',
  'folder.dialog.renameTitle': '重命名文件夹',
  'folder.dialog.name': '文件夹名称',
  'folder.dialog.placeholder': '例如：科研',
  'folder.dialog.create': '创建',
  'folder.dialog.save': '保存',
  'folder.dialog.deleteTitle': '删除文件夹“{name}”？',
  'folder.dialog.deleteBody': '其中的工作区和子文件夹会上移一层。不会删除任何文件或会话。',
  'folder.dialog.delete': '删除文件夹',
  'workspace.moveTo': '移到文件夹',
  'workspace.moveToNew': '新建文件夹并放入…',
  'workspace.noFolder': '不放文件夹（最上层）',
  'git.menu': 'Git',
  'git.update': '更新（pull）',
  'git.commit': '提交…',
  'git.push': '推送（push）',
  'git.check': '立即检查',
  'git.repoHeader': '{name} · {branch}',
  'git.state.clean': '已是最新',
  'git.state.behind': 'GitHub 上有 {n} 个新提交——可以更新',
  'git.state.ahead': '{n} 个提交还没推送',
  'git.state.dirty': '{n} 处改动还没提交',
  'git.state.diverged': '两边都有新改动——需要合并',
  'git.state.conflict': '有冲突——需要完成或放弃合并',
  'git.state.no-upstream': '这个分支还不在 GitHub 上——推送即可发布',
  'git.state.no-remote': '只在本机——没有远程仓库',
  'git.state.error': '无法读取 git 状态',
  'git.state.none': '不是 git 仓库',
  'git.badge.aria': '{name} 的 Git 状态：{status}。打开 Git 操作。',
  'git.busy.pull': '正在更新…',
  'git.busy.push': '正在推送…',
  'git.busy.commit': '正在提交…',
  'git.busy.fetch': '正在检查 GitHub…',
  'git.done.pull': '{name} 已是最新。',
  'git.done.push': '{name} 已推送。',
  'git.done.commit': '{name}：改动已提交。',
  'git.failed.pull': '{name} 的更新已停止。',
  'git.failed.push': '{name} 推送失败。',
  'git.failed.commit': '{name} 提交失败。',
  'git.showDetails': '详情',
  'git.lastChecked': '{when}检查过 GitHub',
  'git.neverChecked': '还没和 GitHub 核对过',
  'git.changesSummary': '已暂存 {staged} · 已修改 {unstaged} · 新文件 {untracked}',
  'commit.title': '提交 {name} 的改动',
  'commit.description': '下面所有改动的文件都会带着你的说明存进 git。推送之前不会上传。',
  'commit.message': '提交说明',
  'commit.placeholder': '改了什么？例如“加入图 3 草稿”',
  'commit.loading': '正在读取改动的文件…',
  'commit.none': '没有可提交的改动。',
  'commit.more': '……还有 {n} 个',
  'commit.confirm': '提交',
  'commit.confirmPush': '提交并推送',
  'output.title': 'Git 的输出',
  'panel.title': 'Git 改动',
  'panel.guide': '这个会话所在工作区改了什么，逐个文件查看，并可更新、提交、推送。',
  'panel.openAria': '打开 Git 改动。{status}',
  'panel.noSession': '打开一个会话即可查看它的 git 改动。',
  'panel.loading': '正在读取 git…',
  'panel.outside': '这个会话的文件夹不在任何已登记的工作区里。',
  'panel.noRepo': '这个工作区里没有 git 仓库。',
  'panel.repos': '这个工作区里的仓库',
  'panel.detached': '游离状态',
  'panel.noChanges': '没有未提交的改动。',
  'panel.group.conflict': '冲突',
  'panel.group.staged': '已暂存',
  'panel.group.changed': '已修改',
  'panel.group.new': '新文件',
  'panel.kind.modified': '改',
  'panel.kind.added': '增',
  'panel.kind.deleted': '删',
  'panel.kind.renamed': '名',
  'panel.kind.untracked': '新',
  'panel.kind.conflict': '!',
  'panel.openFile': '打开文件',
  'panel.openFileNamed': '打开 {name}',
  'panel.openFailed': '无法打开这个文件。',
  'panel.diffOf': '{name} 的改动',
  'panel.diffLoading': '正在读取改动…',
  'panel.binary': '二进制文件——没有文字对比。',
  'panel.tooBig': '文件太大，这里不显示。',
  'panel.noDiff': '没有行内容改动（只改了权限或名字）。',
  'panel.truncated': '……到此截断——改动太长，无法全部显示。',
  'close': '关闭',
  'cancel': '取消',
  'time.justNow': '刚刚',
  'time.minutes': '{n} 分钟前',
  'time.hours': '{n} 小时前',
  'time.days': '{n} 天前',
}

function format(template: string, params?: Params): string {
  if (params === undefined) return template
  return template.replace(/\{(\w+)\}/g, (token, name: string) => (params[name] === undefined ? token : String(params[name])))
}

let bound: ((key: string, params?: Params) => string) | undefined

/**
 * Translate one key. The locale service picks the language; our own formatter
 * fills `{name}` placeholders so the result never depends on its syntax.
 */
export function tr(key: string, params?: Params): string {
  let template: string | undefined
  try {
    bound ??= runtime.locale?.bind(NS)
    const value = bound?.(key)
    if (typeof value === 'string' && value !== key && value !== `${NS}.${key}`) template = value
  } catch { /* fall back to English */ }
  return format(template ?? en[key] ?? key, params)
}

/* Language changes bump a counter; components re-render when it moves. */
let localeVersion = 0
const localeListeners = new Set<() => void>()

/** Called once from apply(): follow the locale service. Returns the unsubscribe. */
export function followLocale(): () => void {
  const off = runtime.locale?.subscribe(() => {
    localeVersion += 1
    bound = undefined
    for (const listener of [...localeListeners]) listener()
  })
  return () => { off?.() }
}

function subscribeLocale(listener: () => void): () => void {
  localeListeners.add(listener)
  return () => { localeListeners.delete(listener) }
}

/** Re-render on language change and return the translator. */
export function useTr(): typeof tr {
  useSyncExternalStore(subscribeLocale, () => localeVersion, () => localeVersion)
  return tr
}

export function notify(text: string, success: boolean, details?: string): void {
  const menus = runtime.contextMenus
  if (menus === undefined) return
  if (details !== undefined && details.trim() !== '') {
    menus.notify(text, success, {
      label: tr('git.showDetails'),
      run: () => { dialog.set({ kind: 'git-output', title: text, output: details }) },
      failureLabel: text,
    })
  } else {
    menus.notify(text, success)
  }
}

export function relativeTime(epoch: number | null): string {
  if (epoch === null) return ''
  const seconds = Math.max(0, (Date.now() - epoch) / 1000)
  if (seconds < 60) return tr('time.justNow')
  if (seconds < 3600) return tr('time.minutes', { n: Math.floor(seconds / 60) })
  if (seconds < 86400) return tr('time.hours', { n: Math.floor(seconds / 3600) })
  return tr('time.days', { n: Math.floor(seconds / 86400) })
}
