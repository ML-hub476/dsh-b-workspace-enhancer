/**
 * Build client.js — the browser half — from src/.
 *
 *   node build.mjs          one build
 *   node build.mjs --watch  rebuild on every save
 *
 * The output is one file in DSH's module-loader format:
 *   window.__ModuleLoader__.load({ id, factory(require) { … return exports } })
 * React, react-dom and DSH's shared UI kit are NOT bundled: DSH hands them to
 * the factory through `require`, exactly as it does for its own packages.
 * All CSS (our own plus the copied CSS modules) is inlined as one string that
 * the plugin adds to the page while it is active.
 */
import { build, context } from 'esbuild'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const root = dirname(fileURLToPath(import.meta.url))
const PACKAGE = '@ml-hub476/b-dsh-workspace-enhancer'
const PLACEHOLDER = '"__BWE_CSS_PLACEHOLDER__"'

/** Modules DSH provides at runtime through the loader's `require`. */
const EXTERNAL = [
  'react', 'react/jsx-runtime', 'react-dom', 'react-dom/client',
  '@deepseek-ai/dsh-client-ui-primitives', '@deepseek-ai/dsh-client-store', '@deepseek-ai/cordis',
]

/** Small DeepSeek helpers copied into src/vendor (MIT) instead of loaded. */
const ALIAS = {
  '@deepseek-ai/dsh-util-workspace-path': join(root, 'src/vendor/util-workspace-path/index.ts'),
  '@deepseek-ai/dsh-util-text-search': join(root, 'src/vendor/util-text-search/index.ts'),
  '@deepseek-ai/dsh-util-values': join(root, 'src/vendor/util-values/index.ts'),
  '@deepseek-ai/dsh-api-workspace-controller/default-workspace': join(root, 'src/vendor/default-workspace.ts'),
  '@deepseek-ai/dsh-api-session-controller/client/directories': join(root, 'src/vendor/session-directories/index.ts'),
}

const options = {
  entryPoints: [join(root, 'src/client/index.tsx')],
  bundle: true,
  write: false,
  outdir: join(root, '.build'),
  format: 'cjs',
  platform: 'browser',
  target: 'es2022',
  jsx: 'automatic',
  external: EXTERNAL,
  alias: ALIAS,
  loader: { '.module.css': 'local-css', '.css': 'css' },
  define: { __BWE_CSS__: PLACEHOLDER },
  legalComments: 'inline',
  logLevel: 'warning',
  charset: 'utf8',
}

async function assemble(result) {
  const js = result.outputFiles.find(file => file.path.endsWith('.js'))
  const css = result.outputFiles.find(file => file.path.endsWith('.css'))
  if (js === undefined) throw new Error('esbuild produced no JavaScript')
  // Git may check the CSS out with CRLF on Windows; emit LF-only CSS so the
  // committed artifact is the same on every platform.
  const ownCss = (await readFile(join(root, 'src/enhancer/enhancer.css'), 'utf8')).replace(/\r\n/g, '\n')
  const allCss = `${css?.text ?? ''}\n${ownCss}`
  let code = js.text
  if (!code.includes(PLACEHOLDER)) throw new Error('CSS placeholder missing from the bundle')
  code = code.split(PLACEHOLDER).join(JSON.stringify(allCss))
  const artifact = [
    `/* ${PACKAGE} — built by build.mjs from src/. Do not edit by hand. */`,
    `window.__ModuleLoader__.load({id:${JSON.stringify(PACKAGE)},factory:require=>{var module={exports:{}};var exports=module.exports;`,
    code,
    'return module.exports}});',
    '',
  ].join('\n')
  smokeTest(artifact)
  const out = join(root, 'client.js')
  const tmp = `${out}.tmp-${process.pid}`
  await writeFile(tmp, artifact)
  await rename(tmp, out) // atomic: DSH's watcher never sees half a file
  console.log(`client.js  ${(artifact.length / 1024).toFixed(0)} KiB  css ${(allCss.length / 1024).toFixed(0)} KiB`)
}

/** Load the artifact in a sandbox and check it registers and exports apply(). */
function smokeTest(artifact) {
  let registered
  // Every export is a plain function: callable, and usable as a base class.
  const stub = function Stub() { return null }
  const fakeModule = new Proxy({}, { get: (_t, key) => (key === '__esModule' ? false : stub) })
  const sandbox = {
    window: { __ModuleLoader__: { load: (entry) => { registered = entry } } },
    console,
  }
  vm.runInNewContext(artifact, sandbox)
  if (registered?.id !== PACKAGE) throw new Error('artifact did not register itself')
  const exported = registered.factory(() => fakeModule)
  if (typeof exported.apply !== 'function') throw new Error('artifact does not export apply()')
  if (!Array.isArray(exported.inject)) throw new Error('artifact does not export inject')
}

if (process.argv.includes('--watch')) {
  const ctx = await context({
    ...options,
    plugins: [{ name: 'assemble', setup(b) { b.onEnd(async (result) => { if (result.errors.length === 0) await assemble(result).catch(e => console.error(e)) }) } }],
  })
  await ctx.watch()
  console.log('watching src/ …')
} else {
  await assemble(await build(options))
}
