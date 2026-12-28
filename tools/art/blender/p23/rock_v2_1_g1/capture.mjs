// Actual isolated Three.js frames, stored outside the Vite-served tree.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_ROCK_V21_BASE_URL || 'http://127.0.0.1:4199'
const out = process.env.CT_ROCK_V21_EVIDENCE || '/private/tmp/p23a2-2-r1-g1-r1-evidence'
await fs.mkdir(out, { recursive: true })
const launch = () => chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=metal', '--disable-gpu-sandbox',
] })
let browser = await launch()
const cases = []
for (const kind of ['rockA', 'cliffA', 'ridgeA']) {
  for (const view of ['front', 'back', 'left', 'right', 'iso', 'top', 'close']) {
    cases.push([`${kind}-v21-${view}`, `kind=${kind}&mode=v21&view=${view}`])
    if (view !== 'close') for (const version of ['v1', 'v2'])
      cases.push([`${kind}-${version}-${view}`, `kind=${kind}&mode=${version}&view=${view}`])
  }
  for (const look of ['game', 'plain', 'neutral']) cases.push([
    `${kind}-material-${look}`, `kind=${kind}&mode=v21&view=game&${look === 'plain' ? 'material=plain' : look === 'neutral' ? 'light=neutral' : ''}`,
  ])
  for (const view of ['front', 'top']) cases.push([`${kind}-compare-${view}`,
    `kind=${kind}&mode=compare&view=${view}`])
  cases.push([`${kind}-context`, `kind=${kind}&mode=context&view=game`])
}
const records = []
const all = cases.filter(([name]) => !process.env.CT_ROCK_V21_CAPTURE_FILTER ||
  name.includes(process.env.CT_ROCK_V21_CAPTURE_FILTER))
const start = Math.max(0, Number(process.env.CT_ROCK_V21_CAPTURE_START || 0))
const count = Number(process.env.CT_ROCK_V21_CAPTURE_COUNT || all.length)
const selected = all.slice(start, start + count)
for (const [index, [name, query]] of selected.entries()) {
  if (index && index % 6 === 0) { await browser.close(); browser = await launch() }
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })
  const errors = [], external = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(base + '/') && !request.url().startsWith('blob:' + base + '/')) external.push(request.url())
  })
  await page.goto(`${base}/p23-rock-v2-1-g1-preview.html?clean&${query}`, { waitUntil: 'domcontentloaded' })
  await page.waitForFunction(() => ['ready', 'error'].includes(
    document.querySelector('.rock-v21-preview')?.getAttribute('data-p23-v21-state') || ''))
  const state = await page.locator('.rock-v21-preview').getAttribute('data-p23-v21-state')
  if (state !== 'ready') throw new Error(`Preview ${name}: ${state}: ${await page.locator('[role=status]').textContent()}`)
  await page.waitForFunction(() => JSON.parse(document.querySelector('.rock-v21-preview')?.getAttribute('data-p23-v21-stats') || '{}').frames > 3)
  await page.screenshot({ path: `${out}/${name}.png` })
  const shell = page.locator('.rock-v21-preview')
  records.push({ name, query, roots: await shell.getAttribute('data-p23-v21-roots'),
    stats: JSON.parse(await shell.getAttribute('data-p23-v21-stats')), errors, external })
  console.log(`CAPTURE ${index + 1}/${selected.length} ${name}`)
  await page.close()
}
await browser.close()
const reportName = process.env.CT_ROCK_V21_CAPTURE_COUNT ? `capture-chunk-${start}.json` : 'capture.json'
await fs.writeFile(`${out}/${reportName}`, JSON.stringify(records, null, 2))
console.log(JSON.stringify({ views: records.length,
  errors: records.filter(row => row.errors.length || row.external.length),
  representative: records.filter(row => row.name.endsWith('material-game')).map(row => ({
    name: row.name, roots: row.roots, draws: row.stats.draws, triangles: row.stats.triangles,
  })) }))
