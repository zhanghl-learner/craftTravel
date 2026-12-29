import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_D1_BASE_URL || 'http://127.0.0.1:4199'
const out = process.env.CT_D1_EVIDENCE || '/private/tmp/p23-d1-capture'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=metal', '--disable-gpu-sandbox',
] })
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1,
  recordVideo: { dir: out, size: { width: 1440, height: 900 } } })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.goto(`${base}/p23-rock-v3-cliff-d1-preview.html?manual&clean`)
const begin = await page.evaluate(async () => {
  const moduleUrl = '/src/p23/rockV3CliffD1/preview.ts'
  const { mountCliffD1 } = await import(moduleUrl)
  window.d1Evidence = mountCliffD1(document.getElementById('p23-root'))
  await new Promise((resolve, reject) => {
    const limit = performance.now() + 15000
    const poll = () => {
      const state = document.querySelector('.d1-preview')?.getAttribute('data-d1-state')
      if (state === 'ready') resolve()
      else if (state === 'error' || performance.now() > limit) reject(new Error(String(state)))
      else requestAnimationFrame(poll)
    }
    poll()
  })
  return window.d1Evidence.getSnapshot()
})
await page.mouse.move(200, 450)
await page.mouse.down()
for (let step = 1; step <= 120; step++) {
  await page.mouse.move(200 + step * 7.5, 450)
  await page.waitForTimeout(20)
}
await page.mouse.up()
const end = await page.evaluate(() => window.d1Evidence.getSnapshot())
await page.screenshot({ path: `${out}/orbit-end.png` })
const video = page.video()
await page.close(); await context.close(); await browser.close()
const videoPath = await video.path()
await fs.copyFile(videoPath, `${out}/orbit-cliffA-d1.webm`)
const report = { begin, end, errors, videoBytes: (await fs.stat(`${out}/orbit-cliffA-d1.webm`)).size }
await fs.writeFile(`${out}/orbit.json`, JSON.stringify(report, null, 2))
if (errors.length) throw new Error(errors.join('; '))
console.log(JSON.stringify(report))
