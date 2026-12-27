import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Group, InstancedMesh, Mesh,
  MeshStandardMaterial, Object3D, OrthographicCamera, PCFSoftShadowMap, Scene,
  WebGLRenderer,
} from 'three'
import type { BufferGeometry, Material, Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { chooseProjectedVegetationLod, projectedBoundingSizeCssPx } from './lod'
import type { VegetationLod } from './lod'
import vegetationManifest from '../assets/vegetation-v1-1/vegetation_v1_1_manifest.json'

const VEGETATION = '/src/p23/assets/vegetation-v1-1/vegetation_v1_1.glb'
const TEMPLE = '/src/p23/assets/temple-v2-2/temple_v2_2.glb'
const KINDS = ['pine', 'broadleaf', 'blossom', 'shrub'] as const
type Kind = typeof KINDS[number]
type KindOption = Kind | 'all'
type Lod = VegetationLod
type LodOption = Lod | 'auto'
type Mode = 'single' | 'stress' | 'temple'
type View = 'game' | 'close' | 'front' | 'back' | 'side'
type Plant = { kind: Kind; x: number; z: number; yaw: number; scale: number }
type MeshAsset = { geometry: BufferGeometry; material: Material }

function texturesOf(material: Material): Texture[] {
  return Object.values(material).filter((value): value is Texture =>
    !!value && typeof value === 'object' && (value as Texture).isTexture === true)
}

function releaseGroup(group: Group) {
  const geometries = new Set<BufferGeometry>()
  const materials = new Set<Material>()
  const textures = new Set<Texture>()
  group.traverse(node => {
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

function makePlants(mode: Mode): Plant[] {
  if (mode === 'single') return []
  return Array.from({ length: 100 }, (_, i) => {
    const kind = KINDS[i % 4]
    const yaw = (i * 2.399963229728653) % (Math.PI * 2)
    const scale = 1 + .035 * Math.sin(i * 9.73)
    if (mode === 'temple') {
      const radius = 8.25 + (i % 5) * .92
      return { kind, x: radius * Math.cos(yaw), z: radius * Math.sin(yaw), yaw, scale }
    }
    const col = i % 10, row = Math.floor(i / 10)
    return { kind, x: (col - 4.5) * 1.45 + .12 * Math.sin(i * 3.1),
      z: (row - 4.5) * 1.45 + .12 * Math.cos(i * 2.7), yaw, scale }
  })
}

export function mountVegetationV11(host: HTMLElement) {
  const query = new URLSearchParams(location.search)
  const shell = document.createElement('main')
  shell.className = 'vegetation-preview'
  shell.dataset.clean = query.has('clean') ? 'true' : 'false'
  shell.dataset.p23VegState = 'loading'
  shell.innerHTML = '<section class="vegetation-panel"><h1>P23 A2.1 · 纸雕植被</h1>' +
    '<p>四类折纸植物；拖动旋转、滚轮缩放。森林与祈年殿同场为诊断模式。</p>' +
    '<nav data-control="kind"></nav><nav data-control="lod"></nav>' +
    '<nav data-control="mode"></nav><nav data-control="view"></nav>' +
    '<span role="status">正在加载本地纸艺模型…</span></section>'
  host.append(shell)
  const status = shell.querySelector('[role=status]') as HTMLElement
  const scene = new Scene()
  scene.background = new Color('#eae8dd')
  const camera = new OrthographicCamera(-8, 8, 8, -8, .1, 100)
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.domElement.className = 'vegetation-canvas'
  shell.insertBefore(renderer.domElement, shell.firstChild)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = false
  controls.enablePan = false
  controls.minZoom = .25
  controls.maxZoom = 12
  const neutral = query.get('light') === 'neutral'
  const plain = query.get('material') === 'plain'
  scene.add(new AmbientLight(neutral ? '#ffffff' : '#e3e5db', neutral ? 1.15 : 1.15))
  const key = new DirectionalLight(neutral ? '#ffffff' : '#fff4df', neutral ? 1.35 : 2.0)
  key.position.set(-8, 14, 9)
  key.castShadow = !neutral
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -19; key.shadow.camera.right = 19
  key.shadow.camera.top = 19; key.shadow.camera.bottom = -19
  key.shadow.normalBias = .012; key.shadow.radius = 5
  scene.add(key)
  const board = new Mesh(new BoxGeometry(32, .13, 32),
    new MeshStandardMaterial({ color: '#e7dfce', roughness: 1, metalness: 0 }))
  board.position.y = -.13
  board.receiveShadow = true
  scene.add(board)
  const flatMaterial = new MeshStandardMaterial({ color: '#d0d6be', roughness: 1, metalness: 0 })
  let kind: KindOption = KINDS.includes(query.get('kind') as Kind) ? query.get('kind') as Kind : 'all'
  let mode: Mode = query.get('mode') === 'stress' ? 'stress' : query.get('mode') === 'temple' ? 'temple' : 'single'
  let lod: LodOption = query.get('lod') === '1' ? 1 : query.get('lod') === '2' ? 2
    : query.get('lod') === 'auto' ? 'auto' : 0
  let view: View = ['game', 'close', 'front', 'back', 'side'].includes(query.get('view') || '')
    ? query.get('view') as View : 'game'
  let vegetation: Group | null = null, temple: Group | null = null
  const assets = new Map<string, MeshAsset>()
  let active: InstancedMesh[] = [], previousLods = new Map<number, Lod>()
  let signature = '', lodMoves = 0, loadTimeMs = 0
  let disposed = false, generation = 1, raf = 0, frames = 0, maxDraws = 0, maxTriangles = 0
  const abort = new AbortController()
  const started = performance.now()
  const dummy = new Object3D()

  function preset() {
    const landscape = mode !== 'single'
    const positions: Record<View, [number, number, number, number]> = landscape ? {
      game: [0, 11, 16, 1.02], close: [0, 7, 11, 1.35],
      front: [0, 7, 18, 1], back: [0, 7, -18, 1], side: [18, 7, 0, 1],
    } : {
      game: [4.2, 3.4, 6.0, kind === 'all' ? 2.35 : 3.8], close: [2.5, 2.7, 3.6, 4.3],
      front: [0, 2.9, 7, 3.5], back: [0, 2.9, -7, 3.5], side: [7, 2.9, 0, 3.5],
    }
    const [x, y, z, zoom] = positions[view]
    camera.position.set(x, mode === 'temple' ? y + 5 : y, z)
    camera.zoom = mode === 'temple' ? zoom * .75 : zoom
    camera.updateProjectionMatrix()
    controls.target.set(0, mode === 'temple' ? 3.4 : landscape ? .7 : 1.05, 0)
    controls.update()
    shell.dataset.view = view
  }

  function renderInstances() {
    if (!vegetation || disposed) return
    camera.updateMatrixWorld()
    const matrix = camera.matrixWorld.elements
    const right = [matrix[0], matrix[1], matrix[2]] as const
    const up = [matrix[4], matrix[5], matrix[6]] as const
    const cssHeight = shell.clientHeight
    const viewHeight = camera.top - camera.bottom
    const projectedByKind = new Map<Kind, number>()
    const plants: Plant[] = mode === 'single'
      ? (kind === 'all' ? KINDS.map((entry, i) => ({ kind: entry,
        x: (i - 1.5) * 2.45, z: 0, yaw: .2 + i * .47, scale: 1 }))
        : [{ kind, x: 0, z: 0, yaw: .28, scale: 1 }]) : makePlants(mode)
    const next = new Map<number, Lod>()
    const buckets = new Map<string, { plant: Plant; index: number }[]>()
    const assignments: { index: number; key: string; x: number; z: number; scale: number }[] = []
    for (const [index, plant] of plants.entries()) {
      const source = vegetationManifest.sourceBoundsBlenderMetres[`${plant.kind}_LOD0`]
      const projected = projectedBoundingSizeCssPx({
        min: [source.min[0], source.min[2], source.min[1]],
        max: [source.max[0], source.max[2], source.max[1]],
      }, right, up, viewHeight, camera.zoom, cssHeight, plant.scale)
      projectedByKind.set(plant.kind, projected)
      const selected: Lod = lod === 'auto' ? chooseProjectedVegetationLod(projected, previousLods.get(index)) : lod
      const available = selected
      next.set(index, selected)
      if (previousLods.has(index) && previousLods.get(index) !== selected) lodMoves++
      const key = `${plant.kind}_LOD${available}`
      buckets.set(key, [...(buckets.get(key) || []), { plant, index }])
      assignments.push({ index, key, x: plant.x, z: plant.z, scale: plant.scale })
    }
    const nextSignature = `${mode}|${kind}|${lod}|${plain}|` + [...buckets]
      .map(([key, list]) => `${key}:${list.map(item => item.index).join(',')}`).join('|')
    previousLods = next
    shell.dataset.p23VegProjectedPx = JSON.stringify(Object.fromEntries(projectedByKind))
    if (signature === nextSignature) return
    signature = nextSignature
    for (const mesh of active) { scene.remove(mesh); mesh.dispose() }
    active = []
    for (const [key, list] of buckets) {
      const template = assets.get(key)
      if (!template) throw new Error(`Missing vegetation asset ${key}`)
      const mesh = new InstancedMesh(template.geometry, plain ? flatMaterial : template.material, list.length)
      mesh.name = key
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.frustumCulled = false
      for (const [slot, { plant }] of list.entries()) {
        dummy.position.set(plant.x, 0, plant.z)
        dummy.rotation.set(0, plant.yaw, 0)
        dummy.scale.setScalar(plant.scale)
        dummy.updateMatrix()
        mesh.setMatrixAt(slot, dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
      scene.add(mesh); active.push(mesh)
    }
    shell.dataset.p23VegBuckets = JSON.stringify([...buckets].map(([name, list]) => ({ name, count: list.length })))
    shell.dataset.p23VegAssignments = JSON.stringify(assignments)
    shell.dataset.p23VegMode = mode
    shell.dataset.p23VegKind = kind
    shell.dataset.p23VegLod = String(lod)
  }

  function updateButtons() {
    for (const button of shell.querySelectorAll<HTMLButtonElement>('button[data-group]')) {
      const selected = button.dataset.group === 'kind' ? kind : button.dataset.group === 'mode' ? mode
        : button.dataset.group === 'lod' ? String(lod) : view
      button.setAttribute('aria-pressed', String(button.dataset.value === selected))
    }
  }
  const buttons: Record<string, readonly [string, string][]> = {
    kind: [['all', '四类'], ['pine', '松柏'], ['broadleaf', '阔叶'], ['blossom', '花树'], ['shrub', '灌木']],
    lod: [['0', 'LOD0'], ['1', 'LOD1'], ['2', 'LOD2'], ['auto', '自动 LOD']],
    mode: [['single', '单体'], ['stress', '100 株'], ['temple', '祈年殿比例']],
    view: [['game', '游戏'], ['close', '近景'], ['front', '正面'], ['back', '背面'], ['side', '侧面']],
  }
  for (const [group, options] of Object.entries(buttons)) {
    const nav = shell.querySelector(`[data-control=${group}]`) as HTMLElement
    for (const [value, label] of options) {
      const button = document.createElement('button')
      button.type = 'button'; button.textContent = label
      button.dataset.group = group; button.dataset.value = value
      button.addEventListener('click', () => {
        if (group === 'kind') kind = value as KindOption
        if (group === 'lod') lod = value === 'auto' ? 'auto' : Number(value) as Lod
        if (group === 'mode') mode = value as Mode
        if (group === 'view') view = value as View
        previousLods = new Map(); signature = ''
        updateButtons(); preset(); renderInstances()
        void loadTempleIfNeeded()
      })
      nav.append(button)
    }
  }
  updateButtons(); preset()
  const onControlChange = () => { if (lod === 'auto') renderInstances() }
  controls.addEventListener('change', onControlChange)
  const resize = new ResizeObserver(() => {
    if (disposed) return
    const width = Math.max(1, shell.clientWidth), height = Math.max(1, shell.clientHeight)
    camera.left = -8 * width / height; camera.right = 8 * width / height
    camera.top = 8; camera.bottom = -8; camera.updateProjectionMatrix()
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
    renderer.setSize(width, height)
    if (lod === 'auto') renderInstances()
  })
  resize.observe(shell)
  function frame() {
    if (disposed) return
    raf = requestAnimationFrame(frame)
    renderer.render(scene, camera); frames++
    maxDraws = Math.max(maxDraws, renderer.info.render.calls)
    maxTriangles = Math.max(maxTriangles, renderer.info.render.triangles)
    shell.dataset.p23VegStats = JSON.stringify({ frames, draws: renderer.info.render.calls,
      triangles: renderer.info.render.triangles, maxDraws, maxTriangles,
      canvasCount: shell.querySelectorAll('canvas').length,
      visiblePlants: mode === 'single' ? kind === 'all' ? 4 : 1 : 100,
      activeBuckets: active.length, sourceGeometries: assets.size, sharedTextureCount: vegetation ? 1 : 0,
      lodMoves, loadTimeMs, dpr: renderer.getPixelRatio(),
      zoom: camera.zoom, cssHeight: shell.clientHeight,
      cameraPosition: camera.position.toArray() })
  }
  raf = requestAnimationFrame(frame)

  async function parseModel(url: string) {
    const response = await fetch(url, { signal: abort.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const bytes = await response.arrayBuffer()
    return await new Promise<Group>((resolve, reject) => new GLTFLoader().parse(bytes, '', result =>
      resolve(result.scene), reject))
  }
  let loadingTemple: Promise<void> | null = null
  function loadTempleIfNeeded() {
    if (mode !== 'temple' || temple || loadingTemple || disposed) {
      if (temple) temple.visible = mode === 'temple'
      return loadingTemple || Promise.resolve()
    }
    const current = generation
    loadingTemple = parseModel(TEMPLE).then(group => {
      if (disposed || current !== generation) { releaseGroup(group); return }
      temple = group
      group.traverse(node => { if (node instanceof Mesh) { node.castShadow = true; node.receiveShadow = true } })
      scene.add(group)
      group.visible = mode === 'temple'
    }).catch(error => {
      if (!disposed && !abort.signal.aborted) { shell.dataset.p23VegState = 'error'; status.textContent = String(error) }
    }).finally(() => { loadingTemple = null })
    return loadingTemple
  }
  const current = generation
  void parseModel(VEGETATION).then(group => {
    if (disposed || current !== generation) { releaseGroup(group); return }
    vegetation = group
    for (const kindName of KINDS) for (const level of [0, 1, 2]) {
      const name = `${kindName}_LOD${level}`
      const root = group.getObjectByName(name)
      const meshes: Mesh[] = []
      root?.traverse(node => { if (node instanceof Mesh) meshes.push(node) })
      if (meshes.length === 1 && !Array.isArray(meshes[0].material))
        assets.set(name, { geometry: meshes[0].geometry, material: meshes[0].material })
    }
    loadTimeMs = performance.now() - started
    renderInstances()
    void loadTempleIfNeeded()
    shell.dataset.p23VegState = 'ready'
    status.textContent = `已加载原创建模 · ${assets.size} 个 LOD 节点 · 共享 1 张纸材 atlas`
  }).catch(error => {
    if (!disposed && !abort.signal.aborted) { shell.dataset.p23VegState = 'error'; status.textContent = `植被加载失败：${String(error)}` }
  })

  return { dispose() {
    if (disposed) return
    disposed = true; generation++; abort.abort(); cancelAnimationFrame(raf)
    resize.disconnect(); controls.removeEventListener('change', onControlChange); controls.dispose()
    for (const mesh of active) { scene.remove(mesh); mesh.dispose() }
    active = []
    if (temple) releaseGroup(temple)
    if (vegetation) releaseGroup(vegetation)
    flatMaterial.dispose()
    board.geometry.dispose()
    ;(board.material as Material).dispose()
    renderer.dispose(); renderer.forceContextLoss(); shell.remove()
  } }
}
