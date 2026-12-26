// Temporary diagnostic GLBs are supplied through Playwright route; no viewer change.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const out = '/private/tmp/p23a2r2-diagnostic'
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const pairMode = process.env.CT_DIAG_PAIR === '1'
const variants = pairMode ? ['back-blue-pair','pair-structure','pair-tiles','pair-core']
  : ['normal', 'no-tiles', 'edge-blue', 'back-blue', 'all-blue']
const results = []
for (const variant of variants) {
  const views = pairMode ? [['game','view=game'],['pair','view=edge&isolate=roofLower']]
    : [['game','view=game'],['close','view=close'],
      ['neutral','view=game&light=neutral'],['plain','view=game&material=plain']]
  for (const [view, query] of views) {
    const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
    const errors = [], external = []
    page.on('pageerror', e => errors.push(String(e)))
    page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4190/') &&
        !r.url().startsWith('blob:http://127.0.0.1:4190/')) external.push(r.url()) })
    await page.route('**/temple_v2_1.glb', async route => route.fulfill({ status: 200,
      contentType: 'model/gltf-binary', body: await fs.readFile(`${out}/${variant}.glb`) }))
    await page.goto(`http://127.0.0.1:4190/p23-temple-v2-1-preview.html?clean&${query}`)
    await page.locator('[data-p23-state=ready]').waitFor({ timeout: 30000 })
    await page.waitForFunction(() => JSON.parse(document.querySelector('[data-p23-stats]').dataset.p23Stats).frames > 3)
    await page.screenshot({ path: `${out}/${variant}-${view}.png` })
    results.push({ variant, view, errors, external,
      stats: JSON.parse(await page.locator('[data-p23-stats]').getAttribute('data-p23-stats')) })
    await page.close()
  }
}
await browser.close()
await fs.writeFile(`${out}/${pairMode?'diagnostic-pair-browser':'diagnostic-browser'}.json`, JSON.stringify(results, null, 2))
if (results.some(x => x.errors.length || x.external.length || x.stats.canvasCount !== 1))
  throw Error('Diagnostic browser capture failed')
console.log(JSON.stringify({ views: results.length, errors: 0, external: 0 }))
