/**
 * Tests for the pure helpers behind the Git changes page (src/organizer/diff.ts).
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
const result = await build({ entryPoints: [join(here, '../src/organizer/diff.ts')], bundle: true, write: false, format: 'esm', platform: 'node' })
const file = join(mkdtempSync(join(tmpdir(), 'bwo-logic-')), 'diff.mjs')
writeFileSync(file, result.outputFiles[0].text)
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
  const tree = buildTree([f('src/organizer/a.ts', 'local', 'M', 5, 2), f('src/organizer/b.ts', 'online'), f('README.md', 'both'), f('docs/x.md', 'local', 'A')])
  assert.equal(tree.changed, 4)
  assert.deepEqual([tree.local, tree.online, tree.both], [2, 1, 1])
  assert.equal(tree.added, 8)
  assert.deepEqual(tree.children.map((c) => c.name), ['docs', 'src', 'README.md']) // folders first
  const rows = flatten(tree, () => true)
  assert.deepEqual(rows.map((r) => [r.depth, r.label]), [[0, 'docs'], [1, 'x.md'], [0, 'src/organizer'], [1, 'a.ts'], [1, 'b.ts'], [0, 'README.md']])
  assert.deepEqual(flatten(tree, () => false).map((r) => r.label), ['docs', 'src/organizer', 'README.md'])
  assert.equal(firstChanged(tree).path, 'docs/x.md')
})

test('buildTree with all files keeps unchanged files without a status', () => {
  const tree = buildTree([f('src/a.ts', 'local')], ['src/a.ts', 'src/z.ts', 'top.txt'])
  const rows = flatten(tree, () => true)
  assert.deepEqual(rows.map((r) => [r.label, r.node.file !== undefined]), [['src', false], ['a.ts', true], ['z.ts', false], ['top.txt', false]])
  assert.equal(tree.changed, 1)
})
