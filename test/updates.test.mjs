/**
 * Tests for the plugin update check (host/updates.js) and its route.
 * Run: node test/updates.test.mjs   (throwaway repos and a bare "remote"; no network)
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createUpdateChecker, describeUpdateResult, isNewerVersion, parseGitSpec, pickCandidate, titleOf } from '../host/updates.js'
import { createEnhancer } from '../host/enhancer.js'

const root = realpathSync(mkdtempSync(join(tmpdir(), 'bwe-updates-')))
process.env.GIT_CONFIG_GLOBAL = join(root, 'gitconfig')
process.env.GIT_CONFIG_NOSYSTEM = '1'
writeFileSync(process.env.GIT_CONFIG_GLOBAL, '[user]\n\tname = Test\n\temail = t@example.com\n[init]\n\tdefaultBranch = main\n[commit]\n\tgpgsign = false\n')
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim()
const pkg = (dir, version) => { mkdirSync(dir, { recursive: true }); writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'x', version })) }

test('parseGitSpec reads the forms the plugin manager saves', () => {
  const sha = 'a'.repeat(40)
  assert.deepEqual(parseGitSpec(`github:ML-hub476/dsh-b-model-viewer#${sha}`), { url: 'https://github.com/ML-hub476/dsh-b-model-viewer.git', commit: sha })
  assert.deepEqual(parseGitSpec(`git+https://example.com/team/repo.git#${sha}`), { url: 'https://example.com/team/repo.git', commit: sha })
  assert.equal(parseGitSpec('github:owner/repo'), null)
  assert.equal(parseGitSpec('link:/tmp/x'), null)
})

test('pickCandidate skips prereleases, deprecated, incompatible and non-bundle versions', () => {
  const v = (version, over = {}) => ({ version, tags: [], prerelease: false, bundle: true, ...over })
  const list = { status: 'listed', versions: [v('3.0.0-rc.1', { prerelease: true }), v('2.0.0', { deprecated: 'no' }), v('1.9.0', { incompatible: {} }), v('1.8.0', { bundle: false }), v('1.7.0')] }
  assert.equal(pickCandidate(list), '1.7.0')
  assert.equal(pickCandidate({ status: 'listed', versions: [] }), null)
  assert.equal(pickCandidate({ status: 'refused' }), null)
})

test('titleOf prefers the manifest title, in English, then the package name', () => {
  assert.equal(titleOf({ name: '@a/b-x', meta: { title: { en: 'Nice', zh: '好' } } }), 'Nice')
  assert.equal(titleOf({ name: '@a/b-x', meta: { title: 'Plain' } }), 'Plain')
  assert.equal(titleOf({ name: '@a/b-x' }), 'b-x')
})

// remote ← the plugin repo (a "link" install) and a colleague's clone that pushes a new version
const remote = join(root, 'remote.git')
git(root, 'init', '-q', '--bare', '-b', 'main', remote)
const seed = join(root, 'seed')
git(root, 'clone', '-q', remote, seed)
pkg(join(seed), '0.1.0')
git(seed, 'add', '-A'); git(seed, 'commit', '-qm', 'one'); git(seed, 'push', '-q', 'origin', 'main')
const behindRepo = join(root, 'behind')
const currentRepo = join(root, 'current')
const divergedRepo = join(root, 'diverged')
git(root, 'clone', '-q', remote, behindRepo)
git(root, 'clone', '-q', remote, currentRepo)
git(root, 'clone', '-q', remote, divergedRepo)
writeFileSync(join(divergedRepo, 'local.txt'), 'mine')
git(divergedRepo, 'add', '-A'); git(divergedRepo, 'commit', '-qm', 'local only')
pkg(seed, '0.2.0')
git(seed, 'commit', '-qam', 'two'); git(seed, 'push', '-q', 'origin', 'main')
// currentRepo catches up so it matches GitHub
git(currentRepo, 'pull', '-q')
const plainFolder = join(root, 'plain'); mkdirSync(plainFolder)

const SHA = 'b'.repeat(40)
const bundles = [
  { name: '@me/b-link-behind', installed: true, source: `link:${behindRepo}`, version: '0.1.0', meta: { title: { en: 'Behind' } } },
  { name: '@me/b-link-current', installed: true, source: `link:${currentRepo}`, version: '0.2.0' },
  { name: '@me/b-link-diverged', installed: true, source: `link:${divergedRepo}`, version: '0.1.0' },
  { name: '@me/b-link-plain', installed: true, source: `link:${plainFolder}`, version: '1.0.0' },
  { name: '@me/b-git-moved', installed: true, source: `github:me/moved#${SHA}`, update: 'git', version: '1.0.0' },
  { name: '@me/b-git-same', installed: true, source: `github:me/same#${SHA}`, update: 'git', version: '1.0.0' },
  { name: '@me/b-git-samever', installed: true, source: `github:me/samever#${SHA}`, update: 'git', version: '1.0.0' },
  { name: 'reg-new', installed: true, source: 'reg-new@1.0.0', update: 'registry', version: '1.0.0' },
  { name: 'reg-old', installed: true, source: 'reg-old@1.0.0', update: 'registry', version: '1.0.0' },
  { name: 'reg-official', installed: true, source: 'reg-official@1', update: 'registry', version: '1.0.0' },
  { name: 'reg-down', installed: true, source: 'reg-down@1.0.0', update: 'registry', version: '1.0.0' },
  { name: 'untracked', installed: true, source: 'https://example.com/x.tgz', version: '1.0.0' },
  { name: 'shipped', installed: true, version: '1.0.0' },
  { name: 'not-installed', installed: false, source: 'link:/nowhere' },
]
let listCalls = 0
const pluginManager = {
  updateCalls: [],
  updateReply: null,
  async updateBundle(name, version, options) { this.updateCalls.push([name, version, options]); return this.updateReply ?? { from: '1', to: version, step: 'install', result: { changed: true, application: 'applied', stage: 'install', target: name } } },
  async listBundles() { listCalls += 1; return bundles },
  async listVersions(name) {
    if (name === 'reg-new') return { status: 'listed', installed: '1.0.0', versions: [{ version: '1.1.0', bundle: true, prerelease: false, tags: [] }] }
    if (name === 'reg-old') return { status: 'listed', installed: '1.0.0', versions: [] }
    if (name === 'reg-official') return { status: 'refused', problem: 'not-updatable', reason: 'official', attempts: [] }
    return { status: 'refused', problem: 'network', reason: 'offline', attempts: [] }
  },
}
let clock = 1_000_000
const checker = createUpdateChecker({
  getPluginManager: () => pluginManager,
  now: () => clock,
  git: {
    lsRemote: async (url) => (url.includes('/moved') || url.includes('/samever') ? 'c'.repeat(40) : SHA),
    remoteVersion: async (url, commit) => (url.includes('/moved') ? '2.0.0' : url.includes('/samever') ? '1.0.0' : null),
  },
})

test('every way of installing a plugin is checked its own way', async () => {
  const result = await checker.check({ force: true })
  assert.equal(result.available, true)
  const byName = Object.fromEntries(result.items.map((item) => [item.name, item]))
  assert.deepEqual(Object.keys(byName).sort(), ['@me/b-git-moved', '@me/b-git-same', '@me/b-git-samever', '@me/b-link-behind', '@me/b-link-current', '@me/b-link-diverged', '@me/b-link-plain', 'reg-down', 'reg-new', 'reg-official', 'reg-old', 'untracked'])
  assert.equal(byName['@me/b-link-behind'].state, 'update')
  assert.equal(byName['@me/b-link-behind'].latest, '0.2.0')
  assert.match(byName['@me/b-link-behind'].detail, /1 new commit on GitHub \(version 0\.2\.0\)/)
  assert.equal(byName['@me/b-link-behind'].title, 'Behind')
  assert.equal(byName['@me/b-link-behind'].behind, 1)
  assert.equal(byName['@me/b-link-current'].state, 'current')
  assert.equal(byName['@me/b-link-current'].latest, '0.2.0') // current: the newest version is the installed one
  assert.equal(byName['@me/b-git-moved'].state, 'update')
  assert.equal(byName['@me/b-git-moved'].latest, '2.0.0') // the version at the repository's newest commit
  assert.equal(byName['@me/b-git-moved'].latestCommit, 'ccccccc')
  assert.equal(byName['@me/b-git-same'].state, 'current')
  assert.equal(byName['@me/b-git-same'].latest, '1.0.0')
  assert.equal(byName['reg-new'].state, 'update')
  assert.equal(byName['reg-new'].latest, '1.1.0')
  assert.equal(byName['reg-old'].state, 'current')
  assert.equal(byName['reg-down'].state, 'unknown')
  // Plugins that cannot be compared are listed, with their version, but never count as current or outdated.
  assert.equal(byName['@me/b-link-plain'].state, 'untracked')
  assert.equal(byName['reg-official'].state, 'untracked')
  assert.equal(byName.untracked.state, 'untracked')
  assert.equal(byName.untracked.kind, 'other')
  assert.equal(byName.untracked.version, '1.0.0')
  assert.equal(result.updates, 5)
  assert.equal(result.unknown, 1)
  assert.equal(result.tracked, 9)
  // updates first, then unknown, then current, then the ones that cannot be compared
  assert.deepEqual(result.items.map((item) => item.state).join(','), 'update,update,update,update,update,unknown,current,current,current,untracked,untracked,untracked')
})

test('each update says whether it can be applied from here, and why not', async () => {
  const byName = Object.fromEntries((await checker.check({ force: true })).items.map((item) => [item.name, item]))
  assert.equal(byName['@me/b-link-behind'].canUpdate, true)
  assert.equal(byName['@me/b-link-diverged'].canUpdate, false)
  assert.equal(byName['@me/b-link-diverged'].updateBlock, 'diverged') // local commits GitHub does not have: no plain fast-forward
  assert.equal(byName['@me/b-git-moved'].canUpdate, true)
  assert.equal(byName['@me/b-git-samever'].canUpdate, false)
  assert.equal(byName['@me/b-git-samever'].updateBlock, 'no-new-version') // new commits but the same version number
  assert.equal(byName['reg-new'].canUpdate, true)
})

test('isNewerVersion compares dotted numbers, not text', () => {
  assert.equal(isNewerVersion('1.10.0', '1.9.2'), true)
  assert.equal(isNewerVersion('0.96.0', '0.93.0'), true)
  assert.equal(isNewerVersion('1.0.0', '1.0.0'), false)
  assert.equal(isNewerVersion('1.0.0-rc.1', '1.0.0'), false)
  assert.equal(isNewerVersion('2', '1.9'), true)
  assert.equal(isNewerVersion(null, '1.0.0'), false)
})

test('describeUpdateResult explains applied, restart, build approval and failure with restore', () => {
  assert.deepEqual(describeUpdateResult({ to: '2.0.0', result: { application: 'applied' } }, 'X', '2.0.0'), { ok: true, message: 'Updated X to 2.0.0.', restartRequired: false })
  assert.equal(describeUpdateResult({ to: '2.0.0', result: { application: 'restart-required' } }, 'X', '2.0.0').restartRequired, true)
  assert.match(describeUpdateResult({ result: { application: 'failed', pendingBuilds: ['esbuild'] } }, 'X', '2').message, /permission to run build scripts \(esbuild\)/)
  const failed = describeUpdateResult({ result: { application: 'failed', error: { diagnostic: 'no network' } }, restore: { application: 'applied' } }, 'X', '2')
  assert.equal(failed.ok, false)
  assert.match(failed.message, /Could not update X: no network The old version was put back\./)
})

test('update applies each kind its own way and refuses what the check did not find', async () => {
  await checker.check({ force: true })
  // npm: DSH's own update, to the version the check found
  pluginManager.updateCalls.length = 0
  let out = await checker.update('reg-new')
  assert.equal(out.ok, true)
  assert.deepEqual(pluginManager.updateCalls, [['reg-new', '1.1.0', {}]])
  await checker.check({ force: true })
  // GitHub: DSH's own update, pinned to the full newest commit
  pluginManager.updateCalls.length = 0
  out = await checker.update('@me/b-git-moved')
  assert.equal(out.ok, true)
  assert.deepEqual(pluginManager.updateCalls, [['@me/b-git-moved', '2.0.0', { spec: `github:me/moved#${'c'.repeat(40)}` }]])
  await checker.check({ force: true })
  // GitHub, same version number: not applied
  pluginManager.updateCalls.length = 0
  out = await checker.update('@me/b-git-samever')
  assert.equal(out.ok, false)
  assert.match(out.message, /cannot be updated from here/)
  // local folder: a fast-forward pull, and the folder really moved
  out = await checker.update('@me/b-link-behind')
  assert.equal(out.ok, true)
  assert.equal(JSON.parse(execFileSync('cat', [join(behindRepo, 'package.json')], { encoding: 'utf8' })).version, '0.2.0')
  const after = Object.fromEntries((await checker.check({ force: true })).items.map((item) => [item.name, item]))
  assert.equal(after['@me/b-link-behind'].state, 'current')
  // local folder with its own commits: refused, nothing changed
  out = await checker.update('@me/b-link-diverged')
  assert.equal(out.ok, false)
  assert.equal(git(divergedRepo, 'log', '-1', '--format=%s'), 'local only')
  // not outdated, not known, not a name
  assert.match((await checker.update('@me/b-link-current')).message, /no update to apply/)
  assert.match((await checker.update('nope')).message, /no update to apply/)
  assert.match((await checker.update(42)).message, /Say which plugin/)
  assert.equal(pluginManager.updateCalls.length, 0)
})

test('a failed update says why, and DSH\'s own restore is reported', async () => {
  await checker.check({ force: true })
  pluginManager.updateReply = { from: '1.0.0', to: '1.1.0', step: 'install', result: { application: 'failed', error: { diagnostic: 'network down' } }, restore: { application: 'applied' } }
  const out = await checker.update('reg-new')
  pluginManager.updateReply = null
  assert.equal(out.ok, false)
  assert.match(out.message, /network down/)
  assert.match(out.message, /old version was put back/)
})

test('a result is reused for 20 minutes unless a new check is forced', async () => {
  await checker.check({ force: true })
  const before = listCalls
  await checker.check()
  assert.equal(listCalls, before)
  clock += 21 * 60_000
  await checker.check()
  assert.equal(listCalls, before + 1)
  await checker.check({ force: true })
  assert.equal(listCalls, before + 2)
})

test('without a plugin manager the answer says so and nothing is claimed', async () => {
  const none = createUpdateChecker({ getPluginManager: () => undefined })
  assert.deepEqual((await none.check()).items, [])
  assert.equal((await none.check()).available, false)
})

test('the /plugin-updates route answers with the checker\'s result and honours refresh=1', async () => {
  const calls = []
  const enhancer = createEnhancer({
    config: { fetchIntervalMinutes: 0, stateFile: join(root, 'state.json') },
    listWorkspaces: () => [],
    updateChecker: {
      check: async (options) => { calls.push(options); return { available: true, tracked: 0, updates: 0, unknown: 0, items: [] } },
      update: async (name) => ({ ok: true, message: name, restartRequired: false }),
    },
  })
  const call = (path, method = 'GET', body) => new Promise((resolve) => {
    const response = {
      statusCode: 0, headers: {}, body: '',
      setHeader(k, v) { this.headers[k] = v },
      writeHead(code, headers) { this.statusCode = code; Object.assign(this.headers, headers ?? {}) },
      end(text) { resolve({ status: this.statusCode, json: JSON.parse(text ?? '{}') }) },
    }
    const chunks = body === undefined ? [] : [Buffer.from(JSON.stringify(body))]
    void enhancer.handle({ url: `/b-workspace-enhancer${path}`, method, headers: { 'x-b-workspace-enhancer': '1' }, [Symbol.asyncIterator]: async function* () { yield* chunks }, on() { return this } }, response)
  })
  assert.equal((await call('/plugin-updates')).json.available, true)
  assert.deepEqual((await call('/plugin-update', 'POST', { name: 'x' })).json, { ok: true, message: 'x', restartRequired: false })
  await call('/plugin-updates?refresh=1')
  assert.deepEqual(calls, [{ force: false }, { force: true }])
  enhancer.dispose()
})

test.after(() => { rmSync(root, { recursive: true, force: true }) })
