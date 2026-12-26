// Summarize temporary face-color ablations without placing raw images in logs.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const out = '/private/tmp/p23a2r2-diagnostic'
const names = ['normal', 'no-tiles', 'edge-blue', 'back-blue', 'all-blue', 'back-blue-pair']
const inputs = Object.fromEntries(await Promise.all(names.map(async name =>
  [name, `data:image/png;base64,${(await fs.readFile(`${out}/${name}-game.png`)).toString('base64')}`])))
const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 820 }, deviceScaleFactor: 1 })
const metrics = await page.evaluate(async sources => {
  const arrays = {}
  for (const [name, source] of Object.entries(sources)) {
    const image = new Image(); image.src = source; await image.decode()
    const canvas = document.createElement('canvas'); canvas.width=image.width;canvas.height=image.height
    const context=canvas.getContext('2d');context.drawImage(image,0,0)
    arrays[name]=context.getImageData(0,0,image.width,image.height).data
  }
  const mask=arrays['no-tiles'], width=1600
  const counts=Object.fromEntries(Object.keys(arrays).map(k=>[k,0]))
  let roofPixels=0
  for (let y=70;y<660;y++) for(let x=250;x<1370;x++) {
    const i=(y*width+x)*4,r=mask[i],g=mask[i+1],b=mask[i+2]
    if (!(b>r*1.28 && b>g*1.12 && b>65)) continue
    roofPixels++
    for (const [name,p] of Object.entries(arrays)) {
      const rr=p[i],gg=p[i+1],bb=p[i+2]
      if(rr>145 && gg>135 && bb>120 && rr>bb*1.02) counts[name]++
    }
  }
  return {roofBlueReferencePixels:roofPixels,palePixelsOverBlueReference:counts}
}, inputs)
const cells=[['normal-game','V2.1 normal'],['edge-blue-game','tile cut edges blue'],
  ['back-blue-game','tile back faces blue'],['no-tiles-game','tiles hidden'],
  ['all-blue-game','tile back + edges blue'],['normal-close','normal close']]
const sources=await Promise.all(cells.map(async ([file])=>`data:image/png;base64,${(await fs.readFile(`${out}/${file}.png`)).toString('base64')}`))
await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:10px;background:#efe7d9;font:15px system-ui}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.card{background:#fffaf1}.card img{display:block;width:100%;height:370px;object-fit:contain}.card span{display:block;padding:5px}</style><div class="grid">${cells.map((cell,i)=>`<div class="card"><img src="${sources[i]}"><span>${cell[1]}</span></div>`).join('')}</div>`)
await page.locator('img').last().evaluate(img=>img.decode())
await page.screenshot({path:`${out}/diagnostic-contact.jpg`,type:'jpeg',quality:55})
await browser.close()
await fs.writeFile(`${out}/diagnostic-pixels.json`,JSON.stringify(metrics,null,2))
console.log(JSON.stringify({...metrics,contactBytes:(await fs.stat(`${out}/diagnostic-contact.jpg`)).size}))
