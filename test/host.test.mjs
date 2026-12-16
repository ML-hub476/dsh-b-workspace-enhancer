/**
 * Self-contained test of the host half. No network, no DSH runtime.
 *
 * Run:  node test/host.test.mjs
 *
 * It builds throw-away git repositories in a temp folder — including a bare
 * "remote" — and drives the real HTTP handler through a fake request/response,
 * the same way DSH's webServer would.
 */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable } from 'node:stream'
import { test } from 'node:test'

import { apply, name } from '../index.js'
import { computeState, parsePorcelainV2, stripCredentials, worstState } from '../host/git.js'
import { createEnhancer, REQUEST_HEADER } from '../host/enhancer.js'
import { defaultState, sanitizeState } from '../host/state.js'

// ---------------------------------------------------------------------------
// Sandbox: a private git config so the user's own settings cannot interfere.
// ---------------------------------------------------------------------------
const root = realpathSync(mkdtempSync(join(tmpdir(), 'b-wso-test-')))
const gitConfig = join(root, 'gitconfig')
writeFileSync(
  gitConfig,
  '[user]\n\tname = Test User\n\temail = test@example.com\n[init]\n\tdefaultBranch = main\n[commit]\n\tgpgsign = false\n[pull]\n\trebase = false\n',
)
process.env.GIT_CONFIG_GLOBAL = gitConfig
process.env.GIT_CONFIG_NOSYSTEM = '1'
process.on('exit', () => rmSync(root, { recursive: true, force: true }))

/** Run git synchronously for test setup; returns trimmed stdout. */
function git(cwd, ...args) {
  // `GIT` lets a CI runner pin an executable; PATH lookup covers Windows and macOS alike.
  return execFileSync(process.env.GIT ?? 'git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
}

/** Write a file (creating folders) relative to `dir`. */
function put(dir, file, text) {
  mkdirSync(join(dir, file, '..'), { recursive: true })
  writeFileSync(join(dir, file), text)
}

// ---------------------------------------------------------------------------
// Fake HTTP plumbing
// ---------------------------------------------------------------------------

/** Call a handler the way DSH's webServer would and return { status, headers, body }. */
async function call(handler, method, path, body, headers = { [REQUEST_HEADER]: '1' }) {
  const payload = body === undefined ? [] : [Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))]
  const request = Readable.from(payload)
  Object.assign(request, { method, url: `/b-workspace-enhancer${path}`, headers })
  const response = {
    status: 0,
    headers: {},
    text: '',
    headersSent: false,
    writableEnded: false,
    writeHead(status, head) {
      this.status = status
      this.headers = head
      this.headersSent = true
    },
    end(text) {
      this.text = text ?? ''
      this.writableEnded = true
    },
  }
  await handler(request, response)
  return { status: response.status, headers: response.headers, body: response.text ? JSON.parse(response.text) : undefined }
}

// ---------------------------------------------------------------------------
// Pure unit tests
// ---------------------------------------------------------------------------

test('parsePorcelainV2 reads headers and every entry kind', () => {
  const text = [
    '# branch.oid 1234567890abcdef',
    '# branch.head main',
    '# branch.upstream origin/main',
    '# branch.ab +2 -3',
    '1 M. N... 100644 100644 100644 aaa bbb staged.txt',
    '1 .M N... 100644 100644 100644 aaa bbb dir/with space.txt',
    '1 A. N... 000000 100644 100644 000 bbb new.txt',
    '1 .D N... 100644 100644 000000 aaa aaa gone.txt',
    '2 R. N... 100644 100644 100644 aaa aaa R100 renamed.txt',
    'old name.txt',
    'u UU N... 100644 100644 100644 100644 a b c clash.txt',
    '? untracked file.txt',
    '',
  ].join('\0')
  const parsed = parsePorcelainV2(text)
  assert.equal(parsed.branch, 'main')
  assert.equal(parsed.upstream, 'origin/main')
  assert.equal(parsed.ahead, 2)
  assert.equal(parsed.behind, 3)
  assert.deepEqual(
    parsed.entries.map((e) => [e.path, e.kind, e.index, e.worktree]),
    [
      ['staged.txt', 'modified', 'M', '.'],
      ['dir/with space.txt', 'modified', '.', 'M'],
      ['new.txt', 'added', 'A', '.'],
      ['gone.txt', 'deleted', '.', 'D'],
      ['renamed.txt', 'renamed', 'R', '.'],
      ['clash.txt', 'conflict', 'U', 'U'],
      ['untracked file.txt', 'untracked', '?', '?'],
    ],
  )
  assert.equal(parsed.entries[4].origPath, 'old name.txt')

  const detached = parsePorcelainV2('# branch.oid abc\n# branch.head (detached)\n')
  assert.equal(detached.detached, true)
  assert.equal(detached.branch, null)
})

test('stripCredentials removes user and token', () => {
  assert.equal(stripCredentials('https://user:ghp_secret@github.com/a/b.git'), 'https://github.com/a/b.git')
  assert.equal(stripCredentials('https://token@github.com/a/b.git'), 'https://github.com/a/b.git')
  assert.equal(stripCredentials('ssh://git:pw@host/x.git'), 'ssh://git@host/x.git')
  assert.equal(stripCredentials('git@github.com:a/b.git'), 'git@github.com:a/b.git')
  assert.equal(stripCredentials(null), null)
})

test('computeState / worstState follow the documented priority', () => {
  const base = { error: null, conflicted: 0, inProgress: false, ahead: 0, behind: 0, staged: 0, unstaged: 0, untracked: 0, hasRemote: true, branch: 'main', upstream: 'origin/main' }
  assert.equal(computeState(base), 'clean')
  assert.equal(computeState({ ...base, error: 'x', behind: 1 }), 'error')
  assert.equal(computeState({ ...base, inProgress: true }), 'conflict')
  assert.equal(computeState({ ...base, ahead: 1, behind: 1 }), 'diverged')
  assert.equal(computeState({ ...base, behind: 1, unstaged: 1 }), 'behind')
  assert.equal(computeState({ ...base, ahead: 1, untracked: 1 }), 'dirty')
  assert.equal(computeState({ ...base, ahead: 1 }), 'ahead')
  assert.equal(computeState({ ...base, hasRemote: false, upstream: null }), 'no-remote')
  assert.equal(computeState({ ...base, upstream: null }), 'no-upstream')
  assert.equal(worstState([]), 'none')
  assert.equal(worstState(['clean', 'no-remote', 'no-upstream']), 'no-upstream')
  assert.equal(worstState(['ahead', 'behind', 'dirty']), 'behind')
})

test('sanitizeState keeps valid parts only', () => {
  const state = sanitizeState({
    version: 9,
    folders: [
      { id: 'a', name: 'A', parentId: null, order: 1 },
      { id: 'b', name: 'B', parentId: 'a', order: 'x' },
      { id: 'a', name: 'dup' },
      { id: 'c', name: 'C', parentId: 'missing', order: 2 },
      { id: 'd', name: 'D', parentId: 'e', order: 3 },
      { id: 'e', name: 'E', parentId: 'd', order: 4 },
      { name: 'no id' },
      'junk',
    ],
    placement: { w1: 'a', w2: 5 },
    folderExpanded: { a: true, b: 'yes' },
    sectionCollapsed: 'no',
    levelOrder: { top: ['f:a', 'w:w1', 7], 'f:a': 'nope', bad: null },
    extra: 1,
  })
  assert.deepEqual(state.folders.map((f) => [f.id, f.parentId]), [['a', null], ['b', 'a'], ['c', null], ['d', null], ['e', 'd']])
  assert.equal(state.folders[1].order, 1)
  assert.deepEqual(state.placement, { w1: 'a' })
  assert.deepEqual(state.folderExpanded, { a: true })
  assert.equal(state.sectionCollapsed, false)
  assert.deepEqual(state.levelOrder, { top: ['f:a', 'w:w1'] })
  assert.equal(state.version, 1)
  assert.equal('extra' in state, false)
  assert.deepEqual(sanitizeState(null), defaultState())
})

// ---------------------------------------------------------------------------
// End-to-end against real git repositories
// ---------------------------------------------------------------------------

test('end to end: discovery, status, changes, commit, push, fetch, pull, state', async (t) => {
  // A bare "remote" seeded with one commit on main.
  const remote = join(root, 'remote.git')
  git(root, 'init', '--bare', '-b', 'main', remote)
  const seed = join(root, 'seed')
  git(root, 'clone', '-q', remote, seed)
  put(seed, 'README.md', 'hello\n')
  git(seed, 'add', '-A')
  git(seed, 'commit', '-q', '-m', 'initial')
  git(seed, 'push', '-q', '-u', 'origin', 'main')

  // Workspace 1: a plain folder whose child "app" is a clone, plus things to skip.
  const ws1 = join(root, 'ws1')
  mkdirSync(ws1)
  const app = join(ws1, 'app')
  git(ws1, 'clone', '-q', remote, 'app')
  mkdirSync(join(ws1, 'plain'))
  git(ws1, 'init', '-q', '.hidden')
  mkdirSync(join(ws1, 'node_modules'))
  git(join(ws1, 'node_modules'), 'init', '-q', 'pkg')
  // Workspace 2: is itself a repo with no remote.
  const ws2 = join(root, 'ws2')
  git(root, 'init', '-q', 'ws2')
  put(ws2, 'a.txt', 'one\n')
  git(ws2, 'add', '-A')
  git(ws2, 'commit', '-q', '-m', 'ws2 initial')
  // Workspace 3: missing folder.
  const ws3 = join(root, 'does-not-exist')
  // Workspace 4: a clone on a new local branch without an upstream.
  const ws4 = join(root, 'ws4')
  git(root, 'clone', '-q', remote, 'ws4')
  git(ws4, 'checkout', '-q', '-b', 'feature')
  // A second clone outside every workspace plays "a colleague".
  const other = join(root, 'other')
  git(root, 'clone', '-q', remote, 'other')

  const workspaces = [
    { id: 'w1', path: ws1, title: 'one' },
    { id: 'w2', path: ws2 },
    { id: 'w3', path: ws3 },
    { id: 'w4', path: ws4 },
  ]
  const stateFile = join(root, 'state', 'nested', 'state.json')
  const enhancer = createEnhancer({ listWorkspaces: () => workspaces, config: { fetchIntervalMinutes: 0, stateFile } })
  const h = enhancer.handle
  const repoOf = (body, ws) => body.workspaces[ws].repos[0]

  await t.test('requests without the header are refused', async () => {
    const res = await call(h, 'GET', '/status', undefined, {})
    assert.equal(res.status, 403)
    assert.equal(typeof res.body.error, 'string')
    assert.equal(res.headers['content-type'], 'application/json; charset=utf-8')
    assert.equal(res.headers['cache-control'], 'no-store')
  })

  await t.test('status discovers repos and reports clean / no-remote / none / no-upstream', async () => {
    const res = await call(h, 'GET', '/status')
    assert.equal(res.status, 200)
    assert.equal(res.body.fetchIntervalMinutes, 0)
    assert.equal(typeof res.body.generatedAt, 'number')
    const w1 = res.body.workspaces.w1
    assert.equal(w1.repos.length, 1, 'hidden, plain and node_modules folders are skipped')
    const repo = w1.repos[0]
    assert.deepEqual(Object.keys(repo).sort(), [
      'ahead', 'behind', 'branch', 'busy', 'checkedAt', 'conflicted', 'detached', 'error', 'fetchError', 'hasRemote',
      'id', 'lastFetchAt', 'name', 'path', 'relative', 'remoteUrl', 'staged', 'state', 'unstaged', 'untracked', 'upstream',
    ])
    assert.equal(repo.id, app)
    assert.equal(repo.relative, 'app')
    assert.equal(repo.name, 'app')
    assert.equal(repo.branch, 'main')
    assert.equal(repo.upstream, 'origin/main')
    assert.equal(repo.state, 'clean')
    assert.equal(repo.remoteUrl, remote)
    assert.deepEqual(w1.summary, { state: 'clean', repoCount: 1 })
    assert.equal(res.body.workspaces.w2.repos[0].relative, '')
    assert.equal(res.body.workspaces.w2.summary.state, 'no-remote')
    assert.deepEqual(res.body.workspaces.w3.summary, { state: 'none', repoCount: 0 })
    assert.equal(res.body.workspaces.w4.summary.state, 'no-upstream')
  })

  await t.test('a new file makes the repo dirty and shows in /changes', async () => {
    put(app, 'notes/new file.txt', 'draft\n')
    put(app, 'README.md', 'hello changed\n')
    const res = await call(h, 'POST', '/refresh', { workspaceId: 'w1' })
    assert.equal(res.status, 200)
    const repo = repoOf(res.body, 'w1')
    assert.equal(repo.state, 'dirty')
    assert.equal(repo.untracked, 1)
    assert.equal(repo.unstaged, 1)
    const changes = await call(h, 'GET', `/changes?repo=${encodeURIComponent(app)}`)
    assert.equal(changes.status, 200)
    assert.equal(changes.body.repo, app)
    assert.equal(changes.body.truncated, false)
    assert.deepEqual(
      changes.body.files.map((f) => [f.path, f.kind, f.index, f.worktree]).sort(),
      [['README.md', 'modified', '.', 'M'], ['notes/new file.txt', 'untracked', '?', '?']],
    )
  })

  await t.test('commit validates the message and passes it without a shell', async () => {
    const empty = await call(h, 'POST', '/commit', { repo: app, message: '   ' })
    assert.equal(empty.status, 400)
    const long = await call(h, 'POST', '/commit', { repo: app, message: 'x'.repeat(5001) })
    assert.equal(long.status, 400)
    const message = 'Add notes; $(touch HACKED) `touch HACKED2` && echo "quoted"'
    const res = await call(h, 'POST', '/commit', { repo: app, message })
    assert.equal(res.status, 200)
    assert.equal(res.body.ok, true, res.body.output)
    assert.equal(res.body.repo.state, 'ahead')
    assert.equal(res.body.repo.ahead, 1)
    assert.equal(res.body.repo.busy, null)
    assert.equal(git(app, 'log', '-1', '--format=%s'), message)
    assert.equal(existsSync(join(app, 'HACKED')), false)
    assert.equal(existsSync(join(app, 'HACKED2')), false)
  })

  await t.test('commit with nothing to commit returns ok:false (200)', async () => {
    const res = await call(h, 'POST', '/commit', { repo: app, message: 'nothing' })
    assert.equal(res.status, 200)
    assert.equal(res.body.ok, false)
    assert.match(res.body.output, /nothing to commit/)
  })

  await t.test('push sends the commit; state becomes clean', async () => {
    const res = await call(h, 'POST', '/push', { repo: app })
    assert.equal(res.body.ok, true, res.body.output)
    assert.equal(res.body.repo.state, 'clean')
    assert.equal(git(remote, 'log', '-1', '--format=%s', 'main').startsWith('Add notes'), true)
  })

  await t.test('a colleague pushes; refresh with fetch shows behind; pull fast-forwards', async () => {
    git(other, 'pull', '-q')
    put(other, 'colleague.txt', 'hi\n')
    git(other, 'add', '-A')
    git(other, 'commit', '-q', '-m', 'colleague work')
    git(other, 'push', '-q')

    const res = await call(h, 'POST', '/refresh', { fetch: true })
    const repo = repoOf(res.body, 'w1')
    assert.equal(repo.state, 'behind')
    assert.equal(repo.behind, 1)
    assert.equal(typeof repo.lastFetchAt, 'number')
    assert.equal(repo.fetchError, null)

    const pull = await call(h, 'POST', '/pull', { repo: app })
    assert.equal(pull.status, 200)
    assert.equal(pull.body.ok, true, pull.body.output)
    assert.equal(pull.body.repo.state, 'clean')
    assert.equal(existsSync(join(app, 'colleague.txt')), true)
  })

  await t.test('background fetch round records lastFetchAt and detects diverged; ff-only pull refuses', async () => {
    put(other, 'colleague.txt', 'hi again\n')
    git(other, 'commit', '-q', '-am', 'colleague again')
    git(other, 'push', '-q')
    put(app, 'mine.txt', 'mine\n')
    git(app, 'add', '-A')
    git(app, 'commit', '-q', '-m', 'local work')

    const before = (await call(h, 'GET', '/status')).body
    const fetchedBefore = repoOf(before, 'w1').lastFetchAt
    await new Promise((resolve) => setTimeout(resolve, 5))
    await enhancer.fetchRound()
    const res = await call(h, 'POST', '/refresh', {})
    const repo = repoOf(res.body, 'w1')
    assert.ok(repo.lastFetchAt > fetchedBefore)
    assert.equal(repo.state, 'diverged')
    assert.equal(res.body.workspaces.w1.summary.state, 'diverged')

    const pull = await call(h, 'POST', '/pull', { repo: app })
    assert.equal(pull.status, 200)
    assert.equal(pull.body.ok, false)
    assert.ok(pull.body.output.length > 0 && pull.body.output.length <= 4000)
    assert.equal(pull.body.repo.state, 'diverged')
  })

  await t.test('push of a branch without upstream uses push -u origin <branch>', async () => {
    put(ws4, 'feature.txt', 'f\n')
    git(ws4, 'add', '-A')
    git(ws4, 'commit', '-q', '-m', 'feature work')
    const res = await call(h, 'POST', '/push', { repo: ws4 })
    assert.equal(res.body.ok, true, res.body.output)
    assert.equal(res.body.repo.upstream, 'origin/feature')
    assert.equal(res.body.repo.state, 'clean')
    assert.equal(git(remote, 'log', '-1', '--format=%s', 'feature'), 'feature work')
  })

  await t.test('push from a detached HEAD is refused', async () => {
    git(ws4, 'checkout', '-q', '--detach')
    const res = await call(h, 'POST', '/push', { repo: ws4 })
    assert.equal(res.status, 200)
    assert.equal(res.body.ok, false)
    assert.equal(res.body.repo.detached, true)
    assert.equal(res.body.repo.branch, null)
    git(ws4, 'checkout', '-q', 'feature')
  })

  await t.test('unknown or relative repo paths are rejected with 400', async () => {
    for (const repo of [join(root, 'other'), join(ws1, 'plain'), join(ws1, '.hidden'), 'app', '', 42]) {
      for (const route of ['/pull', '/push']) {
        const res = await call(h, 'POST', route, { repo })
        assert.equal(res.status, 400, `${route} ${repo}`)
        assert.equal(typeof res.body.error, 'string')
      }
      const commit = await call(h, 'POST', '/commit', { repo, message: 'x' })
      assert.equal(commit.status, 400)
    }
    const changes = await call(h, 'GET', `/changes?repo=${encodeURIComponent(other)}`)
    assert.equal(changes.status, 400)
    // Remote was untouched by the refused push from "other".
    assert.equal(git(remote, 'log', '-1', '--format=%s', 'main'), 'colleague again')
  })

  await t.test('a merge conflict shows as conflict; credentials are stripped from remoteUrl', async () => {
    git(ws2, 'checkout', '-q', '-b', 'side')
    put(ws2, 'a.txt', 'side\n')
    git(ws2, 'commit', '-q', '-am', 'side')
    git(ws2, 'checkout', '-q', 'main')
    put(ws2, 'a.txt', 'main\n')
    git(ws2, 'commit', '-q', '-am', 'main')
    try {
      git(ws2, 'merge', 'side')
    } catch {
      /* expected conflict */
    }
    git(ws2, 'remote', 'add', 'backup', 'https://someone:s3cret-token@example.invalid/x.git')
    const res = await call(h, 'POST', '/refresh', { workspaceId: 'w2' })
    const repo = repoOf(res.body, 'w2')
    assert.equal(repo.state, 'conflict')
    assert.equal(repo.conflicted, 1)
    assert.equal(repo.remoteUrl, 'https://example.invalid/x.git')
    const changes = await call(h, 'GET', `/changes?repo=${encodeURIComponent(ws2)}`)
    assert.deepEqual(changes.body.files.map((f) => [f.path, f.kind]), [['a.txt', 'conflict']])
  })

  await t.test('a failing fetch is recorded without breaking status', async () => {
    // "backup" points at an unreachable host; make it the only fetch target by aborting the merge first.
    git(ws2, 'merge', '--abort')
    git(ws2, 'remote', 'set-url', 'backup', join(root, 'no-such-remote.git'))
    const res = await call(h, 'POST', '/refresh', { workspaceId: 'w2', fetch: true })
    assert.equal(res.status, 200)
    const repo = repoOf(res.body, 'w2')
    assert.equal(typeof repo.fetchError, 'string')
    assert.equal(repo.lastFetchAt, null)
    assert.equal(repo.state, 'no-upstream')
  })

  await t.test('refresh of an unknown workspace is 404; unknown route is 404', async () => {
    assert.equal((await call(h, 'POST', '/refresh', { workspaceId: 'nope' })).status, 404)
    assert.equal((await call(h, 'GET', '/nope')).status, 404)
    assert.equal((await call(h, 'POST', '/refresh', '{bad json')).status, 400)
  })

  await t.test('state: default, round-trip, sanitising, atomic file, size limit', async () => {
    const first = await call(h, 'GET', '/state')
    assert.deepEqual(first.body, defaultState())
    const wanted = {
      version: 1,
      folders: [{ id: 'f1', name: 'Work', parentId: null, order: 0 }, { id: 'f2', name: 'Sub', parentId: 'f1', order: 1 }, { id: 3 }],
      placement: { w1: 'f1', w2: 'f2', bad: 7 },
      folderExpanded: { f1: true, f2: false },
      sectionCollapsed: true,
    }
    const saved = await call(h, 'PUT', '/state', wanted)
    assert.equal(saved.status, 200)
    assert.equal(saved.body.folders.length, 2)
    assert.deepEqual(saved.body.placement, { w1: 'f1', w2: 'f2' })
    const again = await call(h, 'GET', '/state')
    assert.deepEqual(again.body, saved.body)
    assert.deepEqual(JSON.parse(readFileSync(stateFile, 'utf8')), saved.body)
    assert.equal((await call(h, 'PUT', '/state', [1, 2])).status, 400)
    const huge = await call(h, 'PUT', '/state', JSON.stringify({ placement: { x: 'y'.repeat(1024 * 1024) } }))
    assert.equal(huge.status, 413)
  })

  enhancer.dispose()
})

test('apply() registers the route through a fake DSH context and cleans up', async () => {
  const ws = join(root, 'ws1')
  // The /status assertion below expects one repo: the `app` child of the workspace.
  mkdirSync(join(ws, 'app'), { recursive: true })
  git(join(ws, 'app'), 'init', '-q', '-b', 'main')
  put(ws, 'app/file.txt', 'hello\n')
  git(join(ws, 'app'), 'add', '-A')
  git(join(ws, 'app'), 'commit', '-qm', 'first')
  let registered = null
  let unregistered = false
  const disposers = []
  const rebuilt = []
  const fakeServer = {
    register(route) {
      registered = route
      return () => {
        unregistered = true
      }
    },
  }
  const fakeRegistry = { list: () => [{ id: 'only', path: ws }] }
  const ctx = {
    get: (key) => (key === 'clientModules' ? { rebuilt: (id) => rebuilt.push(id) } : undefined),
    inject(deps, callback) {
      assert.deepEqual(deps, ['webServer', 'workspaceRegistry'])
      callback({
        get: (key) => ({ webServer: fakeServer, workspaceRegistry: fakeRegistry })[key],
        effect(execute, label) {
          assert.equal(typeof label, 'string')
          const dispose = execute()
          assert.equal(typeof dispose, 'function')
          disposers.push(dispose)
        },
      })
    },
  }
  assert.equal(name, 'b-dsh-workspace-enhancer')
  apply(ctx, { stateFile: join(root, 'apply-state.json') })
  assert.deepEqual(rebuilt, ['@ml-hub476/b-dsh-workspace-enhancer'])
  assert.equal(registered.kind, 'prefix')
  assert.equal(registered.path, '/b-workspace-enhancer')
  const res = await call(registered.handler, 'GET', '/status')
  assert.equal(res.status, 200)
  assert.equal(res.body.fetchIntervalMinutes, 10)
  assert.equal(res.body.workspaces.only.repos[0].relative, 'app')
  for (const dispose of disposers) dispose()
  assert.equal(unregistered, true)
})
