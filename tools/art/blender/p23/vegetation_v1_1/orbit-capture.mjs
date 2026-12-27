// Continuous real preview recording, for LOD transition and rotation review.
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
await page.waitForFunction(() => document.querySelector('.vegetation-preview')?.getAttribute('data-p23-veg-state') === 'ready')
await page.mouse.move(920, 450); await page.mouse.down()
for (let step = 0; step < 90; step++) {
  const angle = step * Math.PI / 21
  await page.mouse.move(720 + 240 * Math.cos(angle), 450 + 105 * Math.sin(angle), { steps: 3 })
  if (step % 8 === 0) await page.mouse.wheel(0, step % 16 === 0 ? 120 : -120)
}
await page.mouse.up()
const stats = JSON.parse(await page.locator('.vegetation-preview').getAttribute('data-p23-veg-stats'))
const video = page.video()
await context.close(); await browser.close()
if (video) await fs.rename(await video.path(), `${out}/orbit-lod-continuous.webm`)
await fs.writeFile(`${out}/orbit-summary.json`, JSON.stringify({ stats, errors, steps: 90 }, null, 2))
console.log(JSON.stringify({ stats, errors, steps: 90 }))
