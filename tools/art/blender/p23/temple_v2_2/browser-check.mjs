// Run against the strict-port local Vite server. All output stays outside its tree.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = 'http://127.0.0.1:4190'
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const results = []
for (const [label, query, cycles, textures] of [
  ['v22', '', 10, 1], ['plain', 'material=plain', 2, 2],
  ['v21', 'version=v21', 2, 1],
  ['v2', 'version=v2', 2, 1], ['v1', 'version=v1', 2, 0],
  ['whitebox', 'version=whitebox', 2, 0],
]) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 700 } })
  const errors = [], external = []
  page.on('pageerror', e => errors.push(String(e)))
  page.on('request', r => { if (!r.url().startsWith(base + '/') && !r.url().startsWith('blob:' + base + '/')) external.push(r.url()) })
  await page.goto(`${base}/p23-temple-v2-2-preview.html?${query}`)
  await page.locator('[data-p23-state=ready]').waitFor({ timeout: 30000 })
  const result = await page.evaluate(async ({ cycles }) => {
    const { Texture } = await import('/node_modules/.vite/deps/three.js')
    const { mountTempleV22 } = await import('/src/p23/templeV22/preview.ts')
    const nativeDispose = Texture.prototype.dispose, counts = new Map()
    Texture.prototype.dispose = function () {
      counts.set(this.uuid, (counts.get(this.uuid) || 0) + 1)
      return nativeDispose.call(this)
    }
    const probe = cycles === 10
    const nativeDisconnect = ResizeObserver.prototype.disconnect
    const nativeAdd = EventTarget.prototype.addEventListener
    const nativeRemove = EventTarget.prototype.removeEventListener
    const nativeRaf = window.requestAnimationFrame.bind(window)
    const nativeCancel = window.cancelAnimationFrame.bind(window)
    const pendingRafs = new Set(), listeners = []
    let observerDisconnects = 0
    if (probe) {
      ResizeObserver.prototype.disconnect = function () { observerDisconnects++; return nativeDisconnect.call(this) }
      window.requestAnimationFrame = function (callback) {
        let id
        id = nativeRaf(time => { pendingRafs.delete(id); callback(time) })
        pendingRafs.add(id); return id
      }
      window.cancelAnimationFrame = function (id) { pendingRafs.delete(id); return nativeCancel(id) }
      EventTarget.prototype.addEventListener = function (type, listener, options) {
        if (this instanceof HTMLCanvasElement || this === window || this === document)
          listeners.push({ target: this, type, listener, active: true })
        return nativeAdd.call(this, type, listener, options)
      }
      EventTarget.prototype.removeEventListener = function (type, listener, options) {
        const entry = listeners.findLast(item => item.active && item.target === this && item.type === type && item.listener === listener)
        if (entry) entry.active = false
        return nativeRemove.call(this, type, listener, options)
      }
    }
    const host = document.createElement('div')
    host.style.cssText = 'position:absolute;left:-2000px;width:500px;height:400px'
    document.body.append(host)
    for (let i = 0; i < cycles; i++) {
      const instance = mountTempleV22(host)
      await new Promise((resolve, reject) => {
        const start = performance.now()
        const poll = () => host.querySelector('[data-p23-state=ready]') ? resolve() :
          performance.now() - start > 20000 ? reject(Error('load timeout')) : requestAnimationFrame(poll)
        poll()
      })
      if (host.querySelectorAll('canvas').length !== 1) throw Error('duplicate canvas')
      instance.dispose(); instance.dispose()
      if (host.childElementCount) throw Error('DOM retained')
    }
    const late = mountTempleV22(host); late.dispose(); late.dispose()
    await new Promise(resolve => setTimeout(resolve, 250))
    if (host.childElementCount) throw Error('late load retained')
    host.remove(); Texture.prototype.dispose = nativeDispose
    if (probe) {
      ResizeObserver.prototype.disconnect = nativeDisconnect
      window.requestAnimationFrame = nativeRaf
      window.cancelAnimationFrame = nativeCancel
      EventTarget.prototype.addEventListener = nativeAdd
      EventTarget.prototype.removeEventListener = nativeRemove
    }
    return { cycles, textureDisposals: [...counts.values()], canvasCount: document.querySelectorAll('canvas').length,
      ownership: probe ? { observerDisconnects, pendingRafs: pendingRafs.size,
        activeListeners: listeners.filter(item => item.active).length } : null }
  }, { cycles })
  if (result.textureDisposals.length < textures || result.textureDisposals.some(n => n !== 1) ||
      (result.ownership && (result.ownership.observerDisconnects !== cycles + 1 ||
        result.ownership.pendingRafs > 1 || result.ownership.activeListeners !== 0)) ||
      result.canvasCount !== 1 || errors.length || external.length) throw Error(JSON.stringify({ label, result, errors, external }))
  results.push({ label, ...result, errors: errors.length, external: external.length })
  await page.close()
}
const failed = await browser.newPage()
await failed.route('**/temple_v2_2.glb', route => route.fulfill({ status: 404, body: 'missing' }))
await failed.goto(`${base}/p23-temple-v2-2-preview.html`)
await failed.locator('[data-p23-state=error]').waitFor({ timeout: 30000 })
const missing = await failed.locator('[role=status]').textContent()
if (!missing?.includes('HTTP 404')) throw Error('missing visible 404')
await failed.close(); await browser.close()
const output = { results, missing }
await fs.writeFile('/private/tmp/p23a2r2-evidence/browser-check.json', JSON.stringify(output, null, 2))
console.log(JSON.stringify(output))
