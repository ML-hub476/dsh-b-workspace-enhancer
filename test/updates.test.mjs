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
import { createUpdateChecker, parseGitSpec, pickCandidate, titleOf } from '../host/updates.js'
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
git(root, 'clone', '-q', remote, behindRepo)
git(root, 'clone', '-q', remote, currentRepo)
pkg(seed, '0.2.0')
git(seed, 'commit', '-qam', 'two'); git(seed, 'push', '-q', 'origin', 'main')
// currentRepo catches up so it matches GitHub
git(currentRepo, 'pull', '-q')
const plainFolder = join(root, 'plain'); mkdirSync(plainFolder)

const SHA = 'b'.repeat(40)
const bundles = [
  { name: '@me/b-link-behind', installed: true, source: `link:${behindRepo}`, version: '0.1.0', meta: { title: { en: 'Behind' } } },
  { name: '@me/b-link-current', installed: true, source: `link:${currentRepo}`, version: '0.2.0' },
  { name: '@me/b-link-plain', installed: true, source: `link:${plainFolder}`, version: '1.0.0' },
  { name: '@me/b-git-moved', installed: true, source: `github:me/moved#${SHA}`, update: 'git', version: '1.0.0' },
  { name: '@me/b-git-same', installed: true, source: `github:me/same#${SHA}`, update: 'git', version: '1.0.0' },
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
    lsRemote: async (url) => (url.includes('/moved') ? 'c'.repeat(40) : SHA),
    remoteVersion: async (url, commit) => (url.includes('/moved') && commit === 'c'.repeat(40) ? '2.0.0' : null),
  },
})

test('every way of installing a plugin is checked its own way', async () => {
  const result = await checker.check({ force: true })
  assert.equal(result.available, true)
  const byName = Object.fromEntries(result.items.map((item) => [item.name, item]))
  assert.deepEqual(Object.keys(byName).sort(), ['@me/b-git-moved', '@me/b-git-same', '@me/b-link-behind', '@me/b-link-current', '@me/b-link-plain', 'reg-down', 'reg-new', 'reg-official', 'reg-old', 'untracked'])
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
  assert.equal(result.updates, 3)
  assert.equal(result.unknown, 1)
  assert.equal(result.tracked, 7)
  // updates first, then unknown, then current, then the ones that cannot be compared
  assert.deepEqual(result.items.map((item) => item.state).join(','), 'update,update,update,unknown,current,current,current,untracked,untracked,untracked')
})

test('a result is reused for 20 minutes unless a new check is forced', async () => {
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
    updateChecker: { check: async (options) => { calls.push(options); return { available: true, tracked: 0, updates: 0, unknown: 0, items: [] } } },
  })
  const call = (path) => new Promise((resolve) => {
    const response = {
      statusCode: 0, headers: {}, body: '',
      setHeader(k, v) { this.headers[k] = v },
      writeHead(code, headers) { this.statusCode = code; Object.assign(this.headers, headers ?? {}) },
      end(text) { resolve({ status: this.statusCode, json: JSON.parse(text ?? '{}') }) },
    }
    void enhancer.handle({ url: `/b-workspace-enhancer${path}`, method: 'GET', headers: { 'x-b-workspace-enhancer': '1' } }, response)
  })
  assert.equal((await call('/plugin-updates')).json.available, true)
  await call('/plugin-updates?refresh=1')
  assert.deepEqual(calls, [{ force: false }, { force: true }])
  enhancer.dispose()
})

test.after(() => { rmSync(root, { recursive: true, force: true }) })
