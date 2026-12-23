// Targeted local Chromium check; start the strict-port Vite server first.
import { chromium } from '@playwright/test'

const base = process.env.CT_P23_BASE_URL ?? 'http://127.0.0.1:4190'
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } })
const errors = []
const external = []
page.on('pageerror', error => errors.push(String(error)))
page.on('request', request => {
  const url = request.url()
  if (!url.startsWith(base + '/') && !url.startsWith('blob:' + base + '/')) external.push(url)
})
await page.goto(`${base}/p23-paper-lab-preview.html?part=cutoutSheet&view=close`)
await page.locator('[data-p23-state=ready]').waitFor({ timeout: 20000 })
const cycles = await page.evaluate(async () => {
  const { mountPaperLab } = await import('/src/p23/paperLab/preview.ts')
  const host = document.createElement('div')
  host.style.cssText = 'width:500px;height:400px;position:absolute;left:-1000px'
  document.body.append(host)
  for (let i = 0; i < 10; i++) {
    const instance = mountPaperLab(host)
    await new Promise((resolve, reject) => {
      const start = performance.now()
      const poll = () => {
        if (host.querySelector('[data-p23-state=ready]')) resolve(null)
        else if (performance.now() - start > 10000) reject(Error('load timeout'))
        else requestAnimationFrame(poll)
      }
      poll()
    })
    if (host.querySelectorAll('canvas').length !== 1) throw Error('duplicate canvas')
    instance.dispose(); instance.dispose()
    if (host.childElementCount || host.querySelectorAll('canvas').length) throw Error('host leak')
  }
  const late = mountPaperLab(host)
  late.dispose(); late.dispose()
  await new Promise(resolve => setTimeout(resolve, 250))
  if (host.childElementCount) throw Error('late load leak')
  host.remove()
  return 10
})
await page.close()
const failed = await browser.newPage()
failed.on('pageerror', error => errors.push(String(error)))
await failed.route('**/paper_lab_v2.glb', route => route.fulfill({ status: 404, body: 'missing' }))
await failed.goto(`${base}/p23-paper-lab-preview.html`)
await failed.locator('[data-p23-state=error]').waitFor({ timeout: 15000 })
const errorText = await failed.locator('[role=status]').textContent()
if (!errorText?.includes('HTTP 404')) throw Error('missing load error message')
await failed.close()
const legacy = await browser.newPage()
legacy.on('pageerror', error => errors.push(String(error)))
await legacy.goto(`${base}/p23-landmark-preview.html?view=game`)
await legacy.locator('[data-p23-state=ready]').waitFor({ timeout: 20000 })
const legacyCanvas = await legacy.locator('canvas').count()
await legacy.close()
await browser.close()
if (legacyCanvas !== 1 || errors.length || external.length) throw Error(JSON.stringify({ legacyCanvas, errors, external }))
console.log(JSON.stringify({ cycles, lateDispose: 'pass', missingGLB: errorText, legacyCanvas, pageErrors: errors.length, externalRequests: external.length }))
