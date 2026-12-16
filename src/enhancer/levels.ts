/**
 * Order of the rows at one level of the Workspaces list: folders and Workspaces side by side.
 *
 * A "level" is a set of siblings: the top of the list, the inside of one folder, or the Workspaces
 * nested under one Workspace. Every row has an item id: `f:<folderId>` or `w:<workspaceId>`.
 *
 * The Order by menu decides the order, as it already does for sessions:
 *  - Last updated: the row with the most recent activity (a session updated, or the Workspace
 *    added) first; a folder counts as its newest Workspace.
 *  - Manual: the order the user dragged them into, saved per level.
 *
 * Pure functions, so they are tested without a browser.
 */

export interface LevelItem {
  /** `f:<folderId>` or `w:<workspaceId>`. */
  readonly id: string
  /** Epoch ms of the newest activity at or below this row; 0 when there is none. */
  readonly updatedAt: number
  readonly folder: boolean
}

export const TOP_LEVEL = 'top'
export const folderItem = (folderId: string): string => `f:${folderId}`
export const workspaceItem = (workspaceId: string): string => `w:${workspaceId}`
/** The level made of one folder's children. */
export const folderLevel = (folderId: string): string => `f:${folderId}`
/** The level made of the Workspaces nested under one Workspace. */
export const workspaceLevel = (workspaceId: string): string => `w:${workspaceId}`

/**
 * Put one level's rows in order.
 * @param items - the rows in their natural order: folders first, then Workspaces in the Host's order.
 * @param mode - `updated` sorts by recent activity (ties keep the natural order, folders first);
 *   `manual` follows `saved`, with rows the saved order does not know placed first.
 * @param saved - the manual order saved for this level, when there is one.
 */
export function orderLevel<T extends LevelItem>(items: readonly T[], mode: 'updated' | 'manual', saved?: readonly string[]): T[] {
  if (mode === 'updated') {
    return [...items].sort((a, b) => b.updatedAt - a.updatedAt || Number(b.folder) - Number(a.folder))
  }
  if (saved === undefined) return [...items]
  const rank = new Map(saved.map((id, index) => [id, index]))
  const known = items.filter(item => rank.has(item.id)).sort((a, b) => rank.get(a.id)! - rank.get(b.id)!)
  const fresh = items.filter(item => !rank.has(item.id))
  return [...fresh, ...known]
}

/**
 * Move one row before or after another within a level.
 * @returns the new order, or null when the row would not move.
 */
export function moveWithin(order: readonly string[], id: string, over: string, half: 'before' | 'after'): string[] | null {
  if (id === over || !order.includes(id) || !order.includes(over)) return null
  const rest = order.filter(entry => entry !== id)
  const at = rest.indexOf(over) + (half === 'after' ? 1 : 0)
  const next = [...rest.slice(0, at), id, ...rest.slice(at)]
  return next.every((entry, index) => entry === order[index]) ? null : next
}

/** Which part of a row a drag is over: the top or bottom edge reorders, the middle drops into it. */
export function dropZone(offsetY: number, height: number): 'before' | 'into' | 'after' {
  if (height <= 0) return 'into'
  const ratio = offsetY / height
  return ratio < 0.28 ? 'before' : ratio > 0.72 ? 'after' : 'into'
}
