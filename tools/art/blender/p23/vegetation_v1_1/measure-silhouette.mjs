import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_VEG_BASE_URL || 'http://127.0.0.1:4195'
const out = process.env.CT_VEG_EVIDENCE || '/private/tmp/p23a2-r1-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.goto(`${base}/p23-vegetation-v1-1-preview.html?manual`)
const result = await page.evaluate(async () => {
  const moduleUrl = '/src/p23/vegetationV11/silhouette.ts'
  const { measureSilhouettes } = await import(/* @vite-ignore */ moduleUrl)
  return measureSilhouettes()
})
await page.close(); await browser.close()
const rows = result.records.filter(row => row.lod > 0)
const summary = Object.fromEntries(['pine', 'broadleaf', 'blossom', 'shrub'].map(kind => [kind,
  Object.fromEntries(['crown', 'whole'].map(mode => [mode,
    Object.fromEntries([1, 2].map(lod => {
      const group = rows.filter(row => row.kind === kind && row.mode === mode && row.lod === lod)
      return [lod, { minIou: Math.min(...group.map(row => row.iou)),
        minWidthRatio: Math.min(...group.map(row => row.widthRatio)),
        maxWidthRatio: Math.max(...group.map(row => row.widthRatio)),
        minHeightRatio: Math.min(...group.map(row => row.heightRatio)),
        maxHeightRatio: Math.max(...group.map(row => row.heightRatio)),
        minAreaRatio: Math.min(...group.map(row => row.areaRatio)),
        maxAreaRatio: Math.max(...group.map(row => row.areaRatio)) }]
    }))]))]))
await fs.writeFile(`${out}/silhouette.json`, JSON.stringify({ ...result, summary, errors }, null, 2))
console.log(JSON.stringify({ rows: result.records.length, summary, errors }))
if (errors.length || result.records.some(row => row.area <= 0)) process.exitCode = 1
