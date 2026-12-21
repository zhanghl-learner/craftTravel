import * as THREE from 'three'
import type { CityInteractionLifecycle, InteractionState } from '../../runtime/cityInteractionLifecycle'
import { MOVEMENT_KEY_CODES, keyboardAxes } from '../interaction/movement'
import { CONSTRUCTION_DURATION, advanceConstruction, evaluateConstruction, type ConstructionGroupName, type GroupConstructionPose } from '../scene/construction'
import { loadLandscapeAssets, type LandscapeAssetBundle } from './assets'
import {
  LANDSCAPE_BRIDGE,
  LANDSCAPE_SEED,
  LANDSCAPE_TEMPLE,
  PLAYER_START,
  createLandscapeGrid,
  createLandscapeMovement,
  createLandscapePlan,
  landscapeSurfaceAt,
  selectLandscapeLod,
  stepLandscapeMovement,
  type LandscapeBlockReason,
  type LandscapeMovementState,
  type LandscapePlan,
  type LandscapeSurfaceType,
} from './plan'
import { buildLandscapeWorld, type LandscapeWorld } from './world'
import type { SandboxTempleDiscovery, DiscoverySaveState } from './landmarkDiscovery'
import type { LandmarkLifecycleState } from '../../landmarks/lifecycle'

export type LandscapeStatus = 'loading' | 'mounted' | 'disposed' | 'error'
export type LandscapeLastInput =
  | 'idle'
  | 'keyboard'
  | 'click'
  | 'blocked-water'
  | 'blocked-obstacle'
  | 'blocked-boundary'
  | 'drag'
  | 'wheel'
  | 'reset'
  | 'construction'
  | 'quality'

export interface LandscapeSnapshot {
  readonly landmark?: { readonly lifecycle: LandmarkLifecycleState; readonly saveState: DiscoverySaveState; readonly enabled: boolean }
  readonly status: LandscapeStatus
  readonly interactionState: InteractionState
  readonly simulationTime: number
  readonly quality: LandscapeQuality
  readonly loading: { readonly loaded: number; readonly total: number; readonly error: string | null; readonly durationMs: number | null }
  readonly canvasCount: number
  readonly rafActive: boolean
  readonly listenerCount: number
  readonly observerCount: number
  readonly frameCount: number
  readonly reducedMotion: boolean
  readonly lastInput: LandscapeLastInput
  readonly player: {
    readonly x: number
    readonly y: number
    readonly z: number
    readonly yaw: number
    readonly speed: number
    readonly groundError: number
    readonly surface: LandscapeSurfaceType | 'unavailable'
    readonly onSurface: boolean
    readonly blocked: LandscapeBlockReason
    readonly atBoundary: boolean
    readonly distanceToTemple: number
  }
  readonly destination: { readonly x: number; readonly z: number } | null
  readonly construction: {
    readonly playing: boolean
    readonly completed: boolean
    readonly elapsed: number
    readonly progress: number
    readonly stage: ConstructionGroupName
    readonly groups: readonly GroupConstructionPose[]
  }
  readonly camera: {
    readonly yawDeg: number
    readonly pitchDeg: number
    readonly viewSize: number
    readonly target: { readonly x: number; readonly y: number; readonly z: number }
    readonly position: { readonly x: number; readonly y: number; readonly z: number }
  }
  readonly render: {
    readonly drawCalls: number
    readonly triangles: number
    readonly geometries: number
    readonly textures: number
    readonly pixelRatio: number
    readonly effectiveDpr: number
    readonly shadowMapSize: number
    readonly canvasCssWidth: number
    readonly canvasCssHeight: number
    readonly canvasWidth: number
    readonly canvasHeight: number
  }
  readonly assets: {
    readonly templeGroups: readonly string[]
    readonly environmentModels: number
    readonly templates: readonly { readonly id: string; readonly triangles: readonly [number, number, number] }[]
    readonly bundleGeometries: number
    readonly bundleMaterials: number
    readonly bundleTextures: number
    readonly runtimeBytes: number
  }
  readonly scenery: {
    readonly trees: number
    readonly shrubs: number
    readonly flowers: number
    readonly grass: number
    readonly rocks: number
    readonly lanterns: number
    readonly instances: number
    readonly lodCounts: readonly number[]
    readonly submittedTriangles: number
  }
  readonly cameraPreset: {
    readonly yawDeg: number
    readonly pitchDeg: number
    readonly viewSize: number
  }
}

export interface LandscapeOptions {
  readonly discovery?: SandboxTempleDiscovery
  readonly onState?: (snapshot: LandscapeSnapshot) => void
  readonly initialQuality?: LandscapeQuality
  readonly initialView?: {
    readonly yawDeg?: number
    readonly pitchDeg?: number
    readonly viewSize?: number
  }
}

export interface LandscapeHandle {
  readonly getSnapshot: () => LandscapeSnapshot
  readonly previewConstruction: () => void
  readonly resetView: () => void
  readonly setQuality: (quality: LandscapeQuality) => void
  readonly dispose: () => void
  readonly interaction?: CityInteractionLifecycle
}

export type LandscapeQuality = 'standard' | 'high'

interface PointerGesture {
  readonly id: number
  readonly startX: number
  readonly startY: number
  lastX: number
  lastY: number
  dragged: boolean
}

interface OrbitView {
  readonly yawDeg: number
  readonly pitchDeg: number
  readonly viewSize: number
}

const CAMERA = Object.freeze({
  yawDeg: 4,
  pitchDeg: 27,
  viewSize: 36,
  minPitchDeg: 22,
  maxPitchDeg: 64,
  minViewSize: 18,
  maxViewSize: 52,
  distance: 76,
  followWeight: 0.04,
})
const SHADOW_MAP_SIZE = 2048
const MAX_MOVE_SPEED = 4.7
const RUNTIME_BYTES = 5_485_952

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function normalizeAngle(value: number): number {
  let angle = ((value + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI
  if (angle === -Math.PI) angle = Math.PI
  return angle
}

function boundReason(surface: LandscapeSurfaceType): LandscapeBlockReason {
  if (surface === 'water') return 'water'
  if (surface === 'boundary') return 'boundary'
  if (surface === 'cliff') return 'cliff'
  return 'obstacle'
}

export function mountLandscape(container: HTMLElement, options: LandscapeOptions = {}): LandscapeHandle {
  if (!(container instanceof HTMLElement)) throw new Error('Landscape preview requires an HTMLElement container')
  if (container.querySelector('canvas')) throw new Error('Landscape preview container already contains a canvas')
  const cameraConfig = Object.freeze({
    ...CAMERA,
    yawDeg: Number.isFinite(options.initialView?.yawDeg) ? options.initialView!.yawDeg! : CAMERA.yawDeg,
    pitchDeg: Number.isFinite(options.initialView?.pitchDeg) ? options.initialView!.pitchDeg! : CAMERA.pitchDeg,
    viewSize: Number.isFinite(options.initialView?.viewSize) ? options.initialView!.viewSize! : CAMERA.viewSize,
  })

  let status: LandscapeStatus = 'loading'
  let interactionState: InteractionState = 'ACTIVE'
  let loopGeneration = 0
  let pendingResize = false
  let pendingReducedMotion = false
  let cameraFollowHeld = false
  let loadedAssets = 0
  const totalAssets = 11
  const loadStartedAt = performance.now()
  let loadDurationMs: number | null = null
  let errorMessage: string | null = null
  let disposed = false
  let bundle: LandscapeAssetBundle | null = null
  let world: LandscapeWorld | null = null
  let plan: LandscapePlan | null = null
  let renderer: THREE.WebGLRenderer | null = null
  let scene: THREE.Scene | null = null
  let camera: THREE.OrthographicCamera | null = null
  let canvas: HTMLCanvasElement | null = null
  let rafId: number | null = null
  let lastTimestamp: number | null = null
  let frameCount = 0
  let simulationTime = 0
  let listenerCount = 0
  let observerCount = 0
  let cssWidth = 1
  let cssHeight = 1
  let aspect = 1
  let pixelRatio = 1
  let lastEmit = -Infinity
  let quality: LandscapeQuality = options.initialQuality === 'high' ? 'high' : 'standard'
  let sun: THREE.DirectionalLight | null = null
  const cleanups: (() => void)[] = []
  let resizeObserver: ResizeObserver | null = null
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reducedMotion = mediaQuery.matches
  let orbitView: OrbitView = Object.freeze({ yawDeg: cameraConfig.yawDeg, pitchDeg: cameraConfig.pitchDeg, viewSize: cameraConfig.viewSize })
  const cameraTarget = new THREE.Vector3()
  let movement: LandscapeMovementState = createLandscapeMovement(PLAYER_START)
  let playerY = PLAYER_START.y
  let playerYaw = Math.atan2(LANDSCAPE_TEMPLE.x - PLAYER_START.x, LANDSCAPE_TEMPLE.z - PLAYER_START.z)
  let gaitPhase = 0
  let gaitIntensity = 0
  let blocked: LandscapeBlockReason = 'none'
  let atBoundary = false
  let lastInput: LandscapeLastInput = 'idle'
  let surfaceType: LandscapeSurfaceType | 'unavailable' = 'unavailable'
  const pressedKeys = new Set<string>()
  const heldAcrossSuspension = new Set<string>()
  let failClosed: ((error: unknown) => void) | null = null
  let gesture: PointerGesture | null = null
  let constructionElapsed = options.discovery?.elapsed ?? CONSTRUCTION_DURATION
  let constructionPlaying = false
  let constructionSnapshot = evaluateConstruction(constructionElapsed, options.discovery ? false : reducedMotion)
  let renderStats = { drawCalls: 0, triangles: 0, geometries: 0, textures: 0 }

  const interactionControl: CityInteractionLifecycle = Object.freeze({
    get state(): InteractionState {
      return disposed ? 'DISPOSED' : interactionState
    },
    suspend(): boolean {
      if (disposed || status !== 'mounted' || interactionState === 'DISPOSED') return false
      if (interactionState === 'SUSPENDED') return true
      interactionState = 'SUSPENDED'
      loopGeneration += 1
      if (rafId !== null) cancelAnimationFrame(rafId)
      rafId = null
      lastTimestamp = null
      cameraFollowHeld = true
      for (const code of pressedKeys) heldAcrossSuspension.add(code)
      pressedKeys.clear()
      const pointerId = gesture?.id
      gesture = null
      if (pointerId !== undefined) {
        try {
          if (canvas?.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId)
        } catch {
          // Synthetic pointers may not support capture release.
        }
      }
      movement = Object.freeze({ ...movement, destination: null, vx: 0, vz: 0, blockedSeconds: 0 })
      lastInput = 'idle'
      blocked = 'none'
      atBoundary = false
      emit(true)
      return !disposed
    },
    resume(): boolean {
      if (disposed || status !== 'mounted' || interactionState === 'DISPOSED') return false
      if (interactionState === 'ACTIVE') return true
      interactionState = 'ACTIVE'
      lastTimestamp = null
      pressedKeys.clear()
      gesture = null
      if (pendingReducedMotion) {
        pendingReducedMotion = false
        reducedMotion = mediaQuery.matches
        if (reducedMotion && constructionPlaying) {
          constructionElapsed = CONSTRUCTION_DURATION
          constructionPlaying = false
          syncConstruction()
        }
      }
      if (pendingResize) {
        pendingResize = false
        resize()
      }
      startLoop()
      emit(true)
      return !disposed
    },
    isSuspended(): boolean {
      return !disposed && interactionState === 'SUSPENDED'
    },
  })

  const app = container.closest<HTMLElement>('[data-landscape-app]')
  const snapshot = (): LandscapeSnapshot => {
    const cameraState = camera
    const ground = world && plan ? landscapeSurfaceAt(world.grid, plan, movement.x, movement.z, 0) : null
    const actualGround = ground?.y ?? playerY
    const templeGroups = world ? Object.keys(world.templeGroups) : []
    const templates = bundle
      ? [...bundle.environment.values()].map((template) => Object.freeze({ id: template.id, triangles: template.triangles }))
      : []
    const lod = world ? world.visibleGeometrySummary(orbitView.viewSize) : { lodCounts: [0, 0, 0], submittedTriangles: 0 }
    return Object.freeze({
      ...(options.discovery ? { landmark: Object.freeze({ lifecycle: options.discovery.lifecycle, saveState: options.discovery.saveState, enabled: options.discovery.enabled }) } : {}),
      status,
      interactionState: disposed ? 'DISPOSED' : interactionState,
      simulationTime,
      quality,
      loading: Object.freeze({ loaded: loadedAssets, total: totalAssets, error: errorMessage, durationMs: loadDurationMs === null ? null : Number(loadDurationMs.toFixed(2)) }),
      canvasCount: container.querySelectorAll('canvas').length,
      rafActive: rafId !== null,
      listenerCount,
      observerCount,
      frameCount,
      reducedMotion,
      lastInput,
      player: Object.freeze({
        x: movement.x,
        y: playerY,
        z: movement.z,
        yaw: playerYaw,
        speed: Math.hypot(movement.vx, movement.vz),
        groundError: Math.abs(playerY - actualGround),
        surface: ground?.type ?? surfaceType,
        onSurface: Math.abs(playerY - actualGround) <= 1e-5,
        blocked,
        atBoundary,
        distanceToTemple: Math.hypot(movement.x - LANDSCAPE_TEMPLE.x, movement.z - LANDSCAPE_TEMPLE.z),
      }),
      destination: movement.destination ? Object.freeze({ x: movement.destination.x, z: movement.destination.z }) : null,
      construction: Object.freeze({
        playing: constructionPlaying,
        completed: constructionSnapshot.completed,
        elapsed: constructionSnapshot.elapsed,
        progress: constructionSnapshot.progress,
        stage: constructionSnapshot.stage,
        groups: constructionSnapshot.groups,
      }),
      camera: Object.freeze({
        yawDeg: orbitView.yawDeg,
        pitchDeg: orbitView.pitchDeg,
        viewSize: orbitView.viewSize,
        target: Object.freeze({ x: cameraTarget.x, y: cameraTarget.y, z: cameraTarget.z }),
        position: cameraState
          ? Object.freeze({ x: cameraState.position.x, y: cameraState.position.y, z: cameraState.position.z })
          : Object.freeze({ x: 0, y: 0, z: 0 }),
      }),
      render: Object.freeze({
        ...renderStats,
        pixelRatio,
        effectiveDpr: pixelRatio,
        shadowMapSize: SHADOW_MAP_SIZE,
        canvasCssWidth: cssWidth,
        canvasCssHeight: cssHeight,
        canvasWidth: canvas?.width ?? 0,
        canvasHeight: canvas?.height ?? 0,
      }),
      assets: Object.freeze({
        templeGroups: Object.freeze(templeGroups),
        environmentModels: bundle?.environment.size ?? 0,
        templates: Object.freeze(templates),
        bundleGeometries: status === 'mounted' && bundle ? bundle.geometries : 0,
        bundleMaterials: status === 'mounted' && bundle ? bundle.materials : 0,
        bundleTextures: status === 'mounted' && bundle ? bundle.textures : 0,
        runtimeBytes: RUNTIME_BYTES,
      }),
      scenery: Object.freeze({
        trees: world?.totals.trees ?? 0,
        shrubs: world?.totals.shrubs ?? 0,
        flowers: world?.totals.flowers ?? 0,
        grass: world?.totals.grass ?? 0,
        rocks: world?.totals.rocks ?? 0,
        lanterns: world?.totals.lanterns ?? 0,
        instances: world?.totals.instances ?? 0,
        lodCounts: Object.freeze(lod.lodCounts),
        submittedTriangles: lod.submittedTriangles,
      }),
      cameraPreset: Object.freeze({ yawDeg: cameraConfig.yawDeg, pitchDeg: cameraConfig.pitchDeg, viewSize: cameraConfig.viewSize }),
    })
  }

  const emit = (force = false): void => {
    const now = performance.now()
    if (!force && now - lastEmit < 100) return
    lastEmit = now
    const value = snapshot()
    app?.setAttribute('data-landscape-state', JSON.stringify(value))
    try {
      options.onState?.(value)
    } catch (error) {
      failClosed?.(error)
    }
  }

  const setStatusText = (): void => {
    const element = app?.querySelector<HTMLElement>('[data-landscape-status]')
    if (!element) return
    if (status === 'loading') element.textContent = `正在加载本地 GLB ${loadedAssets}/${totalAssets}…`
    else if (status === 'error') {
      element.textContent = `加载失败：${errorMessage ?? '未知错误'}`
      element.setAttribute('role', 'alert')
    } else if (status === 'disposed') element.textContent = '景观已卸载 · 画布、动画与资源已释放'
    else if (blocked !== 'none' && movement.destination === null) {
      const reason = blocked === 'water' ? '水岸' : blocked === 'boundary' ? '景区边界' : blocked === 'cliff' ? '陡坡' : '障碍物'
      element.textContent = `前方是${reason}，已取消本次目标`
    } else element.textContent = `可探索景观点 · ${snapshot().render.drawCalls} draws / ${snapshot().render.triangles} triangles`
  }

  const listen = (target: EventTarget, type: string, listener: EventListener, listenerOptions?: AddEventListenerOptions): void => {
    target.addEventListener(type, listener, listenerOptions)
    listenerCount += 1
    let active = true
    cleanups.push(() => {
      if (!active) return
      active = false
      target.removeEventListener(type, listener, listenerOptions)
      listenerCount = Math.max(0, listenerCount - 1)
    })
  }

  const applyCamera = (): void => {
    if (!camera) return
    const yaw = THREE.MathUtils.degToRad(orbitView.yawDeg)
    const pitch = THREE.MathUtils.degToRad(orbitView.pitchDeg)
    const halfWidth = orbitView.viewSize * aspect / 2
    const halfHeight = orbitView.viewSize / 2
    camera.left = -halfWidth
    camera.right = halfWidth
    camera.top = halfHeight
    camera.bottom = -halfHeight
    camera.position.set(
      cameraTarget.x + Math.sin(yaw) * Math.cos(pitch) * cameraConfig.distance,
      cameraTarget.y + Math.sin(pitch) * cameraConfig.distance,
      cameraTarget.z + Math.cos(yaw) * Math.cos(pitch) * cameraConfig.distance,
    )
    camera.up.set(0, 1, 0)
    camera.lookAt(cameraTarget)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
  }

  const followTarget = (): THREE.Vector3 => new THREE.Vector3(
    -1.3 + (movement.x - 0.8) * cameraConfig.followWeight,
    5.0 + clamp(playerY - 1.8, -1, 2.5) * 0.08,
    -3.3 + (movement.z - 1.2) * cameraConfig.followWeight,
  )

  const resize = (): void => {
    if (disposed || !renderer || !canvas || !camera) return
    if (interactionState === 'SUSPENDED') {
      pendingResize = true
      return
    }
    const rect = canvas.getBoundingClientRect()
    cssWidth = Math.max(1, Math.round(rect.width))
    cssHeight = Math.max(1, Math.round(rect.height))
    aspect = cssWidth / cssHeight
    pixelRatio = Math.min(window.devicePixelRatio || 1, quality === 'high' ? 2 : 1.5)
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(cssWidth, cssHeight, false)
    applyCamera()
  }

  const syncConstruction = (): void => {
    if (!world) return
    constructionSnapshot = evaluateConstruction(constructionElapsed, options.discovery ? false : reducedMotion)
    for (const pose of constructionSnapshot.groups) {
      const group = world.templeGroups[pose.name]
      group.visible = pose.visible
      group.position.y = pose.offsetY
      group.scale.setScalar(pose.scale)
    }
  }

  const updatePlayer = (dt: number): void => {
    if (!world || !plan) return
    const step = stepLandscapeMovement(movement, pressedKeys, orbitView.yawDeg, dt, world.grid, plan, MAX_MOVE_SPEED)
    movement = step.state
    blocked = step.blocked
    atBoundary = step.atBoundary
    const sample = landscapeSurfaceAt(world.grid, plan, movement.x, movement.z, 0)
    playerY = sample.y
    surfaceType = sample.type
    world.traveler.root.position.set(movement.x, playerY, movement.z)
    const speed = Math.hypot(movement.vx, movement.vz)
    if (speed > 0.08) {
      const targetYaw = Math.atan2(movement.vx, movement.vz)
      const turn = reducedMotion ? 1 : 1 - Math.exp(-dt * 12)
      playerYaw = normalizeAngle(playerYaw + normalizeAngle(targetYaw - playerYaw) * turn)
    }
    world.traveler.root.rotation.y = playerYaw
    const targetGait = Math.min(1, speed / MAX_MOVE_SPEED)
    const gaitResponse = reducedMotion ? 1 : 1 - Math.exp(-dt * 10)
    gaitIntensity += (targetGait - gaitIntensity) * gaitResponse
    gaitPhase += speed * dt * 3.15
    world.traveler.applyGait(gaitPhase, gaitIntensity, simulationTime, reducedMotion)
    const desired = followTarget()
    if (!cameraFollowHeld) {
      if (reducedMotion) cameraTarget.copy(desired)
      else cameraTarget.lerp(desired, 1 - Math.exp(-dt * 6))
    }
    applyCamera()
  }

  const updateConstruction = (dt: number): void => {
    if (options.discovery) {
      const distance = Math.hypot(movement.x - LANDSCAPE_TEMPLE.x, movement.z - LANDSCAPE_TEMPLE.z)
      const changed = options.discovery.step(distance, dt, reducedMotion)
      constructionElapsed = options.discovery.elapsed
      constructionPlaying = options.discovery.lifecycle.revealState === 'REVEALING'
      if (changed || constructionPlaying) syncConstruction()
      if (changed) emit(true)
      return
    }
    if (!constructionPlaying) return
    if (reducedMotion) {
      constructionElapsed = CONSTRUCTION_DURATION
      constructionPlaying = false
    } else {
      constructionElapsed = advanceConstruction(constructionElapsed, dt, false)
      if (constructionElapsed >= CONSTRUCTION_DURATION) constructionPlaying = false
    }
    syncConstruction()
  }

  const renderFrame = (timestamp: number, generation: number): void => {
    if (generation !== loopGeneration || interactionState !== 'ACTIVE' || disposed || !renderer || !scene || !camera || !world) return
    const dt = lastTimestamp === null ? 0 : Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000))
    lastTimestamp = timestamp
    simulationTime += dt
    updatePlayer(dt)
    updateConstruction(dt)
    world.updateVisuals(simulationTime, dt, orbitView.viewSize, Object.freeze({
      playerX: movement.x,
      playerZ: movement.z,
      targetX: cameraTarget.x,
      targetY: cameraTarget.y,
      targetZ: cameraTarget.z,
      yawDeg: orbitView.yawDeg,
      pitchDeg: orbitView.pitchDeg,
      viewSize: orbitView.viewSize,
      aspect,
      viewportHeight: cssHeight,
      effectiveDpr: pixelRatio,
      quality,
    }))
    renderer.render(scene, camera)
    renderStats = {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    }
    frameCount += 1
    emit(false)
    // onState may restart the loop synchronously. Only its current generation owns rafId.
    if (generation !== loopGeneration) return
    setStatusText()
    if (!disposed && interactionState === 'ACTIVE' && !document.hidden) {
      rafId = requestAnimationFrame((time) => renderFrame(time, generation))
    }
    else rafId = null
  }

  const startLoop = (): void => {
    if (disposed || interactionState !== 'ACTIVE' || rafId !== null || document.hidden) return
    lastTimestamp = null
    loopGeneration += 1
    const generation = loopGeneration
    rafId = requestAnimationFrame((time) => renderFrame(time, generation))
  }

  const clearTransientInput = (): void => {
    pressedKeys.clear()
    const pointerId = gesture?.id
    gesture = null
    if (pointerId !== undefined) {
      try {
        if (canvas?.hasPointerCapture(pointerId)) canvas.releasePointerCapture(pointerId)
      } catch {
        // Synthetic pointers may not support capture release.
      }
    }
    movement = Object.freeze({ ...movement, destination: null, vx: 0, vz: 0, blockedSeconds: 0 })
  }

  const handleClick = (clientX: number, clientY: number): void => {
    if (interactionState !== 'ACTIVE' || !camera || !canvas || !world || !plan) return
    const rect = canvas.getBoundingClientRect()
    const pointer = new THREE.Vector2((clientX - rect.left) / rect.width * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1)
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(pointer, camera)
    const hits = raycaster.intersectObjects([...world.pickTargets], false)
    const templeHits = raycaster.intersectObject(world.temple, true)
    const hit = hits[0]
    if (!hit) return
    if (templeHits[0] && templeHits[0].distance <= hit.distance + 0.05) {
      lastInput = 'blocked-obstacle'
      blocked = 'temple'
      movement = Object.freeze({ ...movement, destination: null, vx: 0, vz: 0, blockedSeconds: 0 })
      emit(true)
      return
    }
    const sample = landscapeSurfaceAt(world.grid, plan, hit.point.x, hit.point.z, 0)
    const valid = hit.object === world.bridgeDeck ? Object.freeze({ ...sample, type: 'bridge' as const, walkable: true }) : sample
    if (!valid.walkable) {
      const reason = boundReason(valid.type)
      movement = Object.freeze({ ...movement, destination: null, vx: 0, vz: 0, blockedSeconds: 0 })
      blocked = reason
      lastInput = reason === 'water' ? 'blocked-water' : reason === 'boundary' ? 'blocked-boundary' : 'blocked-obstacle'
      emit(true)
      return
    }
    movement = Object.freeze({ ...movement, destination: Object.freeze({ x: hit.point.x, z: hit.point.z }) })
    cameraFollowHeld = false
    lastInput = 'click'
    blocked = 'none'
    emit(true)
  }

  const setupRuntime = (loadedBundle: LandscapeAssetBundle): void => {
    if (disposed) {
      loadedBundle.dispose()
      return
    }
    bundle = loadedBundle
    const grid = createLandscapeGrid(LANDSCAPE_SEED)
    plan = createLandscapePlan(grid, LANDSCAPE_SEED)
    world = buildLandscapeWorld(loadedBundle, plan)
    scene = new THREE.Scene()
    scene.background = new THREE.Color('#c4e3e8')
    scene.fog = new THREE.Fog('#c4e3e8', 78, 172)
    scene.add(world.root)
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.04
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.info.autoReset = true
    canvas = renderer.domElement
    canvas.className = 'landscape-canvas'
    canvas.tabIndex = 0
    canvas.setAttribute('aria-label', '可探索的治愈系微缩山水沙盘：拖动旋转，滚轮缩放，点击地面或使用 WASD 移动')
    container.append(canvas)
    scene.add(new THREE.HemisphereLight('#fff6e5', '#688568', 1.56))
    sun = new THREE.DirectionalLight('#ffe0b2', 2.52)
    sun.position.set(-25, 31, 18)
    sun.target.position.set(0, 0, 0)
    sun.castShadow = true
    sun.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE)
    sun.shadow.camera.left = -34
    sun.shadow.camera.right = 34
    sun.shadow.camera.top = 34
    sun.shadow.camera.bottom = -34
    sun.shadow.camera.near = 1
    sun.shadow.camera.far = 95
    sun.shadow.bias = -0.00032
    sun.shadow.normalBias = 0.026
    sun.shadow.radius = quality === 'high' ? 3.2 : 2.4
    sun.shadow.camera.updateProjectionMatrix()
    scene.add(sun, sun.target)
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 180)
    camera.name = 'landscape-orthographic-camera'
    cameraTarget.copy(followTarget())
    applyCamera()
    syncConstruction()
    resize()

    listen(canvas, 'pointerdown', (event) => {
      const pointer = event as PointerEvent
      if (pointer.button !== 0 || disposed || interactionState !== 'ACTIVE') return
      canvas?.focus({ preventScroll: true })
      gesture = { id: pointer.pointerId, startX: pointer.clientX, startY: pointer.clientY, lastX: pointer.clientX, lastY: pointer.clientY, dragged: false }
      try {
        canvas?.setPointerCapture(pointer.pointerId)
      } catch {
        // Synthetic pointers may not support capture.
      }
    })
    listen(canvas, 'pointermove', (event) => {
      const pointer = event as PointerEvent
      if (interactionState !== 'ACTIVE' || !gesture || gesture.id !== pointer.pointerId) return
      const dx = pointer.clientX - gesture.lastX
      const dy = pointer.clientY - gesture.lastY
      gesture.lastX = pointer.clientX
      gesture.lastY = pointer.clientY
      if (!gesture.dragged && Math.hypot(pointer.clientX - gesture.startX, pointer.clientY - gesture.startY) >= 5) gesture.dragged = true
      if (!gesture.dragged) return
      orbitView = Object.freeze({
        yawDeg: ((orbitView.yawDeg - dx * 0.18 + 180) % 360 + 360) % 360 - 180,
        pitchDeg: clamp(orbitView.pitchDeg + dy * 0.12, cameraConfig.minPitchDeg, cameraConfig.maxPitchDeg),
        viewSize: orbitView.viewSize,
      })
      lastInput = 'drag'
      applyCamera()
      world?.refreshVisibility(orbitView.viewSize)
      emit(true)
    })
    const endPointer = (event: Event, cancelled: boolean) => {
      const pointer = event as PointerEvent
      const completed = gesture
      if (!completed || completed.id !== pointer.pointerId) return
      gesture = null
      try {
        if (canvas?.hasPointerCapture(pointer.pointerId)) canvas.releasePointerCapture(pointer.pointerId)
      } catch {
        // Ignore synthetic capture release failures.
      }
      if (cancelled || completed.dragged) return
      if (Math.hypot(pointer.clientX - completed.startX, pointer.clientY - completed.startY) <= 5) handleClick(pointer.clientX, pointer.clientY)
    }
    listen(canvas, 'pointerup', (event) => endPointer(event, false))
    listen(canvas, 'pointercancel', (event) => endPointer(event, true))
    listen(canvas, 'wheel', (event) => {
      const wheel = event as WheelEvent
      if (interactionState !== 'ACTIVE') return
      wheel.preventDefault()
      orbitView = Object.freeze({
        ...orbitView,
        viewSize: clamp(orbitView.viewSize * Math.exp(wheel.deltaY * 0.001), cameraConfig.minViewSize, cameraConfig.maxViewSize),
      })
      lastInput = 'wheel'
      applyCamera()
      world?.refreshVisibility(orbitView.viewSize)
      emit(true)
    }, { passive: false })
    listen(window, 'keydown', (event) => {
      const keyboard = event as KeyboardEvent
      if (interactionState === 'SUSPENDED') {
        if (MOVEMENT_KEY_CODES.includes(keyboard.code)) heldAcrossSuspension.add(keyboard.code)
        return
      }
      if (interactionState !== 'ACTIVE' || heldAcrossSuspension.has(keyboard.code)) return
      if (!MOVEMENT_KEY_CODES.includes(keyboard.code)) return
      if (keyboard.ctrlKey || keyboard.metaKey || keyboard.altKey) return
      keyboard.preventDefault()
      pressedKeys.add(keyboard.code)
      if (movement.destination) movement = Object.freeze({ ...movement, destination: null })
      cameraFollowHeld = false
      lastInput = 'keyboard'
    })
    listen(window, 'keyup', (event) => {
      const code = (event as KeyboardEvent).code
      pressedKeys.delete(code)
      heldAcrossSuspension.delete(code)
    })
    listen(window, 'blur', clearTransientInput)
    listen(window, 'resize', resize)
    listen(document, 'visibilitychange', () => {
      if (document.hidden) {
        clearTransientInput()
        if (rafId !== null) cancelAnimationFrame(rafId)
        rafId = null
        lastTimestamp = null
      } else {
        clearTransientInput()
        resize()
        startLoop()
      }
    })
    listen(mediaQuery, 'change', () => {
      if (interactionState === 'SUSPENDED') {
        pendingReducedMotion = true
        return
      }
      reducedMotion = mediaQuery.matches
      if (!options.discovery && reducedMotion && constructionPlaying) {
        constructionElapsed = CONSTRUCTION_DURATION
        constructionPlaying = false
        syncConstruction()
      }
    })
    resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    observerCount = 1

    const initial = landscapeSurfaceAt(world.grid, plan, movement.x, movement.z, 0)
    playerY = initial.y
    surfaceType = initial.type
    world.traveler.root.position.set(movement.x, playerY, movement.z)
    world.root.updateMatrixWorld(true)
    renderer.render(scene, camera)
    renderStats = {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    }
    frameCount = 1
    status = 'mounted'
    loadDurationMs = performance.now() - loadStartedAt
    emit(true)
    setStatusText()
    startLoop()
  }

  const bootstrap = async (): Promise<void> => {
    try {
      const loaded = await loadLandscapeAssets((count) => {
        loadedAssets = count
        emit(true)
        setStatusText()
      }, () => disposed)
      if (disposed) {
        loaded.dispose()
        return
      }
      setupRuntime(loaded)
    } catch (error) {
      if (disposed || (error instanceof DOMException && error.name === 'AbortError')) return
      failClosed?.(error)
    }
  }

  const dispose = (): void => {
    if (disposed) return
    options.discovery?.dispose()
    disposed = true
    interactionState = 'DISPOSED'
    loopGeneration += 1
    if (rafId !== null) cancelAnimationFrame(rafId)
    rafId = null
    resizeObserver?.disconnect()
    resizeObserver = null
    observerCount = 0
    for (const cleanup of cleanups.splice(0)) cleanup()
    listenerCount = 0
    world?.dispose()
    world = null
    bundle?.dispose()
    bundle = null
    if (renderer) {
      renderer.dispose()
      renderer.forceContextLoss()
      renderer = null
    }
    canvas?.remove()
    canvas = null
    scene?.clear()
    scene = null
    camera = null
    renderStats = { drawCalls: 0, triangles: 0, geometries: 0, textures: 0 }
    status = 'disposed'
    emit(true)
    setStatusText()
  }

  failClosed = (error: unknown): void => {
    if (disposed) return
    errorMessage = error instanceof Error ? error.message : String(error)
    dispose()
    status = 'error'
    app?.setAttribute('data-landscape-state', JSON.stringify(snapshot()))
    setStatusText()
  }

  emit(true)
  setStatusText()
  void bootstrap()

  return {
    getSnapshot: snapshot,
    get interaction(): CityInteractionLifecycle | undefined {
      return status === 'mounted' && !disposed ? interactionControl : undefined
    },
    previewConstruction(): void {
      if (options.discovery) return
      if (disposed || status !== 'mounted' || interactionState !== 'ACTIVE') return
      lastInput = 'construction'
      if (reducedMotion) {
        constructionElapsed = CONSTRUCTION_DURATION
        constructionPlaying = false
      } else {
        constructionElapsed = 0
        constructionPlaying = true
      }
      syncConstruction()
      emit(true)
    },
    resetView(): void {
      if (disposed || status !== 'mounted' || interactionState !== 'ACTIVE') return
      cameraFollowHeld = false
      orbitView = Object.freeze({ yawDeg: cameraConfig.yawDeg, pitchDeg: cameraConfig.pitchDeg, viewSize: cameraConfig.viewSize })
      lastInput = 'reset'
      const desired = followTarget()
      cameraTarget.copy(desired)
      applyCamera()
      world?.refreshVisibility(orbitView.viewSize)
      emit(true)
    },
    setQuality(nextQuality: LandscapeQuality): void {
      if (disposed || status !== 'mounted' || interactionState !== 'ACTIVE' || nextQuality === quality) return
      quality = nextQuality
      if (sun) sun.shadow.radius = quality === 'high' ? 3.2 : 2.4
      resize()
      world?.refreshVisibility(orbitView.viewSize)
      lastInput = 'quality'
      emit(true)
    },
    dispose,
  }
}

export function landscapeKeyboardAxes(pressed: Iterable<string>) {
  return keyboardAxes(pressed)
}

export const LANDSCAPE_CAMERA_PRESET = Object.freeze({ yawDeg: CAMERA.yawDeg, pitchDeg: CAMERA.pitchDeg, viewSize: CAMERA.viewSize })
export const LANDSCAPE_RUNTIME_BYTES = RUNTIME_BYTES
export const LANDSCAPE_BRIDGE_CENTER = LANDSCAPE_BRIDGE
export const LANDSCAPE_MAX_SPEED = MAX_MOVE_SPEED
export const LANDSCAPE_BUILTIN_LOD = selectLandscapeLod
