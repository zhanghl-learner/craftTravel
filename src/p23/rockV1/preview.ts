import {
  AmbientLight, BoxGeometry, Color, DirectionalLight, Group, InstancedMesh, Mesh,
  MeshStandardMaterial, Object3D, OrthographicCamera, PCFSoftShadowMap, Scene,
  WebGLRenderer,
} from 'three'
import type { BufferGeometry, Material, Texture } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { chooseProjectedVegetationLod, projectedBoundingSizeCssPx } from '../vegetationV11/lod'
import type { VegetationLod } from '../vegetationV11/lod'
import rockManifest from '../assets/rock-v1/rock_v1_manifest.json'
import vegetationManifest from '../assets/vegetation-v1-1/vegetation_v1_1_manifest.json'

const ROCK = '/src/p23/assets/rock-v1/rock_v1.glb'
const VEGETATION = '/src/p23/assets/vegetation-v1-1/vegetation_v1_1.glb'
const TEMPLE = '/src/p23/assets/temple-v2-2/temple_v2_2.glb'
const ROCKS = ['rockA', 'rockB', 'rockC', 'cliffA', 'cliffB', 'ridgeA', 'ridgeB'] as const
const PLANTS = ['pine', 'broadleaf', 'blossom', 'shrub'] as const
type RockKind = typeof ROCKS[number]
type PlantKind = typeof PLANTS[number]
type Kind = RockKind | PlantKind
type Lod = VegetationLod
type Mode = 'single' | 'stress' | 'mixed' | 'temple'
type View = 'game' | 'close' | 'front' | 'back' | 'side'
type Look = 'game' | 'plain' | 'neutral'
type Item = { kind: Kind; x: number; z: number; yaw: number; scale: number }
type Asset = { geometry: BufferGeometry; material: Material }

function texturesOf(material: Material): Texture[] {
  return Object.values(material).filter((value): value is Texture =>
    !!value && typeof value === 'object' && (value as Texture).isTexture === true)
}

function releaseGroup(group: Group) {
  const geometries = new Set<BufferGeometry>(), materials = new Set<Material>(), textures = new Set<Texture>()
  group.traverse(node => {
    if (!(node instanceof Mesh)) return
    geometries.add(node.geometry)
    for (const material of Array.isArray(node.material) ? node.material : [node.material]) {
      materials.add(material)
      texturesOf(material).forEach(texture => textures.add(texture))
    }
  })
  geometries.forEach(geometry => geometry.dispose())
  textures.forEach(texture => texture.dispose())
  materials.forEach(material => material.dispose())
}

function makeItems(mode: Mode, choice: RockKind | 'all'): Item[] {
  if (mode === 'single') {
    if (choice !== 'all') return [{ kind: choice, x: 0, z: 0, yaw: .08, scale: 1 }]
    return ROCKS.map((kind, index) => ({ kind, x: (index - 3) * 7.1, z: 0, yaw: .08, scale: 1 }))
  }
  const rocks: Item[] = Array.from({ length: 70 }, (_, index) => {
    const kind = ROCKS[index % ROCKS.length]
    const yaw = index * 2.399963229728653 % (Math.PI * 2)
    if (mode === 'stress') return { kind, x: (index % 7 - 3) * 7.0,
      z: (Math.floor(index / 7) - 4.5) * 4.5, yaw: yaw * .15, scale: .95 + .04 * Math.sin(index * 2.7) }
    const radius = 17.5 + index % 4 * 2.2
    return { kind, x: radius * Math.cos(yaw), z: radius * Math.sin(yaw),
      yaw: yaw * .15, scale: .87 + .06 * Math.sin(index * 1.9) }
  })
  if (mode === 'stress') return rocks
  const vegetation: Item[] = Array.from({ length: 100 }, (_, index) => {
    const yaw = index * 2.399963229728653 % (Math.PI * 2)
    const radius = 8.5 + index % 5 * 1.20
    return { kind: PLANTS[index % PLANTS.length], x: radius * Math.cos(yaw),
      z: radius * Math.sin(yaw), yaw, scale: .90 + .03 * Math.sin(index * 3.1) }
  })
  return [...rocks, ...vegetation]
}

export function mountRockV1(host: HTMLElement) {
  const query = new URLSearchParams(location.search)
  const shell = document.createElement('main')
  shell.className = 'rock-preview'
  shell.dataset.clean = String(query.has('clean'))
  shell.dataset.p23RockState = 'loading'
  shell.innerHTML = '<section class="rock-panel"><h1>P23 A2.2 · 纸艺山石</h1>' +
    '<p>七种折面山石；拖动旋转，滚轮缩放。混合与祈年殿仅用于比例诊断。</p>' +
    '<nav data-control="kind"></nav><nav data-control="lod"></nav>' +
    '<nav data-control="mode"></nav><nav data-control="view"></nav>' +
    '<nav data-control="look"></nav><span role="status">正在加载本地纸艺模型…</span></section>'
  host.append(shell)
  const status = shell.querySelector('[role=status]') as HTMLElement
  const scene = new Scene()
  scene.background = new Color('#eae8dd')
  const camera = new OrthographicCamera(-8, 8, 8, -8, .1, 150)
  const renderer = new WebGLRenderer({ antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.domElement.className = 'rock-canvas'
  shell.insertBefore(renderer.domElement, shell.firstChild)
  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = false; controls.enablePan = false
  controls.minZoom = .18; controls.maxZoom = 9
  const ambient = new AmbientLight('#e3e5db', 1.15)
  const key = new DirectionalLight('#fff4df', 2.0)
  key.position.set(-9, 17, 12); key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  key.shadow.camera.left = -54; key.shadow.camera.right = 54
  key.shadow.camera.top = 54; key.shadow.camera.bottom = -54
  key.shadow.normalBias = .012; key.shadow.radius = 5
  scene.add(ambient, key)
  const board = new Mesh(new BoxGeometry(100, .13, 100),
    new MeshStandardMaterial({ color: '#e7dfce', roughness: 1, metalness: 0 }))
  board.position.y = -.13; board.receiveShadow = true; scene.add(board)
  const flat = new MeshStandardMaterial({ color: '#c5c4b8', roughness: 1, metalness: 0 })
  let kind: RockKind | 'all' = ROCKS.includes(query.get('kind') as RockKind)
    ? query.get('kind') as RockKind : 'all'
  let mode: Mode = ['stress', 'mixed', 'temple'].includes(query.get('mode') || '')
    ? query.get('mode') as Mode : 'single'
  let lod: Lod | 'auto' = query.get('lod') === '1' ? 1 : query.get('lod') === '2' ? 2
    : query.get('lod') === 'auto' ? 'auto' : 0
  let view: View = ['game', 'close', 'front', 'back', 'side'].includes(query.get('view') || '')
    ? query.get('view') as View : 'game'
  let look: Look = query.get('material') === 'plain' ? 'plain' : query.get('light') === 'neutral' ? 'neutral' : 'game'
  let rock: Group | null = null, vegetation: Group | null = null, temple: Group | null = null
  const assets = new Map<string, Asset>()
  let active: InstancedMesh[] = [], previousLods = new Map<number, Lod>(), signature = ''
  let disposed = false, generation = 1, raf = 0, frames = 0, maxDraws = 0, maxTriangles = 0
  let lodMoves = 0, loadTimeMs = 0
  const abort = new AbortController(), started = performance.now(), dummy = new Object3D()
  let loadingVegetation: Promise<void> | null = null, loadingTemple: Promise<void> | null = null

  function applyLook() {
    const neutral = look === 'neutral'
    ambient.color.set(neutral ? '#ffffff' : '#e3e5db')
    key.color.set(neutral ? '#ffffff' : '#fff4df')
    key.intensity = neutral ? 1.35 : 2
    key.castShadow = !neutral
  }

  function preset() {
    const group = mode !== 'single'
    const singleScale = kind === 'all' ? .37 : kind.startsWith('rock') ? 3.4
      : kind.startsWith('cliff') ? 1.70 : .92
    const positions: Record<View, [number, number, number, number]> = group ? {
      game: [0, 32, 46, .32], close: [0, 22, 32, .46],
      front: [0, 22, 50, .32], back: [0, 22, -50, .32], side: [50, 22, 0, .32],
    } : {
      game: [5, 5, 9, singleScale], close: [3, 4, 7, singleScale * 1.25],
      front: [0, 4, 9, singleScale], back: [0, 4, -9, singleScale], side: [9, 4, 0, singleScale],
    }
    const [x, y, z, zoom] = positions[view]
    camera.position.set(x, y, z); camera.zoom = zoom; camera.updateProjectionMatrix()
    controls.target.set(0, group ? 1 : kind.startsWith('ridge') ? 2 : kind.startsWith('cliff') ? 1 : .3, 0)
    controls.update(); shell.dataset.view = view
  }

  function renderInstances() {
    if (!rock || disposed) return
    camera.updateMatrixWorld()
    const matrix = camera.matrixWorld.elements
    const right = [matrix[0], matrix[1], matrix[2]] as const
    const up = [matrix[4], matrix[5], matrix[6]] as const
    const plants = makeItems(mode, kind)
    const buckets = new Map<string, { item: Item; index: number }[]>()
    const next = new Map<number, Lod>()
    const assignments: { index: number; key: string; x: number; z: number; scale: number }[] = []
    const projectedByKind = new Map<Kind, number>()
    for (const [index, item] of plants.entries()) {
      if (PLANTS.includes(item.kind as PlantKind) && !vegetation) continue
      const source = ROCKS.includes(item.kind as RockKind)
        ? rockManifest.sourceBoundsBlenderMetres[`${item.kind}_LOD0` as keyof typeof rockManifest.sourceBoundsBlenderMetres]
        : vegetationManifest.sourceBoundsBlenderMetres[`${item.kind}_LOD0` as keyof typeof vegetationManifest.sourceBoundsBlenderMetres]
      const projected = projectedBoundingSizeCssPx({
        min: [source.min[0], source.min[2], source.min[1]],
        max: [source.max[0], source.max[2], source.max[1]],
      }, right, up, camera.top - camera.bottom, camera.zoom, shell.clientHeight, item.scale)
      projectedByKind.set(item.kind, projected)
      const chosen = lod === 'auto' ? chooseProjectedVegetationLod(projected, previousLods.get(index)) : lod
      if (previousLods.has(index) && previousLods.get(index) !== chosen) lodMoves++
      next.set(index, chosen)
      const key = `${item.kind}_LOD${chosen}`
      buckets.set(key, [...(buckets.get(key) || []), { item, index }])
      assignments.push({ index, key, x: item.x, z: item.z, scale: item.scale })
    }
    previousLods = next
    shell.dataset.p23RockProjectedPx = JSON.stringify(Object.fromEntries(projectedByKind))
    const nextSignature = `${mode}|${kind}|${lod}|${look}|` + [...buckets]
      .map(([key, list]) => `${key}:${list.map(entry => entry.index).join(',')}`).join('|')
    if (signature === nextSignature) return
    signature = nextSignature
    for (const mesh of active) { scene.remove(mesh); mesh.dispose() }
    active = []
    for (const [key, list] of buckets) {
      const template = assets.get(key)
      if (!template) throw new Error(`Missing rock/vegetation asset ${key}`)
      const mesh = new InstancedMesh(template.geometry, look === 'plain' ? flat : template.material, list.length)
      mesh.name = key; mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false
      for (const [slot, { item }] of list.entries()) {
        dummy.position.set(item.x, 0, item.z)
        dummy.rotation.set(0, item.yaw, 0)
        dummy.scale.setScalar(item.scale); dummy.updateMatrix()
        mesh.setMatrixAt(slot, dummy.matrix)
      }
      mesh.instanceMatrix.needsUpdate = true
      scene.add(mesh); active.push(mesh)
    }
    shell.dataset.p23RockBuckets = JSON.stringify([...buckets].map(([name, list]) => ({ name, count: list.length })))
    shell.dataset.p23RockAssignments = JSON.stringify(assignments)
    shell.dataset.p23RockMode = mode
    shell.dataset.p23RockLod = String(lod)
  }

  async function parseModel(url: string) {
    const response = await fetch(url, { signal: abort.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}: ${url}`)
    const bytes = await response.arrayBuffer()
    return await new Promise<Group>((resolve, reject) => new GLTFLoader().parse(bytes, '', result =>
      resolve(result.scene), reject))
  }
  function addAssets(group: Group, names: readonly string[]) {
    for (const kindName of names) for (const level of [0, 1, 2]) {
      const name = `${kindName}_LOD${level}`
      const root = group.getObjectByName(name)
      const meshes: Mesh[] = []
      root?.traverse(node => { if (node instanceof Mesh) meshes.push(node) })
      if (meshes.length !== 1 || Array.isArray(meshes[0].material)) throw new Error(`Missing or invalid ${name}`)
      assets.set(name, { geometry: meshes[0].geometry, material: meshes[0].material })
    }
  }
  function fail(error: unknown) {
    if (disposed || abort.signal.aborted) return
    shell.dataset.p23RockState = 'error'
    status.textContent = `山石预览加载失败：${String(error)}`
  }
  function loadVegetationIfNeeded(): Promise<void> {
    if ((mode !== 'mixed' && mode !== 'temple') || vegetation || disposed) return Promise.resolve()
    if (loadingVegetation) return loadingVegetation
    const current = generation
    loadingVegetation = parseModel(VEGETATION).then(group => {
      if (disposed || current !== generation) { releaseGroup(group); return }
      vegetation = group; addAssets(group, PLANTS); renderInstances()
    }).catch(fail).finally(() => { loadingVegetation = null })
    return loadingVegetation
  }
  function loadTempleIfNeeded(): Promise<void> {
    if (mode !== 'temple' || temple || disposed) {
      if (temple) temple.visible = mode === 'temple'
      return Promise.resolve()
    }
    if (loadingTemple) return loadingTemple
    const current = generation
    loadingTemple = parseModel(TEMPLE).then(group => {
      if (disposed || current !== generation) { releaseGroup(group); return }
      temple = group
      group.traverse(node => { if (node instanceof Mesh) { node.castShadow = true; node.receiveShadow = true } })
      scene.add(group); group.visible = mode === 'temple'
    }).catch(fail).finally(() => { loadingTemple = null })
    return loadingTemple
  }
  async function loadCompanions() {
    shell.dataset.p23RockState = 'loading'
    await Promise.all([loadVegetationIfNeeded(), loadTempleIfNeeded()])
    if (disposed || shell.dataset.p23RockState === 'error') return
    renderInstances()
    shell.dataset.p23RockState = 'ready'
    status.textContent = `已加载原创建模 · ${assets.size} 个 LOD 节点 · 独立纸材 atlas`
  }

  function updateButtons() {
    for (const button of shell.querySelectorAll<HTMLButtonElement>('button[data-group]')) {
      const selected = button.dataset.group === 'kind' ? kind : button.dataset.group === 'lod' ? String(lod)
        : button.dataset.group === 'mode' ? mode : button.dataset.group === 'view' ? view : look
      button.setAttribute('aria-pressed', String(button.dataset.value === selected))
    }
  }
  const buttons: Record<string, readonly [string, string][]> = {
    kind: [['all', '七种'], ['rockA', '岩 A'], ['rockB', '岩 B'], ['rockC', '岩 C'],
      ['cliffA', '壁 A'], ['cliffB', '壁 B'], ['ridgeA', '脊 A'], ['ridgeB', '脊 B']],
    lod: [['0', 'LOD0'], ['1', 'LOD1'], ['2', 'LOD2'], ['auto', '自动 LOD']],
    mode: [['single', '单体'], ['stress', '70 山石'], ['mixed', '山石 + 植被'], ['temple', '祈年殿比例']],
    view: [['game', '游戏'], ['close', '近景'], ['front', '正面'], ['back', '背面'], ['side', '侧面']],
    look: [['game', 'Game'], ['plain', 'Plain'], ['neutral', 'Neutral']],
  }
  for (const [group, options] of Object.entries(buttons)) {
    const nav = shell.querySelector(`[data-control=${group}]`) as HTMLElement
    for (const [value, label] of options) {
      const button = document.createElement('button')
      button.type = 'button'; button.textContent = label
      button.dataset.group = group; button.dataset.value = value
      button.addEventListener('click', () => {
        if (group === 'kind') kind = value as RockKind | 'all'
        if (group === 'lod') lod = value === 'auto' ? 'auto' : Number(value) as Lod
        if (group === 'mode') mode = value as Mode
        if (group === 'view') view = value as View
        if (group === 'look') look = value as Look
        previousLods = new Map(); signature = ''
        applyLook(); updateButtons(); preset(); renderInstances()
        void loadCompanions()
      })
      nav.append(button)
    }
  }
  applyLook(); updateButtons(); preset()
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
    shell.dataset.p23RockStats = JSON.stringify({ frames, draws: renderer.info.render.calls,
      triangles: renderer.info.render.triangles, maxDraws, maxTriangles,
      canvasCount: shell.querySelectorAll('canvas').length,
      visibleItems: mode === 'single' ? kind === 'all' ? 7 : 1 : mode === 'stress' ? 70 : 170,
      activeBuckets: active.length, sourceGeometries: assets.size,
      rockTextureCount: rock ? 1 : 0, vegetationTextureCount: vegetation ? 1 : 0,
      lodMoves, loadTimeMs, dpr: renderer.getPixelRatio(),
      zoom: camera.zoom, cssHeight: shell.clientHeight,
      cameraPosition: camera.position.toArray() })
  }
  raf = requestAnimationFrame(frame)
  const current = generation
  void parseModel(ROCK).then(group => {
    if (disposed || current !== generation) { releaseGroup(group); return }
    rock = group; addAssets(group, ROCKS)
    loadTimeMs = performance.now() - started
    renderInstances(); void loadCompanions()
  }).catch(fail)

  return { dispose() {
    if (disposed) return
    disposed = true; generation++; abort.abort(); cancelAnimationFrame(raf)
    resize.disconnect(); controls.removeEventListener('change', onControlChange); controls.dispose()
    for (const mesh of active) { scene.remove(mesh); mesh.dispose() }
    active = []
    if (temple) { scene.remove(temple); releaseGroup(temple) }
    if (vegetation) releaseGroup(vegetation)
    if (rock) releaseGroup(rock)
    flat.dispose(); board.geometry.dispose(); (board.material as Material).dispose()
    renderer.dispose(); renderer.forceContextLoss(); shell.remove()
  } }
}
