// Compare each orbit frame with its structure-only roof mask at the same angle.
// This is a diagnostic pixel count, not an art acceptance score.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const out = '/private/tmp/p23a2r2-evidence'
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
const rows = []
for (let angle = 0; angle < 8; angle++) {
  const suffix = String(angle).padStart(2, '0')
  const sources = Object.fromEntries(await Promise.all(['mask', 'v22'].map(async name =>
    [name, `data:image/png;base64,${(await fs.readFile(`${out}/${name}-orbit-${suffix}.png`)).toString('base64')}`])))
  rows.push(await page.evaluate(async ({ sources, angle }) => {
    const pixels = {}
    for (const [name, src] of Object.entries(sources)) {
      const image = new Image(); image.src = src; await image.decode()
      const canvas = document.createElement('canvas'); canvas.width = image.width; canvas.height = image.height
      const context = canvas.getContext('2d'); context.drawImage(image, 0, 0)
      pixels[name] = context.getImageData(0, 0, canvas.width, canvas.height).data
    }
    let roofPixels = 0, palePixels = 0
    for (let y = 70; y < 660; y++) for (let x = 250; x < 1370; x++) {
      const i = (y * 1600 + x) * 4
      const [r, g, b] = pixels.mask.slice(i, i + 3)
      if (!(b > r * 1.28 && b > g * 1.12 && b > 65)) continue
      roofPixels++
      const [rr, gg, bb] = pixels.v22.slice(i, i + 3)
      if (rr > 145 && gg > 135 && bb > 120 && rr > bb * 1.02) palePixels++
    }
    return { angleDegrees: (angle + 1) * 45, roofReferencePixels: roofPixels, palePixels }
  }, { sources, angle }))
}
await browser.close()
const result = { method: 'Structure-only roof masks at the same eight OrbitControls angles; diagnostic threshold only', rows }
await fs.writeFile(`${out}/orbit-pale-pixels.json`, JSON.stringify(result, null, 2))
console.log(JSON.stringify(result))
