// Compose two lightweight, labelled contacts from unmodified raw renders.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const out = '/private/tmp/p23a2r2-evidence'
const diagnostic = '/private/tmp/p23a2r2-diagnostic'
const browser = await chromium.launch({ headless: true })
const sheets = [
  ['overview', [
    ['v2 game', `${out}/v2-game.png`], ['v2.1 game', `${out}/v21-game.png`], ['v2.2 game', `${out}/v22-game.png`],
    ['v2 close', `${out}/v2-close.png`], ['v2.1 close', `${out}/v21-close.png`], ['v2.2 close', `${out}/v22-close.png`],
    ['v2.2 front', `${out}/v22-front.png`], ['v2.2 back', `${out}/v22-back.png`], ['v2.2 side', `${out}/v22-side.png`],
    ['v2.1 neutral', `${out}/v21-neutral.png`], ['v2.2 neutral', `${out}/v22-neutral.png`],
    ['v2.2 plain', `${out}/v22-plain.png`],
  ]],
  ['craft', [
    ['v2.1 lower roof', `${out}/v21-rooflower-detail.png`],
    ['v2.2 lower roof', `${out}/v22-rooflower-detail.png`],
    ['v2.2 middle roof', `${out}/v22-roofmiddle-detail.png`],
    ['v2.2 upper roof', `${out}/v22-roofupper-detail.png`],
    ['v2.1 white bars', `${diagnostic}/normal-game.png`],
    ['two-sector test', `${diagnostic}/back-blue-pair-game.png`],
    ['v2.1 plain', `${out}/v21-plain.png`], ['v2.2 plain', `${out}/v22-plain.png`],
    ['paper core only', `${diagnostic}/pair-core-pair.png`],
  ]],
]
for (const [name, items] of sheets) {
  const height = name === 'overview' ? 1300 : 1130
  const imageHeight = name === 'overview' ? 280 : 330
  const page = await browser.newPage({ viewport: { width: 1440, height }, deviceScaleFactor: 1 })
  const sources = await Promise.all(items.map(async ([, path]) =>
    `data:image/png;base64,${(await fs.readFile(path)).toString('base64')}`))
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:10px;background:#eee5d8;font:15px system-ui;color:#3d3027}h1{margin:0 0 8px;font-size:21px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.card{background:#fffaf1;border:1px solid #c5b69b}.card img{display:block;width:100%;height:${imageHeight}px;object-fit:contain}.card span{display:block;padding:5px 8px}</style><h1>CraftTravel · Temple V2 / V2.1 / V2.2 · ${name}</h1><div class="grid">${items.map(([label], i) => `<div class="card"><img src="${sources[i]}"><span>${label}</span></div>`).join('')}</div>`)
  await page.locator('img').last().evaluate(img => img.decode())
  const target = `${out}/contact-temple-v22-${name}.jpg`
  await page.screenshot({ path: target, type: 'jpeg', quality: 58 })
  console.log(JSON.stringify({ name, bytes: (await fs.stat(target)).size, path: target }))
  await page.close()
}
await browser.close()
