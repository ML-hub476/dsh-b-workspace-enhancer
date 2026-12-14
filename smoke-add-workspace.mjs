/* Smoke-run the folder menu's "Add workspace here…" action end to end. */
import fs from 'node:fs'
import vm from 'node:vm'

const PACKAGE = '@ml-hub476/b-dsh-workspace-organizer'
const artifact = fs.readFileSync(new URL('./client.js', import.meta.url), 'utf8')

const stub = function Stub() { return null }
const fakeModule = new Proxy({}, { get: (_t, key) => (key === '__esModule' ? false : stub) })

let registered
const saved = {}
const notified = []
const menus = []
const disposed = []
const sandbox = {
  window: {
    __ModuleLoader__: { load: (entry) => { registered = entry } },
    addEventListener() {}, removeEventListener() {},
  },
  console,
  setTimeout, clearTimeout, setInterval, clearInterval, AbortController,
  fetch: async () => { const error = new Error('no host'); error.response = { status: 404 }; throw error },
  document: { createElement: () => ({ dataset: {}, set textContent(_v) {}, appendChild() {}, remove() {} }), head: { appendChild() {} }, addEventListener() {}, removeEventListener() {} },
  localStorage: { getItem: (k) => saved[k] ?? null, setItem: (k, v) => { saved[k] = v } },
}
// Seed the saved folder layout with one folder so the menu resolves its actions.
saved['b-dsh-workspace-organizer.state.v1'] = JSON.stringify({
  version: 1,
  folders: [{ id: 'f1', name: 'Test folder', parentId: null, order: 0 }],
  placement: {}, folderExpanded: {}, sectionCollapsed: false,
})
vm.runInNewContext(artifact, sandbox)
const exported = registered.factory(() => fakeModule)

const ctx = {
  get(name) {
    if (name === 'slots') return { inject() {}, register() { return () => {} }, entries() { return [] }, subscribe() { return () => {} } }
    if (name === 'locale') return { register() { return () => {} }, bind() { return (k) => k }, subscribe() { return () => {} }, getSnapshot() { return {} } }
    if (name === 'contextMenus') return {
      register(c) { menus.push(c); return () => {} },
      open() {},
      notify(text, success, action) { notified.push({ text, success }) },
    }
    if (name === 'sessions') return { list: { subscribe(fn) { return () => {} }, getSnapshot() { return { byId: {} } } } }
    if (name === 'sidebarRight') return { openTab() {}, isExpanded() { return true } }
    if (name === 'sidebarRightTabs') return { register() { return () => {} } }
    if (name === 'uiWorkspace') return { pickDirectory: async () => '/picked/on/disk' }
    if (name === 'workspaces') return { create: async ({ path }) => ({ workspaceId: 'w-new', title: 'Picked', path }) }
    return undefined
  },
  effect(fn) { try { const d = fn(); if (typeof d === 'function') disposed.push(d) } catch (error) { console.log('effect threw:', error.message) } },
}
exported.apply(ctx)

const folderMenu = menus.find(m => m.id === 'b-organizer.folder')
if (folderMenu === undefined) throw new Error('folder menu contribution not registered')
const actions = await folderMenu.resolve({ folderId: 'f1', displayTitle: 'Test folder' }, new AbortController().signal)
const add = actions.find(a => a.id === 'add')
if (add === undefined) throw new Error("'add' action missing from folder menu")
await add.run()

const state = JSON.parse(saved['b-dsh-workspace-organizer.state.v1'] ?? '{}')
console.log('notify:', JSON.stringify(notified))
console.log('placement w-new ->', state.placement?.['w-new'])
console.log('folder f1 exists:', (state.folders ?? []).some(f => f.id === 'f1'))
const ok = notified.some(n => n.success === true) && state.placement?.['w-new'] === 'f1'
console.log(ok ? 'ADD-WORKSPACE FLOW OK' : 'ADD-WORKSPACE FLOW BROKEN')
process.exit(ok ? 0 : 1)
