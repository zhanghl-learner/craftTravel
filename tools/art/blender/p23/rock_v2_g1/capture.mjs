// Actual isolated Three.js frames, stored outside the Vite-served tree.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_ROCK_V2_BASE_URL || 'http://127.0.0.1:4199'
const out = process.env.CT_ROCK_V2_EVIDENCE || '/private/tmp/p23a2-2-r1-g1-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const cases = []
for (const kind of ['rockA', 'cliffA', 'ridgeA']) {
  for (const view of ['front', 'back', 'left', 'right', 'iso', 'top', 'close']) {
    cases.push([`${kind}-v2-${view}`, `kind=${kind}&mode=v2&view=${view}`])
    if (view !== 'close') cases.push([`${kind}-v1-${view}`, `kind=${kind}&mode=v1&view=${view}`])
  }
  for (const look of ['game', 'plain', 'neutral']) cases.push([
    `${kind}-material-${look}`, `kind=${kind}&mode=v2&view=game&${look === 'plain' ? 'material=plain' : look === 'neutral' ? 'light=neutral' : ''}`,
  ])
  for (const view of ['front', 'top']) cases.push([`${kind}-compare-${view}`,
    `kind=${kind}&mode=compare&view=${view}`])
  cases.push([`${kind}-context`, `kind=${kind}&mode=context&view=game`])
}
const records = []
for (const [name, query] of cases) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const errors = [], external = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(base + '/') && !request.url().startsWith('blob:' + base + '/')) external.push(request.url())
  })
  await page.goto(`${base}/p23-rock-v2-g1-preview.html?clean&${query}`)
  await page.waitForFunction(() => document.querySelector('.rock-v2-preview')?.getAttribute('data-p23-v2-state') === 'ready')
  await page.waitForFunction(() => JSON.parse(document.querySelector('.rock-v2-preview')?.getAttribute('data-p23-v2-stats') || '{}').frames > 3)
  await page.screenshot({ path: `${out}/${name}.png` })
  const shell = page.locator('.rock-v2-preview')
  records.push({ name, query, roots: await shell.getAttribute('data-p23-v2-roots'),
    stats: JSON.parse(await shell.getAttribute('data-p23-v2-stats')), errors, external })
  await page.close()
}
await browser.close()
await fs.writeFile(`${out}/capture.json`, JSON.stringify(records, null, 2))
console.log(JSON.stringify({ views: records.length,
  errors: records.filter(row => row.errors.length || row.external.length),
  representative: records.filter(row => row.name.endsWith('material-game')).map(row => ({
    name: row.name, roots: row.roots, draws: row.stats.draws, triangles: row.stats.triangles,
  })) }))
