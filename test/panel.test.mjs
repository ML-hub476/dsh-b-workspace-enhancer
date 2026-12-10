/**
 * Tests for the session Git panel routes: GET /for-path and GET /diff.
 * Run: node test/panel.test.mjs   (creates throwaway repos; no network)
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createOrganizer } from '../host/organizer.js'

const root = realpathSync(mkdtempSync(join(tmpdir(), 'bwo-panel-')))
process.env.GIT_CONFIG_GLOBAL = join(root, 'gitconfig')
process.env.GIT_CONFIG_NOSYSTEM = '1'
writeFileSync(process.env.GIT_CONFIG_GLOBAL, '[user]\n\tname = Test\n\temail = t@example.com\n[init]\n\tdefaultBranch = main\n')
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' })

const ws = join(root, 'ws')
const repo = join(ws, 'proj')
mkdirSync(join(repo, 'src'), { recursive: true })
git(repo, 'init', '-q')
writeFileSync(join(repo, 'src', 'a.txt'), 'one\ntwo\n')
git(repo, 'add', '-A')
git(repo, 'commit', '-qm', 'first')
writeFileSync(join(repo, 'src', 'a.txt'), 'one\nTWO\n')
writeFileSync(join(repo, 'new file.md'), 'hello\nworld\n')

const organizer = createOrganizer({
  config: { fetchIntervalMinutes: 0, stateFile: join(root, 'state.json') },
  listWorkspaces: () => [{ id: 'w1', path: ws }, { id: 'w2', path: join(root, 'other') }],
})

function call(path) {
  return new Promise((resolve) => {
    const response = {
      statusCode: 0, headers: {}, body: '',
      setHeader(k, v) { this.headers[k] = v },
      writeHead(code, headers) { this.statusCode = code; Object.assign(this.headers, headers ?? {}) },
      end(text) { this.body = text ?? ''; resolve({ status: this.statusCode, json: JSON.parse(this.body) }) },
    }
    void organizer.handle({ url: `/b-workspace-organizer${path}`, method: 'GET', headers: { 'x-b-workspace-organizer': '1' } }, response)
  })
}

test('for-path finds the workspace and the repo holding a subfolder', async () => {
  const res = await call(`/for-path?path=${encodeURIComponent(join(repo, 'src'))}`)
  assert.equal(res.status, 200)
  assert.equal(res.json.workspaceId, 'w1')
  assert.equal(res.json.focusRepo, repo)
  assert.equal(res.json.repos.length, 1)
  assert.equal(res.json.repos[0].state, 'dirty')
})

test('for-path outside every workspace answers null', async () => {
  const res = await call(`/for-path?path=${encodeURIComponent(tmpdir())}`)
  assert.equal(res.status, 200)
  assert.equal(res.json.workspaceId, null)
})

test('diff of a modified tracked file', async () => {
  const res = await call(`/diff?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent('src/a.txt')}`)
  assert.equal(res.status, 200)
  assert.match(res.json.diff, /^-two$/m)
  assert.match(res.json.diff, /^\+TWO$/m)
  assert.equal(res.json.untracked, false)
})

test('diff of a new file shows every line as added', async () => {
  const res = await call(`/diff?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent('new file.md')}`)
  assert.equal(res.status, 200)
  assert.equal(res.json.untracked, true)
  assert.match(res.json.diff, /^\+hello$/m)
})

test('diff refuses paths that leave the repo', async () => {
  for (const file of ['../x', '/etc/passwd', '']) {
    const res = await call(`/diff?repo=${encodeURIComponent(repo)}&file=${encodeURIComponent(file)}`)
    assert.equal(res.status, 400, file)
  }
  const unknown = await call(`/diff?repo=${encodeURIComponent(root)}&file=a`)
  assert.equal(unknown.status, 400)
})

test.after(() => { organizer.dispose(); rmSync(root, { recursive: true, force: true }) })
