// Real Three.js screenshots and diagnostic stats; write outside the Vite tree.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_ROCK_BASE_URL || 'http://127.0.0.1:4197'
const out = process.env.CT_ROCK_EVIDENCE || '/private/tmp/p23a2-2-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const cases = []
for (const kind of ['rockA', 'rockB', 'rockC', 'cliffA', 'cliffB', 'ridgeA', 'ridgeB']) {
  for (const view of ['front', 'back', 'close']) cases.push([`${kind}-${view}`, `kind=${kind}&view=${view}&lod=0`])
  for (const lod of [0, 1, 2]) cases.push([`${kind}-lod${lod}`, `kind=${kind}&view=game&lod=${lod}`])
}
cases.push(['all-game', 'kind=all&view=game&lod=0'])
cases.push(['all-plain', 'kind=all&view=game&lod=0&material=plain'])
cases.push(['all-neutral', 'kind=all&view=game&lod=0&light=neutral'])
for (const kind of ['cliffA', 'ridgeB']) {
  cases.push([`${kind}-game`, `kind=${kind}&view=close&lod=0`])
  cases.push([`${kind}-plain`, `kind=${kind}&view=close&lod=0&material=plain`])
  cases.push([`${kind}-neutral`, `kind=${kind}&view=close&lod=0&light=neutral`])
}
for (const lod of ['0', 'auto', '2']) cases.push([`stress-lod${lod}`, `mode=stress&view=game&lod=${lod}`])
cases.push(['stress-close', 'mode=stress&view=close&lod=auto'])
cases.push(['mixed-game', 'mode=mixed&view=game&lod=auto'])
cases.push(['temple-game', 'mode=temple&view=game&lod=auto'])
const records = []
for (const [name, query] of cases) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const errors = [], external = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(base + '/') && !request.url().startsWith('blob:' + base + '/')) external.push(request.url())
  })
  await page.goto(`${base}/p23-rock-v1-preview.html?clean&${query}`)
  const shell = page.locator('.rock-preview')
  await page.waitForFunction(() => document.querySelector('.rock-preview')?.getAttribute('data-p23-rock-state') === 'ready')
  await page.waitForFunction(() => JSON.parse(document.querySelector('.rock-preview')?.getAttribute('data-p23-rock-stats') || '{}').frames > 3)
  await page.screenshot({ path: `${out}/${name}.png` })
  records.push({ name, query, stats: JSON.parse(await shell.getAttribute('data-p23-rock-stats')),
    buckets: JSON.parse(await shell.getAttribute('data-p23-rock-buckets')), errors, external })
  await page.close()
}
await browser.close()
await fs.writeFile(`${out}/capture.json`, JSON.stringify(records, null, 2))
console.log(JSON.stringify({ views: records.length,
  errors: records.filter(record => record.errors.length || record.external.length),
  stress: records.filter(record => record.name.startsWith('stress')).map(record => ({
    name: record.name, draws: record.stats.draws, triangles: record.stats.triangles,
    buckets: record.buckets,
  })) }))
