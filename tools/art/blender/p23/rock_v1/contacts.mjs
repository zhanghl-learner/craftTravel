// Layout only: real unretouched browser PNGs with labels for review.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const out = process.env.CT_ROCK_EVIDENCE || '/private/tmp/p23a2-2-evidence'
const kinds = ['rockA', 'rockB', 'rockC', 'cliffA', 'cliffB', 'ridgeA', 'ridgeB']
const sheets = {
  craft: kinds.flatMap(kind => ['front', 'close', 'back'].map(view => `${kind}-${view}`)),
  lod: kinds.flatMap(kind => [0, 1, 2].map(level => `${kind}-lod${level}`)),
  material: ['cliffA-game', 'cliffA-plain', 'cliffA-neutral', 'ridgeB-game', 'ridgeB-plain', 'ridgeB-neutral'],
  stress: ['stress-lod0', 'stress-lodauto', 'stress-lod2', 'mixed-game', 'temple-game', 'stress-close'],
}
const browser = await chromium.launch({ headless: true })
for (const [name, paths] of Object.entries(sheets)) {
  const cells = await Promise.all(paths.map(async filename => {
    const png = (await fs.readFile(`${out}/${filename}.png`)).toString('base64')
    return `<figure><img src="data:image/png;base64,${png}"><figcaption>${filename}</figcaption></figure>`
  }))
  const columns = name === 'stress' ? 2 : 3
  const rows = Math.ceil(paths.length / columns)
  const width = name === 'stress' ? 1200 : 1260
  const height = 42 + rows * 255
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#f3eee3;color:#33443b;font:18px Georgia}
    h1{height:42px;margin:0;padding:8px 14px;font-size:18px}.grid{display:grid;grid-template-columns:repeat(${columns},1fr)}
    figure{position:relative;margin:0;height:255px;overflow:hidden;border:1px solid #8e9b8a}
    img{display:block;width:100%;height:100%;object-fit:cover;transform:scale(1.55)}figcaption{position:absolute;bottom:0;left:0;
    padding:3px 8px;background:#f8f4e7e0;font-size:15px}</style>
    <h1>CT-P23A2.2 · ${name} · real Three.js render · fixed light/camera per source</h1>
    <div class="grid">${cells.join('')}</div>`)
  await page.screenshot({ path: `${out}/contact-${name}.png` })
  await page.close()
}
await browser.close()
console.log(JSON.stringify({ contactSheets: Object.keys(sheets) }))
