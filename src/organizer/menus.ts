/**
 * Right-click / "…" menu entries, contributed through DSH's shared menu
 * service so they look and behave like the built-in ones:
 *  - Workspace menu: Git ▸ (status line, Update / Commit / Push per repo)
 *  - Git menu (our own target kind, opened from the session header chip)
 */
import type { RepoStatus } from './api.ts'
import { dialog, git, gitActions } from './stores.ts'
import { changeCount, GIT_TARGET, repoDetailParts } from './ui.tsx'
import { notify, openChangesPage, relativeTime, tr } from './runtime.ts'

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
      id: `${prefix}view`, label: tr('git.viewChanges'), icon: { key: 'b-organizer.changes' },
      run: () => { openChangesPage({ path: repo.path, repoId: repo.id, label: repoLabel(repo) }) },
    },
    { id: `${prefix}status`, label: `${repo.branch ?? 'detached'} — ${statusLine}`, disabled: true, separatorBefore: true },
    { id: `${prefix}checked`, label: checked, disabled: true },
    {
      id: `${prefix}pull`, label: tr('git.update'), disabled: !canPull, separatorBefore: true,
      icon: { key: 'b-organizer.pull' },
      run: () => runGit('pull', repo),
    },
    {
      id: `${prefix}commit`, label: tr('git.commit'), disabled: !canCommit,
      icon: { key: 'b-organizer.commit' },
      run: () => { dialog.set({ kind: 'commit', repo: repo.id, repoLabel: repoLabel(repo) }) },
    },
    {
      id: `${prefix}push`, label: tr('git.push'), disabled: !canPush,
      icon: { key: 'b-organizer.push' },
      run: () => runGit('push', repo),
    },
  ]
}

function gitMenu(workspaceId: string): MenuAction[] {
  const entry = git.get().byWorkspace[workspaceId]
  if (entry === undefined || entry.repos.length === 0) return []
  const check: MenuAction = {
    id: 'check', label: tr('git.check'), separatorBefore: true, icon: { key: 'b-organizer.check' },
    run: async () => { await gitActions.refresh(workspaceId, true) },
  }
  if (entry.repos.length === 1) return [...repoActions(entry.repos[0]!, ''), check]
  return [
    ...entry.repos.map((repo, index) => ({
      id: `repo-${index}`,
      label: `${repoLabel(repo)} — ${repoDetailParts(repo)[0]}`,
      icon: { key: 'b-organizer.repo' },
      children: repoActions(repo, `r${index}-`),
    })),
    check,
  ]
}

/** Register every menu contribution; returns one disposer. */
export function registerMenus(menus: ContextMenus): () => void {
  const disposers: Array<() => void> = []
  disposers.push(menus.register({
    id: 'b-organizer.workspace', target: 'workspace', order: 120,
    resolve: (target: never) => {
      const { workspaceId } = target as unknown as { workspaceId: string }
      const gitItems = gitMenu(workspaceId)
      if (gitItems.length === 0) return []
      return [{ id: 'git', label: tr('git.menu'), icon: { key: 'b-organizer.repo' }, children: gitItems }]
    },
  }))
  disposers.push(menus.register({
    id: 'b-organizer.git', target: GIT_TARGET, order: 100,
    resolve: (target: never) => gitMenu((target as unknown as { workspaceId: string }).workspaceId),
  }))
  return () => { for (const dispose of disposers.reverse()) dispose() }
}
