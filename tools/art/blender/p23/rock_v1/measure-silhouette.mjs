import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_ROCK_BASE_URL || 'http://127.0.0.1:4197'
const out = process.env.CT_ROCK_EVIDENCE || '/private/tmp/p23a2-2-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.goto(`${base}/p23-rock-v1-preview.html?manual`)
const result = await page.evaluate(async () => {
  const moduleUrl = '/src/p23/rockV1/silhouette.ts'
  const { measureRockSilhouettes } = await import(/* @vite-ignore */ moduleUrl)
  return measureRockSilhouettes()
})
await page.close(); await browser.close()
const summary = Object.fromEntries(['rockA', 'rockB', 'rockC', 'cliffA', 'cliffB', 'ridgeA', 'ridgeB']
  .map(kind => [kind, Object.fromEntries([1, 2].map(lod => {
    const group = result.records.filter(row => row.kind === kind && row.lod === lod)
    return [lod, { minIou: Math.min(...group.map(row => row.iou)),
      minWidthRatio: Math.min(...group.map(row => row.widthRatio)),
      maxWidthRatio: Math.max(...group.map(row => row.widthRatio)),
      minHeightRatio: Math.min(...group.map(row => row.heightRatio)),
      maxHeightRatio: Math.max(...group.map(row => row.heightRatio)),
      minAreaRatio: Math.min(...group.map(row => row.areaRatio)),
      maxAreaRatio: Math.max(...group.map(row => row.areaRatio)) }]
  }))]))
await fs.writeFile(`${out}/silhouette.json`, JSON.stringify({ ...result, summary, errors }, null, 2))
console.log(JSON.stringify({ rows: result.records.length, summary, errors }))
if (errors.length || result.records.some(row => row.area <= 0)) process.exitCode = 1
