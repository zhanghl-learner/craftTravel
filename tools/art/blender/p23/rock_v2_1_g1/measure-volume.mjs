import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const base = process.env.CT_ROCK_V21_BASE_URL || 'http://127.0.0.1:4199'
const out = process.env.CT_ROCK_V21_EVIDENCE || '/private/tmp/p23a2-2-r1-g1-r1-evidence'
await fs.mkdir(out, { recursive: true })
const browser = await chromium.launch({ headless: true, args: [
  '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
] })
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
const errors = []
page.on('pageerror', error => errors.push(error.message))
await page.goto(`${base}/p23-rock-v2-1-g1-preview.html?manual`)
const data = await page.evaluate(async () => {
  const moduleUrl = '/src/p23/rockV21G1/volume.ts'
  const { measureRockVolume } = await import(/* @vite-ignore */ moduleUrl)
  return measureRockVolume()
})
await page.close(); await browser.close()
const summary = Object.fromEntries(['rockA', 'cliffA', 'ridgeA'].map(kind => {
  const horizontal = data.records.filter(row => row.kind === kind && row.angle !== 'top')
  const top = data.records.find(row => row.kind === kind && row.angle === 'top')
  return [kind, { horizontalMinArea: Math.min(...horizontal.map(row => row.v21Area)),
    horizontalMaxArea: Math.max(...horizontal.map(row => row.v21Area)),
    horizontalMinMaxRatio: Math.min(...horizontal.map(row => row.v21Area)) /
      Math.max(...horizontal.map(row => row.v21Area)),
    topAreaRatioV21V2: top.areaRatioV21V2,
    topPixelsV1: top.v1Area, topPixelsV2: top.v2Area,
    topPixelsV21: top.v21Area }]
}))
await fs.writeFile(`${out}/volume.json`, JSON.stringify({ ...data, summary, errors }, null, 2))
console.log(JSON.stringify({ rows: data.records.length, summary, errors }))
if (errors.length) process.exitCode = 1
