// Fixed-camera candidate/baseline evidence outside the served repository tree.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const base = 'http://127.0.0.1:4190'
const out = '/private/tmp/p23a2r1-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const cases = [
  ['v2-game','version=v2&view=game'], ['v21-game','view=game'],
  ['v2-close','version=v2&view=close'], ['v21-close','view=close'],
  ['v2-front','version=v2&view=front'], ['v21-front','view=front'],
  ['v2-back','version=v2&view=back'], ['v21-back','view=back'],
  ['v2-side','version=v2&view=side'], ['v21-side','view=side'],
  ['v21-edge','view=edge'], ['v21-groups','view=groups'],
  ['v2-neutral','version=v2&view=game&light=neutral'], ['v21-neutral','view=game&light=neutral'],
  ['v2-plain','version=v2&view=game&material=plain'], ['v21-plain','view=game&material=plain'],
  ['v21-hall-front','view=edge&isolate=hall'], ['v21-base-detail','view=edge&isolate=base'],
  ['v21-rooflower-detail','view=edge&isolate=roofLower'],
  ['v21-roofmiddle-detail','view=edge&isolate=roofMiddle'],
  ['v21-roofupper-detail','view=edge&isolate=roofUpper'],
  ['v21-finial-detail','view=edge&isolate=finial'],
  ['v21-whitebox-game','version=whitebox&view=game'],
  ['v21-whitebox-front','version=whitebox&view=front'],
]
const results = []
for (const [name, query] of cases) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })
  const errors = [], external = []
  page.on('pageerror', error => errors.push(String(error)))
  page.on('request', r => { if (!r.url().startsWith(base + '/') && !r.url().startsWith('blob:' + base + '/')) external.push(r.url()) })
  await page.goto(`${base}/p23-temple-v2-1-preview.html?clean&${query}`)
  await page.locator('[data-p23-state=ready]').waitFor({ timeout: 30000 })
  await page.waitForFunction(() => JSON.parse(document.querySelector('[data-p23-stats]').dataset.p23Stats).frames > 3)
  await page.screenshot({ path: `${out}/${name}.png` })
  const stats = JSON.parse(await page.locator('[data-p23-stats]').getAttribute('data-p23-stats'))
  results.push({ name, query, stats, errors, external })
  await page.close()
}
await browser.close()
await fs.writeFile(`${out}/browser-capture.json`, JSON.stringify(results, null, 2))
console.log(JSON.stringify({ views: results.length, failures: results.filter(x => x.errors.length || x.external.length || x.stats.canvasCount !== 1),
  game: results.filter(x => x.name.endsWith('game')).map(x => ({ name: x.name, draws: x.stats.draws, triangles: x.stats.triangles })) }))
