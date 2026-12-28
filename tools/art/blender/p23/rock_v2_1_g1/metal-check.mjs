// M4 ANGLE Metal 1440x900 DPR2, 60 warmup frames, 30 s orbit/zoom, no captures.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_ROCK_V21_BASE_URL || 'http://127.0.0.1:4199'
const out = process.env.CT_ROCK_V21_EVIDENCE || '/private/tmp/p23a2-2-r1-g1-r1-evidence'
const kind = ['rockA', 'cliffA', 'ridgeA'].includes(process.env.CT_ROCK_V21_KIND) ? process.env.CT_ROCK_V21_KIND : 'ridgeA'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=metal', '--disable-gpu-sandbox',
] })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.goto(`${base}/p23-rock-v2-1-g1-preview.html?clean&kind=${kind}&mode=v21&view=game`)
await page.waitForFunction(() => document.querySelector('.rock-v21-preview')?.getAttribute('data-p23-v21-state') === 'ready')
await page.waitForFunction(() => JSON.parse(document.querySelector('.rock-v21-preview')?.getAttribute('data-p23-v21-stats') || '{}').frames >= 60)
const renderer = await page.evaluate(() => {
  const gl = document.querySelector('canvas')?.getContext('webgl2')
  const ext = gl?.getExtension('WEBGL_debug_renderer_info')
  return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER)
})
const sampling = page.evaluate(async () => {
  const intervals = [], start = performance.now(); let last = start
  await new Promise(resolve => {
    function tick(now) {
      if (now - start >= 30_000) { resolve(undefined); return }
      intervals.push(now - last); last = now; requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  intervals.sort((a, b) => a - b)
  const at = percentile => intervals[Math.min(intervals.length - 1, Math.floor(intervals.length * percentile))]
  return { frames: intervals.length, seconds: (performance.now() - start) / 1000,
    fps: intervals.length / ((performance.now() - start) / 1000),
    p50Ms: at(.5), p95Ms: at(.95), p99Ms: at(.99) }
})
await page.mouse.move(920, 450); await page.mouse.down()
const started = Date.now(); let step = 0
while (Date.now() - started < 30_500) {
  const angle = step * Math.PI / 16
  await page.mouse.move(720 + 250 * Math.cos(angle), 450 + 120 * Math.sin(angle), { steps: 4 })
  if (step % 4 === 0) await page.mouse.wheel(0, step % 8 === 0 ? 80 : -80)
  step++
}
await page.mouse.up()
const timing = await sampling
const stats = JSON.parse(await page.locator('.rock-v21-preview').getAttribute('data-p23-v21-stats'))
const glError = await page.evaluate(() => document.querySelector('canvas')?.getContext('webgl2')?.getError())
const report = { kind, renderer, timing, stats, glError, errors, orbitSteps: step }
await page.close(); await browser.close()
await fs.writeFile(`${out}/metal-metrics-${kind}.json`, JSON.stringify(report, null, 2))
console.log(JSON.stringify(report))
