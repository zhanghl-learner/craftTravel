// Local M4 hardware check, same game camera and 1440x900 DPR2 for V2/V2.1/V2.2.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const base = 'http://127.0.0.1:4190'
const out = '/private/tmp/p23a2r2-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=metal', '--disable-gpu-sandbox',
] })
const reports = []
for (const [label, query] of [['v2', 'version=v2&'], ['v21', 'version=v21&'],
  ['v22', '']].filter(([label]) => !process.env.CT_A2_ONLY || label === process.env.CT_A2_ONLY)) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  await page.goto(`${base}/p23-temple-v2-2-preview.html?clean&${query}view=game`)
  await page.locator('[data-p23-state=ready]').waitFor({ timeout: 30000 })
  await page.waitForFunction(() => JSON.parse(document.querySelector('[data-p23-stats]').dataset.p23Stats).frames > 60)
  const renderer = await page.evaluate(() => {
    const gl = document.querySelector('canvas')?.getContext('webgl2')
    const ext = gl?.getExtension('WEBGL_debug_renderer_info')
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl?.getParameter(gl.RENDERER)
  })
  const sample = page.evaluate(async () => {
    const intervals = [], started = performance.now()
    let previous = started
    await new Promise(resolve => {
      function tick(now) {
        if (now - started >= 30000) return resolve()
        intervals.push(now - previous); previous = now; requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    intervals.sort((a, b) => a - b)
    const percentile = q => intervals[Math.min(intervals.length - 1, Math.floor(intervals.length * q))]
    return { frames: intervals.length, seconds: (performance.now() - started) / 1000,
      fps: intervals.length / ((performance.now() - started) / 1000),
      p50Ms: percentile(.5), p95Ms: percentile(.95), p99Ms: percentile(.99) }
  })
  await page.mouse.move(980, 450); await page.mouse.down()
  const start = Date.now(); let step = 0
  while (Date.now() - start < 30500) {
    const angle = step * Math.PI / 16
    await page.mouse.move(720 + 260 * Math.cos(angle), 450 + 120 * Math.sin(angle), { steps: 4 })
    if (step % 4 === 0) await page.mouse.wheel(0, step % 8 === 0 ? 80 : -80)
    step++
  }
  await page.mouse.up()
  const timing = await sample
  const stats = JSON.parse(await page.locator('[data-p23-stats]').getAttribute('data-p23-stats'))
  reports.push({ label, renderer, timing, stats, errors })
  await page.close()
}
await browser.close()
await fs.writeFile(`${out}/metal-metrics.json`, JSON.stringify(reports, null, 2))
console.log(JSON.stringify(reports))
