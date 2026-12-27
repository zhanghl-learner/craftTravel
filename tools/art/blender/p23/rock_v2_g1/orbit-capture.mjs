// Continuous real Three.js full-turn review, one original WebM per G1 kind.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_ROCK_V2_BASE_URL || 'http://127.0.0.1:4199'
const out = process.env.CT_ROCK_V2_EVIDENCE || '/private/tmp/p23a2-2-r1-g1-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const rows = []
for (const kind of ['rockA', 'cliffA', 'ridgeA']) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1, recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${base}/p23-rock-v2-g1-preview.html?clean&kind=${kind}&mode=v2&view=game`)
  await page.waitForFunction(() => document.querySelector('.rock-v2-preview')?.dataset.p23V2State === 'ready')
  const stats = () => page.locator('.rock-v2-preview').evaluate(element =>
    JSON.parse(element.dataset.p23V2Stats || '{}'))
  const start = await stats()
  await page.mouse.move(270, 480); await page.mouse.down()
  const positions = [start.cameraPosition]
  for (let step = 1; step <= 90; step++) {
    await page.mouse.move(270 + step * 10, 480)
    await page.waitForTimeout(33)
    if (step % 15 === 0) positions.push((await stats()).cameraPosition)
  }
  await page.mouse.up()
  const end = await stats()
  const video = page.video()
  await context.close()
  if (video) await fs.rename(await video.path(), `${out}/orbit-volumetric-${kind}.webm`)
  rows.push({ kind, frames: end.frames - start.frames, start: start.cameraPosition,
    end: end.cameraPosition, sampledPositions: positions, errors,
    maxDraws: end.maxDraws, maxTriangles: end.maxTriangles })
}
await browser.close()
await fs.writeFile(`${out}/orbit-summary.json`, JSON.stringify(rows, null, 2))
console.log(JSON.stringify(rows.map(({ kind, frames, start, end, errors }) => ({ kind, frames, start, end, errors }))))
if (rows.some(row => row.errors.length)) process.exitCode = 1
