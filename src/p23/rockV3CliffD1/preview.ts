import { AmbientLight, BoxGeometry, Color, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, OrthographicCamera, Scene, WebGLRenderer,
} from 'three'
import type { BufferGeometry, Material, Texture } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

type Mode = 'd1' | 'compare' | 'context'
type View = 'game' | 'front' | 'back' | 'left' | 'right' | 'top' | 'iso' | 'close' | 'far'
const URLS = {
  d1: '/src/p23/assets/rock-v3-cliff-d1/cliffA_d1.glb',
  r2a: '/src/p23/assets/rock-v3-rejected-r2a-history/attempt-2/rock_v3_g1.glb',
  v21: '/src/p23/assets/rock-v2-1-g1/rock_v2_1_g1.glb',
  temple: '/src/p23/assets/temple-v2-2/temple_v2_2.glb',
  vegetation: '/src/p23/assets/vegetation-v1-1/vegetation_v1_1.glb',
} as const
type Asset = keyof typeof URLS

function release(group: Group) {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>(), textures = new Set<Texture>()
  group.traverse(node => {
    if (!(node instanceof Mesh)) return
    geometries.add(node.geometry)
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material)
      Object.values(material).forEach(value => {
        if (value && typeof value === 'object' && (value as Texture).isTexture) textures.add(value as Texture)
      })
    }
  })
  geometries.forEach(x => x.dispose())
  textures.forEach(x => x.dispose())
  materials.forEach(x => x.dispose())
}

export function mountCliffD1(host: HTMLElement, urls: Partial<Record<Asset, string>> = {}) {
  const query = new URLSearchParams(location.search)
  const shell = document.createElement('main')
  shell.className = 'd1-preview'
  shell.dataset.clean = String(query.has('clean'))
  shell.dataset.d1State = 'loading'
  shell.innerHTML = '<section class="d1-panel"><h1>cliffA T0.1-D1 · 中性白模</h1>' +
    '<p>批准坐标原样装配；拖动旋转，滚轮缩放。对照与场景仅供独立审查。</p>' +
    '<nav data-control="mode"></nav><nav data-control="view"></nav>' +
    '<span role="status">正在加载本地白模…</span></section>'
  host.append(shell)
  const status = shell.querySelector('[role=status]') as HTMLElement
  let mode: Mode = query.get('mode') === 'compare' || query.get('mode') === 'context' ? query.get('mode') as Mode : 'd1'
  let view: View = ['front', 'back', 'left', 'right', 'top', 'iso', 'close', 'far'].includes(query.get('view') || '')
    ? query.get('view') as View : 'game'
  const scene = new Scene()
  scene.background = new Color('#e8e2d5')
  const camera = new OrthographicCamera(-8, 8, 8, -8, .1, 2000)
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  shell.insertBefore(renderer.domElement, shell.firstChild)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = false; controls.enablePan = false
  controls.minZoom = .12; controls.maxZoom = 10
  const ambient = new AmbientLight('#e4e5da', 1.25)
  const key = new DirectionalLight('#fff4de', 2)
  key.position.set(-11, 19, 12)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -30; key.shadow.camera.right = 30
  key.shadow.camera.top = 30; key.shadow.camera.bottom = -30
  key.shadow.normalBias = .012; key.shadow.radius = 5
  scene.add(ambient, key)
  const board = new Mesh(new BoxGeometry(1000, .13, 1000), new MeshStandardMaterial({ color: '#e5ddcd', roughness: 1 }))
  board.position.y = -.13; board.receiveShadow = true; scene.add(board)
  const flat = new MeshStandardMaterial({ color: '#c8c4b7', roughness: 1, metalness: 0 })
  const visible = new Group(); scene.add(visible)
  const loaded = new Map<Asset, Group>()
  const pending = new Map<Asset, Promise<void>>()
  const abort = new AbortController()
  let disposed = false, raf = 0, frames = 0, maxDraws = 0, maxTriangles = 0

  async function parse(name: Asset) {
    const address = urls[name] || URLS[name]
    const response = await fetch(address, { signal: abort.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${address}`)
    const bytes = await response.arrayBuffer()
    return new Promise<Group>((resolve, reject) => new GLTFLoader().parse(bytes, '', result => resolve(result.scene), reject))
  }
  function need(name: Asset) {
    if (loaded.has(name)) return Promise.resolve()
    if (pending.has(name)) return pending.get(name)!
    const promise = parse(name).then(group => {
      if (disposed) { release(group); return }
      loaded.set(name, group)
    }).finally(() => pending.delete(name))
    pending.set(name, promise)
    return promise
  }
  function fail(error: unknown) {
    if (disposed || abort.signal.aborted) return
    shell.dataset.d1State = 'error'
    status.textContent = `白模加载失败：${String(error)}`
  }
  function setCamera() {
    const distance = 7.45
    const positions: Record<View, [number, number, number]> = {
      game: [distance * .52, distance * .72, distance],
      front: [0, distance * .38, distance], back: [0, distance * .38, -distance],
      left: [-distance, distance * .38, 0], right: [distance, distance * .38, 0],
      top: [0, distance, .01], iso: [distance * .72, distance * .85, distance],
      close: [distance * .38, distance * .6, distance * .78],
      far: [distance * .52, distance * .72, distance],
    }
    camera.position.set(...positions[view])
    camera.zoom = 2.3 * (mode === 'compare' ? .42 : mode === 'context' ? .54 : 1) *
      (view === 'close' ? 1.26 : view === 'far' ? .58 : 1)
    camera.updateProjectionMatrix()
    controls.target.set(0, 1.05, 0)
    controls.update()
  }
  function add(group: Group, name: string, x: number, scale = 1) {
    const node = group.getObjectByName(name)
    if (!node) throw new Error(`Missing GLB root: ${name}`)
    const copy = node.clone(true)
    copy.position.x = x; copy.scale.setScalar(scale)
    copy.traverse(child => {
      if (child instanceof Mesh) {
        child.castShadow = true; child.receiveShadow = true
        child.material = flat
      }
    })
    visible.add(copy)
  }
  function addWhole(group: Group, x: number, scale = 1) {
    const copy = group.clone(true)
    copy.position.x = x; copy.scale.setScalar(scale)
    copy.traverse(child => {
      if (child instanceof Mesh) {
        child.castShadow = true; child.receiveShadow = true
        child.material = flat
      }
    })
    visible.add(copy)
  }
  function buildScene() {
    if (disposed || !loaded.has('d1')) return
    visible.clear()
    if (mode === 'compare') {
      add(loaded.get('r2a')!, 'cliffA_LOD0', -3.08 * 1.2)
      add(loaded.get('v21')!, 'cliffA_LOD0', 0)
      add(loaded.get('d1')!, 'cliffA_LOD0', 3.08 * 1.2)
    } else if (mode === 'context') {
      add(loaded.get('d1')!, 'cliffA_LOD0', 3.08 * .95)
      addWhole(loaded.get('temple')!, -3.08 * 1.15, .42)
      for (const [i, species] of ['pine', 'broadleaf', 'blossom', 'shrub'].entries()) {
        add(loaded.get('vegetation')!, `${species}_LOD0`, -3.08 * 1.15 + (i - 1.5) * 1.25)
        visible.children[visible.children.length - 1].position.z = 4.5
      }
    } else add(loaded.get('d1')!, 'cliffA_LOD0', 0)
    shell.dataset.d1Mode = mode
    shell.dataset.d1View = view
    shell.dataset.d1Roots = String(visible.children.length)
    shell.dataset.d1State = 'ready'
    status.textContent = `白模已加载 · ${mode} · ${view}`
  }
  function chooseMode(next: Mode) {
    mode = next; shell.dataset.d1State = 'loading'
    const required: Asset[] = next === 'compare' ? ['d1', 'r2a', 'v21']
      : next === 'context' ? ['d1', 'temple', 'vegetation'] : ['d1']
    Promise.all(required.map(need)).then(() => { if (!disposed) { setCamera(); buildScene() } }).catch(fail)
  }
  function buttons<T extends string>(name: string, values: T[], select: (value: T) => void, current: () => T) {
    const nav = shell.querySelector(`[data-control="${name}"]`)!
    for (const value of values) {
      const button = document.createElement('button')
      button.type = 'button'; button.textContent = value
      button.dataset.value = value; button.setAttribute('aria-pressed', String(value === current()))
      button.addEventListener('click', () => {
        if (disposed) return
        select(value)
        nav.querySelectorAll('button').forEach(element => element.setAttribute('aria-pressed', String(element === button)))
      })
      nav.append(button)
    }
  }
  buttons<Mode>('mode', ['d1', 'compare', 'context'], chooseMode, () => mode)
  buttons<View>('view', ['game', 'front', 'back', 'left', 'right', 'top', 'iso', 'close', 'far'],
    next => { view = next; setCamera(); buildScene() }, () => view)
  function resize() {
    const width = Math.max(1, shell.clientWidth), height = Math.max(1, shell.clientHeight)
    renderer.setSize(width, height)
    camera.left = -8 * width / height; camera.right = 8 * width / height
    camera.top = 8; camera.bottom = -8; camera.updateProjectionMatrix()
  }
  const observer = new ResizeObserver(resize); observer.observe(shell); resize(); setCamera(); chooseMode(mode)
  function tick() {
    if (disposed) return
    controls.update(); renderer.render(scene, camera); frames++
    maxDraws = Math.max(maxDraws, renderer.info.render.calls)
    maxTriangles = Math.max(maxTriangles, renderer.info.render.triangles)
    if (frames % 30 === 0) shell.dataset.d1Stats = JSON.stringify({ frames, draws: renderer.info.render.calls,
      triangles: renderer.info.render.triangles, maxDraws, maxTriangles })
    raf = requestAnimationFrame(tick)
  }
  tick()
  return {
    getSnapshot: () => ({ state: shell.dataset.d1State, mode, view, frames, maxDraws, maxTriangles,
      camera: camera.position.toArray(), zoom: camera.zoom, canvas: shell.querySelectorAll('canvas').length }),
    setView: (next: View) => { view = next; setCamera(); buildScene() },
    setMode: chooseMode,
    dispose: () => {
      if (disposed) return
      disposed = true; abort.abort(); cancelAnimationFrame(raf)
      observer.disconnect(); controls.dispose()
      loaded.forEach(release); loaded.clear(); visible.clear()
      board.geometry.dispose(); (board.material as Material).dispose(); flat.dispose()
      renderer.dispose(); renderer.forceContextLoss(); shell.remove()
    },
  }
}
