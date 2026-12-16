import { copyFile, mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium } from 'playwright'

const baseUrl = process.env.REVIEW_URL ?? 'http://127.0.0.1:4186/sandbox-landscape-preview.html'
const outputRoot = path.resolve('frames/p22a-r2b-r1-review')
const browserDir = path.join(outputRoot, 'browser')
await mkdir(browserDir, { recursive: true })

const browser = await chromium.launch({ headless: true })
const evidence = []

async function openPage(viewport, deviceScaleFactor = 1, query = '?ui=0') {
  const context = await browser.newContext({ viewport, deviceScaleFactor })
  const page = await context.newPage()
  await page.goto(`${baseUrl}${query}`)
  await page.waitForFunction(() => {
    const element = document.querySelector('[data-landscape-app]')
    const state = element ? JSON.parse(element.getAttribute('data-landscape-state') ?? 'null') : null
    return state?.status === 'mounted' && state.frameCount >= 5 && state.render.drawCalls > 0
  }, null, { timeout: 30_000 })
  return { context, page }
}

async function readState(page) {
  return page.evaluate(() => JSON.parse(
    document.querySelector('[data-landscape-app]').getAttribute('data-landscape-state'),
  ))
}

async function capture(page, fileName, note) {
  const target = path.join(browserDir, fileName)
  await page.waitForTimeout(350)
  await page.screenshot({ path: target })
  const state = await readState(page)
  evidence.push({
    file: `browser/${fileName}`,
    note,
    viewport: { width: state.render.canvasCssWidth, height: state.render.canvasCssHeight },
    requestedDpr: state.render.pixelRatio,
    effectiveDpr: state.render.effectiveDpr,
    camera: state.camera,
    render: state.render,
    scenery: state.scenery,
  })
}

async function captureStandalone(fileName, viewport, query, note, dpr = 1) {
  const { context, page } = await openPage(viewport, dpr, query)
  await capture(page, fileName, note)
  await context.close()
}

await captureStandalone('overview-clean-1600x900.png', { width: 1600, height: 900 }, '?ui=0', 'Final clean default hero')
await captureStandalone('overview-ui-1440x900.png', { width: 1440, height: 900 }, '', 'Final default with preview UI')
await captureStandalone('temple-facade-1440x900.png', { width: 1440, height: 900 }, '?ui=0&view=23', 'Temple facade and plaza close view')
await captureStandalone('waterfall-garden-1440x900.png', { width: 1440, height: 900 }, '?ui=0&yaw=30&pitch=25&view=24', 'Two-stage waterfall, rock garden and pond detail')
await captureStandalone('overview-1024x768.png', { width: 1024, height: 768 }, '?ui=0', 'Responsive default at 1024×768')
await captureStandalone('overview-dpr2-1024x768.png', { width: 1024, height: 768 }, '?ui=0', 'DPR2 request capped at 1.5', 2)

const interactive = await openPage({ width: 1440, height: 900 })
const page1440 = interactive.page
await page1440.mouse.move(700, 430)
await page1440.mouse.wheel(0, -2400)
await capture(page1440, 'near-zoom-1440x900.png', 'Wheel zoom toward near limit')
await page1440.locator('[data-action="reset"]').evaluate((element) => element.click())
await page1440.mouse.move(700, 430)
for (let index = 0; index < 4; index++) await page1440.mouse.wheel(0, 1800)
await capture(page1440, 'far-zoom-1440x900.png', 'Wheel zoom toward far limit')
await page1440.locator('[data-action="reset"]').evaluate((element) => element.click())
await page1440.mouse.move(940, 440)
await page1440.mouse.down()
await page1440.mouse.move(620, 440, { steps: 16 })
await page1440.mouse.up()
await capture(page1440, 'rotated-east-1440x900.png', 'Real drag rotation, first side')
await page1440.mouse.move(940, 440)
await page1440.mouse.down()
await page1440.mouse.move(620, 440, { steps: 16 })
await page1440.mouse.up()
await capture(page1440, 'rotated-north-1440x900.png', 'Real drag rotation, rear side')
await page1440.locator('[data-action="reset"]').evaluate((element) => element.click())
await page1440.locator('[data-action="construction"]').evaluate((element) => element.click())
await page1440.waitForFunction(() => {
  const state = JSON.parse(document.querySelector('[data-landscape-app]').getAttribute('data-landscape-state'))
  return state.construction.elapsed > 1.25 && state.construction.elapsed < 2.7
})
await capture(page1440, 'construction-mid-1440x900.png', 'Real-time construction midpoint')
await page1440.waitForFunction(() => {
  return JSON.parse(document.querySelector('[data-landscape-app]').getAttribute('data-landscape-state')).construction.completed
}, null, { timeout: 20_000 })
await capture(page1440, 'construction-complete-1440x900.png', 'Construction settled with all six semantic groups')
await interactive.context.close()

for (const [sourceName, targetName] of [
  ['bridge-traveler-1440.png', 'walking-bridge-1440x900.png'],
  ['returned-main-path-1440.png', 'walking-return-1440x900.png'],
  ['temple-hall-close-1440.png', 'temple-hall-e2e-1440x900.png'],
]) {
  const searchRoot = path.resolve('test-results')
  for (const directory of await readdir(searchRoot, { withFileTypes: true })) {
    if (!directory.isDirectory()) continue
    const source = path.join(searchRoot, directory.name, sourceName)
    try {
      await stat(source)
      await copyFile(source, path.join(browserDir, targetName))
      evidence.push({ file: `browser/${targetName}`, note: 'Real-playwright E2E raw screenshot on final source' })
      break
    } catch {
      // This result directory belongs to another case.
    }
  }
}

await writeFile(
  path.join(outputRoot, 'review-manifest.json'),
  JSON.stringify({ task: 'CT-P22A-R2B-R1-SCENE-ART-DIRECTION-001', referenceSha256: '32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9', captures: evidence }, null, 2),
)

await browser.close()
