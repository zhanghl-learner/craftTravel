import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Group,
  Mesh, MeshStandardMaterial, OrthographicCamera, PCFSoftShadowMap, Scene,
  SRGBColorSpace, Vector3, VSMShadowMap, WebGLRenderer,
} from 'three'
import type { Material, Object3D, Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

type Preset = 'game' | 'close' | 'front' | 'back' | 'edge' | 'groups'
const MODEL_URL = '/src/p23/assets/landmark/temple_paper_v1.glb'
const SAMPLE_URL = '/src/p23/assets/craft-samples/craft_samples_v1.glb'

function disposeObject(object: Object3D) {
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  object.traverse((node) => {
    if (!(node instanceof Mesh)) return
    node.geometry.dispose()
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material)
      for (const value of Object.values(material)) if (value && typeof value === 'object' && (value as Texture).isTexture) textures.add(value as Texture)
    }
  })
  for (const texture of textures) texture.dispose()
  for (const material of materials) material.dispose()
}

export function mountLandmarkPreview(host: HTMLElement, options: { sample?: boolean } = {}) {
  const isSample = options.sample === true
  const part = isSample ? new URLSearchParams(location.search).get('part') : null
  const shell = document.createElement('main')
  shell.className = 'p23-preview'
  shell.dataset.clean = new URLSearchParams(location.search).has('clean') ? 'true' : 'false'
  shell.dataset.p23State = 'loading'
  const panel = document.createElement('section')
  panel.className = 'p23-panel'
  panel.innerHTML = `<h1>${isSample ? 'P23 R1 · 纸艺工艺局部样板' : 'P23 · 祈年殿纸艺样板'}</h1><p>拖动旋转，滚轮缩放；固定视角检查正背与裁边。</p><div class="p23-buttons"></div><span role="status">正在加载本地模型…</span>`
  shell.append(panel)
  host.append(shell)
  const status = panel.querySelector('[role="status"]') as HTMLElement
  const buttons = panel.querySelector('.p23-buttons') as HTMLElement

  const scene = new Scene()
  scene.background = new Color('#efe7d9')
  const camera = new OrthographicCamera(-8, 8, 4.5, -4.5, .1, 100)
  const renderer = new WebGLRenderer({ antialias: true, alpha: false })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = isSample ? VSMShadowMap : PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.domElement.className = 'p23-canvas'
  shell.insertBefore(renderer.domElement, panel)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = false
  controls.enablePan = false
  controls.minZoom = .65
  controls.maxZoom = 2.7
  controls.target.set(0, isSample ? 1.5 : 3.3, 0)

  const ambient = new AmbientLight('#e2e0d4', 2.0)
  scene.add(ambient)
  const key = new DirectionalLight('#fff1db', 3.2)
  key.position.set(-7, 13, 9)
  key.castShadow = true
  key.shadow.mapSize.set(isSample ? 1024 : 2048, isSample ? 1024 : 2048)
  key.shadow.camera.left = -10
  key.shadow.camera.right = 10
  key.shadow.camera.top = 10
  key.shadow.camera.bottom = -10
  key.shadow.bias = -.00012
  key.shadow.normalBias = .015
  key.shadow.radius = isSample ? 8 : 3
  if (isSample) key.shadow.blurSamples = 8
  if (isSample && new URLSearchParams(location.search).has('neutral')) renderer.shadowMap.enabled = false
  scene.add(key)
  const board = new Mesh(new BoxGeometry(16.7, .12, 16.7), new MeshStandardMaterial({ color: '#e7ddcb', metalness: 0, roughness: 1 }))
  board.position.y = -.10
  board.receiveShadow = true
  scene.add(board)

  let model: Group | null = null
  let disposed = false
  let raf = 0
  let generation = 1
  let frames = 0
  const tracker = { frames: 0, maxDraws: 0, maxTriangles: 0 }

  function preset(name: Preset) {
    const target = isSample ? new Vector3(part === 'roofSample' ? -4 : part === 'doorSample' ? -.25 : part === 'stairSample' ? 4 : 0, 1.45, 0) : name === 'edge' ? new Vector3(0, 3.5, 1.5)
      : name === 'groups' ? new Vector3(0, 6.0, 0) : new Vector3(0, 3.9, 0)
    const data: Record<Preset, [number, number, number, number]> = isSample ? {
      game: [11, 13, 14, 1.18], close: [7, 7, 10, 1.48], front: [0, 5, 14, 1.35],
      back: [0, 5, -14, 1.35], edge: [8, 4, 8, 1.75], groups: [11, 13, 14, 1.18],
    } : {
      game: [13, 18, 17, 1.22], close: [8, 8, 12, 1.48], front: [0, 7, 17, 1.12],
      back: [1, 7, -17, 1.12], edge: [10, 5, 11, 2.15], groups: [13, 22, 17, .84],
    }
    const [x, y, z, zoom] = data[name]
    camera.position.set(x, y, z)
    camera.zoom = zoom * (isSample && part ? 1.35 : 1)
    camera.updateProjectionMatrix()
    controls.target.copy(target)
    controls.update()
    if (model && !isSample) {
      for (const child of model.children) child.visible = true
      if (name === 'groups') for (const child of model.children) child.position.y = ['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial'].indexOf(child.name) * 1.25
      else for (const child of model.children) child.position.y = 0
    }
    shell.dataset.preset = name
  }

  const labels: [Preset, string][] = [['game', '游戏视角'], ['close', '近景'], ['front', '正面'], ['back', '背面'], ['edge', '裁边'], ['groups', '六组构件']]
  for (const [name, label] of labels) {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = label
    button.addEventListener('click', () => preset(name))
    buttons.append(button)
  }
  const initial = new URLSearchParams(location.search).get('view') as Preset | null
  preset(labels.some(([name]) => name === initial) ? initial! : 'game')

  const resizeObserver = new ResizeObserver(() => {
    if (disposed) return
    const width = Math.max(1, shell.clientWidth)
    const height = Math.max(1, shell.clientHeight)
    camera.left = -8 * width / height
    camera.right = 8 * width / height
    camera.top = 8
    camera.bottom = -8
    camera.updateProjectionMatrix()
    renderer.setSize(width, height)
  })
  resizeObserver.observe(shell)

  function frame() {
    if (disposed) return
    raf = requestAnimationFrame(frame)
    renderer.render(scene, camera)
    frames++
    tracker.frames = frames
    tracker.maxDraws = Math.max(tracker.maxDraws, renderer.info.render.calls)
    tracker.maxTriangles = Math.max(tracker.maxTriangles, renderer.info.render.triangles)
    shell.dataset.p23Stats = JSON.stringify({ draws: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      maxDraws: tracker.maxDraws, maxTriangles: tracker.maxTriangles, frames, dpr: renderer.getPixelRatio(),
      canvasCount: shell.querySelectorAll('canvas').length })
  }
  raf = requestAnimationFrame(frame)

  const abort = new AbortController()
  const current = generation
  void fetch(isSample ? SAMPLE_URL : MODEL_URL, { signal: abort.signal }).then(async (response) => {
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const buffer = await response.arrayBuffer()
    if (disposed || generation !== current) return
    new GLTFLoader().parse(buffer, '', (gltf) => {
      if (disposed || generation !== current) { disposeObject(gltf.scene); return }
      model = gltf.scene
      if (isSample && part) for (const child of model.children) child.visible = child.name === part
      model.traverse((node) => { if (node instanceof Mesh) { node.castShadow = true; node.receiveShadow = true } })
      scene.add(model)
      preset((shell.dataset.preset as Preset) || 'game')
      shell.dataset.p23State = 'ready'
      status.textContent = '本地模型已加载。拖动旋转，滚轮缩放。'
    }, (error) => {
      if (!disposed) { shell.dataset.p23State = 'error'; status.textContent = `模型解析失败：${String(error)}` }
    })
  }).catch((error: unknown) => {
    if (!disposed && !abort.signal.aborted) { shell.dataset.p23State = 'error'; status.textContent = `模型加载失败：${String(error)}` }
  })

  return {
    dispose() {
      if (disposed) return
      disposed = true
      generation++
      abort.abort()
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      controls.dispose()
      if (model) disposeObject(model)
      disposeObject(board)
      renderer.dispose()
      renderer.forceContextLoss()
      shell.remove()
    },
  }
}
