/* Smoke-run the built client bundle's apply() against a fake DSH client context. */
import fs from 'node:fs'
import vm from 'node:vm'

const PACKAGE = '@ml-hub476/b-dsh-workspace-organizer'
const artifact = fs.readFileSync(new URL('./client.js', import.meta.url), 'utf8')

const stub = function Stub() { return null }
const fakeModule = new Proxy({}, { get: (_t, key) => (key === '__esModule' ? false : stub) })

let registered
const sandbox = {
  window: {
    __ModuleLoader__: { load: (entry) => { registered = entry } },
    addEventListener() {},
    removeEventListener() {},
  },
  console,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  AbortController,
  fetch: async () => { const error = new Error('no host'); error.response = { status: 404 }; throw error },
  document: { createElement: () => ({ dataset: {}, set textContent(_v) {}, appendChild() {}, remove() {} }), head: { appendChild() {}, } },
}
vm.runInNewContext(artifact, sandbox)
if (registered?.id !== PACKAGE) throw new Error('artifact did not register itself')
const exported = registered.factory(() => fakeModule)
console.log('exports:', Object.keys(exported).join(', '))
console.log('inject:', JSON.stringify(exported.inject))

// Fake ctx: services exist, effects are stored not run, slots record registrations.
const registrations = []
const disposed = []
const ctx = {
  get(name) {
    if (name === 'slots') return {
      inject(_slot, fn) {
        try {
          const result = fn()
          if (result && typeof result[Symbol.iterator] === 'function') {
            for (const reg of result) registrations.push(reg)
          } else if (typeof result === 'function') disposed.push(result)
        } catch (error) { console.log('slot inject threw:', error.message) }
      },
      register() { return () => {} },
      entries() { return [] },
      subscribe() { return () => {} },
    }
    if (name === 'locale') return {
      register() { return () => {} },
      bind() { return (k) => k },
      subscribe() { return () => {} },
      getSnapshot() { return {} },
    }
    if (name === 'contextMenus') return { register() { return () => {} }, open() {}, notify() {} }
    if (name === 'sessions') return {
      list: { subscribe(fn) { return () => {} }, getSnapshot() { return { byId: {} } } },
    }
    if (name === 'sidebarRight') return { openTab() {}, isExpanded() { return true } }
    if (name === 'sidebarRightTabs') return { register() { return () => {} } }
    return undefined
  },
  effect(fn, label) {
    try { const d = fn(); if (typeof d === 'function') disposed.push(d) } catch (error) { console.log(`effect ${label} threw:`, error.message) }
  },
}
try {
  exported.apply(ctx)
  console.log('apply() OK')
} catch (error) {
  console.log('apply() THREW:', error && error.stack ? error.stack.split('\n').slice(0, 4).join('\n') : error)
}
console.log('registrations:', registrations.length)
