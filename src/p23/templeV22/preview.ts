import {
  AmbientLight, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, OrthographicCamera, PCFSoftShadowMap, Scene,
  SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import type { BufferGeometry, Material, Object3D, Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const V22_MODEL = '/src/p23/assets/temple-v2-2/temple_v2_2.glb'
const V21_MODEL = '/src/p23/assets/temple-v2-1/temple_v2_1.glb'
const V2_MODEL = '/src/p23/assets/temple-v2/temple_v2.glb'
const WHITEBOX_MODEL = '/src/p23/assets/temple-v2-1/temple_v2_1_whitebox.glb'
const V1_MODEL = '/src/p23/assets/landmark/temple_paper_v1.glb'
type View = 'game' | 'close' | 'front' | 'back' | 'side' | 'edge' | 'groups'
const groupNames=['base','hall','roofLower','roofMiddle','roofUpper','finial']
const palette: Record<string, string> = {
  'ivory face': '#F2E8D5', 'mineral blue': '#365E8D',
  'cinnabar red': '#B34D40', 'pine teal': '#38694F',
  'ginkgo gold': '#D5A44D', 'warm paper core': '#E6D8BD',
}

function texturesOf(material: Material): Texture[] {
  return Object.values(material).filter((value): value is Texture =>
    !!value && typeof value === 'object' && (value as Texture).isTexture === true)
}

function release(object: Object3D, extraTextures: Iterable<Texture> = []) {
  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>(extraTextures)
  object.traverse(node => {
    if (!(node instanceof Mesh)) return
    geometries.add(node.geometry)
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material)
      for (const texture of texturesOf(material)) textures.add(texture)
    }
  })
  geometries.forEach(geometry => geometry.dispose())
  textures.forEach(texture => texture.dispose())
  materials.forEach(material => material.dispose())
}

export function mountTempleV22(host: HTMLElement) {
  const params = new URLSearchParams(location.search)
  const version = params.get('version') === 'v1' ? 'v1' : params.get('version') === 'v2' ? 'v2'
    : params.get('version') === 'v21' ? 'v21'
      : params.get('version') === 'whitebox' ? 'whitebox' : 'v22'
  const plain = params.get('material') === 'plain'
  const neutral = params.get('light') === 'neutral'
  const requestedIsolate=params.get('isolate')
  const isolate=groupNames.includes(requestedIsolate||'')?requestedIsolate:null
  const shell = document.createElement('main')
  shell.className = 'p23-preview'
  shell.dataset.clean = params.has('clean') ? 'true' : 'false'
  shell.dataset.p23State = 'loading'
  shell.innerHTML = '<section class="p23-panel"><h1>P23 A2 R2 · 祈年殿 V2.2</h1><p>同机位对照 V1、V2、V2.1 与 V2.2；拖动旋转，滚轮缩放。</p><div class="p23-buttons"></div><span role="status">正在加载本地模型…</span></section>'
  host.append(shell)
  const status = shell.querySelector('[role=status]') as HTMLElement
  const buttons = shell.querySelector('.p23-buttons') as HTMLElement
  const scene = new Scene()
  scene.background = new Color('#efe7d9')
  const camera = new OrthographicCamera(-8,8,8,-8,.1,100)
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.domElement.className = 'p23-canvas'
  shell.insertBefore(renderer.domElement, shell.firstChild)
  const controls = new OrbitControls(camera,renderer.domElement)
  controls.enableDamping = false
  controls.enablePan = false
  controls.minZoom = .7
  controls.maxZoom = 12
  const ambient = new AmbientLight(neutral ? '#ffffff' : '#e2e0d4', neutral ? 1.45 : 2)
  scene.add(ambient)
  const key = new DirectionalLight(neutral ? '#ffffff' : '#fff1db',neutral ? 1.55 : 3.2)
  key.position.set(-7,13,9)
  key.castShadow = !neutral
  key.shadow.mapSize.set(2048,2048)
  key.shadow.camera.left=-11;key.shadow.camera.right=11
  key.shadow.camera.top=11;key.shadow.camera.bottom=-11
  key.shadow.normalBias=.015;key.shadow.radius=5
  scene.add(key)
  const board = new Mesh(new BoxGeometry(16.7,.12,16.7),
    new MeshStandardMaterial({ color:'#e7ddcb',roughness:1,metalness:0 }))
  board.position.y=-.12;board.receiveShadow=true;scene.add(board)
  let model: Group | null = null
  const ownedTextures = new Set<Texture>()
  let disposed=false,raf=0,generation=1,frames=0,maxDraws=0,maxTriangles=0
  const presets: Record<View,[number,number,number,number]> = {
    game:[13,18,17,1.22], close:[8,8,12,1.48], front:[0,7,17,1.12],
    back:[0,7,-17,1.12], side:[17,7,0,1.12], edge:[10,5,11,2.15],
    groups:[13,22,17,.84],
  }
  function preset(view: View) {
    const [x,y,z,zoom]=presets[view]
    const detailY=isolate?({base:.55,hall:2.1,roofLower:3.7,
      roofMiddle:5.2,roofUpper:6.8,finial:7.7} as Record<string,number>)[isolate]:3.4
    const target=new Vector3(0,view==='groups'?5.7:view==='edge'?detailY:3.9,view==='edge'&&!isolate?1.5:0)
    camera.position.set(x,view==='edge'&&isolate?detailY+5:y,z)
    camera.zoom=view==='edge'&&isolate==='finial'?5.0:zoom
    camera.updateProjectionMatrix()
    controls.target.copy(target);controls.update()
    if(model)for(const [i,name] of groupNames.entries()){
      const group=model.getObjectByName(name)
      if(group)group.position.y=view==='groups'?i*1.15:0
    }
    shell.dataset.preset=view
  }
  for (const [view,label] of [['game','游戏视角'],['close','近景'],['front','正面'],
    ['back','背面'],['side','侧面'],['edge','裁边'],['groups','六组构件']] as const) {
    const button=document.createElement('button')
    button.type='button';button.textContent=label
    button.addEventListener('click',()=>preset(view));buttons.append(button)
  }
  const requested=params.get('view') as View
  preset(requested in presets ? requested : 'game')
  const resize=new ResizeObserver(()=>{
    if(disposed)return
    const width=Math.max(1,shell.clientWidth),height=Math.max(1,shell.clientHeight)
    camera.left=-8*width/height;camera.right=8*width/height
    camera.top=8;camera.bottom=-8;camera.updateProjectionMatrix()
    renderer.setSize(width,height)
  })
  resize.observe(shell)
  function frame() {
    if(disposed)return
    raf=requestAnimationFrame(frame)
    renderer.render(scene,camera);frames++
    maxDraws=Math.max(maxDraws,renderer.info.render.calls)
    maxTriangles=Math.max(maxTriangles,renderer.info.render.triangles)
    shell.dataset.p23Stats=JSON.stringify({frames,draws:renderer.info.render.calls,
      triangles:renderer.info.render.triangles,maxDraws,maxTriangles,
      canvasCount:shell.querySelectorAll('canvas').length,
      dpr:renderer.getPixelRatio()})
  }
  raf=requestAnimationFrame(frame)
  const abort=new AbortController()
  const current=generation
  async function load() {
    const response=await fetch(version==='v1'?V1_MODEL:version==='v2'?V2_MODEL
      :version==='v21'?V21_MODEL:version==='whitebox'?WHITEBOX_MODEL:V22_MODEL,{signal:abort.signal})
    if(!response.ok)throw new Error(`HTTP ${response.status}`)
    const buffer=await response.arrayBuffer()
    if(disposed||generation!==current)return
    await new Promise<void>((resolve,reject)=>new GLTFLoader().parse(buffer,'',gltf=>{
      if(disposed||generation!==current){release(gltf.scene);resolve();return}
      model=gltf.scene
      if(isolate)for(const name of groupNames){
        const group=model.getObjectByName(name)
        if(group)group.visible=name===isolate
      }
      let flatAtlas: CanvasTexture | null = null
      if((version==='v22'||version==='v21'||version==='v2')&&plain) {
        const canvas=document.createElement('canvas')
        canvas.width=512;canvas.height=512
        const ctx=canvas.getContext('2d')
        if(!ctx){release(model);model=null;reject(new Error('Flat atlas canvas unavailable'));return}
        Object.values(palette).forEach((color,i)=>{
          ctx.fillStyle=color
          ctx.fillRect(0,(5-i)*512/6,512,512/6+1)
        })
        flatAtlas=new CanvasTexture(canvas)
        flatAtlas.flipY=false;flatAtlas.colorSpace=SRGBColorSpace
        ownedTextures.add(flatAtlas)
      }
      model.traverse(node=>{
        if(!(node instanceof Mesh))return
        node.castShadow=true;node.receiveShadow=true
        const mats=Array.isArray(node.material)?node.material:[node.material]
        for(const material of mats) {
          for(const texture of texturesOf(material))ownedTextures.add(texture)
          if(flatAtlas&&material instanceof MeshStandardMaterial) {
            material.map=flatAtlas;material.color.set('#ffffff');material.needsUpdate=true
          }
        }
      })
      scene.add(model)
      preset((shell.dataset.preset as View)||'game')
      shell.dataset.p23State='ready'
      status.textContent=`本地模型已加载 · ${version}${plain?' · Plain':''}${neutral?' · 中性光':''}`
      resolve()
    },reject))
  }
  void load().catch(error=>{
    if(!disposed&&!abort.signal.aborted){shell.dataset.p23State='error';status.textContent=`模型加载失败：${String(error)}`}
  })
  return {dispose(){
    if(disposed)return
    disposed=true;generation++;abort.abort();cancelAnimationFrame(raf)
    resize.disconnect();controls.dispose()
    if(model)release(model,ownedTextures)
    else ownedTextures.forEach(texture=>texture.dispose())
    release(board);renderer.dispose();renderer.forceContextLoss();shell.remove()
  }}
}
