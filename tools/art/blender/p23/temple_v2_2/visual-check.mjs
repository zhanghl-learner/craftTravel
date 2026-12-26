// Count pale pixels over the fixed roof silhouette; diagnostic, not art scoring.
import { chromium } from '@playwright/test'
import fs from 'node:fs/promises'
const out='/private/tmp/p23a2r2-evidence'
const files={roofMask:'/private/tmp/p23a2r2-diagnostic/no-tiles-game.png',
  v21:`${out}/v21-game.png`,v22:`${out}/v22-game.png`,
  v21Neutral:`${out}/v21-neutral.png`,v22Neutral:`${out}/v22-neutral.png`,
  v21Plain:`${out}/v21-plain.png`,v22Plain:`${out}/v22-plain.png`}
const sources=Object.fromEntries(await Promise.all(Object.entries(files).map(async([key,path])=>
  [key,`data:image/png;base64,${(await fs.readFile(path)).toString('base64')}`])))
const browser=await chromium.launch({headless:true})
const page=await browser.newPage()
const result=await page.evaluate(async sources=>{
  const images={}
  for(const [name,src] of Object.entries(sources)){
    const img=new Image();img.src=src;await img.decode()
    const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0)
    images[name]=ctx.getImageData(0,0,img.width,img.height).data
  }
  const width=1600,mask=images.roofMask
  const count=Object.fromEntries(Object.keys(images).filter(k=>k!=='roofMask').map(k=>[k,0]))
  let roofPixels=0
  for(let y=70;y<660;y++)for(let x=250;x<1370;x++){
    const i=(y*width+x)*4,r=mask[i],g=mask[i+1],b=mask[i+2]
    if(!(b>r*1.28&&b>g*1.12&&b>65))continue
    roofPixels++
    for(const [name,p] of Object.entries(images)){
      if(name==='roofMask')continue
      const rr=p[i],gg=p[i+1],bb=p[i+2]
      if(rr>145&&gg>135&&bb>120&&rr>bb*1.02)count[name]++
    }
  }
  return {roofReferencePixels:roofPixels,palePixels:count,
    method:'No-tiles blue roof mask at identical 1600x900 camera, pale RGB threshold; diagnostic only'}
},sources)
await browser.close()
await fs.writeFile(`${out}/visual-pale-pixels.json`,JSON.stringify(result,null,2))
console.log(JSON.stringify(result))
