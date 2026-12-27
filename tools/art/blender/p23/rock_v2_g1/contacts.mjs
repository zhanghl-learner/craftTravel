// Labeled review layouts of original, unretouched Three.js PNGs.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const out = process.env.CT_ROCK_V2_EVIDENCE || '/private/tmp/p23a2-2-r1-g1-evidence'
const kinds = ['rockA', 'cliffA', 'ridgeA']
const sheets = {
  craft: kinds.flatMap(kind => ['front', 'back', 'left', 'right', 'close']
    .map(view => `${kind}-v2-${view}`)),
  volume: kinds.flatMap(kind => ['iso', 'top', 'left', 'right']
    .map(view => `${kind}-v2-${view}`)),
  material: kinds.flatMap(kind => ['game', 'plain', 'neutral']
    .map(look => `${kind}-material-${look}`)),
  compare: kinds.flatMap(kind => ['v1-front', 'v2-front', 'v1-top', 'v2-top']
    .map(view => `${kind}-${view}`)),
  context: kinds.map(kind => `${kind}-context`),
}
const browser = await chromium.launch({ headless: true })
for (const [name, filenames] of Object.entries(sheets)) {
  const cells = await Promise.all(filenames.map(async filename => {
    const png = (await fs.readFile(`${out}/${filename}.png`)).toString('base64')
    return `<figure><img src="data:image/png;base64,${png}"><figcaption>${filename}</figcaption></figure>`
  }))
  const columns = name === 'compare' ? 4 : 3
  const rows = Math.ceil(filenames.length / columns)
  const width = name === 'compare' ? 1600 : 1260
  const height = 42 + rows * 255
  const zoom = name === 'context' ? 1.0 : name === 'compare' ? 1.35 : 1.85
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#f4eee2;color:#33443b;font:18px Georgia}
    h1{height:42px;margin:0;padding:8px 14px;font-size:18px}.grid{display:grid;grid-template-columns:repeat(${columns},1fr)}
    figure{position:relative;margin:0;height:255px;overflow:hidden;border:1px solid #89917f}
    img{display:block;width:100%;height:100%;object-fit:cover;transform:scale(${zoom})}
    figcaption{position:absolute;bottom:0;left:0;padding:3px 8px;background:#f8f4e7ed;font-size:15px}</style>
    <h1>CT-P23A2.2 R1-G1 · ${name} · real Three.js fixed-camera renders</h1><div class="grid">${cells.join('')}</div>`)
  await page.screenshot({ path: `${out}/contact-${name}.png` })
  await page.close()
}
await browser.close()
console.log(JSON.stringify({ contacts: Object.fromEntries(Object.entries(sheets).map(([name, files]) => [name, files.length])) }))
