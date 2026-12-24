// Targeted local Chromium test. Start the strict-port Vite server first.
import { chromium } from '@playwright/test'

const base=process.env.CT_P23_BASE_URL ?? 'http://127.0.0.1:4190'
const browser=await chromium.launch({headless:true,args:[
  '--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader',
]})
const results=[]
const modes=[
  ['candidate-v21','p23-architecture-preview.html?part=door',
    '/src/p23/architecture/preview.ts','mountArchitectureReview',10,1],
  ['candidate-plain','p23-architecture-preview.html?part=door&material=plain',
    '/src/p23/architecture/preview.ts','mountArchitectureReview',2,2],
  ['candidate-v2','p23-architecture-preview.html?part=door&material=v2',
    '/src/p23/architecture/preview.ts','mountArchitectureReview',2,2],
  ['old-r2b','p23-architecture-preview.html?part=door&version=r2b',
    '/src/p23/architecture/preview.ts','mountArchitectureReview',2,1],
  ['old-r1','p23-architecture-preview.html?part=door&version=r1',
    '/src/p23/architecture/preview.ts','mountArchitectureReview',2,1],
  ['lab-v2','p23-paper-lab-preview.html?part=foldedSheet',
    '/src/p23/paperLab/preview.ts','mountPaperLab',2,1],
  ['lab-plain','p23-paper-lab-preview.html?part=foldedSheet&material=plain',
    '/src/p23/paperLab/preview.ts','mountPaperLab',2,1],
  ['lab-v1','p23-paper-lab-preview.html?part=foldedSheet&material=v1',
    '/src/p23/paperLab/preview.ts','mountPaperLab',2,3],
]
for(const [label,path,modulePath,fnName,cycles,minimumTextures] of modes) {
  const page=await browser.newPage({viewport:{width:1000,height:700}})
  const errors=[],remote=[]
  page.on('pageerror',error=>errors.push(String(error)))
  page.on('request',request=>{
    const url=request.url()
    if(!url.startsWith(base+'/')&&!url.startsWith('blob:'+base+'/'))remote.push(url)
  })
  await page.goto(`${base}/${path}`)
  await page.locator('[data-p23-state=ready]').waitFor({timeout:20000})
  const result=await page.evaluate(async({modulePath,fnName,cycles})=>{
    const {Texture}=await import('/node_modules/.vite/deps/three.js')
    const mod=await import(modulePath)
    const counts=new Map()
    const nativeDispose=Texture.prototype.dispose
    Texture.prototype.dispose=function(){counts.set(this.uuid,(counts.get(this.uuid)||0)+1);return nativeDispose.call(this)}
    const ownershipProbe=fnName==='mountArchitectureReview'&&cycles===10
    let observerDisconnects=0
    const nativeDisconnect=ResizeObserver.prototype.disconnect
    const nativeAdd=EventTarget.prototype.addEventListener
    const nativeRemove=EventTarget.prototype.removeEventListener
    const nativeRaf=window.requestAnimationFrame.bind(window)
    const nativeCancel=window.cancelAnimationFrame.bind(window)
    const pendingRafs=new Set()
    const listeners=[]
    if(ownershipProbe){
      ResizeObserver.prototype.disconnect=function(){observerDisconnects++;return nativeDisconnect.call(this)}
      window.requestAnimationFrame=function(callback){
        let id
        id=nativeRaf(time=>{pendingRafs.delete(id);callback(time)})
        pendingRafs.add(id);return id
      }
      window.cancelAnimationFrame=function(id){pendingRafs.delete(id);return nativeCancel(id)}
      EventTarget.prototype.addEventListener=function(type,listener,options){
        if(this instanceof HTMLCanvasElement||this===window||this===document)
          listeners.push({target:this,type,listener,active:true})
        return nativeAdd.call(this,type,listener,options)
      }
      EventTarget.prototype.removeEventListener=function(type,listener,options){
        const entry=listeners.findLast(item=>item.active&&item.target===this&&item.type===type&&item.listener===listener)
        if(entry)entry.active=false
        return nativeRemove.call(this,type,listener,options)
      }
    }
    const host=document.createElement('div')
    host.style.cssText='width:500px;height:400px;position:absolute;left:-1000px'
    document.body.append(host)
    for(let i=0;i<cycles;i++){
      const instance=mod[fnName](host)
      await new Promise((resolve,reject)=>{
        const start=performance.now()
        const poll=()=>{
          if(host.querySelector('[data-p23-state=ready]'))resolve(null)
          else if(performance.now()-start>12000)reject(Error('load timeout'))
          else requestAnimationFrame(poll)
        };poll()
      })
      if(host.querySelectorAll('canvas').length!==1)throw Error('duplicate canvas')
      instance.dispose();instance.dispose()
      if(host.childElementCount)throw Error('canvas/DOM leak')
    }
    const late=mod[fnName](host)
    late.dispose();late.dispose()
    await new Promise(resolve=>setTimeout(resolve,250))
    if(host.childElementCount)throw Error('late load leak')
    host.remove();Texture.prototype.dispose=nativeDispose
    if(ownershipProbe){
      ResizeObserver.prototype.disconnect=nativeDisconnect
      window.requestAnimationFrame=nativeRaf
      window.cancelAnimationFrame=nativeCancel
      EventTarget.prototype.addEventListener=nativeAdd
      EventTarget.prototype.removeEventListener=nativeRemove
    }
    return {cycles,disposeCounts:[...counts.values()],finalCanvas:document.querySelectorAll('canvas').length,
      ownership:ownershipProbe?{observerDisconnects,pendingRafs:pendingRafs.size,
        activeListeners:listeners.filter(item=>item.active).length}:null}
  },{modulePath,fnName,cycles})
  if(result.disposeCounts.length<minimumTextures || result.disposeCounts.some(n=>n!==1) ||
     (result.ownership && (result.ownership.observerDisconnects!==cycles+1 ||
       result.ownership.pendingRafs>1 || result.ownership.activeListeners!==0)) ||
     result.finalCanvas!==1 || errors.length || remote.length)
    throw Error(JSON.stringify({label,result,errors,remote}))
  results.push({label,...result,pageErrors:errors.length,externalRequests:remote.length})
  await page.close()
}
const failed=await browser.newPage()
await failed.route('**/architecture_r1.glb',route=>route.fulfill({status:404,body:'missing'}))
await failed.goto(`${base}/p23-architecture-preview.html`)
await failed.locator('[data-p23-state=error]').waitFor({timeout:15000})
const errorText=await failed.locator('[role=status]').textContent()
if(!errorText?.includes('HTTP 404'))throw Error('missing 404 message')
await failed.close();await browser.close()
console.log(JSON.stringify({modes:results,missingGLB:errorText}))
