// Plain contact layout of actual saved Blender/browser frames; no synthesized art.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()
const review = path.join(root, 'frames/p23a2-2-r1-g1-r2a-d1-review')
const native = name => path.join(review, 'native', `${name}.png`)
const captured = name => path.join(review, 'capture', `${name}.png`)
const reference = path.join(review, 'design-input/rock-v3-reference/B-multiview.png')
const sheets = [
  { name: 'contact-whitebox', cols: 3, panels: [['Front', native('front')], ['Back', native('back')], ['Left', native('left')], ['Right', native('right')], ['Top', native('top')], ['Iso', native('iso')]] },
  { name: 'contact-assembly', cols: 2, panels: [['Eight editable source pieces', native('assembly')], ['Runtime shell', native('iso')]] },
  { name: 'contact-craft', cols: 2, panels: [['Three local ledges', native('front')], ['Continuous rear wall', native('back')], ['Shoulder and side', native('right')], ['Top folds', native('top')]] },
  { name: 'contact-compare', cols: 1, panels: [['Rejected R2a / V2.1 / D1 · one fixed camera, common-frame crop', captured('compare-game'), [600, 280, 1700, 1050]], ['Original V3 cliff target · design reference', reference]] },
  { name: 'contact-context', cols: 2, panels: [['D1 game camera', captured('d1-game')], ['Frozen Temple and plants · static scale reference', captured('context-game')], ['D1 far camera', captured('d1-far')], ['Context far camera', captured('context-far')]] },
]
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage()
for (const sheet of sheets) {
  const panels = await Promise.all(sheet.panels.map(async ([label, file, crop]) => ({
    label, crop, url: `data:image/png;base64,${(await fs.readFile(file)).toString('base64')}`,
  })))
  const dataUrl = await page.evaluate(async ({ panels, cols, title }) => {
    const tileW = 1600 / cols, tileH = cols === 1 ? 750 : cols === 3 ? 345 : 465
    const rows = Math.ceil(panels.length / cols)
    const canvas = document.createElement('canvas')
    canvas.width = 1600; canvas.height = 56 + rows * tileH
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#e9e5dc'; ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = '#29352f'; ctx.font = 'bold 26px sans-serif'; ctx.fillText(title, 20, 37)
    for (let i = 0; i < panels.length; i++) {
      const { label, url, crop } = panels[i]
      const img = new Image(); img.src = url; await img.decode()
      const x = i % cols * tileW, y = 56 + Math.floor(i / cols) * tileH
      ctx.fillStyle = '#d8d3c8'; ctx.fillRect(x + 6, y + 6, tileW - 12, tileH - 12)
      const [sx, sy, sw, sh] = crop || [0, 0, img.width, img.height]
      const scale = Math.min((tileW - 18) / sw, (tileH - 45) / sh)
      const w = sw * scale, h = sh * scale
      ctx.drawImage(img, sx, sy, sw, sh, x + (tileW - w) / 2, y + 8 + (tileH - 45 - h) / 2, w, h)
      ctx.fillStyle = '#29352f'; ctx.font = '18px sans-serif'; ctx.fillText(label, x + 13, y + tileH - 13)
    }
    return canvas.toDataURL('image/jpeg', .70)
  }, { panels, cols: sheet.cols, title: sheet.name })
  const bytes = Buffer.from(dataUrl.split(',')[1], 'base64')
  await fs.writeFile(path.join(review, sheet.name + '.jpg'), bytes)
  console.log(sheet.name, bytes.length)
}
await browser.close()
