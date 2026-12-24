import {
  AmbientLight, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, OrthographicCamera, PCFSoftShadowMap, Scene,
  SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three'
import type { Material, Object3D, Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

const MODEL = '/src/p23/assets/paper-lab/paper_lab_v2.glb'
const R1_ATLAS = '/src/p23/assets/craft-samples/paper_atlas_256x512.png'
type Mode = 'v2' | 'v1' | 'plain'
type View = 'game' | 'close' | 'front' | 'back' | 'side'
const parts = ['foldedSheet', 'layeredCard', 'cutoutSheet', 'tabAndSlot'] as const
const targetX: Record<string, number> = { foldedSheet: -2.7, layeredCard: 2.7, cutoutSheet: -2.7, tabAndSlot: 2.7 }
const targetZ: Record<string, number> = { foldedSheet: -2.3, layeredCard: -2.3, cutoutSheet: 2.3, tabAndSlot: 2.3 }
const palette: Record<string, { hex: string; band: number; oldBand: number }> = {
  'ivory face': { hex: '#F2E8D5', band: 0, oldBand: 0 },
  'mineral blue': { hex: '#365E8D', band: 1, oldBand: 2 },
  'cinnabar red': { hex: '#B34D40', band: 2, oldBand: 6 },
  'pine teal': { hex: '#38694F', band: 3, oldBand: 8 },
  'ginkgo gold': { hex: '#D5A44D', band: 4, oldBand: 9 },
  'warm paper core': { hex: '#E6D8BD', band: 5, oldBand: 10 },
}

function release(object: Object3D, ownedTextures: Iterable<Texture> = []) {
  const materials = new Set<Material>()
  const textures = new Set<Texture>(ownedTextures)
  object.traverse(node => {
    if (!(node instanceof Mesh)) return
    node.geometry.dispose()
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material)
      for (const value of Object.values(material))
        if (value && typeof value === 'object' && (value as Texture).isTexture) textures.add(value as Texture)
    }
  })
  textures.forEach(t => t.dispose())
  materials.forEach(m => m.dispose())
}

export function mountPaperLab(host: HTMLElement) {
  const params = new URLSearchParams(location.search)
  const chosen = params.get('part')
  const part = chosen && parts.some(name => name === chosen) ? chosen : null
  const mode: Mode = params.get('material') === 'v1' ? 'v1' : params.get('material') === 'plain' ? 'plain' : 'v2'
  const neutral = params.has('neutral')
  const shell = document.createElement('main')
  shell.className = 'p23-preview'
  shell.dataset.clean = params.has('clean') ? 'true' : 'false'
  shell.dataset.p23State = 'loading'
  shell.innerHTML = '<section class="p23-panel"><h1>P23 R2-A · Paper Craft Lab</h1><p>四组二维裁切与折叠试片。V1/V2 与无纹理使用相同几何和灯光。</p><div class="p23-buttons"></div><span role="status">正在加载本地模型…</span></section>'
  host.append(shell)
  const status = shell.querySelector('[role=status]') as HTMLElement
  const buttons = shell.querySelector('.p23-buttons') as HTMLElement
  const scene = new Scene()
  scene.background = new Color('#efe7d9')
  const camera = new OrthographicCamera(-8, 8, 8, -8, .1, 100)
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.enabled = !neutral
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.domElement.className = 'p23-canvas'
  shell.insertBefore(renderer.domElement, shell.firstChild)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = false
  controls.enablePan = false
  controls.minZoom = .7
  controls.maxZoom = 3
  const ambient = new AmbientLight(neutral ? '#ffffff' : '#e2e0d4', neutral ? 2.4 : 2)
  scene.add(ambient)
  const key = new DirectionalLight(neutral ? '#ffffff' : '#fff1db', neutral ? 2.3 : 3.0)
  key.position.set(-7, 13, 9)
  key.castShadow = !neutral
  key.shadow.mapSize.set(1024, 1024)
  key.shadow.camera.left = -10
  key.shadow.camera.right = 10
  key.shadow.camera.top = 10
  key.shadow.camera.bottom = -10
  key.shadow.normalBias = .015
  key.shadow.radius = 5
  scene.add(key)
  const board = new Mesh(new BoxGeometry(11.5, .12, 11.5), new MeshStandardMaterial({ color: '#e7ddcb', roughness: 1, metalness: 0 }))
  board.position.y = -.12
  board.receiveShadow = true
  scene.add(board)
  let model: Group | null = null
  let oldAtlas: Texture | null = null
  const ownedTextures = new Set<Texture>()
  let disposed = false
  let raf = 0
  let generation = 1
  let frames = 0
  const presets: Record<View, [number, number, number, number]> = {
    game: [10, 13, 12, 1], close: [7, 8, 9, 1.55], front: [0, 5, 15, 1.45],
    back: [0, 5, -15, 1.45], side: [15, 4, 0, 1.55],
  }
  function preset(view: View) {
    const [x,y,z,zoom] = presets[view]
    const target = new Vector3(part ? targetX[part] : 0, .35, part ? targetZ[part] : 0)
    camera.position.set(x+target.x,y,z+target.z)
    camera.zoom = zoom * (part ? 1.38 : 1)
    camera.updateProjectionMatrix()
    controls.target.copy(target)
    controls.update()
    shell.dataset.preset = view
  }
  for (const [view,label] of [['game','游戏视角'],['close','近景'],['front','正面'],['back','背面'],['side','侧面']] as const) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.addEventListener('click', () => preset(view))
    buttons.append(button)
  }
  const requested = params.get('view') as View
  preset(requested in presets ? requested : 'game')
  const resize = new ResizeObserver(() => {
    if (disposed) return
    const width=Math.max(1,shell.clientWidth), height=Math.max(1,shell.clientHeight)
    camera.left=-8*width/height;camera.right=8*width/height
    camera.top=8;camera.bottom=-8
    camera.updateProjectionMatrix()
    renderer.setSize(width,height)
  })
  resize.observe(shell)
  function frame() {
    if (disposed) return
    raf=requestAnimationFrame(frame)
    renderer.render(scene,camera)
    frames++
    shell.dataset.p23Stats=JSON.stringify({frames,draws:renderer.info.render.calls,
      triangles:renderer.info.render.triangles,canvasCount:shell.querySelectorAll('canvas').length,
      dpr:renderer.getPixelRatio()})
  }
  raf=requestAnimationFrame(frame)
  const abort=new AbortController()
  const current=generation
  async function load() {
    const response=await fetch(MODEL,{signal:abort.signal})
    if(!response.ok) throw new Error(`HTTP ${response.status}`)
    const buffer=await response.arrayBuffer()
    if(disposed||generation!==current) return
    if(mode==='v1') {
      const source=await new TextureLoader().loadAsync(R1_ATLAS)
      if(disposed||generation!==current) {source.dispose();return}
      const canvas=document.createElement('canvas')
      canvas.width=512;canvas.height=512
      const ctx=canvas.getContext('2d')
      if(!ctx) throw new Error('Paper atlas canvas unavailable')
      // Repack frozen R1's 11 source bands into V2's six UV slots. The
      // source PNG is bottom-up relative to glTF UVs; geometry stays fixed.
      for(const config of Object.values(palette)) {
        const sourceY=(10-config.oldBand)*source.image.height/11
        const targetY=(5-config.band)*canvas.height/6
        ctx.drawImage(source.image,0,sourceY,source.image.width,source.image.height/11,
          0,targetY,canvas.width,canvas.height/6)
      }
      source.dispose()
      oldAtlas=new CanvasTexture(canvas)
      oldAtlas.colorSpace=SRGBColorSpace
      oldAtlas.flipY=false
      ownedTextures.add(oldAtlas)
    }
    await new Promise<void>((resolve,reject) => new GLTFLoader().parse(buffer,'',gltf=>{
      if(disposed||generation!==current) {release(gltf.scene);resolve();return}
      model=gltf.scene
      for(const child of model.children) child.visible=!part||child.name===part
      model.traverse(node=>{
        if(!(node instanceof Mesh)) return
        node.castShadow=true;node.receiveShadow=true
        const mats=Array.isArray(node.material)?node.material:[node.material]
        for(const material of mats)
          for(const value of Object.values(material))
            if(value && typeof value==='object' && (value as Texture).isTexture) ownedTextures.add(value as Texture)
        if(mode==='v2') return
        for(const material of mats) {
          if(!(material instanceof MeshStandardMaterial)) continue
          const config=palette[material.name]
          if(!config) continue
          if(mode==='plain') {
            material.map=null;material.color.set(config.hex)
          } else if(oldAtlas) {
            material.map=oldAtlas
            material.color.set('#ffffff')
          }
          material.needsUpdate=true
        }
      })
      scene.add(model)
      shell.dataset.p23State='ready'
      status.textContent=`本地模型已加载 · ${mode.toUpperCase()}${neutral?' · 中性光':''}`
      resolve()
    },reject))
  }
  void load().catch(error=>{
    if(!disposed&&!abort.signal.aborted) {
      shell.dataset.p23State='error'
      status.textContent=`模型加载失败：${String(error)}`
    }
  })
  return { dispose() {
    if(disposed) return
    disposed=true;generation++;abort.abort();cancelAnimationFrame(raf)
    resize.disconnect();controls.dispose()
    if(model) release(model,ownedTextures)
    else ownedTextures.forEach(texture=>texture.dispose())
    release(board);renderer.dispose();renderer.forceContextLoss();shell.remove()
  }}
}
