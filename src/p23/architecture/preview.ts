import {
  AmbientLight, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, OrthographicCamera, PCFSoftShadowMap, Scene,
  SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three'
import type { BufferGeometry, Material, Object3D, Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const V2_MODEL = '/src/p23/assets/landmark-coupons/landmark_coupons_v2.glb'
const R1_MODEL = '/src/p23/assets/craft-samples/craft_samples_v1.glb'
const CANDIDATE_MODEL = '/src/p23/assets/architecture-r1/architecture_r1.glb'
const V2_ATLAS = '/src/p23/assets/paper-lab/paper_material_v2_512.png'
type Part = 'roof' | 'door' | 'stair'
type View = 'game' | 'close' | 'front' | 'back' | 'side' | 'seam' | 'tab' | 'tabSide'
const names: Record<Part, [string, string]> = {
  roof: ['roofCoupon', 'roofSample'], door: ['doorCoupon', 'doorSample'],
  stair: ['stairCoupon', 'stairSample'],
}
const targets: Record<Part, [number, number]> = {
  roof: [-3.3, -1.75], door: [3.15, -1.75], stair: [0, 3.05],
}
const oldOffsets: Record<Part, [number, number]> = {
  roof: [.7, -1.75], door: [3.4, -1.75], stair: [-4, 3.05],
}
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

export function mountArchitectureReview(host: HTMLElement) {
  const params = new URLSearchParams(location.search)
  const requestedPart = params.get('part')
  const part = requestedPart === 'roof' || requestedPart === 'door' || requestedPart === 'stair'
    ? requestedPart : null
  const compareR1 = params.get('version') === 'r1'
  const candidate = !compareR1 && params.get('version') !== 'r2b'
  const materialMode = params.get('material') || 'v21'
  const plain = params.get('material') === 'plain'
  const neutralBaseline = params.get('light') === 'neutralBaseline'
  const neutralFixed = params.get('light') === 'neutralFixed'
  const neutral = neutralBaseline || neutralFixed
  const separated = params.get('assembly') === 'separated'
  const cutaway = params.has('craft')
  const shell = document.createElement('main')
  shell.className = 'p23-preview'
  shell.dataset.clean = params.has('clean') ? 'true' : 'false'
  shell.dataset.p23State = 'loading'
  shell.innerHTML = '<section class="p23-panel"><h1>P23 R2-B R1 · 建筑纸艺精修</h1><p>旧 R1、R2-B 与新候选的固定视角对照；craft 为插接诊断剖视。</p><div class="p23-buttons"></div><span role="status">正在加载本地模型…</span></section>'
  host.append(shell)
  const status = shell.querySelector('[role=status]') as HTMLElement
  const buttons = shell.querySelector('.p23-buttons') as HTMLElement
  const scene = new Scene()
  scene.background = new Color('#efe7d9')
  const camera = new OrthographicCamera(-8,8,8,-8,.1,100)
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.enabled = !neutral
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.domElement.className = 'p23-canvas'
  shell.insertBefore(renderer.domElement, shell.firstChild)
  const controls = new OrbitControls(camera,renderer.domElement)
  controls.enableDamping = false
  controls.enablePan = false
  controls.minZoom = .7
  controls.maxZoom = 12
  const ambient = new AmbientLight(neutral ? '#ffffff' : '#e2e0d4', neutralFixed ? 1.45 : neutralBaseline ? 2.4 : 2)
  scene.add(ambient)
  const key = new DirectionalLight(neutral ? '#ffffff' : '#fff1db',neutralFixed ? 1.55 : neutralBaseline ? 2.3 : 3)
  key.position.set(-7,13,9)
  key.castShadow = !neutral
  key.shadow.mapSize.set(1024,1024)
  key.shadow.camera.left=-11;key.shadow.camera.right=11
  key.shadow.camera.top=11;key.shadow.camera.bottom=-11
  key.shadow.normalBias=.015;key.shadow.radius=5
  scene.add(key)
  const board = new Mesh(new BoxGeometry(15,.12,13),
    new MeshStandardMaterial({ color:'#e7ddcb',roughness:1,metalness:0 }))
  board.position.y=-.12;board.receiveShadow=true;scene.add(board)
  let model: Group | null = null
  const ownedTextures = new Set<Texture>()
  let disposed=false,raf=0,generation=1,frames=0
  const presets: Record<View,[number,number,number,number]> = {
    game:[13,16,14,.94], close:[8,9,11,1.44], front:[0,6,17,1.40],
    back:[0,6,-17,1.40], side:[17,6,0,1.55], seam:[7,5,9,1.90],
    tab:[5,5,8,6.25], tabSide:[13,4,1.5,6.25],
  }
  function preset(view: View) {
    const [x,y,z,zoom]=presets[view]
    const targetY=view==='tab'||view==='tabSide' ? 3.47
      : part==='roof' ? 1.6 : part==='door' ? 1.7 : part==='stair' ? .45 : 1.0
    const target=new Vector3(part ? targets[part][0] : 0,targetY,part ? targets[part][1] : 0)
    camera.position.set(x+target.x,y,z+target.z)
    camera.zoom=zoom*(part ? 1.38 : 1)
    camera.updateProjectionMatrix()
    controls.target.copy(target);controls.update()
    shell.dataset.preset=view
  }
  for (const [view,label] of [['game','游戏视角'],['close','近景'],['front','正面'],
    ['back','背面'],['side','侧面'],['seam','接缝'],['tab','插接特写'],['tabSide','插接侧视']] as const) {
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
    shell.dataset.p23Stats=JSON.stringify({frames,draws:renderer.info.render.calls,
      triangles:renderer.info.render.triangles,canvasCount:shell.querySelectorAll('canvas').length,
      dpr:renderer.getPixelRatio()})
  }
  raf=requestAnimationFrame(frame)
  const abort=new AbortController()
  const current=generation
  async function load() {
    const response=await fetch(compareR1 ? R1_MODEL : candidate ? CANDIDATE_MODEL : V2_MODEL,{signal:abort.signal})
    if(!response.ok)throw new Error(`HTTP ${response.status}`)
    const buffer=await response.arrayBuffer()
    if(disposed||generation!==current)return
    let v2Texture: Texture | null = null
    if(candidate && materialMode==='v2') {
      v2Texture=await new TextureLoader().loadAsync(V2_ATLAS)
      if(disposed||generation!==current){v2Texture.dispose();return}
      v2Texture.flipY=false;v2Texture.colorSpace=SRGBColorSpace
      ownedTextures.add(v2Texture)
    }
    await new Promise<void>((resolve,reject)=>new GLTFLoader().parse(buffer,'',gltf=>{
      if(disposed||generation!==current){release(gltf.scene);resolve();return}
      model=gltf.scene
      for(const [id,[v2,r1]] of Object.entries(names) as [Part,[string,string]][]) {
        const child=model.getObjectByName(compareR1 ? r1 : v2)
        if(!child)continue
        child.visible=!part||part===id
        if(compareR1){child.position.x+=oldOffsets[id][0];child.position.z+=oldOffsets[id][1]}
      }
      if(!compareR1&&separated) {
        const tab=model.getObjectByName('doorTab')
        if(tab){tab.position.y+=.9;tab.position.z+=.4}
      }
      if(candidate&&cutaway) for(const name of ['continuous cinnabar header',
        'folded cinnabar cornice silhouette','gold cornice paper edge',
        'pine under-eave strip','gold lower lintel fold']) {
        const item=model.getObjectByName(name)
        if(item)item.visible=false
      }
      let flatAtlas: CanvasTexture | null = null
      if(!compareR1&&plain) {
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
          if(v2Texture&&material instanceof MeshStandardMaterial) {
            material.map=v2Texture;material.color.set('#ffffff');material.needsUpdate=true
          }
        }
      })
      scene.add(model)
      shell.dataset.p23State='ready'
      status.textContent=`本地模型已加载 · ${compareR1?'R1':candidate?'R2-B R1':'R2-B'} · ${materialMode}${neutral?' · 中性光':''}`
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
