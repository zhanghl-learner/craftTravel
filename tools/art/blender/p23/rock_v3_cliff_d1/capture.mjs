// Real isolated Three.js whitebox evidence; output stays outside Vite's served tree.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_D1_BASE_URL || 'http://127.0.0.1:4199'
const out = process.env.CT_D1_EVIDENCE || '/private/tmp/p23-d1-capture'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=metal', '--disable-gpu-sandbox',
] })
const cases = [
  ...['game', 'front', 'back', 'left', 'right', 'top', 'iso', 'close', 'far'].map(view => [`d1-${view}`, `mode=d1&view=${view}`]),
  ['compare-game', 'mode=compare&view=game'], ['compare-front', 'mode=compare&view=front'],
  ['context-game', 'mode=context&view=game'], ['context-far', 'mode=context&view=far'],
]
const records = []
for (const [name, query] of cases) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 })
  const errors = [], external = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(base + '/') && !request.url().startsWith('blob:' + base + '/')) external.push(request.url())
  })
  await page.goto(`${base}/p23-rock-v3-cliff-d1-preview.html?clean&${query}`)
  await page.waitForFunction(() => ['ready', 'error'].includes(document.querySelector('.d1-preview')?.getAttribute('data-d1-state') || ''))
  const shell = page.locator('.d1-preview')
  if (await shell.getAttribute('data-d1-state') !== 'ready') throw new Error(`${name}: ${await page.locator('[role=status]').textContent()}`)
  await page.waitForFunction(() => Number(JSON.parse(document.querySelector('.d1-preview')?.getAttribute('data-d1-stats') || '{}').frames) >= 30)
  await page.screenshot({ path: `${out}/${name}.png` })
  const stats = JSON.parse(await shell.getAttribute('data-d1-stats') || '{}')
  records.push({ name, query, roots: await shell.getAttribute('data-d1-roots'), stats, errors, external })
  await page.close()
  console.log('CAPTURE', name, stats.draws, stats.triangles)
}
await browser.close()
await fs.writeFile(`${out}/capture.json`, JSON.stringify(records, null, 2))
if (records.some(x => x.errors.length || x.external.length)) throw new Error('Browser page errors or external requests')
console.log('D1_CAPTURE_OK', records.length)
