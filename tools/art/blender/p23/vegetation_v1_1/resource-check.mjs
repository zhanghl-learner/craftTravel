// Inspect ownership per repeated manual mount without changing product code.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_VEG_BASE_URL || 'http://127.0.0.1:4195'
const out = process.env.CT_VEG_EVIDENCE || '/private/tmp/p23a2-r1-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
const errors = [], requests = []
page.on('pageerror', error => errors.push(error.message))
page.on('request', request => { if (request.url().includes('vegetation_v1_1.glb')) requests.push(request.url()) })
await page.goto(`${base}/p23-vegetation-v1-1-preview.html?manual`)
const cycles = await page.evaluate(async () => {
  const { mountVegetationV11 } = await import('/src/p23/vegetationV11/preview.ts')
  const three = await import('/node_modules/.vite/deps/three.js')
  const host = document.getElementById('p23-root')
  const disposed = { geometry: [], material: [], texture: [], instances: [] }
  for (const [klass, key] of [[three.BufferGeometry, 'geometry'], [three.Material, 'material'],
    [three.Texture, 'texture'], [three.InstancedMesh, 'instances']]) {
    const original = klass.prototype.dispose
    klass.prototype.dispose = function (...args) {
      disposed[key].push(this.uuid)
      return original.apply(this, args)
    }
  }
  const nativeRaf = window.requestAnimationFrame.bind(window)
  const nativeCancel = window.cancelAnimationFrame.bind(window)
  const pending = new Set()
  window.requestAnimationFrame = callback => {
    const id = nativeRaf(time => { pending.delete(id); callback(time) })
    pending.add(id); return id
  }
  window.cancelAnimationFrame = id => { pending.delete(id); nativeCancel(id) }
  const NativeObserver = window.ResizeObserver
  const observers = new Set()
  window.ResizeObserver = class extends NativeObserver {
    observe(target, options) { observers.add(this); return super.observe(target, options) }
    disconnect() { observers.delete(this); return super.disconnect() }
  }
  const listenerAdd = EventTarget.prototype.addEventListener
  const listenerRemove = EventTarget.prototype.removeEventListener
  const listeners = []
  EventTarget.prototype.addEventListener = function (type, callback, options) {
    if (callback && !listeners.some(item => item.target === this && item.type === type && item.callback === callback))
      listeners.push({ target: this, type, callback })
    return listenerAdd.call(this, type, callback, options)
  }
  EventTarget.prototype.removeEventListener = function (type, callback, options) {
    const index = listeners.findIndex(item => item.target === this && item.type === type && item.callback === callback)
    if (index >= 0) listeners.splice(index, 1)
    return listenerRemove.call(this, type, callback, options)
  }
  const rows = []
  for (let cycle = 0; cycle < 10; cycle++) {
    const before = Object.fromEntries(Object.entries(disposed).map(([key, values]) => [key, values.length]))
    const instance = mountVegetationV11(host)
    await new Promise((resolve, reject) => {
      const deadline = performance.now() + 15_000
      const poll = () => {
        const state = host.querySelector('.vegetation-preview')?.dataset.p23VegState
        if (state === 'ready') resolve()
        else if (state === 'error' || performance.now() > deadline) reject(new Error(String(state)))
        else nativeRaf(poll)
      }
      poll()
    })
    host.querySelector('button[data-group="mode"][data-value="stress"]').click()
    host.querySelector('button[data-group="lod"][data-value="2"]').click()
    const during = { canvas: host.querySelectorAll('canvas').length,
      observers: observers.size, pendingRaf: pending.size }
    instance.dispose(); instance.dispose()
    const delta = Object.fromEntries(Object.entries(disposed).map(([key, values]) =>
      [key, new Set(values.slice(before[key])).size]))
    rows.push({ cycle, during, after: { canvas: host.querySelectorAll('canvas').length,
      observers: observers.size, pendingRaf: pending.size,
      connectedListeners: listeners.filter(item => item.target === window || item.target === document ||
        (item.target instanceof Node && item.target.isConnected)).length }, delta })
  }
  const gl = document.createElement('canvas').getContext('webgl2')
  return { rows, glError: gl?.getError(), uniqueDisposed: Object.fromEntries(Object.entries(disposed)
    .map(([key, values]) => [key, new Set(values).size])), duplicateDisposal: Object.fromEntries(
      Object.entries(disposed).map(([key, values]) => [key, values.length - new Set(values).size])) }
})
const report = { ...cycles, requests: requests.length, errors }
await page.close(); await browser.close()
await fs.writeFile(`${out}/resource-check.json`, JSON.stringify(report, null, 2))
console.log(JSON.stringify({ cycles: report.rows.length, first: report.rows[0], last: report.rows.at(-1),
  uniqueDisposed: report.uniqueDisposed, duplicateDisposal: report.duplicateDisposal,
  requests: report.requests, errors: report.errors, glError: report.glError }))
if (errors.length || report.rows.some(row => row.during.canvas !== 1 || row.after.canvas ||
  row.after.observers || row.after.pendingRaf || row.delta.geometry < 13 || row.delta.texture !== 1) ||
  Object.values(report.duplicateDisposal).some(count => count)) process.exitCode = 1
