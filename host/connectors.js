/**
 * Read the Connectors part of the Workspace overview.
 *
 * DSH 0.3.0's Connectors feature owns two kinds of connectors:
 *  - the official connector bundles released with DSH, whose installed/enabled
 *    state the plugin manager knows (`pluginManager.listBundles`);
 *  - custom MCP servers, the MCP server rows of the profile, which the
 *    `connectors` Host service streams (`watchServers`).
 *
 * This module only reads. It takes its two services as arguments so it can be
 * tested without a DSH runtime, and it returns only display-safe fields: the
 * custom server's raw config (which may hold headers or tokens) never leaves
 * the Host.
 */

/** The official connectors DSH's Connectors tab lists, in its display order. */
export const OFFICIAL_CONNECTORS = [
  { id: 'feishu', packageName: '@deepseek-ai/dsh-feishu' },
  { id: 'wecom', packageName: '@deepseek-ai/dsh-wecom' },
  { id: 'dingtalk', packageName: '@deepseek-ai/dsh-dingtalk' },
  { id: 'tencent-meeting', packageName: '@deepseek-ai/dsh-tencent-meeting' },
  { id: 'notion', packageName: '@deepseek-ai/dsh-notion' },
  { id: 'tencent-docs', packageName: '@deepseek-ai/dsh-tencent-docs' },
  { id: 'linear', packageName: '@deepseek-ai/dsh-linear' },
]

/**
 * The answer when no connector reader is wired (tests, or a Host snapshot from
 * before this route existed). Same shape as readConnectorSummary.
 * @param {string} reason
 */
export function emptyConnectorSummary(reason = 'The connector reader is not available.') {
  return {
    checkedAt: Date.now(),
    connectorsAvailable: false,
    official: {
      available: false,
      items: OFFICIAL_CONNECTORS.map(connector => ({ id: connector.id, packageName: connector.packageName, state: 'unknown' })),
    },
    custom: { available: false, items: [] },
    errors: [reason],
  }
}

/** @param {unknown} error */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

/**
 * The Connectors tab's own mapping: a bundle the profile has installed is on
 * when it is enabled, otherwise it can be installed; anything else is missing.
 * @param {{ installed?: boolean, enabled?: boolean } | undefined} bundle
 */
function officialState(bundle) {
  if (bundle?.installed !== true) return 'missing'
  return bundle.enabled === true ? 'enabled' : 'installed'
}

/**
 * Keep only what the overview shows of one custom MCP server.
 * Never copy `raw`: it is the server's whole config, secrets included.
 * @param {any} server
 */
function serverView(server) {
  const raw = server !== null && typeof server === 'object' && server.raw !== null && typeof server.raw === 'object' ? server.raw : {}
  const transport = raw.transport === 'stdio' || raw.transport === 'streamable-http' ? raw.transport : null
  return {
    id: typeof server?.id === 'string' ? server.id : String(server?.id ?? ''),
    name: typeof server?.name === 'string' ? server.name : '',
    state: server?.state === 'on' || server?.state === 'off' || server?.state === 'failed' ? server.state : 'failed',
    error: server?.state === 'failed' ? String(server.error ?? '') : null,
    inherited: server?.inherited === true,
    transport,
  }
}

/**
 * Read the overview's connector summary.
 * @param {object} services
 * @param {any} [services.connectors] - the Host `connectors` service, when the Connectors bundle is enabled.
 * @param {any} [services.pluginManager] - the Host plugin manager (for official bundle state).
 * @param {typeof OFFICIAL_CONNECTORS} [services.official] - the official list (tests may narrow it).
 */
export async function readConnectorSummary({ connectors, pluginManager, official = OFFICIAL_CONNECTORS } = {}) {
  const errors = []
  let officialAvailable = false
  let officialItems = official.map(connector => ({ id: connector.id, packageName: connector.packageName, state: 'unknown' }))

  if (pluginManager !== undefined && pluginManager !== null && typeof pluginManager.listBundles === 'function') {
    try {
      const bundles = await pluginManager.listBundles({ names: official.map(connector => connector.packageName) })
      const byName = new Map((Array.isArray(bundles) ? bundles : []).map(bundle => [bundle.name, bundle]))
      officialItems = official.map(connector => ({
        id: connector.id,
        packageName: connector.packageName,
        state: officialState(byName.get(connector.packageName)),
      }))
      officialAvailable = true
    } catch (error) {
      errors.push(`official connectors: ${messageOf(error)}`)
    }
  }

  let custom = { available: false, items: [] }
  const connectorsAvailable = connectors !== undefined && connectors !== null && typeof connectors.watchServers === 'function'
  if (connectorsAvailable) {
    const abort = new AbortController()
    try {
      // watchServers is a live stream: the first snapshot is all the overview needs.
      for await (const list of connectors.watchServers(abort.signal)) {
        if (list !== null && typeof list === 'object' && list.available === true) {
          custom = {
            available: true,
            items: (Array.isArray(list.servers) ? list.servers : []).map(serverView),
          }
        }
        break
      }
    } catch (error) {
      errors.push(`custom MCP servers: ${messageOf(error)}`)
    } finally {
      abort.abort()
    }
  }

  return {
    checkedAt: Date.now(),
    connectorsAvailable,
    official: { available: officialAvailable, items: officialItems },
    custom,
    errors,
  }
}
