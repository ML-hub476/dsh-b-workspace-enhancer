/**
 * Tests for "this computer vs GitHub": /compare, /compare-diff, /file, /tree, /apps, /open.
 * Run: node test/compare.test.mjs   (throwaway repos, a bare "remote", no network)
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createOrganizer } from '../host/organizer.js'
import { parseNameStatus, parseNumstat } from '../host/compare.js'
import { commandFor } from '../host/openers.js'

const root = realpathSync(mkdtempSync(join(tmpdir(), 'bwo-compare-')))
process.env.GIT_CONFIG_GLOBAL = join(root, 'gitconfig')
process.env.GIT_CONFIG_NOSYSTEM = '1'
writeFileSync(process.env.GIT_CONFIG_GLOBAL, '[user]\n\tname = Test\n\temail = t@example.com\n[init]\n\tdefaultBranch = main\n[commit]\n\tgpgsign = false\n')
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
const put = (dir, file, text) => { mkdirSync(join(dir, file, '..'), { recursive: true }); writeFileSync(join(dir, file), text) }

// remote ← me (clone "ws/app") and a colleague (clone "other")
const remote = join(root, 'remote.git')
git(root, 'init', '-q', '--bare', '-b', 'main', remote)
const seed = join(root, 'seed')
git(root, 'clone', '-q', remote, seed)
put(seed, 'src/a.txt', 'one\ntwo\nthree\n')
put(seed, 'src/b.txt', 'bee\n')
put(seed, 'docs/readme.md', '# hi\n')
put(seed, 'gone.txt', 'will go\n')
git(seed, 'add', '-A'); git(seed, 'commit', '-qm', 'initial'); git(seed, 'push', '-q', 'origin', 'main')

const ws = join(root, 'ws')
mkdirSync(ws)
const app = join(ws, 'app')
git(ws, 'clone', '-q', remote, 'app')
const other = join(root, 'other')
git(root, 'clone', '-q', remote, other)

// Colleague: edits src/b.txt, adds docs/new-online.md, removes gone.txt, and edits src/a.txt too. Pushes.
put(other, 'src/b.txt', 'bee\nbuzz\n')
put(other, 'docs/new-online.md', 'online only\n')
put(other, 'src/a.txt', 'ONE\ntwo\nthree\n')
git(other, 'rm', '-q', 'gone.txt')
git(other, 'add', '-A'); git(other, 'commit', '-qm', 'colleague'); git(other, 'push', '-q')

// Me: commit a change to src/a.txt (not pushed), edit docs/readme.md (uncommitted), add a new file.
put(app, 'src/a.txt', 'one\nTWO\nthree\n')
git(app, 'commit', '-qam', 'my a')
put(app, 'docs/readme.md', '# hi there\n')
put(app, 'notes/todo.md', 'x\ny\n')
git(app, 'fetch', '-q')

const organizer = createOrganizer({
  config: { fetchIntervalMinutes: 0, stateFile: join(root, 'state.json') },
  listWorkspaces: () => [{ id: 'w1', path: ws }],
  opener: async (name, path, opts) => { opened.push({ name, path, opts }); return { ok: true, output: '' } },
  appList: () => [{ id: 'finder', label: 'Finder' }, { id: 'vscode', label: 'VS Code' }],
})
const opened = []

function call(path, method = 'GET', body) {
  return new Promise((resolve) => {
    const response = {
      statusCode: 0, headers: {}, body: '',
      setHeader(k, v) { this.headers[k] = v },
      writeHead(code, headers) { this.statusCode = code; Object.assign(this.headers, headers ?? {}) },
      end(text) { this.body = text ?? ''; resolve({ status: this.statusCode, json: JSON.parse(this.body) }) },
    }
    const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
    const request = {
      url: `/b-workspace-organizer${path}`, method, headers: { 'x-b-workspace-organizer': '1' },
      [Symbol.asyncIterator]: async function* () { yield* chunks },
      on() { return this },
    }
    void organizer.handle(request, response)
  })
}
const q = (params) => new URLSearchParams(params).toString()
const byPath = (files) => Object.fromEntries(files.map((f) => [f.path, f]))

test('parsers read name-status and numstat', () => {
  assert.deepEqual([...parseNameStatus('M\0a.txt\0A\0b c.txt\0D\0d\0')], [['a.txt', 'M'], ['b c.txt', 'A'], ['d', 'D']])
  assert.deepEqual([...parseNumstat('3\t1\ta.txt\0-\t-\timg.png\0')], [['a.txt', { added: 3, deleted: 1, binary: false }], ['img.png', { added: 0, deleted: 0, binary: true }]])
})

test('compare against the online copy tags every file local / online / both', async () => {
  const res = await call(`/compare?${q({ repo: app, base: 'online' })}`)
  assert.equal(res.status, 200)
  assert.equal(res.json.ref, 'origin/main')
  assert.equal(res.json.online.subject, 'colleague')
  assert.equal(res.json.local.subject, 'my a')
  assert.equal(res.json.branch, 'main')
  assert.equal(res.json.ahead, 1)
  assert.equal(res.json.behind, 1)
  const f = byPath(res.json.files)
  assert.equal(f['src/a.txt'].side, 'both')
  assert.equal(f['src/a.txt'].uncommitted, false)
  assert.equal(f['docs/readme.md'].side, 'local')
  assert.equal(f['docs/readme.md'].uncommitted, true)
  assert.equal(f['docs/readme.md'].status, 'M')
  assert.equal(f['notes/todo.md'].status, 'A')
  assert.equal(f['notes/todo.md'].added, 2)
  assert.equal(f['notes/todo.md'].uncommitted, true)
  // Only GitHub changed these: described from GitHub's side.
  assert.equal(f['src/b.txt'].side, 'online')
  assert.equal(f['src/b.txt'].status, 'M')
  assert.equal(f['src/b.txt'].added, 1)
  assert.equal(f['docs/new-online.md'].side, 'online')
  assert.equal(f['docs/new-online.md'].status, 'A')
  assert.equal(f['gone.txt'].side, 'online')
  assert.equal(f['gone.txt'].status, 'D')
})

test('compare against HEAD lists only uncommitted changes', async () => {
  const res = await call(`/compare?${q({ repo: app, base: 'head' })}`)
  assert.equal(res.status, 200)
  assert.deepEqual(res.json.files.map((f) => f.path), ['docs/readme.md', 'notes/todo.md'])
  assert.ok(res.json.files.every((f) => f.side === 'local' && f.uncommitted))
})

test('compare-diff: old = GitHub, new = local; incoming = what an Update brings', async () => {
  let res = await call(`/compare-diff?${q({ repo: app, file: 'src/a.txt', base: 'online' })}`)
  assert.equal(res.status, 200)
  assert.match(res.json.diff, /^-ONE$/m)
  assert.match(res.json.diff, /^\+one$/m)
  assert.match(res.json.diff, /^\+TWO$/m)
  res = await call(`/compare-diff?${q({ repo: app, file: 'src/b.txt', base: 'online', view: 'incoming' })}`)
  assert.match(res.json.diff, /^\+buzz$/m)
  res = await call(`/compare-diff?${q({ repo: app, file: 'notes/todo.md', base: 'online' })}`)
  assert.equal(res.json.untracked, true)
  assert.match(res.json.diff, /^\+x$/m)
  res = await call(`/compare-diff?${q({ repo: app, file: 'src/a.txt', base: 'online', full: '1' })}`)
  assert.match(res.json.diff, /^ three$/m)
})

test('file reads the local copy and GitHub\'s copy', async () => {
  let res = await call(`/file?${q({ repo: app, file: 'src/a.txt', at: 'local' })}`)
  assert.equal(res.json.content, 'one\nTWO\nthree\n')
  res = await call(`/file?${q({ repo: app, file: 'src/a.txt', at: 'online' })}`)
  assert.equal(res.json.content, 'ONE\ntwo\nthree\n')
  assert.equal(res.json.ref, 'origin/main')
  res = await call(`/file?${q({ repo: app, file: 'notes/todo.md', at: 'online' })}`)
  assert.equal(res.json.exists, false)
  res = await call(`/file?${q({ repo: app, file: 'gone.txt', at: 'local' })}`)
  assert.equal(res.json.exists, true) // still on disk here; GitHub deleted it
  res = await call(`/file?${q({ repo: app, file: 'gone.txt', at: 'online' })}`)
  assert.equal(res.json.exists, false)
})

test('tree lists tracked and new files', async () => {
  const res = await call(`/tree?${q({ repo: app })}`)
  assert.deepEqual(res.json.paths, ['docs/readme.md', 'gone.txt', 'notes/todo.md', 'src/a.txt', 'src/b.txt'])
})

test('routes refuse paths outside the repo and unknown repos', async () => {
  for (const file of ['../x', '/etc/passwd', '']) {
    for (const route of ['compare-diff', 'file']) {
      assert.equal((await call(`/${route}?${q({ repo: app, file })}`)).status, 400, `${route} ${file}`)
    }
  }
  assert.equal((await call(`/compare?${q({ repo: root })}`)).status, 400)
  assert.equal((await call(`/compare?${q({ repo: app, base: 'x' })}`)).status, 400)
})

test('apps and open', async () => {
  assert.deepEqual((await call('/apps')).json.apps.map((a) => a.id), ['finder', 'vscode'])
  let res = await call('/open', 'POST', { repo: app, app: 'finder', file: 'src/a.txt', reveal: true })
  assert.equal(res.status, 200)
  assert.deepEqual(opened.at(-1), { name: 'finder', path: join(app, 'src/a.txt'), opts: { reveal: true, isDirectory: false } })
  // a file that no longer exists falls back to the folder that still does
  res = await call('/open', 'POST', { repo: app, app: 'vscode', file: 'src/missing/deep.txt' })
  assert.equal(res.status, 200)
  assert.equal(opened.at(-1).path, join(app, 'src'))
  res = await call('/open', 'POST', { repo: app, app: 'vscode' })
  assert.equal(opened.at(-1).path, app)
  assert.equal((await call('/open', 'POST', { repo: app, app: 'rm -rf' })).status, 400)
  assert.equal((await call('/open', 'POST', { repo: app, app: 'finder', file: '../../etc' })).status, 400)
  assert.equal((await call('/open', 'POST', { repo: root, app: 'finder' })).status, 400)
})

test('open commands are plain argument lists', () => {
  assert.deepEqual(commandFor('finder', '/a b/c.txt', { reveal: true }, 'darwin'), { command: 'open', args: ['-R', '/a b/c.txt'] })
  assert.deepEqual(commandFor('finder', '/a b', { isDirectory: true }, 'darwin'), { command: 'open', args: ['/a b'] })
  assert.equal(commandFor('nope', '/a', {}, 'darwin'), null)
})

test.after(() => { organizer.dispose(); rmSync(root, { recursive: true, force: true }) })
