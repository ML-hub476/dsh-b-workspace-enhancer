/**
 * The rename from "Workspace Organizer" must not lose anyone's folders:
 * with no new state file yet, the old one is read; the first save writes the new one.
 * Run: node test/migrate.test.mjs
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, existsSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const home = realpathSync(mkdtempSync(join(tmpdir(), 'bwe-migrate-')))
process.env.HOME = home
// Windows' os.homedir() reads USERPROFILE, not HOME. Without this the state
// paths below point at the real profile and the test writes into Bing's layout.
process.env.USERPROFILE = home
const { createStateStore, DEFAULT_STATE_FILE, LEGACY_STATE_FILE } = await import('../host/state.js')

test('paths are under the temporary home', () => {
  assert.equal(DEFAULT_STATE_FILE.startsWith(home), true)
  assert.equal(LEGACY_STATE_FILE.startsWith(home), true)
  assert.equal(DEFAULT_STATE_FILE, join(home, '.dsh', 'b-workspace-enhancer', 'state.json'))
  assert.equal(LEGACY_STATE_FILE, join(home, '.dsh', 'b-workspace-organizer', 'state.json'))
})

test('the old layout is read, then the first save writes the new file and leaves the old one', async () => {
  mkdirSync(join(home, '.dsh', 'b-workspace-organizer'), { recursive: true })
  const old = { version: 1, folders: [{ id: 'f1', name: 'Research', parentId: null, order: 0 }], placement: { w1: 'f1' }, folderExpanded: {}, sectionCollapsed: false }
  writeFileSync(LEGACY_STATE_FILE, JSON.stringify(old))
  const store = createStateStore(DEFAULT_STATE_FILE)
  const first = await store.read()
  assert.equal(first.folders[0].name, 'Research')
  assert.deepEqual(first.placement, { w1: 'f1' })
  assert.equal(existsSync(DEFAULT_STATE_FILE), false)
  await store.write(first)
  assert.equal(JSON.parse(readFileSync(DEFAULT_STATE_FILE, 'utf8')).folders[0].name, 'Research')
  assert.equal(JSON.parse(readFileSync(LEGACY_STATE_FILE, 'utf8')).folders[0].name, 'Research')
})

test('once the new file exists it wins, and a custom path never reads the old file', async () => {
  const store = createStateStore(DEFAULT_STATE_FILE)
  await store.write({ version: 1, folders: [], placement: {}, folderExpanded: {}, sectionCollapsed: true })
  assert.equal((await store.read()).sectionCollapsed, true)
  assert.equal((await createStateStore(join(home, 'elsewhere.json')).read()).folders.length, 0)
})

test.after(() => { rmSync(home, { recursive: true, force: true }) })
