// Fixed camera-position orthographic zoom crossing, with real browser video.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_VEG_BASE_URL || 'http://127.0.0.1:4195'
const out = process.env.CT_VEG_EVIDENCE || '/private/tmp/p23a2-r1-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1,
  recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.goto(`${base}/p23-vegetation-v1-1-preview.html?clean&mode=stress&lod=auto&view=game`)
await page.waitForFunction(() => document.querySelector('.vegetation-preview')?.dataset.p23VegState === 'ready')
await page.locator('canvas').hover()
const trace = []
async function sample(label) {
  await page.evaluate(() => new Promise(resolve => {
    let left = 16
    function tick() { if (--left) requestAnimationFrame(tick); else resolve(undefined) }
    requestAnimationFrame(tick)
  }))
  const state = await page.locator('.vegetation-preview').evaluate(element => ({
    stats: JSON.parse(element.dataset.p23VegStats || '{}'),
    projectedPx: JSON.parse(element.dataset.p23VegProjectedPx || '{}'),
    buckets: JSON.parse(element.dataset.p23VegBuckets || '[]'),
    assignments: JSON.parse(element.dataset.p23VegAssignments || '[]'),
  }))
  trace.push({ label, ...state })
}
await sample('initial')
for (const [label, delta] of [['zoom-in-1', -250], ['zoom-in-2', -300],
  ['zoom-in-3', -350], ['near-dwell', 0], ['zoom-out-1', 500],
  ['zoom-out-2', 500], ['zoom-out-3', 700], ['zoom-out-4', 900],
  ['zoom-out-5', 1200], ['far-dwell', 0], ['return', -2400]]) {
  if (delta) await page.mouse.wheel(0, delta)
  await sample(label)
}
const positions = trace[0].assignments.map(({ index, x, z, scale }) => [index, x, z, scale])
for (const entry of trace) {
  if (entry.assignments.length !== 100 || new Set(entry.assignments.map(item => item.index)).size !== 100 ||
    entry.buckets.reduce((sum, item) => sum + item.count, 0) !== 100 ||
    JSON.stringify(entry.assignments.map(({ index, x, z, scale }) => [index, x, z, scale])) !== JSON.stringify(positions))
    throw new Error(`Invalid plant ownership or position at ${entry.label}`)
}
const video = page.video()
await context.close(); await browser.close()
if (video) await fs.rename(await video.path(), `${out}/zoom-crossing.webm`)
await fs.writeFile(`${out}/zoom-trace.json`, JSON.stringify({ trace, errors }, null, 2))
console.log(JSON.stringify({ samples: trace.map(({ label, stats, buckets }) => ({ label,
  zoom: stats.zoom, cameraPosition: stats.cameraPosition,
  buckets: Object.fromEntries(buckets.map(({ name, count }) => [name, count])) })), errors }))
if (errors.length) process.exitCode = 1
