/**
 * Right-click / "…" menu entries, contributed through DSH's shared menu
 * service so they look and behave like the built-in ones:
 *  - Workspace menu: Git ▸, Move to folder ▸, New folder with this workspace…
 *  - Folder menu (our own target kind): new subfolder, rename, move, delete
 *  - Git menu (our own target kind, opened from the status chip)
 */
import type { RepoStatus } from './api.ts'
import {
  canMoveItem, childFolders, descendantsOf, dialog, folderPath, folders, git, gitActions, layout, levelBridge, moveItem,
} from './stores.ts'
import { folderItem, workspaceItem } from './levels.ts'
import { changeCount, FOLDER_TARGET, GIT_TARGET, repoDetailParts } from './ui.tsx'
import { notify, openChangesPage, relativeTime, tr, uiWorkspace, workspacesService } from './runtime.ts'

/** Pick a directory on disk, register it as a Workspace, and file it in a folder. */
async function addWorkspaceInto(folderId: string): Promise<void> {
  const picker = uiWorkspace()
  const registry = workspacesService()
  if (picker === undefined || registry === undefined) {
    notify(tr('folder.addWorkspaceFailed'), false)
    return
  }
  const path = await picker.pickDirectory()
  if (path === null || path === '') return
  try {
    const view = await registry.create({ path })
    folders.place(view.workspaceId, folderId)
    notify(tr('folder.addWorkspaceDone', { name: view.title || path.split('/').pop() || path }), true)
  } catch (error) {
    notify(tr('folder.addWorkspaceFailed'), false, error instanceof Error ? error.message : String(error))
  }
}

interface MenuAction {
  id: string
  label: string
  disabled?: boolean
  danger?: boolean
  separatorBefore?: boolean
  icon?: { key: string }
  children?: MenuAction[]
  failureLabel?: string
  run?: () => void | Promise<void>
}

type ContextMenus = {
  register(contribution: {
    id: string
    target: string
    order: number
    observe?: (target: never) => readonly unknown[]
    resolve: (target: never, signal: AbortSignal) => readonly MenuAction[] | Promise<readonly MenuAction[]>
  }): () => void
}

function repoLabel(repo: RepoStatus): string {
  return repo.relative === '' ? repo.name : repo.relative
}

async function runGit(kind: 'pull' | 'push', repo: RepoStatus): Promise<void> {
  const name = repoLabel(repo)
  const result = kind === 'pull' ? await gitActions.pull(repo.id) : await gitActions.push(repo.id)
  notify(
    result.ok ? tr(`git.done.${kind}`, { name }) : tr(`git.failed.${kind}`, { name }),
    result.ok,
    result.ok ? undefined : result.output,
  )
}

/** The actions for one repo: a status line, then Update / Commit / Push. */
function repoActions(repo: RepoStatus, prefix: string): MenuAction[] {
  const pending = git.get().pending[repo.id]
  const busy = pending !== undefined || repo.busy !== null
  const busyLabel = pending === undefined ? (repo.busy === null ? undefined : tr(`git.busy.${repo.busy}`)) : tr(`git.busy.${pending === 'refresh' ? 'fetch' : pending}`)
  const statusLine = busyLabel ?? repoDetailParts(repo).join(' · ')
  const checked = repo.lastFetchAt === null ? tr('git.neverChecked') : tr('git.lastChecked', { when: relativeTime(repo.lastFetchAt) })
  const canPull = !busy && repo.upstream !== null && repo.behind > 0 && repo.state !== 'conflict'
  const canCommit = !busy && changeCount(repo) > 0 && repo.conflicted === 0
  const canPush = !busy && repo.hasRemote && !repo.detached
    && (repo.upstream === null || repo.ahead > 0) && repo.state !== 'conflict'
  return [
    {
      id: `${prefix}view`, label: tr('git.viewChanges'), icon: { key: 'b-enhancer.changes' },
      run: () => { openChangesPage({ path: repo.path, repoId: repo.id, label: repoLabel(repo) }) },
    },
    { id: `${prefix}status`, label: `${repo.branch ?? 'detached'} — ${statusLine}`, disabled: true, separatorBefore: true },
    { id: `${prefix}checked`, label: checked, disabled: true },
    {
      id: `${prefix}pull`, label: tr('git.update'), disabled: !canPull, separatorBefore: true,
      icon: { key: 'b-enhancer.pull' },
      run: () => runGit('pull', repo),
    },
    {
      id: `${prefix}commit`, label: tr('git.commit'), disabled: !canCommit,
      icon: { key: 'b-enhancer.commit' },
      run: () => { dialog.set({ kind: 'commit', repo: repo.id, repoLabel: repoLabel(repo) }) },
    },
    {
      id: `${prefix}push`, label: tr('git.push'), disabled: !canPush,
      icon: { key: 'b-enhancer.push' },
      run: () => runGit('push', repo),
    },
  ]
}

function gitMenu(workspaceId: string): MenuAction[] {
  const entry = git.get().byWorkspace[workspaceId]
  if (entry === undefined || entry.repos.length === 0) return []
  const check: MenuAction = {
    id: 'check', label: tr('git.check'), separatorBefore: true, icon: { key: 'b-enhancer.check' },
    run: async () => { await gitActions.refresh(workspaceId, true) },
  }
  if (entry.repos.length === 1) return [...repoActions(entry.repos[0]!, ''), check]
  return [
    ...entry.repos.map((repo, index) => ({
      id: `repo-${index}`,
      label: `${repoLabel(repo)} — ${repoDetailParts(repo)[0]}`,
      icon: { key: 'b-enhancer.repo' },
      children: repoActions(repo, `r${index}-`),
    })),
    check,
  ]
}

/** "Move to folder" choices: every folder by its path, plus the top level. */
function moveToFolderChildren(workspaceId: string): MenuAction[] {
  const state = layout.get()
  const current = state.placement[workspaceId] ?? null
  const ordered: string[] = []
  const walk = (parent: string | null): void => {
    for (const folder of childFolders(state, parent)) {
      ordered.push(folder.id)
      walk(folder.id)
    }
  }
  walk(null)
  return [
    {
      id: 'top', label: tr('workspace.noFolder'), disabled: current === null,
      run: () => { folders.place(workspaceId, null) },
    },
    ...ordered.map((id, index) => ({
      id: `f${index}`,
      label: folderPath(state, id),
      disabled: current === id,
      separatorBefore: index === 0,
      run: () => { folders.place(workspaceId, id) },
    })),
    {
      id: 'new', label: tr('workspace.moveToNew'), separatorBefore: true,
      run: () => { dialog.set({ kind: 'folder-new', parentId: null, placeWorkspaceId: workspaceId }) },
    },
  ]
}

function folderMoveChildren(folderId: string): MenuAction[] {
  const state = layout.get()
  const blocked = descendantsOf(state, folderId)
  blocked.add(folderId)
  const self = state.folders.find(f => f.id === folderId)
  const ordered: string[] = []
  const walk = (parent: string | null): void => {
    for (const folder of childFolders(state, parent)) {
      if (blocked.has(folder.id)) continue
      ordered.push(folder.id)
      walk(folder.id)
    }
  }
  walk(null)
  return [
    { id: 'top', label: tr('folder.topLevel'), disabled: self?.parentId === null, run: () => { folders.move(folderId, null) } },
    ...ordered.map((id, index) => ({
      id: `f${index}`,
      label: folderPath(state, id),
      disabled: self?.parentId === id,
      separatorBefore: index === 0,
      run: () => { folders.move(folderId, id) },
    })),
  ]
}

/** Register every menu contribution; returns one disposer. */
export function registerMenus(menus: ContextMenus): () => void {
  const disposers: Array<() => void> = []
  disposers.push(menus.register({
    id: 'b-enhancer.workspace', target: 'workspace', order: 120,
    resolve: (target: never) => {
      const { workspaceId } = target as unknown as { workspaceId: string }
      const actions: MenuAction[] = []
      const gitItems = gitMenu(workspaceId)
      if (gitItems.length > 0) {
        actions.push({ id: 'git', label: tr('git.menu'), icon: { key: 'b-enhancer.repo' }, children: gitItems })
      }
      actions.push({
        id: 'move', label: tr('workspace.moveTo'), icon: { key: 'b-enhancer.folder' },
        children: moveToFolderChildren(workspaceId),
      })
      const item = workspaceItem(workspaceId)
      if (levelBridge.levelOf.has(item)) {
        actions.push(
          { id: 'rowUp', label: tr('folder.moveUp'), disabled: !canMoveItem(item, -1), run: () => { moveItem(item, -1) } },
          { id: 'rowDown', label: tr('folder.moveDown'), disabled: !canMoveItem(item, 1), run: () => { moveItem(item, 1) } },
        )
      }
      return actions
    },
  }))
  disposers.push(menus.register({
    id: 'b-enhancer.git', target: GIT_TARGET, order: 100,
    resolve: (target: never) => gitMenu((target as unknown as { workspaceId: string }).workspaceId),
  }))
  disposers.push(menus.register({
    id: 'b-enhancer.folder', target: FOLDER_TARGET, order: 100,
    resolve: (target: never) => {
      const { folderId } = target as unknown as { folderId: string }
      const state = layout.get()
      const folder = state.folders.find(f => f.id === folderId)
      if (folder === undefined) return []
      const item = folderItem(folderId)
      return [
        { id: 'add', label: tr('folder.addWorkspace'), icon: { key: 'b-enhancer.add' }, run: () => addWorkspaceInto(folderId) },
        { id: 'sub', label: tr('folder.newSub'), icon: { key: 'b-enhancer.folder' }, run: () => { dialog.set({ kind: 'folder-new', parentId: folderId }) } },
        { id: 'rename', label: tr('folder.rename'), run: () => { dialog.set({ kind: 'folder-rename', folderId }) } },
        { id: 'up', label: tr('folder.moveUp'), disabled: !canMoveItem(item, -1), separatorBefore: true, run: () => { moveItem(item, -1) } },
        { id: 'down', label: tr('folder.moveDown'), disabled: !canMoveItem(item, 1), run: () => { moveItem(item, 1) } },
        { id: 'move', label: tr('folder.moveTo'), children: folderMoveChildren(folderId) },
        { id: 'delete', label: tr('folder.delete'), danger: true, separatorBefore: true, run: () => { dialog.set({ kind: 'folder-delete', folderId }) } },
      ]
    },
  }))
  return () => { for (const dispose of disposers.reverse()) dispose() }
}
