import { AmbientLight, BoxGeometry, Color, DirectionalLight, Group, Mesh,
  MeshStandardMaterial, OrthographicCamera, PCFSoftShadowMap, Scene, WebGLRenderer,
} from 'three'
import type { BufferGeometry, Material, Texture } from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

type Kind = 'rockA' | 'cliffA' | 'ridgeA'
type Mode = 'v21' | 'v2' | 'v1' | 'compare' | 'context'
type View = 'game' | 'front' | 'back' | 'left' | 'right' | 'iso' | 'top' | 'close'
type Look = 'game' | 'plain' | 'neutral'
const URLS = {
  v21: '/src/p23/assets/rock-v2-1-g1/rock_v2_1_g1.glb',
  v2: '/src/p23/assets/rock-v2-g1/rock_v2_g1.glb',
  v1: '/src/p23/assets/rock-v1/rock_v1.glb',
  temple: '/src/p23/assets/temple-v2-2/temple_v2_2.glb',
  vegetation: '/src/p23/assets/vegetation-v1-1/vegetation_v1_1.glb',
}
const HEIGHT: Record<Kind, number> = { rockA: .52, cliffA: 2.70, ridgeA: 4.90 }
const WIDTH: Record<Kind, number> = { rockA: 1.42, cliffA: 3.10, ridgeA: 7.50 }

function release(group: Group) {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>()
  const textures = new Set<Texture>()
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
  geometries.forEach(geometry => geometry.dispose())
  textures.forEach(texture => texture.dispose())
  materials.forEach(material => material.dispose())
}

export function mountRockV21G1(host: HTMLElement) {
  const query = new URLSearchParams(location.search)
  const shell = document.createElement('main')
  shell.className = 'rock-v21-preview'
  shell.dataset.clean = String(query.has('clean'))
  shell.dataset.p23V21State = 'loading'
  shell.innerHTML = '<section class="rock-v21-panel"><h1>Paper Rock V2.1 · G1 纸艺工艺精修</h1>' +
    '<p>可切换 V1/V2/V2.1 与 Plain 白模；拖动旋转，滚轮缩放。</p>' +
    '<nav data-control="kind"></nav><nav data-control="mode"></nav>' +
    '<nav data-control="view"></nav><nav data-control="look"></nav>' +
    '<span role="status">正在加载本地模型…</span></section>'
  host.append(shell)
  const status = shell.querySelector('[role=status]') as HTMLElement
  let kind: Kind = ['rockA', 'cliffA', 'ridgeA'].includes(query.get('kind') || '')
    ? query.get('kind') as Kind : 'rockA'
  let mode: Mode = ['v1', 'v2', 'compare', 'context'].includes(query.get('mode') || '')
    ? query.get('mode') as Mode : 'v21'
  let view: View = ['front', 'back', 'left', 'right', 'iso', 'top', 'close'].includes(query.get('view') || '')
    ? query.get('view') as View : 'game'
  let look: Look = query.get('material') === 'plain' ? 'plain'
    : query.get('light') === 'neutral' ? 'neutral' : 'game'
  const scene = new Scene()
  scene.background = new Color('#e8e2d5')
  const camera = new OrthographicCamera(-8, 8, 8, -8, .1, 2000)
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  shell.insertBefore(renderer.domElement, shell.firstChild)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = false; controls.enablePan = false
  controls.minZoom = .12; controls.maxZoom = 10
  const ambient = new AmbientLight('#e4e5da', 1.25)
  const key = new DirectionalLight('#fff4de', 2.0)
  key.position.set(-11, 19, 12); key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -30; key.shadow.camera.right = 30
  key.shadow.camera.top = 30; key.shadow.camera.bottom = -30
  key.shadow.normalBias = .012; key.shadow.radius = 5
  scene.add(ambient, key)
  const board = new Mesh(new BoxGeometry(1000, .13, 1000),
    new MeshStandardMaterial({ color: '#e5ddcd', roughness: 1, metalness: 0 }))
  board.position.y = -.13; board.receiveShadow = true; scene.add(board)
  const flat = new MeshStandardMaterial({ color: '#c8c4b7', roughness: 1, metalness: 0 })
  const loaded = new Map<keyof typeof URLS, Group>()
  const pending = new Map<keyof typeof URLS, Promise<void>>()
  const visible = new Group(); scene.add(visible)
  let disposed = false, raf = 0, frames = 0, maxDraws = 0, maxTriangles = 0
  const abort = new AbortController()

  async function parse(name: keyof typeof URLS) {
    const response = await fetch(URLS[name], { signal: abort.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${URLS[name]}`)
    const bytes = await response.arrayBuffer()
    return new Promise<Group>((resolve, reject) => new GLTFLoader().parse(bytes, '', result =>
      resolve(result.scene), reject))
  }
  function need(name: keyof typeof URLS) {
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
    shell.dataset.p23V21State = 'error'
    status.textContent = `样板加载失败：${String(error)}`
  }
  function setCamera() {
    const width = WIDTH[kind], height = HEIGHT[kind]
    const distance = Math.max(width, height) * 2.4
    const positions: Record<View, [number, number, number]> = {
      game: [distance * .52, distance * .72, distance],
      front: [0, distance * .38, distance], back: [0, distance * .38, -distance],
      left: [-distance, distance * .38, 0], right: [distance, distance * .38, 0],
      iso: [distance * .72, distance * .85, distance],
      top: [0, distance, .01], close: [distance * .38, distance * .6, distance * .78],
    }
    camera.position.set(...positions[view])
    camera.zoom = ({ rockA: 4.6, cliffA: 2.3, ridgeA: 1.1 })[kind] *
      (mode === 'compare' ? .40 : mode === 'context' ? .52 : 1) * (view === 'close' ? 1.26 : 1)
    camera.updateProjectionMatrix()
    controls.target.set(0, height * .42, 0)
    controls.update()
  }
  function addNode(group: Group, nodeName: string, x: number, scale = 1) {
    const node = group.getObjectByName(nodeName)
    if (!node) throw new Error(`Missing GLB root: ${nodeName}`)
    const copy = node.clone(true)
    copy.position.x = x; copy.scale.setScalar(scale)
    copy.traverse(child => {
      if (child instanceof Mesh) {
        child.castShadow = true; child.receiveShadow = true
        if (look === 'plain') child.material = flat
      }
    })
    visible.add(copy)
  }
  function buildScene() {
    if (disposed || !loaded.has('v21')) return
    visible.clear()
    if (mode === 'v1' || mode === 'compare') {
      const old = loaded.get('v1')
      if (!old) return
      addNode(old, `${kind}_LOD0`, mode === 'compare' ? -WIDTH[kind] * 1.2 : 0)
    }
    if (mode === 'v2' || mode === 'compare') {
      const previous = loaded.get('v2')
      if (!previous) return
      addNode(previous, `${kind}_LOD0`, 0)
    }
    if (mode === 'v21' || mode === 'compare' || mode === 'context') {
      addNode(loaded.get('v21')!, `${kind}_LOD0`,
        mode === 'compare' ? WIDTH[kind] * 1.2 : mode === 'context' ? WIDTH[kind] * .95 : 0)
    }
    if (mode === 'context') {
      const temple = loaded.get('temple'), plants = loaded.get('vegetation')
      if (!temple || !plants) return
      const templeCopy = temple.clone(true)
      templeCopy.position.x = -WIDTH[kind] * 1.15; templeCopy.scale.setScalar(.42)
      templeCopy.traverse(node => {
        if (node instanceof Mesh) {
          node.castShadow = true; node.receiveShadow = true
          if (look === 'plain') node.material = flat
        }
      })
      visible.add(templeCopy)
      for (const [index, species] of ['pine', 'broadleaf', 'blossom', 'shrub'].entries()) {
        const plant = plants.getObjectByName(`${species}_LOD0`)
        if (!plant) throw new Error(`Missing frozen plant ${species}`)
        const copy = plant.clone(true)
        copy.position.set(-WIDTH[kind] * 1.15 + (index - 1.5) * 1.25, 0, 4.5)
        copy.traverse(node => {
          if (node instanceof Mesh) {
            node.castShadow = true; node.receiveShadow = true
            if (look === 'plain') node.material = flat
          }
        })
        visible.add(copy)
      }
    }
    shell.dataset.p23V21Kind = kind
    shell.dataset.p23V21Mode = mode
    shell.dataset.p23V21View = view
    shell.dataset.p23V21Look = look
    shell.dataset.p23V21Roots = String(visible.children.length)
  }
  function updateButtons() {
    for (const button of shell.querySelectorAll<HTMLButtonElement>('button[data-group]')) {
      const active = button.dataset.group === 'kind' ? kind : button.dataset.group === 'mode' ? mode
        : button.dataset.group === 'view' ? view : look
      button.setAttribute('aria-pressed', String(button.dataset.value === active))
    }
  }
  async function update() {
    shell.dataset.p23V21State = 'loading'
    try {
      await need('v21')
      if (mode === 'v2' || mode === 'compare') await need('v2')
      if (mode === 'v1' || mode === 'compare') await need('v1')
      if (mode === 'context') await Promise.all([need('temple'), need('vegetation')])
      if (disposed) return
      buildScene(); setCamera()
      shell.dataset.p23V21State = 'ready'
      status.textContent = 'G1 V2.1 工艺候选已加载 · 未冻结'
    } catch (error) { fail(error) }
  }
  const buttons: Record<string, readonly [string, string][]> = {
    kind: [['rockA', '低宽岩'], ['cliffA', '错位岩壁'], ['ridgeA', '舒缓山脊']],
    mode: [['v21', 'V2.1 候选'], ['v2', 'V2 对照'], ['v1', 'V1 对照'],
      ['compare', '三版本对照'], ['context', '比例参考']],
    view: [['game', '游戏'], ['front', '正'], ['back', '背'], ['left', '左'], ['right', '右'],
      ['iso', '45°'], ['top', '俯视'], ['close', '近景']],
    look: [['game', 'Game'], ['plain', 'Plain'], ['neutral', 'Neutral']],
  }
  for (const [group, entries] of Object.entries(buttons)) {
    const nav = shell.querySelector(`[data-control=${group}]`) as HTMLElement
    for (const [value, label] of entries) {
      const button = document.createElement('button')
      button.type = 'button'; button.textContent = label
      button.dataset.group = group; button.dataset.value = value
      button.addEventListener('click', () => {
        if (group === 'kind') kind = value as Kind
        if (group === 'mode') mode = value as Mode
        if (group === 'view') view = value as View
        if (group === 'look') look = value as Look
        ambient.color.set(look === 'neutral' ? '#ffffff' : '#e4e5da')
        key.color.set(look === 'neutral' ? '#ffffff' : '#fff4de')
        key.intensity = look === 'neutral' ? 1.35 : 2
        key.castShadow = look !== 'neutral'
        updateButtons(); void update()
      })
      nav.append(button)
    }
  }
  updateButtons()
  const resize = new ResizeObserver(() => {
    if (disposed) return
    const width = Math.max(1, shell.clientWidth), height = Math.max(1, shell.clientHeight)
    camera.left = -8 * width / height; camera.right = 8 * width / height
    camera.top = 8; camera.bottom = -8; camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
  })
  resize.observe(shell)
  function frame() {
    if (disposed) return
    raf = requestAnimationFrame(frame)
    renderer.render(scene, camera); frames++
    maxDraws = Math.max(maxDraws, renderer.info.render.calls)
    maxTriangles = Math.max(maxTriangles, renderer.info.render.triangles)
    shell.dataset.p23V21Stats = JSON.stringify({ frames,
      draws: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      maxDraws, maxTriangles, canvasCount: shell.querySelectorAll('canvas').length,
      cameraPosition: camera.position.toArray(), zoom: camera.zoom, dpr: renderer.getPixelRatio() })
  }
  raf = requestAnimationFrame(frame)
  void update()
  return { dispose() {
    if (disposed) return
    disposed = true; abort.abort(); cancelAnimationFrame(raf)
    resize.disconnect(); controls.dispose()
    visible.clear(); scene.remove(visible)
    for (const group of loaded.values()) release(group)
    loaded.clear(); pending.clear()
    flat.dispose(); board.geometry.dispose(); (board.material as Material).dispose()
    renderer.dispose(); renderer.forceContextLoss(); shell.remove()
  } }
}
