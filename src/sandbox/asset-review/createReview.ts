import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'

export type ReviewMode = 'board' | 'temple' | 'environment'

export type ReviewAssetCategory = 'landmark' | 'broadleaf' | 'pine' | 'flower-tree' | 'shrub' | 'flower' | 'grass' | 'rock'

export interface ReviewAssetDefinition {
  readonly id: string
  readonly label: string
  readonly category: ReviewAssetCategory
  readonly url: string
  readonly targetHeight: number
  readonly rotationDeg: number
  readonly boardPosition: readonly [number, number]
  readonly environmentPosition: readonly [number, number]
}

export interface ReviewAssetSnapshot {
  readonly id: string
  readonly label: string
  readonly category: ReviewAssetCategory
  readonly loaded: boolean
  readonly meshes: number
  readonly triangles: number
  readonly materials: number
  readonly textures: number
  readonly height: number
  readonly scale: number
}

export interface AssetReviewSnapshot {
  readonly status: 'loading' | 'mounted' | 'disposed' | 'error'
  readonly mode: ReviewMode
  readonly canvasCount: number
  readonly rafActive: boolean
  readonly listenerCount: number
  readonly observerCount: number
  readonly frameCount: number
  readonly loadMs: number | null
  readonly loadedAssets: number
  readonly totalAssets: number
  readonly assets: readonly ReviewAssetSnapshot[]
  readonly templeGroups: readonly string[]
  readonly render: {
    readonly drawCalls: number
    readonly triangles: number
    readonly geometries: number
    readonly textures: number
    readonly pixelRatio: number
    readonly canvasCssWidth: number
    readonly canvasCssHeight: number
    readonly canvasWidth: number
    readonly canvasHeight: number
  }
  readonly ownedResources: {
    readonly geometries: number
    readonly materials: number
    readonly textures: number
  }
  readonly camera: {
    readonly yawDeg: number
    readonly pitchDeg: number
    readonly viewSize: number
    readonly target: { readonly x: number; readonly y: number; readonly z: number }
  }
  readonly error: string | null
}

export interface AssetReviewOptions {
  readonly catalog: readonly ReviewAssetDefinition[]
  readonly delayMs?: number
  readonly failAssetId?: string | null
  readonly onChange?: (snapshot: AssetReviewSnapshot) => void
}

export interface AssetReviewHandle {
  readonly setMode: (mode: ReviewMode) => void
  readonly resetView: () => void
  readonly dispose: () => void
  readonly getSnapshot: () => AssetReviewSnapshot
}

interface CameraPreset {
  readonly yawDeg: number
  readonly pitchDeg: number
  readonly viewSize: number
  readonly target: readonly [number, number, number]
}

interface LoadedAsset {
  readonly definition: ReviewAssetDefinition
  readonly wrapper: THREE.Group
  readonly originalSize: THREE.Vector3
  readonly height: number
  readonly scale: number
  readonly meshes: number
  readonly triangles: number
  readonly materials: number
  readonly textures: number
}

const TEMPLE_GROUPS = ['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial'] as const
const TEXTURE_KEYS = [
  'map',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'aoMap',
  'alphaMap',
  'bumpMap',
  'displacementMap',
] as const

const MODE_PRESETS: Record<ReviewMode, CameraPreset> = {
  board: { yawDeg: -34, pitchDeg: 34, viewSize: 27.5, target: [3.6, 2.7, 0] },
  temple: { yawDeg: -32, pitchDeg: 34, viewSize: 18.4, target: [0, 4.35, 0] },
  environment: { yawDeg: -33, pitchDeg: 30, viewSize: 19.5, target: [0, 2.0, 0] },
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function geometryTriangles(mesh: THREE.Mesh): number {
  const geometry = mesh.geometry
  const indexed = geometry.index?.count ?? 0
  if (indexed > 0) return indexed / 3
  const position = geometry.getAttribute('position')
  return position && 'count' in position ? position.count / 3 : 0
}

function materialTextures(material: THREE.Material): THREE.Texture[] {
  const found: THREE.Texture[] = []
  const values = material as THREE.Material & Record<string, unknown>
  for (const key of TEXTURE_KEYS) {
    const value = values[key]
    if ((value as THREE.Texture | undefined)?.isTexture) found.push(value as THREE.Texture)
  }
  return found
}

function disposeGLTF(gltf: GLTF): void {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()
  gltf.scene.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    geometries.add(object.geometry)
    const list = Array.isArray(object.material) ? object.material : [object.material]
    for (const material of list) {
      materials.add(material)
      for (const texture of materialTextures(material)) textures.add(texture)
    }
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) material.dispose()
  for (const texture of textures) texture.dispose()
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds))
}

export function mountAssetReview(container: HTMLElement, options: AssetReviewOptions): AssetReviewHandle {
  const app = container.closest<HTMLElement>('[data-asset-review-app]')
  const statusElement = app?.querySelector<HTMLElement>('[data-asset-review-status]')
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#dcebe6')
  const camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 180)
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.18
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.domElement.className = 'asset-review-canvas'
  renderer.domElement.tabIndex = 0
  renderer.domElement.setAttribute('aria-label', '可拖动旋转和滚轮缩放的独立三维资产查看器')
  container.append(renderer.domElement)

  const hemisphere = new THREE.HemisphereLight('#fffdf2', '#78906e', 2.05)
  scene.add(hemisphere)
  const sun = new THREE.DirectionalLight('#ffefd1', 2.45)
  sun.position.set(-20, 30, 18)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.left = -28
  sun.shadow.camera.right = 28
  sun.shadow.camera.top = 28
  sun.shadow.camera.bottom = -28
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 90
  sun.shadow.bias = -0.0003
  sun.shadow.normalBias = 0.025
  sun.shadow.radius = 2.2
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(sun, sun.target)

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(90, 96),
    new THREE.MeshStandardMaterial({ color: '#b9d99a', roughness: 0.96, metalness: 0 }),
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.045
  ground.receiveShadow = true
  ground.name = 'review-ground'
  scene.add(ground)

  const assetRoot = new THREE.Group()
  assetRoot.name = 'asset-review-root'
  scene.add(assetRoot)

  let mode: ReviewMode = 'board'
  let preset = MODE_PRESETS[mode]
  let yawDeg = preset.yawDeg
  let pitchDeg = preset.pitchDeg
  let viewSize = preset.viewSize
  let target = new THREE.Vector3(...preset.target)
  let frameCount = 0
  const loadStartedAt = performance.now()
  let loadMs: number | null = null
  let rafId: number | null = null
  let disposed = false
  let status: AssetReviewSnapshot['status'] = 'loading'
  let lastError: string | null = null
  let listenerCount = 0
  let observerCount = 0
  let drag: { pointerId: number; x: number; y: number } | null = null
  const loadedAssets: LoadedAsset[] = []
  let actualTempleGroups: string[] = []
  const trackedGeometries = new Set<THREE.BufferGeometry>()
  const trackedMaterials = new Set<THREE.Material>()
  const trackedTextures = new Set<THREE.Texture>()

  const trackGLTF = (gltf: GLTF): void => {
    gltf.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      trackedGeometries.add(object.geometry)
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        trackedMaterials.add(material)
        for (const texture of materialTextures(material)) trackedTextures.add(texture)
      }
    })
  }

  const resize = (): void => {
    if (disposed) return
    const width = Math.max(1, container.clientWidth)
    const height = Math.max(1, container.clientHeight)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height, false)
    const aspect = width / height
    camera.left = (-viewSize * aspect) / 2
    camera.right = (viewSize * aspect) / 2
    camera.top = viewSize / 2
    camera.bottom = -viewSize / 2
    camera.updateProjectionMatrix()
  }

  const snapshot = (): AssetReviewSnapshot => {
    const info = renderer.info
    return {
      status,
      mode,
      canvasCount: container.querySelectorAll('canvas').length,
      rafActive: rafId !== null,
      listenerCount,
      observerCount,
      frameCount,
      loadMs: loadMs === null ? null : Number(loadMs.toFixed(2)),
      loadedAssets: loadedAssets.length,
      totalAssets: options.catalog.length,
      assets: loadedAssets.map((asset) => ({
        id: asset.definition.id,
        label: asset.definition.label,
        category: asset.definition.category,
        loaded: true,
        meshes: asset.meshes,
        triangles: asset.triangles,
        materials: asset.materials,
        textures: asset.textures,
        height: Number(asset.height.toFixed(4)),
        scale: Number(asset.scale.toFixed(4)),
      })),
      templeGroups: [...actualTempleGroups],
      render: {
        drawCalls: info.render.calls,
        triangles: info.render.triangles,
        geometries: info.memory.geometries,
        textures: info.memory.textures,
        pixelRatio: renderer.getPixelRatio(),
        canvasCssWidth: container.clientWidth,
        canvasCssHeight: container.clientHeight,
        canvasWidth: renderer.domElement.width,
        canvasHeight: renderer.domElement.height,
      },
      ownedResources: {
        geometries: trackedGeometries.size,
        materials: trackedMaterials.size,
        textures: trackedTextures.size,
      },
      camera: {
        yawDeg,
        pitchDeg,
        viewSize,
        target: { x: target.x, y: target.y, z: target.z },
      },
      error: lastError,
    }
  }

  const publish = (): void => {
    const value = snapshot()
    app?.setAttribute('data-asset-review-state', JSON.stringify(value))
    options.onChange?.(value)
    if (statusElement) {
      const statusText =
        status === 'mounted'
          ? `已加载 ${loadedAssets.length}/${options.catalog.length} 个本地 GLB · ${value.render.drawCalls} draws / ${value.render.triangles} triangles`
          : status === 'error'
            ? `加载失败：${lastError ?? '未知错误'}`
            : status === 'disposed'
              ? '查看器已卸载 · 画布与资源已释放'
              : `正在加载 ${loadedAssets.length}/${options.catalog.length} 个本地 GLB…`
      statusElement.textContent = statusText
      statusElement.setAttribute('role', status === 'error' ? 'alert' : 'status')
    }
  }

  const updateCamera = (): void => {
    const pitch = THREE.MathUtils.degToRad(pitchDeg)
    const yaw = THREE.MathUtils.degToRad(yawDeg)
    const distance = 72
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pitch) * distance,
      target.y + Math.sin(pitch) * distance,
      target.z + Math.cos(yaw) * Math.cos(pitch) * distance,
    )
    camera.lookAt(target)
    sun.target.position.set(target.x, 1, target.z)
    sun.position.set(target.x - 20, 30, target.z + 18)
    resize()
  }

  const applyMode = (nextMode: ReviewMode): void => {
    mode = nextMode
    preset = MODE_PRESETS[mode]
    yawDeg = preset.yawDeg
    pitchDeg = preset.pitchDeg
    viewSize = preset.viewSize
    target = new THREE.Vector3(...preset.target)
    for (const asset of loadedAssets) {
      const isTemple = asset.definition.category === 'landmark'
      const visible = mode === 'board' || (mode === 'temple' ? isTemple : !isTemple)
      asset.wrapper.visible = visible
      if (!visible) continue
      if (isTemple) {
        asset.wrapper.position.set(mode === 'board' ? -6.1 : 0, 0, mode === 'board' ? -0.4 : 0)
        asset.wrapper.scale.setScalar(1)
      } else {
        const position = mode === 'board' ? asset.definition.boardPosition : asset.definition.environmentPosition
        asset.wrapper.position.set(position[0], 0, position[1])
        asset.wrapper.scale.setScalar(asset.scale)
      }
    }
    updateCamera()
    if (status === 'mounted') renderer.render(scene, camera)
    publish()
  }

  const block = (event: Event): void => event.preventDefault()
  const onPointerDown = (event: PointerEvent): void => {
    if (event.button !== 0) return
    drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
    renderer.domElement.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.pointerId) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    drag.x = event.clientX
    drag.y = event.clientY
    yawDeg -= dx * 0.32
    pitchDeg = clamp(pitchDeg + dy * 0.22, 20, 68)
    updateCamera()
  }
  const endDrag = (event: PointerEvent): void => {
    if (!drag || event.pointerId !== drag.pointerId) return
    drag = null
    if (renderer.domElement.hasPointerCapture(event.pointerId)) renderer.domElement.releasePointerCapture(event.pointerId)
  }
  const onWheel = (event: WheelEvent): void => {
    event.preventDefault()
    viewSize = clamp(viewSize * Math.exp(event.deltaY * 0.001), 7.5, 34)
    updateCamera()
  }

  const listeners: Array<[EventTarget, string, EventListener]> = [
    [renderer.domElement, 'pointerdown', onPointerDown as EventListener],
    [renderer.domElement, 'pointermove', onPointerMove as EventListener],
    [renderer.domElement, 'pointerup', endDrag as EventListener],
    [renderer.domElement, 'pointercancel', endDrag as EventListener],
    [renderer.domElement, 'wheel', onWheel as EventListener],
    [renderer.domElement, 'contextmenu', block],
  ]
  for (const [element, name, callback] of listeners) element.addEventListener(name, callback, { passive: false })
  listenerCount = listeners.length
  const observer = new ResizeObserver(() => {
    updateCamera()
    if (status === 'mounted') publish()
  })
  observer.observe(container)
  observerCount = 1

  const cleanupRenderer = (): void => {
    if (rafId !== null) cancelAnimationFrame(rafId)
    rafId = null
    observer.disconnect()
    observerCount = 0
    for (const [element, name, callback] of listeners) element.removeEventListener(name, callback)
    listenerCount = 0
    ground.geometry.dispose()
    ;(ground.material as THREE.Material).dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }

  const dispose = (): void => {
    if (disposed) return
    disposed = true
    for (const asset of loadedAssets) assetRoot.remove(asset.wrapper)
    for (const geometry of trackedGeometries) geometry.dispose()
    for (const material of trackedMaterials) material.dispose()
    for (const texture of trackedTextures) texture.dispose()
    trackedGeometries.clear()
    trackedMaterials.clear()
    trackedTextures.clear()
    loadedAssets.length = 0
    actualTempleGroups = []
    cleanupRenderer()
    status = 'disposed'
    publish()
  }

  const animate = (): void => {
    if (disposed) return
    renderer.render(scene, camera)
    frameCount += 1
    if (frameCount % 6 === 0) publish()
    rafId = requestAnimationFrame(animate)
  }

  const load = async (): Promise<void> => {
    updateCamera()
    publish()
    const loader = new GLTFLoader()
    try {
      for (const definition of options.catalog) {
        if (disposed) return
        const url = definition.id === options.failAssetId ? '/missing-r2a-asset.glb' : definition.url
        const gltf = await loader.loadAsync(url)
        if (disposed) {
          disposeGLTF(gltf)
          return
        }
        trackGLTF(gltf)
        if (options.delayMs && options.delayMs > 0) await wait(options.delayMs)
        if (disposed) {
          disposeGLTF(gltf)
          return
        }

        gltf.scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return
          object.castShadow = definition.category !== 'grass'
          object.receiveShadow = true
        })
        if (definition.category === 'landmark') {
          const names = new Set<string>()
          gltf.scene.traverse((object) => names.add(object.name))
          actualTempleGroups = TEMPLE_GROUPS.filter((name) => names.has(name))
        }
        gltf.scene.updateMatrixWorld(true)
        const bounds = new THREE.Box3().setFromObject(gltf.scene)
        const size = bounds.getSize(new THREE.Vector3())
        const center = bounds.getCenter(new THREE.Vector3())
        const isTemple = definition.category === 'landmark'
        const scale = isTemple ? 1 : definition.targetHeight / Math.max(size.y, 0.001)
        gltf.scene.position.set(-center.x, -bounds.min.y, -center.z)
        const wrapper = new THREE.Group()
        wrapper.name = `asset:${definition.id}`
        wrapper.rotation.y = THREE.MathUtils.degToRad(definition.rotationDeg)
        wrapper.add(gltf.scene)
        assetRoot.add(wrapper)

        const geometries = new Set<THREE.BufferGeometry>()
        const materials = new Set<THREE.Material>()
        const textures = new Set<THREE.Texture>()
        let meshes = 0
        let triangles = 0
        gltf.scene.traverse((object) => {
          if (!(object instanceof THREE.Mesh)) return
          meshes += 1
          triangles += geometryTriangles(object)
          geometries.add(object.geometry)
          const list = Array.isArray(object.material) ? object.material : [object.material]
          for (const material of list) {
            materials.add(material)
            for (const texture of materialTextures(material)) textures.add(texture)
          }
        })
        loadedAssets.push({
          definition,
          wrapper,
          originalSize: size.clone(),
          height: size.y,
          scale,
          meshes,
          triangles: Math.round(triangles),
          materials: materials.size,
          textures: textures.size,
        })
        applyMode(mode)
        publish()
      }
      if (disposed) return
      loadMs = performance.now() - loadStartedAt
      status = 'mounted'
      applyMode(mode)
      publish()
      rafId = requestAnimationFrame(animate)
    } catch (error) {
      if (disposed) return
      lastError = error instanceof Error ? error.message : String(error)
      loadMs = performance.now() - loadStartedAt
      for (const asset of loadedAssets) assetRoot.remove(asset.wrapper)
      for (const geometry of trackedGeometries) geometry.dispose()
      for (const material of trackedMaterials) material.dispose()
      for (const texture of trackedTextures) texture.dispose()
      trackedGeometries.clear()
      trackedMaterials.clear()
      trackedTextures.clear()
      loadedAssets.length = 0
      actualTempleGroups = []
      cleanupRenderer()
      disposed = true
      status = 'error'
      publish()
    }
  }

  void load()

  return { setMode: applyMode, resetView: () => applyMode(mode), dispose, getSnapshot: snapshot }
}
