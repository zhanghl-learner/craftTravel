// Compose compact review contacts from raw local browser evidence.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const dir = '/private/tmp/p23a2r1-evidence'
const browser = await chromium.launch({ headless: true })
for (const [name, items] of [
  ['overview', ['v2-game', 'v21-game', 'v2-close', 'v21-close', 'v21-front', 'v21-back']],
  ['craft', ['v2-close', 'v21-hall-front', 'v21-base-detail', 'v21-rooflower-detail', 'v21-neutral', 'v21-plain']],
]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 840 }, deviceScaleFactor: 1 })
  const sources = await Promise.all(items.map(async item => `data:image/png;base64,${(await fs.readFile(`${dir}/${item}.png`)).toString('base64')}`))
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:12px;background:#eee5d8;font:16px system-ui;color:#3d3027}h1{margin:0 0 8px;font-size:22px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.card{background:#fffaf1;border:1px solid #c5b69b}.card img{display:block;width:100%;height:340px;object-fit:contain}.card span{display:block;padding:5px 8px}</style><h1>CraftTravel · Temple V2 / V2.1 · ${name}</h1><div class="grid">${items.map((item, i) => `<div class="card"><img src="${sources[i]}"><span>${item}</span></div>`).join('')}</div>`)
  await page.locator('img').last().evaluate(img => img.decode())
  await page.screenshot({ path: `${dir}/contact-temple-v21-${name}.jpg`, type: 'jpeg', quality: 58 })
  console.log(name, (await fs.stat(`${dir}/contact-temple-v21-${name}.jpg`)).size)
  await page.close()
}
await browser.close()
