// Eight equally spaced OrbitControls drag checkpoints and a continuous local WebM.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const out = '/private/tmp/p23a2r2-evidence'
const maskMode = process.env.CT_ORBIT_MASK === '1'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1,
  ...(maskMode ? {} : { recordVideo: { dir: out, size: { width: 1600, height: 900 } } }) })
const page = await context.newPage()
const errors = []
page.on('pageerror', error => errors.push(String(error)))
if (maskMode) await page.route('**/temple_v2_2.glb', async route => route.fulfill({ status: 200,
  contentType: 'model/gltf-binary', body: await fs.readFile('/private/tmp/p23a2r2-diagnostic/no-tiles.glb') }))
await page.goto('http://127.0.0.1:4190/p23-temple-v2-2-preview.html?clean&view=game')
await page.locator('[data-p23-state=ready]').waitFor({ timeout: 30000 })
await page.waitForFunction(() => JSON.parse(document.querySelector('[data-p23-stats]').dataset.p23Stats).frames > 3)
// OrbitControls rotates by 2π × horizontal CSS delta / canvas height.
// 112.5 px at 900 px high is 45 degrees; 8 checkpoints make one revolution.
await page.mouse.move(180, 450); await page.mouse.down()
for (let i = 0; i < 8; i++) {
  await page.mouse.move(180 + (i + 1) * 112.5, 450, { steps: 24 })
  await page.waitForFunction(() => JSON.parse(document.querySelector('[data-p23-stats]').dataset.p23Stats).frames > 5)
  await page.screenshot({ path: `${out}/${maskMode ? 'mask' : 'v22'}-orbit-${String(i).padStart(2, '0')}.png` })
}
await page.mouse.up()
const video = maskMode ? null : page.video()
await page.close(); await context.close(); await browser.close()
if (video) {
  const source = await video.path()
  await fs.copyFile(source, `${out}/v22-continuous-orbit.webm`)
}
if (errors.length) throw Error(JSON.stringify(errors))
console.log(JSON.stringify({ frames: 8, mode: maskMode ? 'roof-mask' : 'candidate',
  video: video ? `${out}/v22-continuous-orbit.webm` : null, errors }))
