/**
 * Shared handles to the Client services this plugin uses, plus its locale.
 * Set once in `apply`; components read them through the helpers below.
 */
import { useSyncExternalStore } from 'react'
import { dialog, panelTarget } from './stores.ts'

export const NS = 'bWorkspaceEnhancer'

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
  /** Resolved lazily from the client services this plugin declares. */
  get: (name: string) => unknown
} = { locale: undefined, contextMenus: undefined, get: () => undefined }

/** The shipped workspace package's services, read lazily; absent in some compositions. */
export function uiWorkspace(): UiWorkspaceService | undefined {
  return runtime.get('uiWorkspace') as UiWorkspaceService | undefined
}
export function workspacesService(): WorkspacesService | undefined {
  return runtime.get('workspaces') as WorkspacesService | undefined
}

export const en: Record<string, string> = {
  'meta.title': 'Workspace Enhancer',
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
  'git.badge.hint': 'Click: show changes in the right sidebar · Right-click: Update / Commit / Push',
  'panel.cantOpen': 'Could not open the Git changes page.',
  'panel.needSession': 'Open a session first, then click again — the right sidebar belongs to a session.',
  'git.viewChanges': 'Show changes in right sidebar',
  'git.viewChangesNamed': 'Show the changes of {name} in the right sidebar',
  'panel.pointed': 'Showing workspace “{name}” — not the open session',
  'panel.backToSession': 'Back to this session',
  'cmp.github': 'GitHub',
  'cmp.github.short': 'GitHub',
  'cmp.local': 'This computer',
  'cmp.local.short': 'This computer',
  'cmp.lastCommit': 'Last commit',
  'cmp.localFile': 'your file on this computer',
  'cmp.commonVersion': 'the version you both had',
  'cmp.uncommitted': '{n} uncommitted',
  'cmp.toPush': '{n} commit(s) only here — to push',
  'cmp.toUpdate': '{n} commit(s) only on GitHub — to update',
  'cmp.compare': 'What to compare',
  'cmp.base.online': 'This computer vs GitHub',
  'cmp.base.onlineTip': 'Every file that differs between your folder and the online copy of the main branch (as of the last check).',
  'cmp.base.head': 'Uncommitted only',
  'cmp.base.headTip': 'Only what you changed since your last commit.',
  'cmp.reload': 'Reload',
  'cmp.noOnline': 'This repository has no online copy to compare with, so only uncommitted changes are shown.',
  'cmp.noCommits': 'This repository has no commits yet.',
  'cmp.staleNote': 'GitHub has newer commits than this computer. Files marked ↓ come with Update.',
  'cmp.same': 'No differences: this computer matches GitHub.',
  'cmp.filesDiffer': '{n} files differ',
  'cmp.filter': 'Which files',
  'cmp.filter.all': 'All {n}',
  'cmp.filter.local': 'Changed here {n}',
  'cmp.filter.online': 'Changed on GitHub {n}',
  'cmp.filter.localTip': 'Files you changed on this computer (to push)',
  'cmp.filter.onlineTip': 'Files changed on GitHub (an Update brings them in)',
  'cmp.search': 'Filter files…',
  'cmp.tree': 'Tree',
  'cmp.list': 'List',
  'cmp.layoutTree': 'Tree or list',
  'cmp.showAll': 'Also show unchanged files',
  'cmp.key': '↑ changed here · ↓ changed on GitHub · ⇅ both · ● not committed',
  'cmp.noMatch': 'No file matches.',
  'cmp.treeAria': 'Files that differ, in folders',
  'cmp.truncatedList': 'Only the first files are listed.',
  'cmp.pick': 'Pick a file to read it or see what changed.',
  'cmp.folderTip': '{n} changed file(s) in this folder',
  'cmp.notCommitted': 'Not committed yet',
  'cmp.status.A': 'New file',
  'cmp.status.M': 'Changed',
  'cmp.status.D': 'Removed',
  'cmp.side.local': 'Changed on this computer',
  'cmp.side.online': 'Changed only on GitHub',
  'cmp.side.both': 'Changed on both sides',
  'cmp.viewAs': 'View',
  'cmp.view.changes': 'Changes',
  'cmp.view.changesTip': 'Old code vs new code, line by line',
  'cmp.view.localTip': 'The whole file as it is on this computer',
  'cmp.view.githubTip': 'The whole file as it is on GitHub (read-only)',
  'cmp.layout': 'Layout',
  'cmp.unified': 'Unified',
  'cmp.split': 'Side by side',
  'cmp.fullFile': 'Whole file',
  'versions.tab': 'Updates',
  'versions.col.action': 'Action',
  'updates.action': 'Update',
  'updates.updating': 'Updating…',
  'updates.updateAll': 'Update all ({n})',
  'updates.open': 'Open',
  'updates.tip.replace': 'Replace {from} with {to}. DSH removes the old version and installs the new one, and puts the old one back if that fails.',
  'updates.tip.link': 'Pull the new commits from GitHub into the plugin’s folder. Fast-forward only: nothing is merged or forced.',
  'updates.block.diverged': 'This folder has commits GitHub does not, so it cannot be fast-forwarded. Use the workspace’s Git menu.',
  'updates.block.no-new-version': 'GitHub has new commits but no new version number, so DSH cannot install it as an update.',
  'updates.block.unknown-spec': 'DSH cannot update this one from here.',
  'versions.checking': 'Checking…',
  'versions.checkAgain': 'Check again',
  'versions.unavailable': 'DSH’s plugin manager is not running, so versions cannot be compared.',
  'versions.empty': 'No installed plugins to compare yet.',
  'versions.col.plugin': 'Plugin',
  'versions.col.installed': 'Installed',
  'versions.col.newest': 'Newest',
  'versions.col.status': 'Status',
  'versions.col.source': 'Installed from',
  'versions.status.update': 'Update available',
  'versions.status.current': 'Up to date',
  'versions.status.unknown': 'Could not check',
  'versions.status.untracked': 'Not compared',
  'versions.source.registry': 'npm',
  'versions.source.git': 'GitHub',
  'versions.source.link': 'Local folder',
  'versions.source.other': 'Other',
  'versions.newCommits': '{n} new commits',
  'versions.newCommit.one': '1 new commit',
  'versions.newerCommit': 'newer commit {c}',
  'versions.badge.newest': 'Newest: {v}',
  'versions.badge.latest': 'Latest version',
  'versions.how.title': 'How each is compared',
  'versions.how.registry': 'npm: the newest published version that works with this DSH. Update replaces the installed version with it.',
  'versions.how.git': 'GitHub: the repository’s newest commit and the version it carries. Update replaces the installed version with it, and needs a new version number.',
  'versions.how.link': 'Local folder: whether GitHub has commits your folder does not. Update pulls them into the folder (fast-forward only), then reload or restart DSH to run the new code.',
  'plugins.upToDate': 'All {n} plugins are up to date',
  'plugins.updates': '{n} plugins have a newer version',
  'plugins.unknown': '{n} could not be checked',
  'plugins.more': '…and {n} more',
  'plugins.checked': 'Checked {when}',
  'plugins.failed': 'Could not check whether the plugins are up to date',
  'plugins.line.registry': '{title}: {from} → {to}',
  'plugins.line.git': '{title}: newer commit {to} on GitHub',
  'plugins.line.link': '{title}: {commits} on GitHub',
  'plugins.line.linkVersion': '{title}: {commits} on GitHub ({from} → {to})',
  'attention.warning': '{n} waiting for you',
  'attention.error': '{n} failed',
  'attention.done': '{n} finished, not viewed yet',
  'attention.ongoing': '{n} running',
  'cmp.fold.hideFiles': 'Fold the file list',
  'cmp.fold.showFiles': 'Show the file list',
  'cmp.fold.hideViewer': 'Fold the file viewer',
  'cmp.fold.showViewer': 'Show the file viewer',
  'cmp.fold.folded': 'folded',
  'cmp.unchanged': 'unchanged',
  'cmp.old': 'Old',
  'cmp.new': 'New',
  'cmp.legendAria': 'Which side is old and which is new',
  'cmp.diffAria': 'Line changes',
  'cmp.incomingNote': 'Only GitHub changed this file. This is what Update would bring in — you do not have it yet.',
  'cmp.bothNote': 'Both sides changed this file, so lines from both appear here.',
  'cmp.viewingGithub': 'GitHub’s copy · {ref} @ {sha} · read-only, not your file',
  'cmp.viewingLocal': 'Your file on this computer',
  'cmp.notOnGithub': 'This file is not on GitHub (it is new here).',
  'cmp.notHere': 'This file is not on this computer (removed here, or new on GitHub).',
  'cmp.githubFileAria': 'GitHub’s copy of {name}',
  'cmp.localFileAria': 'Local copy of {name}',
  'cmp.openIn': 'Open in',
  'cmp.openFolder': 'Open this folder in…',
  'cmp.openFile': 'Open this file in…',
  'cmp.reveal': 'Show in {app}',
  'cmp.openWith': 'Open in {app}',
  'cmp.openFailed': 'Could not open it in {app}.',
  'close': 'Close',
  'cancel': 'Cancel',
  'time.justNow': 'just now',
  'time.minutes': '{n} min ago',
  'time.hours': '{n} h ago',
  'time.days': '{n} d ago',
  'overview.tab': 'Workspace',
  'overview.eyebrow': 'Workspace overview',
  'overview.refresh': 'Refresh',
  'overview.openSide': 'Open in right sidebar',
  'overview.cantOpen': 'Could not open the Workspace overview in the right sidebar.',
  'overview.guide': 'This session\'s workspace — its git state — and the Connectors in this profile, in one place.',
  'overview.git.title': 'Git',
  'overview.git.open': 'Git changes',
  'overview.git.repoCount': '{n} repos',
  'overview.git.repoCountOne': '{n} repo',
  'overview.repo.changes': 'View changes',
  'overview.connectors.title': 'Connectors',
  'overview.connectors.hint': 'DSH Connectors for this profile — not tied to one workspace.',
  'overview.connectors.open': 'Open Connectors',
  'overview.connectors.official': 'Official connectors',
  'overview.connectors.officialUnavailable': 'Official connector status is not available right now.',
  'overview.connectors.custom': 'Custom MCP servers',
  'overview.connectors.customUnavailable': 'Custom MCP servers are not available in this profile.',
  'overview.connectors.disabled': 'The Connectors bundle is off. Turn it on in Plugins → Connectors to see and manage MCP servers.',
  'overview.connectors.none': 'No custom MCP servers yet.',
  'overview.connectors.loading': 'Reading connectors…',
  'overview.connectors.error': 'Could not read the connectors.',
  'overview.connectors.retry': 'Try again',
  'overview.connectors.on': 'On',
  'overview.connectors.off': 'Off',
  'overview.connectors.missing': 'Not installed',
  'overview.connectors.failed': 'Failed',
  'overview.connectors.unknown': 'Unknown',
  'overview.connectors.transport.http': 'Remote (HTTP)',
  'overview.connectors.transport.stdio': 'Local command',
  'overview.connectors.openFailed': 'Could not open the Connectors page.',
  'connector.feishu': 'Feishu',
  'connector.wecom': 'WeCom',
  'connector.dingtalk': 'DingTalk',
  'connector.tencent-meeting': 'Tencent Meeting',
  'connector.notion': 'Notion',
  'connector.tencent-docs': 'Tencent Docs',
  'connector.linear': 'Linear',
}

export const zh: Record<string, string> = {
  'meta.title': '工作区增强',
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
  'git.badge.hint': '点击：在右侧栏查看改动 · 右键：更新 / 提交 / 推送',
  'panel.cantOpen': '无法打开 Git 改动页。',
  'panel.needSession': '请先打开一个会话，再点一次——右侧栏属于会话。',
  'git.viewChanges': '在右侧栏查看改动',
  'git.viewChangesNamed': '在右侧栏查看 {name} 的改动',
  'panel.pointed': '正在显示工作区“{name}”——不是当前会话',
  'panel.backToSession': '回到本会话',
  'cmp.github': 'GitHub',
  'cmp.github.short': 'GitHub',
  'cmp.local': '本机',
  'cmp.local.short': '本机',
  'cmp.lastCommit': '上次提交',
  'cmp.localFile': '你本机上的文件',
  'cmp.commonVersion': '双方原本都有的版本',
  'cmp.uncommitted': '{n} 处未提交',
  'cmp.toPush': '{n} 个提交只在本机——待推送',
  'cmp.toUpdate': '{n} 个提交只在 GitHub——待更新',
  'cmp.compare': '比较什么',
  'cmp.base.online': '本机 vs GitHub',
  'cmp.base.onlineTip': '你的文件夹与主分支在线副本（上次检查时）之间所有不同的文件。',
  'cmp.base.head': '仅未提交',
  'cmp.base.headTip': '只看上次提交之后你改动的部分。',
  'cmp.reload': '重新读取',
  'cmp.noOnline': '这个仓库没有可比较的在线副本，所以只显示未提交的改动。',
  'cmp.noCommits': '这个仓库还没有提交。',
  'cmp.staleNote': 'GitHub 上的提交比本机新。标有 ↓ 的文件会在“更新”时带来。',
  'cmp.same': '没有差异：本机与 GitHub 一致。',
  'cmp.filesDiffer': '{n} 个文件不同',
  'cmp.filter': '显示哪些文件',
  'cmp.filter.all': '全部 {n}',
  'cmp.filter.local': '本机改动 {n}',
  'cmp.filter.online': 'GitHub 改动 {n}',
  'cmp.filter.localTip': '你在本机改动的文件（待推送）',
  'cmp.filter.onlineTip': 'GitHub 上改动的文件（更新时带来）',
  'cmp.search': '筛选文件…',
  'cmp.tree': '树形',
  'cmp.list': '列表',
  'cmp.layoutTree': '树形或列表',
  'cmp.showAll': '同时显示未改动的文件',
  'cmp.key': '↑ 本机改动 · ↓ GitHub 改动 · ⇅ 两边都改 · ● 未提交',
  'cmp.noMatch': '没有匹配的文件。',
  'cmp.treeAria': '有差异的文件，按文件夹排列',
  'cmp.truncatedList': '只列出了前面一部分文件。',
  'cmp.pick': '选一个文件，阅读它或查看改了什么。',
  'cmp.folderTip': '这个文件夹里有 {n} 个改动文件',
  'cmp.notCommitted': '还没有提交',
  'cmp.status.A': '新文件',
  'cmp.status.M': '已修改',
  'cmp.status.D': '已删除',
  'cmp.side.local': '本机改动的',
  'cmp.side.online': '只有 GitHub 改动的',
  'cmp.side.both': '两边都改动的',
  'cmp.viewAs': '查看方式',
  'cmp.view.changes': '改动',
  'cmp.view.changesTip': '逐行对比旧代码与新代码',
  'cmp.view.localTip': '本机上的完整文件',
  'cmp.view.githubTip': 'GitHub 上的完整文件（只读）',
  'cmp.layout': '排版',
  'cmp.unified': '合并',
  'cmp.split': '左右对照',
  'cmp.fullFile': '整个文件',
  'versions.tab': '更新',
  'versions.col.action': '操作',
  'updates.action': '更新',
  'updates.updating': '正在更新…',
  'updates.updateAll': '全部更新（{n}）',
  'updates.open': '打开',
  'updates.tip.replace': '把 {from} 换成 {to}。DSH 会先移除旧版本再安装新版本，失败时会装回旧版本。',
  'updates.tip.link': '把 GitHub 上的新提交拉到插件所在文件夹。只做快进：不会合并，也不会强制。',
  'updates.block.diverged': '这个文件夹里有 GitHub 上没有的提交，无法快进。请用工作区的 Git 菜单。',
  'updates.block.no-new-version': 'GitHub 上有新提交，但版本号没变，DSH 无法把它当作更新安装。',
  'updates.block.unknown-spec': 'DSH 无法在这里更新它。',
  'versions.checking': '正在检查…',
  'versions.checkAgain': '重新检查',
  'versions.unavailable': 'DSH 的插件管理器没有运行，无法比较版本。',
  'versions.empty': '还没有可比较的已安装插件。',
  'versions.col.plugin': '插件',
  'versions.col.installed': '当前版本',
  'versions.col.newest': '最新版本',
  'versions.col.status': '状态',
  'versions.col.source': '安装来源',
  'versions.status.update': '可更新',
  'versions.status.current': '已是最新',
  'versions.status.unknown': '无法检查',
  'versions.status.untracked': '未比较',
  'versions.source.registry': 'npm',
  'versions.source.git': 'GitHub',
  'versions.source.link': '本地文件夹',
  'versions.source.other': '其他',
  'versions.newCommits': '{n} 个新提交',
  'versions.newCommit.one': '1 个新提交',
  'versions.newerCommit': '更新的提交 {c}',
  'versions.badge.newest': '最新：{v}',
  'versions.badge.latest': '已是最新版',
  'versions.how.title': '各自怎么比较',
  'versions.how.registry': 'npm：与当前 DSH 兼容的、最新发布的版本。“更新”会用它替换已安装的版本。',
  'versions.how.git': 'GitHub：仓库最新的提交及其版本号。“更新”会用它替换已安装的版本，且需要版本号变高。',
  'versions.how.link': '本地文件夹：GitHub 上是否有你的文件夹没有的提交。“更新”会把它们拉进文件夹（只做快进），之后重新加载或重启 DSH 才会运行新代码。',
  'plugins.upToDate': '{n} 个插件都是最新版',
  'plugins.updates': '{n} 个插件有新版本',
  'plugins.unknown': '{n} 个无法检查',
  'plugins.more': '……还有 {n} 个',
  'plugins.checked': '{when}检查',
  'plugins.failed': '无法检查插件是否为最新版',
  'plugins.line.registry': '{title}：{from} → {to}',
  'plugins.line.git': '{title}：GitHub 上有新提交 {to}',
  'plugins.line.link': '{title}：GitHub 上有 {commits}',
  'plugins.line.linkVersion': '{title}：GitHub 上有 {commits}（{from} → {to}）',
  'attention.warning': '{n} 个在等你处理',
  'attention.error': '{n} 个出错了',
  'attention.done': '{n} 个已完成，还没看',
  'attention.ongoing': '{n} 个正在运行',
  'cmp.fold.hideFiles': '收起文件列表',
  'cmp.fold.showFiles': '展开文件列表',
  'cmp.fold.hideViewer': '收起文件查看器',
  'cmp.fold.showViewer': '展开文件查看器',
  'cmp.fold.folded': '已收起',
  'cmp.unchanged': '未改动',
  'cmp.old': '旧',
  'cmp.new': '新',
  'cmp.legendAria': '哪边是旧、哪边是新',
  'cmp.diffAria': '逐行改动',
  'cmp.incomingNote': '这个文件只有 GitHub 改过。这是“更新”会带来的内容——你还没有。',
  'cmp.bothNote': '这个文件两边都改过，所以这里会出现两边的行。',
  'cmp.viewingGithub': 'GitHub 上的副本 · {ref} @ {sha} · 只读，不是你的文件',
  'cmp.viewingLocal': '你本机上的文件',
  'cmp.notOnGithub': '这个文件不在 GitHub 上（是本机新增的）。',
  'cmp.notHere': '这个文件不在本机上（本机已删除，或是 GitHub 新增的）。',
  'cmp.githubFileAria': '{name} 在 GitHub 上的副本',
  'cmp.localFileAria': '{name} 的本机副本',
  'cmp.openIn': '打开方式',
  'cmp.openFolder': '用以下方式打开这个文件夹…',
  'cmp.openFile': '用以下方式打开这个文件…',
  'cmp.reveal': '在 {app} 中显示',
  'cmp.openWith': '用 {app} 打开',
  'cmp.openFailed': '无法用 {app} 打开。',
  'close': '关闭',
  'cancel': '取消',
  'time.justNow': '刚刚',
  'time.minutes': '{n} 分钟前',
  'time.hours': '{n} 小时前',
  'time.days': '{n} 天前',
  'overview.tab': '工作区',
  'overview.eyebrow': '工作区概览',
  'overview.refresh': '刷新',
  'overview.openSide': '在右侧栏打开',
  'overview.cantOpen': '无法在右侧栏打开工作区概览。',
  'overview.guide': '在一个页面里查看当前会话工作区的 Git 状态，以及此配置文件的连接器。',
  'overview.git.title': 'Git',
  'overview.git.open': 'Git 改动',
  'overview.git.repoCount': '{n} 个仓库',
  'overview.git.repoCountOne': '{n} 个仓库',
  'overview.repo.changes': '查看改动',
  'overview.connectors.title': '连接器',
  'overview.connectors.hint': '当前配置文件的 DSH 连接器——属于整个配置文件，不属于某个工作区。',
  'overview.connectors.open': '打开连接器',
  'overview.connectors.official': '官方连接器',
  'overview.connectors.officialUnavailable': '暂时读不到官方连接器的状态。',
  'overview.connectors.custom': '自定义 MCP 服务器',
  'overview.connectors.customUnavailable': '此配置文件中无法使用自定义 MCP 服务器。',
  'overview.connectors.disabled': '连接器功能未开启。请在“插件 → 连接器”中开启，以查看和管理 MCP 服务器。',
  'overview.connectors.none': '还没有自定义 MCP 服务器。',
  'overview.connectors.loading': '正在读取连接器…',
  'overview.connectors.error': '读取连接器失败。',
  'overview.connectors.retry': '重试',
  'overview.connectors.on': '已开启',
  'overview.connectors.off': '已关闭',
  'overview.connectors.missing': '未安装',
  'overview.connectors.failed': '启动失败',
  'overview.connectors.unknown': '未知',
  'overview.connectors.transport.http': '远程（HTTP）',
  'overview.connectors.transport.stdio': '本地命令',
  'overview.connectors.openFailed': '无法打开连接器页面。',
  'connector.feishu': '飞书',
  'connector.wecom': '企业微信',
  'connector.dingtalk': '钉钉',
  'connector.tencent-meeting': '腾讯会议',
  'connector.notion': 'Notion',
  'connector.tencent-docs': '腾讯文档',
  'connector.linear': 'Linear',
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

/* ------------------------------------------------------------------ */
/* Session working directory (0.3.0: read from the sessions service)   */
/* ------------------------------------------------------------------ */

type SessionsListSnapshot = { byId?: Readonly<Record<string, { cwd?: string } | undefined>> }
type SessionsService = {
  list?: {
    subscribe(listener: () => void): () => void
    getSnapshot(): SessionsListSnapshot
  }
}

/**
 * The open Session's working directory, read from the client `sessions`
 * service's list store. DSH 0.3.0 seats no longer inject a `useSessions` hook,
 * so the panel and the chip read the same store the built-in UI reads.
 */
export function useSessionCwd(sessionId: string | undefined): string | undefined {
  const sessions = runtime.get('sessions') as SessionsService | undefined
  const list = sessions?.list
  const snapshot = useSyncExternalStore(
    (listener) => list?.subscribe(listener) ?? (() => {}),
    () => list?.getSnapshot() ?? {},
    () => list?.getSnapshot() ?? {},
  )
  if (sessionId === undefined) return undefined
  return snapshot.byId?.[sessionId]?.cwd
}

export function relativeTime(epoch: number | null): string {
  if (epoch === null) return ''
  const seconds = Math.max(0, (Date.now() - epoch) / 1000)
  if (seconds < 60) return tr('time.justNow')
  if (seconds < 3600) return tr('time.minutes', { n: Math.floor(seconds / 60) })
  if (seconds < 86400) return tr('time.hours', { n: Math.floor(seconds / 3600) })
  return tr('time.days', { n: Math.floor(seconds / 86400) })
}

/** The right-sidebar page type this plugin registers. */
export const PANEL_KIND = 'b-enhancer-git'

/**
 * Open the right sidebar on the Git changes page, in one step.
 * With a target, the page shows that workspace/repo; without one, the open session's folder.
 * A failure is shown to the user (never swallowed), with the reason.
 */
export function openChangesPage(target?: { path: string; label: string; repoId?: string }): void {
  const sidebar = runtime.get('sidebarRight') as {
    openTab?: (kind: string, options?: Record<string, unknown>) => void
    isExpanded?: () => boolean
    toggleExpanded?: () => void
  } | undefined
  if (sidebar?.openTab === undefined) {
    notify(tr('panel.cantOpen'), false, 'The right sidebar service is not available (sidebarRight).')
    return
  }
  panelTarget.set(target === undefined ? null : { path: target.path, label: target.label, ...(target.repoId === undefined ? {} : { repoId: target.repoId }) })
  try {
    sidebar.openTab(PANEL_KIND)
    // Opening a page reveals the column; make sure, for the case where it stayed folded.
    if (sidebar.isExpanded?.() === false) sidebar.toggleExpanded?.()
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    console.warn('[b-dsh-workspace-enhancer] could not open the Git page', error)
    if (/no session surface/i.test(message)) notify(tr('panel.needSession'), false)
    else notify(tr('panel.cantOpen'), false, message)
  }
}

/**
 * Open DSH's Connectors page (Plugins → Connectors). `pluginNavigation` only
 * opens the Plugins list on its Installed tab, so after that we select the
 * contributed Connectors tab (whose SegmentedTabs id ends in `-connectors`)
 * once the page has rendered. When it cannot be found the Plugins page stays
 * open; the user can pick Connectors there.
 */
export function openConnectorsPage(): void {
  const nav = runtime.get('pluginNavigation') as { openList?: () => void } | undefined
  const layout = runtime.get('layout') as { selectPanel?: (id: string) => void } | undefined
  let opened = false
  try {
    if (typeof nav?.openList === 'function') {
      nav.openList()
      opened = true
    }
  } catch { /* fall through to the layout service */ }
  if (!opened) {
    try {
      layout?.selectPanel?.('plugins')
      opened = layout !== undefined && typeof layout.selectPanel === 'function'
    } catch { /* reported below */ }
  }
  if (!opened) {
    notify(tr('overview.connectors.openFailed'), false, 'The Plugins page is not available (pluginNavigation / layout).')
    return
  }
  let tries = 0
  const pickConnectorsTab = (): void => {
    tries += 1
    const byId = document.querySelector<HTMLElement>('[role="tab"][id$="-connectors"]')
    let tab = byId
    if (tab === null) {
      const labels = ['Connectors', '连接器']
      tab = [...document.querySelectorAll<HTMLElement>('[role="tab"]')]
        .find(node => labels.includes((node.textContent ?? '').trim())) ?? null
    }
    if (tab !== null) {
      tab.click()
      return
    }
    if (tries < 25) setTimeout(pickConnectorsTab, 100)
  }
  setTimeout(pickConnectorsTab, 60)
}
