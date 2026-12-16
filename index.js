/**
 * B-dsh Workspace Enhancer — host half (runs inside DeepSeek Harness, in Node).
 *
 * What it does:
 *  - finds the git repositories in every registered DSH workspace (the
 *    workspace folder itself, plus — unless `scanChildren: false` — each direct
 *    child folder that holds a `.git`);
 *  - reports each repo's branch, ahead/behind, and changes, with one summary
 *    word per workspace ('clean', 'dirty', 'behind', …);
 *  - runs `git fetch` in the background every `fetchIntervalMinutes` minutes
 *    (default 10; 0 turns it off) so 'behind' shows up without clicking;
 *  - lets the browser panel pull (fast-forward only), commit everything, and
 *    push (never forced);
 *  - saves the panel's folder layout in `stateFile`
 *    (default ~/.dsh/b-workspace-enhancer/state.json).
 *
 * Routes (all below /b-workspace-enhancer; every request must send the header
 * `x-b-workspace-enhancer: 1`, which ordinary web pages cannot add without
 * permission; every answer is JSON):
 *   GET  /status            every workspace and its repos
 *   POST /refresh           { workspaceId?, fetch? } recompute now
 *   GET  /changes?repo=…    the changed files of one repo
 *   POST /pull              { repo }
 *   POST /commit            { repo, message }
 *   POST /push              { repo }
 *   GET  /state             the saved layout
 *   PUT  /state             save the layout
 *
 * The git work lives in ./host/ so it can be tested without DSH
 * (see test/host.test.mjs).
 */
import { createEnhancer, ROUTE_PREFIX } from './host/enhancer.js'
import { readConnectorSummary } from './host/connectors.js'

export const name = 'b-dsh-workspace-enhancer'

/**
 * Called by DSH when the plugin loads.
 * @param {any} ctx - the host plugin context.
 * @param {{ fetchIntervalMinutes?: number, scanChildren?: boolean, stateFile?: string }} [config]
 */
export function apply(ctx, config) {
  // Tell an open page that the browser half may have changed, so it reloads it.
  const modules = ctx.get('clientModules')
  if (modules !== undefined && typeof modules?.rebuilt === 'function') {
    try {
      modules.rebuilt('@ml-hub476/b-dsh-workspace-enhancer')
    } catch {
      /* the Web composition may not serve this package yet */
    }
  }

  ctx.inject(['webServer', 'workspaceRegistry'], (scope) => {
    const server = scope.get('webServer')
    const registry = scope.get('workspaceRegistry')
    if (server === undefined || registry === undefined) return

    // Optional: the Connectors bundle's Host service (present while that bundle
    // is enabled) and the plugin manager, for the overview's connector state.
    const optional = (name) => {
      try { return scope.get(name) } catch { return undefined }
    }
    const readConnectors = () => readConnectorSummary({
      connectors: optional('connectors'),
      pluginManager: optional('pluginManager'),
    })

    const enhancer = createEnhancer({
      config,
      listWorkspaces: () => registry.list(),
      readConnectors,
      getPluginManager: () => optional('pluginManager'),
    })

    scope.effect(
      () =>
        server.register({
          kind: 'prefix',
          path: ROUTE_PREFIX,
          handler: (request, response) => enhancer.handle(request, response),
        }),
      'b-workspace-enhancer: endpoints',
    )
    // Background fetch timers; the returned function clears them on unload.
    scope.effect(() => enhancer.start(), 'b-workspace-enhancer: background fetch')
    // On unload, stop any git command still running.
    scope.effect(() => () => enhancer.dispose(), 'b-workspace-enhancer: stop git')
  })
}
