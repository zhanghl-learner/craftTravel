// Unretouched fixed-camera browser/native evidence; full images remain in view.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'

const out = process.env.CT_ROCK_V21_EVIDENCE || '/private/tmp/p23a2-2-r1-g1-r1-evidence'
const native = process.env.CT_ROCK_V21_NATIVE_OUT || '/private/tmp/p23a2-2-r1-g1-r1-native'
const kinds = ['rockA', 'cliffA', 'ridgeA']
const sheets = {
  whitebox: [
    ...kinds.flatMap(kind => ['front', 'back', 'left', 'right', 'iso', 'top']
      .map(view => ['native', `${kind}-${view}`])),
    ['native', 'cliffA-source-layers-separated'],
  ],
  craft: kinds.flatMap(kind => ['front', 'back', 'left', 'right', 'close']
    .map(view => ['browser', `${kind}-v21-${view}`])),
  volume: kinds.flatMap(kind => ['iso', 'top', 'left', 'right']
    .map(view => ['browser', `${kind}-v21-${view}`])),
  material: kinds.flatMap(kind => ['game', 'plain', 'neutral']
    .map(look => ['browser', `${kind}-material-${look}`])),
  compare: kinds.flatMap(kind => ['front', 'top'].flatMap(view =>
    ['v1', 'v2', 'v21'].map(version => ['browser', `${kind}-${version}-${view}`]))),
  context: kinds.map(kind => ['browser', `${kind}-context`]),
}
const browser = await chromium.launch({ headless: true })
for (const [name, entries] of Object.entries(sheets)) {
  // Fixed original images keep the model centred; this presentation zoom trims
  // empty background while retaining each complete silhouette and shadow.
  const zoom = name === 'whitebox' || name === 'context' ? 1 : 1.65
  const cells = await Promise.all(entries.map(async ([source, filename]) => {
    const folder = source === 'native' ? native : out
    const png = (await fs.readFile(`${folder}/${filename}.png`)).toString('base64')
    return `<figure><img src="data:image/png;base64,${png}"><figcaption>${filename}</figcaption></figure>`
  }))
  const columns = 3, rows = Math.ceil(entries.length / columns)
  const page = await browser.newPage({ viewport: { width: 1500, height: 42 + rows * 300 }, deviceScaleFactor: 1 })
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;background:#f4eee2;color:#33443b;font:18px Georgia}
    h1{height:42px;margin:0;padding:8px 14px;font-size:18px}.grid{display:grid;grid-template-columns:repeat(3,1fr)}
    figure{position:relative;margin:0;height:300px;overflow:hidden;border:1px solid #89917f;background:#d1c8b5}
    img{display:block;width:100%;height:100%;object-fit:contain;transform:scale(${zoom})}
    figcaption{position:absolute;bottom:0;left:0;padding:3px 8px;background:#f8f4e7ed;font-size:15px}</style>
    <h1>CT-P23A2.2 R1-G1 R1 · ${name} · full fixed-camera renders</h1><div class="grid">${cells.join('')}</div>`)
  await page.screenshot({ path: `${out}/contact-${name}.png` })
  await page.close()
}
await browser.close()
console.log(JSON.stringify({ contacts: Object.fromEntries(Object.entries(sheets)
  .map(([name, entries]) => [name, entries.length])) }))
