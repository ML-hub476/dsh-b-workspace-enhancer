/**
 * Tests for the connector summary behind the Workspace overview:
 * host/connectors.js and the GET /connectors route.
 * Run: node test/connectors.test.mjs
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { OFFICIAL_CONNECTORS, emptyConnectorSummary, readConnectorSummary } from '../host/connectors.js'
import { createEnhancer } from '../host/enhancer.js'

test('official connector states come from the plugin manager bundles', async () => {
  let asked
  const bundles = [
    { name: OFFICIAL_CONNECTORS[0].packageName, installed: true, enabled: true },
    { name: OFFICIAL_CONNECTORS[1].packageName, installed: true, enabled: false },
    // DSH's own Connectors tab only counts a bundle as present when installed.
    { name: OFFICIAL_CONNECTORS[5].packageName, installed: false, enabled: true },
  ]
  const summary = await readConnectorSummary({
    pluginManager: { async listBundles(options) { asked = options; return bundles } },
  })
  assert.deepEqual(asked, { names: OFFICIAL_CONNECTORS.map(connector => connector.packageName) })
  assert.equal(summary.official.available, true)
  assert.deepEqual(summary.official.items.map(item => item.state), [
    'enabled', 'installed', 'missing', 'missing', 'missing', 'missing', 'missing',
  ])
  assert.equal(summary.connectorsAvailable, false)
})

test('custom MCP servers come from the first watchServers snapshot, without raw config', async () => {
  let aborted = false
  let yields = 0
  const connectors = {
    async* watchServers(signal) {
      signal.addEventListener('abort', () => { aborted = true })
      yields += 1
      yield {
        available: true,
        revision: 'rev',
        servers: [
          { id: 'mcp-server-x', name: 'x', state: 'failed', error: 'boom', inherited: false, raw: { transport: 'stdio', command: 'secret-cmd', headers: { Authorization: 'secret' } } },
          { id: 'two', name: 'two', state: 'on', inherited: true, raw: { transport: 'streamable-http', url: 'https://secret' } },
        ],
      }
      yield { available: true, revision: 'later', servers: [] }
    },
  }
  const summary = await readConnectorSummary({ connectors })
  assert.equal(summary.connectorsAvailable, true)
  assert.equal(summary.custom.available, true)
  assert.deepEqual(summary.custom.items, [
    { id: 'mcp-server-x', name: 'x', state: 'failed', error: 'boom', inherited: false, transport: 'stdio' },
    { id: 'two', name: 'two', state: 'on', error: null, inherited: true, transport: 'streamable-http' },
  ])
  assert.equal('raw' in summary.custom.items[0], false)
  assert.equal(JSON.stringify(summary).includes('secret'), false)
  assert.equal(yields, 1)
  assert.equal(aborted, true)
})

test('unavailable custom servers and failures still produce a summary', async () => {
  const unavailable = await readConnectorSummary({
    connectors: { async* watchServers() { yield { available: false } } },
  })
  assert.deepEqual(unavailable.custom, { available: false, items: [] })
  assert.equal(unavailable.connectorsAvailable, true)

  const failed = await readConnectorSummary({
    pluginManager: { listBundles() { throw new Error('nope') } },
    connectors: { watchServers() { throw new Error('stream broke') } },
  })
  assert.equal(failed.official.available, false)
  assert.equal(failed.custom.available, false)
  assert.equal(failed.errors.length, 2)
  assert.match(failed.errors[0], /nope/)
  assert.ok(failed.official.items.every(item => item.state === 'unknown'))
})

test('with no connector services the summary is empty, not an error', async () => {
  const summary = await readConnectorSummary({})
  assert.equal(summary.connectorsAvailable, false)
  assert.equal(summary.official.available, false)
  assert.deepEqual(summary.custom, { available: false, items: [] })
  assert.deepEqual(summary.errors, [])
  assert.equal(emptyConnectorSummary().official.items.length, OFFICIAL_CONNECTORS.length)
})

function get(enhancer, path, headers = { 'x-b-workspace-enhancer': '1' }) {
  return new Promise((resolve) => {
    const response = {
      statusCode: 0,
      headers: {},
      body: '',
      setHeader(k, v) { this.headers[k] = v },
      writeHead(code, h) { this.statusCode = code; Object.assign(this.headers, h ?? {}) },
      end(text) { this.body = text ?? ''; resolve({ status: this.statusCode, json: JSON.parse(this.body) }) },
    }
    void enhancer.handle({ url: `/b-workspace-enhancer${path}`, method: 'GET', headers }, response)
  })
}

test('GET /connectors answers the reader and needs the request header', async () => {
  const root = mkdtempSync(join(tmpdir(), 'bwe-connectors-'))
  const summary = { ...emptyConnectorSummary(), connectorsAvailable: true, marker: 'from-reader' }
  const enhancer = createEnhancer({
    config: { fetchIntervalMinutes: 0, stateFile: join(root, 'state.json') },
    listWorkspaces: () => [],
    readConnectors: async () => summary,
  })
  try {
    const res = await get(enhancer, '/connectors')
    assert.equal(res.status, 200)
    assert.equal(res.json.marker, 'from-reader')
    assert.equal(res.json.connectorsAvailable, true)
    const denied = await get(enhancer, '/connectors', {})
    assert.equal(denied.status, 403)
  } finally {
    enhancer.dispose()
    rmSync(root, { recursive: true, force: true })
  }
})
