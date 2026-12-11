/**
 * Pure helpers for the Git changes page (no React, no network), so they can be
 * tested on their own:
 *  - parseUnifiedDiff   unified diff text → rows with old and new line numbers
 *  - markInline         mark the part of a changed line that really changed
 *  - toSplit            pair removed and added lines side by side
 *  - buildTree/flatten  changed (or all) files → a folder tree
 */
import type { CompareFile } from './api.ts'

/* ------------------------------------------------------------------ */
/* Diff rows                                                           */
/* ------------------------------------------------------------------ */

export interface HunkRow { kind: 'hunk'; text: string; oldStart: number; newStart: number }
export interface LineRow {
  kind: 'ctx' | 'add' | 'del'
  oldNo: number | null
  newNo: number | null
  text: string
  /** The part of the line that differs from its partner: [start, end). */
  mark?: [number, number]
}
export type DiffRow = HunkRow | LineRow

/** Read unified diff text (as `git diff` prints it) into rows. */
export function parseUnifiedDiff(diff: string): DiffRow[] {
  const rows: DiffRow[] = []
  let oldNo = 0
  let newNo = 0
  let inHunk = false
  const lines = diff.split('\n')
  if (lines[lines.length - 1] === '') lines.pop()
  for (const line of lines) {
    const header = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@(.*)$/.exec(line)
    if (header !== null) {
      oldNo = Number(header[1])
      newNo = Number(header[2])
      inHunk = true
      rows.push({ kind: 'hunk', text: header[3]!.trim(), oldStart: oldNo, newStart: newNo })
      continue
    }
    if (!inHunk) continue // file headers before the first hunk
    if (line.startsWith('\\')) continue // "\ No newline at end of file"
    const sign = line[0]
    const text = line.slice(1)
    if (sign === '+') rows.push({ kind: 'add', oldNo: null, newNo: newNo++, text })
    else if (sign === '-') rows.push({ kind: 'del', oldNo: oldNo++, newNo: null, text })
    else rows.push({ kind: 'ctx', oldNo: oldNo++, newNo: newNo++, text: sign === ' ' ? text : line })
  }
  return rows
}

/**
 * For a block of removed lines followed by added lines, mark in each pair the
 * middle part that differs (what is left after the shared start and end).
 * Pairs that share nothing are left unmarked: the whole line is already coloured.
 */
export function markInline(rows: DiffRow[]): DiffRow[] {
  const out = rows.map((row) => (row.kind === 'hunk' ? row : { ...row }))
  let i = 0
  while (i < out.length) {
    if (out[i]!.kind !== 'del') { i += 1; continue }
    let delEnd = i
    while (delEnd < out.length && out[delEnd]!.kind === 'del') delEnd += 1
    let addEnd = delEnd
    while (addEnd < out.length && out[addEnd]!.kind === 'add') addEnd += 1
    const pairs = Math.min(delEnd - i, addEnd - delEnd)
    for (let k = 0; k < pairs; k += 1) {
      const a = out[i + k] as LineRow
      const b = out[delEnd + k] as LineRow
      const [markA, markB] = differingParts(a.text, b.text)
      if (markA !== undefined) a.mark = markA
      if (markB !== undefined) b.mark = markB
    }
    i = addEnd
  }
  return out
}

function differingParts(a: string, b: string): [[number, number] | undefined, [number, number] | undefined] {
  let start = 0
  const max = Math.min(a.length, b.length)
  while (start < max && a[start] === b[start]) start += 1
  let endA = a.length
  let endB = b.length
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA -= 1; endB -= 1 }
  if (start === 0 && endA === a.length && endB === b.length) return [undefined, undefined] // nothing shared
  const range = (from: number, to: number): [number, number] | undefined => (to > from ? [from, to] : undefined)
  return [range(start, endA), range(start, endB)]
}

export interface SplitRow {
  kind: 'hunk' | 'pair'
  text?: string
  left: LineRow | null
  right: LineRow | null
}

/** Side-by-side rows: removed lines on the left, added lines on the right, context on both. */
export function toSplit(rows: DiffRow[]): SplitRow[] {
  const out: SplitRow[] = []
  let i = 0
  while (i < rows.length) {
    const row = rows[i]!
    if (row.kind === 'hunk') { out.push({ kind: 'hunk', text: row.text, left: null, right: null }); i += 1; continue }
    if (row.kind === 'ctx') { out.push({ kind: 'pair', left: row, right: row }); i += 1; continue }
    const dels: LineRow[] = []
    const adds: LineRow[] = []
    while (i < rows.length && rows[i]!.kind === 'del') dels.push(rows[i++] as LineRow)
    while (i < rows.length && rows[i]!.kind === 'add') adds.push(rows[i++] as LineRow)
    for (let k = 0; k < Math.max(dels.length, adds.length); k += 1) {
      out.push({ kind: 'pair', left: dels[k] ?? null, right: adds[k] ?? null })
    }
  }
  return out
}

/* ------------------------------------------------------------------ */
/* Folder tree                                                         */
/* ------------------------------------------------------------------ */

export interface TreeNode {
  name: string
  /** '' for the root. */
  path: string
  dir: boolean
  children: TreeNode[]
  /** The comparison entry, for a changed file. Unchanged files have none. */
  file?: CompareFile
  /** Changed files at or below this node, in total and per side. */
  changed: number
  local: number
  online: number
  both: number
  added: number
  deleted: number
}

function node(name: string, path: string, dir: boolean): TreeNode {
  return { name, path, dir, children: [], changed: 0, local: 0, online: 0, both: 0, added: 0, deleted: 0 }
}

/**
 * Build the folder tree. `allPaths` (optional) adds the unchanged files too, so
 * a changed file can be seen among its neighbours. Folders come before files,
 * each group in name order.
 */
export function buildTree(files: readonly CompareFile[], allPaths?: readonly string[]): TreeNode {
  const root = node('', '', true)
  const byPath = new Map<string, TreeNode>([['', root]])
  const place = (path: string, file?: CompareFile): void => {
    const parts = path.split('/')
    let parent = root
    for (let i = 0; i < parts.length; i += 1) {
      const last = i === parts.length - 1
      const here = parts.slice(0, i + 1).join('/')
      let child = byPath.get(here)
      if (child === undefined) {
        child = node(parts[i]!, here, !last)
        byPath.set(here, child)
        parent.children.push(child)
      }
      if (last && file !== undefined) child.file = file
      parent = child
    }
  }
  for (const path of allPaths ?? []) place(path)
  for (const file of files) place(file.path, file)
  const finish = (current: TreeNode): void => {
    current.children.sort((a, b) => Number(b.dir) - Number(a.dir) || a.name.localeCompare(b.name))
    for (const child of current.children) {
      finish(child)
      if (child.file !== undefined) {
        child.changed = 1
        child[child.file.side] += 1
        child.added = child.file.added
        child.deleted = child.file.deleted
      }
      current.changed += child.changed
      current.local += child.local
      current.online += child.online
      current.both += child.both
      current.added += child.added
      current.deleted += child.deleted
    }
  }
  finish(root)
  return root
}

export interface FlatRow {
  node: TreeNode
  depth: number
  /** For a folder holding only one folder, the joined chain: "src/organizer". */
  label: string
}

/**
 * The rows to draw, top to bottom. `isOpen(path)` says whether a folder is
 * expanded. A chain of folders that each hold one folder is shown as one row.
 */
export function flatten(root: TreeNode, isOpen: (path: string) => boolean): FlatRow[] {
  const rows: FlatRow[] = []
  const walk = (children: TreeNode[], depth: number): void => {
    for (const child of children) {
      let shown = child
      let label = child.name
      while (shown.dir && shown.children.length === 1 && shown.children[0]!.dir) {
        shown = shown.children[0]!
        label += `/${shown.name}`
      }
      rows.push({ node: shown, depth, label })
      if (shown.dir && isOpen(shown.path)) walk(shown.children, depth + 1)
    }
  }
  walk(root.children, 0)
  return rows
}

/** The first changed file in tree order (to preselect), if any. */
export function firstChanged(root: TreeNode): TreeNode | null {
  for (const child of root.children) {
    if (!child.dir && child.file !== undefined) return child
    if (child.dir) {
      const found = firstChanged(child)
      if (found !== null) return found
    }
  }
  return null
}
