/**
 * Tests for the pure helpers behind the Git changes page (src/enhancer/diff.ts).
 * Run: node test/logic.test.mjs
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const result = await build({ entryPoints: [join(here, '../src/enhancer/diff.ts')], bundle: true, write: false, format: 'esm', platform: 'node' })
const file = join(mkdtempSync(join(tmpdir(), 'bwe-logic-')), 'diff.mjs')
writeFileSync(file, result.outputFiles[0].text)
const treeResult = await build({
  entryPoints: [join(here, '../src/browser/client/tree.ts')], bundle: true, write: false, format: 'esm', platform: 'node',
  alias: {
    '@deepseek-ai/dsh-util-workspace-path': join(here, '../src/vendor/util-workspace-path/index.ts'),
    '@deepseek-ai/dsh-util-values': join(here, '../src/vendor/util-values/index.ts'),
    '@deepseek-ai/dsh-util-text-search': join(here, '../src/vendor/util-text-search/index.ts'),
    '@deepseek-ai/dsh-api-session-controller/client/directories': join(here, '../src/vendor/session-directories/index.ts'),
  },
})
const treeFile = join(mkdtempSync(join(tmpdir(), 'bwe-tree-')), 'tree.mjs')
writeFileSync(treeFile, treeResult.outputFiles[0].text)
const { attentionKindOf, attentionOfNodes, sumAttention, leadingAttention, NO_ATTENTION, deriveGroups, attentionOfList } = await import(pathToFileURL(treeFile).href)
const levelsResult = await build({ entryPoints: [join(here, '../src/enhancer/levels.ts')], bundle: true, write: false, format: 'esm', platform: 'node' })
const levelsFile = join(mkdtempSync(join(tmpdir(), 'bwe-levels-')), 'levels.mjs')
writeFileSync(levelsFile, levelsResult.outputFiles[0].text)
const { orderLevel, moveWithin, dropZone } = await import(pathToFileURL(levelsFile).href)
const { parseUnifiedDiff, markInline, toSplit, buildTree, flatten, firstChanged } = await import(pathToFileURL(file).href)

const DIFF = `diff --git a/a.txt b/a.txt
index 1..2 100644
--- a/a.txt
+++ b/a.txt
@@ -1,4 +1,5 @@ function main
 keep
-const total = 10 + oldValue
+const total = 10 + newValue
+added line
 tail
\\ No newline at end of file
@@ -20,2 +21,2 @@
 x
-gone
`

test('parseUnifiedDiff numbers old and new lines', () => {
  const rows = parseUnifiedDiff(DIFF)
  assert.equal(rows[0].kind, 'hunk')
  assert.equal(rows[0].text, 'function main')
  assert.deepEqual(rows.slice(1, 6).map((r) => [r.kind, r.oldNo, r.newNo]), [
    ['ctx', 1, 1], ['del', 2, null], ['add', null, 2], ['add', null, 3], ['ctx', 3, 4]])
  assert.equal(rows.filter((r) => r.kind !== 'hunk').every((r) => !r.text.startsWith('\\')), true)
  const second = rows.filter((r) => r.kind === 'hunk')[1]
  assert.deepEqual([second.oldStart, second.newStart], [20, 21])
  assert.deepEqual(rows.at(-1), { kind: 'del', oldNo: 21, newNo: null, text: 'gone' })
})

test('markInline marks only the part that differs', () => {
  const rows = markInline(parseUnifiedDiff(DIFF))
  const del = rows.find((r) => r.kind === 'del')
  const add = rows.find((r) => r.kind === 'add')
  assert.equal(del.text.slice(...del.mark), 'old')
  assert.equal(add.text.slice(...add.mark), 'new')
  // the extra added line has no partner, so no mark
  assert.equal(rows.filter((r) => r.kind === 'add')[1].mark, undefined)
})

test('markInline leaves unrelated lines unmarked', () => {
  const rows = markInline(parseUnifiedDiff('@@ -1 +1 @@\n-abc\n+xyz\n'))
  assert.equal(rows[1].mark, undefined)
  assert.equal(rows[2].mark, undefined)
})

test('toSplit pairs removed and added lines', () => {
  const split = toSplit(parseUnifiedDiff(DIFF))
  assert.equal(split[0].kind, 'hunk')
  assert.equal(split[1].left.text, 'keep')
  assert.equal(split[2].left.kind, 'del')
  assert.equal(split[2].right.kind, 'add')
  assert.equal(split[3].left, null) // the second added line has no removed partner
  assert.equal(split[3].right.text, 'added line')
})

const f = (path, side, status = 'M', added = 1, deleted = 0) => ({ path, side, status, uncommitted: false, added, deleted, binary: false })

test('buildTree totals, orders, and flatten compresses single-folder chains', () => {
  const tree = buildTree([f('src/enhancer/a.ts', 'local', 'M', 5, 2), f('src/enhancer/b.ts', 'online'), f('README.md', 'both'), f('docs/x.md', 'local', 'A')])
  assert.equal(tree.changed, 4)
  assert.deepEqual([tree.local, tree.online, tree.both], [2, 1, 1])
  assert.equal(tree.added, 8)
  assert.deepEqual(tree.children.map((c) => c.name), ['docs', 'src', 'README.md']) // folders first
  const rows = flatten(tree, () => true)
  assert.deepEqual(rows.map((r) => [r.depth, r.label]), [[0, 'docs'], [1, 'x.md'], [0, 'src/enhancer'], [1, 'a.ts'], [1, 'b.ts'], [0, 'README.md']])
  assert.deepEqual(flatten(tree, () => false).map((r) => r.label), ['docs', 'src/enhancer', 'README.md'])
  assert.equal(firstChanged(tree).path, 'docs/x.md')
})

test('buildTree with all files keeps unchanged files without a status', () => {
  const tree = buildTree([f('src/a.ts', 'local')], ['src/a.ts', 'src/z.ts', 'top.txt'])
  const rows = flatten(tree, () => true)
  assert.deepEqual(rows.map((r) => [r.label, r.node.file !== undefined]), [['src', false], ['a.ts', true], ['z.ts', false], ['top.txt', false]])
  assert.equal(tree.changed, 1)
})

const node = (over = {}) => ({ running: false, runningSubagentCount: 0, completed: false, failed: false, archived: false, blank: false, ...over })

test('attentionKindOf follows the dot a session row shows', () => {
  assert.equal(attentionKindOf(node()), undefined)
  assert.equal(attentionKindOf(node({ pendingInteraction: 'approval', running: true, completed: true })), 'warning')
  assert.equal(attentionKindOf(node({ running: true, completed: true })), 'ongoing')
  assert.equal(attentionKindOf(node({ runningSubagentCount: 2 })), 'ongoing')
  assert.equal(attentionKindOf(node({ completed: true })), 'done')
  assert.equal(attentionKindOf(node({ completed: true, failed: true })), 'error')
  assert.equal(attentionKindOf(node({ completed: true, archived: true })), undefined)
  assert.equal(attentionKindOf(node({ pendingInteraction: 'question', blank: true })), undefined)
})

test('roll-ups count, add up and lead with what needs the user first', () => {
  const a = attentionOfNodes([node({ completed: true }), node({ completed: true }), node({ running: true }), node()])
  assert.deepEqual(a, { warning: 0, error: 0, done: 2, ongoing: 1 })
  assert.equal(leadingAttention(a), 'done')
  const b = attentionOfNodes([node({ pendingInteraction: 'plan-review' }), node({ completed: true, failed: true })])
  const total = sumAttention([a, b, NO_ATTENTION])
  assert.deepEqual(total, { warning: 1, error: 1, done: 2, ongoing: 1 })
  assert.equal(leadingAttention(total), 'warning')
  assert.equal(leadingAttention(sumAttention([])), undefined)
  assert.equal(attentionOfNodes([node(), node({ archived: true, completed: true })]), NO_ATTENTION)
})

const summary = (id) => ({ id, title: id, blank: false, origin: 'user', retainedBy: {}, running: false, updatedAt: 1, cwd: '/w' })
const fakeList = { phase: 'ready', ids: ['s1', 's2', 's3', 's4', 's5'], byId: Object.fromEntries(['s1', 's2', 's3', 's4', 's5'].map(id => [id, summary(id)])), projectionsBySession: {} }
const fakeStatuses = new Map([
  ['s1', { pendingInteraction: { kind: 'approval' } }],
  ['s2', { completionUnread: true }],
  ['s3', { running: true }],
  ['s5', { completionUnread: true, completionFailed: true }],
])
const rowState = { archivedSessionIds: ['s5'], pinnedSessionIds: [], archivedFilter: 'default' }

test('deriveGroups counts a folded workspace\'s sessions; archived ones count as nothing', () => {
  const groups = deriveGroups(fakeList, [{ workspaceId: 'w1', path: '/w', title: 'W', createdAt: 1, sessionIds: ['s1', 's2', 's3', 's4', 's5'] }], rowState, fakeStatuses, { expandedGroups: [], ungroupedOrder: [] })
  const w1 = groups.find(group => group.key === 'w1')
  assert.equal(w1.expanded, false)
  assert.deepEqual(w1.sessions, [])
  assert.deepEqual(w1.attention, { warning: 1, error: 0, done: 1, ongoing: 1 })
  // A Workspace's activity time is its newest session (not an archived one), or when it was added.
  const withNewest = { ...fakeList, byId: { ...fakeList.byId, s3: { ...fakeList.byId.s3, updatedAt: 9e12 }, s5: { ...fakeList.byId.s5, updatedAt: 9.5e12 } } }
  const group = (list) => deriveGroups(list, [{ workspaceId: 'w1', path: '/w', title: 'W', createdAt: 5, sessionIds: ['s1', 's2', 's3', 's4', 's5'] }], rowState, fakeStatuses, { expandedGroups: [], ungroupedOrder: [] }).find(g => g.key === 'w1')
  assert.equal(group(withNewest).updatedAt, 9e12) // s5 is archived, so its 9.5e12 does not count
  assert.ok(group(fakeList).updatedAt >= Date.parse('5')) // no session newer than the Workspace: it counts from when it was added
  assert.deepEqual(attentionOfList(fakeList, fakeStatuses, ['s5']), { warning: 1, error: 0, done: 1, ongoing: 1 })
  assert.deepEqual(attentionOfList(fakeList, fakeStatuses, []), { warning: 1, error: 1, done: 1, ongoing: 1 })
})

const row = (id, updatedAt, folder = false) => ({ id, updatedAt, folder })

test('Last updated puts the most recent row first, folders and Workspaces mixed; ties keep folders first', () => {
  const natural = [row('f:old', 10, true), row('f:new', 90, true), row('w:a', 50), row('w:b', 90), row('w:c', 0)]
  assert.deepEqual(orderLevel(natural, 'updated').map(r => r.id), ['f:new', 'w:b', 'w:a', 'f:old', 'w:c'])
  assert.deepEqual(natural.map(r => r.id), ['f:old', 'f:new', 'w:a', 'w:b', 'w:c']) // the input is not changed
})

test('Manual follows the saved order; rows it does not know come first; no saved order keeps the natural one', () => {
  const natural = [row('f:x', 0, true), row('w:a', 0), row('w:b', 0), row('w:new', 0)]
  assert.deepEqual(orderLevel(natural, 'manual').map(r => r.id), ['f:x', 'w:a', 'w:b', 'w:new'])
  assert.deepEqual(orderLevel(natural, 'manual', ['w:b', 'gone', 'f:x', 'w:a']).map(r => r.id), ['w:new', 'w:b', 'f:x', 'w:a'])
})

test('moveWithin puts a row before or after another, and says null when nothing moves', () => {
  const order = ['a', 'b', 'c', 'd']
  assert.deepEqual(moveWithin(order, 'd', 'b', 'before'), ['a', 'd', 'b', 'c'])
  assert.deepEqual(moveWithin(order, 'a', 'c', 'after'), ['b', 'c', 'a', 'd'])
  assert.equal(moveWithin(order, 'b', 'c', 'before'), null)
  assert.equal(moveWithin(order, 'b', 'a', 'after'), null)
  assert.equal(moveWithin(order, 'b', 'b', 'after'), null)
  assert.equal(moveWithin(order, 'zzz', 'b', 'after'), null)
})

test('dropZone: edges reorder, the middle drops into the row', () => {
  assert.equal(dropZone(2, 32), 'before')
  assert.equal(dropZone(16, 32), 'into')
  assert.equal(dropZone(30, 32), 'after')
  assert.equal(dropZone(5, 0), 'into')
})
