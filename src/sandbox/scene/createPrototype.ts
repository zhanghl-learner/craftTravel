import * as THREE from 'three'
import {
  MOVEMENT_KEY_CODES,
  clampToWalkArea,
  createMovementState,
  setClickDestination,
  stepPlayer,
  type PlayerMovementState,
} from '../interaction/movement'
import {
  DEFAULT_ORBIT_VIEW,
  computeCameraState,
  followCameraTarget,
  rotateOrbit,
  zoomOrbit,
  type OrbitView,
} from './camera'
import {
  CONSTRUCTION_DURATION,
  advanceConstruction,
  evaluateConstruction,
  type ConstructionGroupName,
  type GroupConstructionPose,
} from './construction'
import { buildEntrancePlaza, buildEnvironment, buildPath, buildTerrain, buildTemplePlaza } from './environment'
import { SANDBOX_PALETTE as P } from './palette'
import { createSandboxTextures } from './proceduralTextures'
import { ResourceBag } from './resources'
import { createTemple } from './temple'
import {
  PLAYER_START,
  SANDBOX_SEED,
  TEMPLE_SITE,
  WALK_BOUNDS,
  createScatterPlan,
  createTerrainGrid,
  sampleWalkableHeight,
} from './terrain'
import { createTraveler } from './traveler'

export type SandboxPrototypeStatus = 'mounted' | 'disposed'
export type SandboxLastInput =
  | 'idle'
  | 'keyboard'
  | 'click'
  | 'blocked-building'
  | 'drag'
  | 'wheel'
  | 'reset'
  | 'construction'

export interface SandboxSnapshot {
  readonly status: SandboxPrototypeStatus
  readonly canvasCount: number
  readonly rafActive: boolean
  readonly listenerCount: number
  readonly observerCount: number
  readonly frameCount: number
  readonly reducedMotion: boolean
  readonly lastInput: SandboxLastInput
  readonly player: {
    readonly x: number
    readonly y: number
    readonly z: number
    readonly yaw: number
    readonly speed: number
    readonly groundError: number
    readonly onTerrain: boolean
    readonly distanceToTemple: number
    readonly insideTemple: boolean
    readonly blockedByTemple: boolean
    readonly atBoundary: boolean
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
    readonly shadowMapSize: number
    readonly canvasCssWidth: number
    readonly canvasCssHeight: number
    readonly canvasWidth: number
    readonly canvasHeight: number
  }
  readonly art: {
    readonly treeKinds: readonly string[]
    readonly broadleaf: number
    readonly pine: number
    readonly ornamental: number
    readonly shrubs: number
    readonly rocks: number
    readonly lanterns: number
    readonly flowers: number
    readonly grassTufts: number
  }
}

export interface SandboxPrototypeOptions {
  readonly onState?: (snapshot: SandboxSnapshot) => void
}

export interface SandboxPrototypeHandle {
  readonly status: SandboxPrototypeStatus
  getSnapshot(): SandboxSnapshot
  previewConstruction(): void
  resetView(): void
  dispose(): void
}

interface PointerGesture {
  readonly id: number
  readonly startX: number
  readonly startY: number
  lastX: number
  lastY: number
  dragged: boolean
}

interface ListenerCleanup {
  readonly remove: () => void
}

const MAX_MOVE_SPEED = 4.8
const SHADOW_MAP_SIZE = 2048

function normalizeAngle(value: number): number {
  let angle = ((value + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI
  if (angle === -Math.PI) angle = Math.PI
  return angle
}

function isVisiblyOwned(object: THREE.Object3D): boolean {
  for (let current: THREE.Object3D | null = object; current; current = current.parent) {
    if (!current.visible) return false
  }
  return true
}

export function mountPrototype(
  container: HTMLElement,
  options: SandboxPrototypeOptions = {},
): SandboxPrototypeHandle {
  if (!(container instanceof HTMLElement)) throw new Error('Sandbox prototype requires an HTMLElement container')
  if (container.querySelector('canvas')) throw new Error('Sandbox prototype container already contains a canvas')

  const bag = new ResourceBag()
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(P.sky)

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.06
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const canvas = renderer.domElement
  canvas.className = 'sandbox-canvas'
  canvas.tabIndex = 0
  canvas.setAttribute('aria-label', '可探索微缩沙盘画布：拖动旋转，滚轮缩放，点击地面或使用 WASD 与方向键移动')
  container.appendChild(canvas)

  const grid = createTerrainGrid(SANDBOX_SEED)
  const scatter = createScatterPlan(SANDBOX_SEED, grid)
  const artSummary = Object.freeze({
    treeKinds: Object.freeze([...new Set(scatter.trees.map((item) => item.kind))].sort()),
    broadleaf: scatter.trees.filter((item) => item.kind === 'broadleaf').length,
    pine: scatter.trees.filter((item) => item.kind === 'pine').length,
    ornamental: scatter.trees.filter((item) => item.kind === 'ornamental').length,
    shrubs: scatter.shrubs.length,
    rocks: scatter.rocks.length,
    lanterns: scatter.lanterns.length,
    flowers: scatter.flowers.length,
    grassTufts: scatter.grassTufts.length,
  })
  const textures = createSandboxTextures(bag)
  const terrain = buildTerrain(grid, bag, textures.grass)
  const path = buildPath(grid, bag, textures.paver)
  const plaza = buildTemplePlaza(bag, textures.plaza, textures.stone)
  const entrancePlaza = buildEntrancePlaza(bag, textures.plaza, textures.stone)
  const environment = buildEnvironment(scatter, bag)
  const temple = createTemple(bag, {
    stone: textures.stone,
    roofTile: textures.roofTile,
    wood: textures.wood,
  })
  const traveler = createTraveler(bag)
  scene.add(terrain, plaza, entrancePlaza, path, environment, temple.root, traveler.root)

  const hemisphere = new THREE.HemisphereLight(P.hemiSky, P.hemiGround, 1.46)
  hemisphere.name = 'sandbox-hemisphere-light'
  const sun = new THREE.DirectionalLight(P.sun, 2.52)
  sun.name = 'sandbox-sun-light'
  sun.position.set(-20, 31, 18)
  sun.target.position.set(0, 0.8, -3)
  sun.castShadow = true
  sun.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE)
  sun.shadow.camera.left = -29
  sun.shadow.camera.right = 29
  sun.shadow.camera.top = 29
  sun.shadow.camera.bottom = -29
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 90
  sun.shadow.bias = -0.00035
  sun.shadow.normalBias = 0.028
  sun.shadow.radius = 2.2
  sun.shadow.camera.updateProjectionMatrix()
  scene.add(hemisphere, sun, sun.target)

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 180)
  camera.name = 'sandbox-orthographic-camera'
  const cameraTarget = new THREE.Vector3()
  let orbitView: OrbitView = { ...DEFAULT_ORBIT_VIEW }
  let cssWidth = 1
  let cssHeight = 1
  let aspect = 1
  let pixelRatio = 1

  const initialGround = sampleWalkableHeight(grid, PLAYER_START.x, PLAYER_START.z)
  let movement: PlayerMovementState = createMovementState(PLAYER_START)
  let playerY = initialGround
  let playerYaw = Math.atan2(TEMPLE_SITE.x - PLAYER_START.x, TEMPLE_SITE.z - PLAYER_START.z)
  let gaitPhase = 0
  let gaitIntensity = 0
  let blockedByTemple = false
  let atBoundary = false
  let lastInput: SandboxLastInput = 'idle'
  const pressedKeys = new Set<string>()
  let gesture: PointerGesture | null = null

  let constructionElapsed = CONSTRUCTION_DURATION
  let constructionPlaying = false
  let constructionSnapshot = evaluateConstruction(constructionElapsed)
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reducedMotion = mediaQuery.matches
  let simulationTime = 0

  let disposed = false
  let rafId: number | null = null
  let lastTimestamp: number | null = null
  let frameCount = 0
  let lastEmitTimestamp = -Infinity
  let listenerCount = 0
  let observerCount = 0
  const cleanups: ListenerCleanup[] = []
  let lastRender = {
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
  }

  const listen = (
    target: EventTarget,
    type: string,
    listener: EventListener,
    listenerOptions?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, listener, listenerOptions)
    listenerCount += 1
    let active = true
    cleanups.push({
      remove() {
        if (!active) return
        active = false
        target.removeEventListener(type, listener, listenerOptions)
        listenerCount = Math.max(0, listenerCount - 1)
      },
    })
  }

  const syncConstruction = () => {
    constructionSnapshot = evaluateConstruction(constructionElapsed, reducedMotion)
    for (const pose of constructionSnapshot.groups) {
      const group = temple.groups[pose.name]
      group.visible = pose.visible
      group.position.y = pose.offsetY
      group.scale.setScalar(pose.scale)
    }
  }

  const desiredCameraTarget = () => followCameraTarget({ x: movement.x, y: playerY, z: movement.z })

  const applyCamera = () => {
    const state = computeCameraState(orbitView, aspect, {
      x: cameraTarget.x,
      y: cameraTarget.y,
      z: cameraTarget.z,
    })
    camera.left = -state.halfWidth
    camera.right = state.halfWidth
    camera.top = state.halfHeight
    camera.bottom = -state.halfHeight
    camera.position.set(state.position.x, state.position.y, state.position.z)
    camera.up.set(0, 1, 0)
    camera.lookAt(state.target.x, state.target.y, state.target.z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
  }

  const resize = () => {
    if (disposed) return
    const rect = canvas.getBoundingClientRect()
    cssWidth = Math.max(1, Math.round(rect.width))
    cssHeight = Math.max(1, Math.round(rect.height))
    aspect = cssWidth / cssHeight
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2)
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(cssWidth, cssHeight, false)
    applyCamera()
  }

  const clearTransientInput = () => {
    pressedKeys.clear()
    gesture = null
  }

  const isEditableTarget = (target: EventTarget | null) => {
    return target instanceof HTMLElement && (
      target instanceof HTMLInputElement
      || target instanceof HTMLTextAreaElement
      || target instanceof HTMLSelectElement
      || target.isContentEditable
    )
  }

  const handleGroundClick = (clientX: number, clientY: number) => {
    applyCamera()
    const rect = canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const pointer = new THREE.Vector2(
      (clientX - rect.left) / rect.width * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    )
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(pointer, camera)
    const terrainHits = raycaster.intersectObject(terrain, false)
    const templeHits = raycaster.intersectObject(temple.root, true)
      .filter((hit) => isVisiblyOwned(hit.object))
    const terrainHit = terrainHits[0]
    const templeHit = templeHits[0]
    if (templeHit && (!terrainHit || templeHit.distance <= terrainHit.distance + 0.12)) {
      lastInput = 'blocked-building'
      return
    }
    if (!terrainHit) return
    const clamped = clampToWalkArea({ x: terrainHit.point.x, z: terrainHit.point.z }, WALK_BOUNDS).point
    movement = setClickDestination(movement, clamped, WALK_BOUNDS)
    lastInput = 'click'
  }

  listen(canvas, 'pointerdown', (event) => {
    const pointerEvent = event as PointerEvent
    if (pointerEvent.button !== 0 || disposed) return
    canvas.focus({ preventScroll: true })
    gesture = {
      id: pointerEvent.pointerId,
      startX: pointerEvent.clientX,
      startY: pointerEvent.clientY,
      lastX: pointerEvent.clientX,
      lastY: pointerEvent.clientY,
      dragged: false,
    }
    try {
      canvas.setPointerCapture(pointerEvent.pointerId)
    } catch {
      // Pointer capture can be unavailable for synthetic touch events; the gesture still works.
    }
  })

  listen(canvas, 'pointermove', (event) => {
    const pointerEvent = event as PointerEvent
    if (!gesture || gesture.id !== pointerEvent.pointerId) return
    const dx = pointerEvent.clientX - gesture.lastX
    const dy = pointerEvent.clientY - gesture.lastY
    gesture.lastX = pointerEvent.clientX
    gesture.lastY = pointerEvent.clientY
    if (!gesture.dragged && Math.hypot(pointerEvent.clientX - gesture.startX, pointerEvent.clientY - gesture.startY) >= 5) {
      gesture.dragged = true
    }
    if (!gesture.dragged) return
    orbitView = rotateOrbit(orbitView, dx, dy)
    lastInput = 'drag'
    applyCamera()
  })

  const finishPointer = (event: Event, cancelled: boolean) => {
    const pointerEvent = event as PointerEvent
    const completed = gesture
    if (!completed || completed.id !== pointerEvent.pointerId) return
    gesture = null
    try {
      if (canvas.hasPointerCapture(pointerEvent.pointerId)) canvas.releasePointerCapture(pointerEvent.pointerId)
    } catch {
      // Ignore capture release failures for cancelled/synthetic pointers.
    }
    if (cancelled || completed.dragged) return
    if (Math.hypot(pointerEvent.clientX - completed.startX, pointerEvent.clientY - completed.startY) <= 5) {
      handleGroundClick(pointerEvent.clientX, pointerEvent.clientY)
    }
  }
  listen(canvas, 'pointerup', (event) => finishPointer(event, false))
  listen(canvas, 'pointercancel', (event) => finishPointer(event, true))

  listen(canvas, 'wheel', (event) => {
    const wheelEvent = event as WheelEvent
    wheelEvent.preventDefault()
    orbitView = zoomOrbit(orbitView, wheelEvent.deltaY)
    lastInput = 'wheel'
    applyCamera()
  }, { passive: false })

  listen(window, 'keydown', (event) => {
    const keyboardEvent = event as KeyboardEvent
    if (!MOVEMENT_KEY_CODES.includes(keyboardEvent.code)) return
    if (keyboardEvent.ctrlKey || keyboardEvent.metaKey || keyboardEvent.altKey || isEditableTarget(keyboardEvent.target)) return
    keyboardEvent.preventDefault()
    pressedKeys.add(keyboardEvent.code)
    if (movement.destination) movement = Object.freeze({ ...movement, destination: null })
    lastInput = 'keyboard'
  })

  listen(window, 'keyup', (event) => {
    pressedKeys.delete((event as KeyboardEvent).code)
  })

  const stopForHidden = () => {
    clearTransientInput()
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    lastTimestamp = null
  }

  listen(window, 'blur', () => clearTransientInput())
  listen(document, 'visibilitychange', () => {
    if (document.hidden) {
      stopForHidden()
    } else {
      clearTransientInput()
      resize()
      startLoop()
    }
  })
  listen(window, 'resize', resize)

  const handleReducedMotion = () => {
    reducedMotion = mediaQuery.matches
    if (reducedMotion && constructionPlaying) {
      constructionElapsed = CONSTRUCTION_DURATION
      constructionPlaying = false
      syncConstruction()
    }
  }
  listen(mediaQuery, 'change', handleReducedMotion)

  const resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(container)
  observerCount = 1
  cleanups.push({
    remove() {
      resizeObserver.disconnect()
      observerCount = 0
    },
  })

  const initialCameraTarget = desiredCameraTarget()
  cameraTarget.set(initialCameraTarget.x, initialCameraTarget.y, initialCameraTarget.z)
  applyCamera()
  syncConstruction()
  resize()

  const getSnapshot = (): SandboxSnapshot => {
    const cameraState = computeCameraState(orbitView, aspect, {
      x: cameraTarget.x,
      y: cameraTarget.y,
      z: cameraTarget.z,
    })
    const distanceToTemple = Math.hypot(movement.x - TEMPLE_SITE.x, movement.z - TEMPLE_SITE.z)
    const groundError = Math.abs(traveler.root.position.y - sampleWalkableHeight(grid, movement.x, movement.z))
    return Object.freeze({
      status: disposed ? 'disposed' : 'mounted',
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
        groundError,
        onTerrain: groundError <= 1e-5,
        distanceToTemple,
        insideTemple: distanceToTemple < TEMPLE_SITE.collisionRadius - 1e-4,
        blockedByTemple,
        atBoundary,
      }),
      destination: movement.destination
        ? Object.freeze({ x: movement.destination.x, z: movement.destination.z })
        : null,
      construction: Object.freeze({
        playing: constructionPlaying,
        completed: constructionSnapshot.completed,
        elapsed: constructionSnapshot.elapsed,
        progress: constructionSnapshot.progress,
        stage: constructionSnapshot.stage,
        groups: constructionSnapshot.groups,
      }),
      camera: Object.freeze({
        yawDeg: cameraState.yawDeg,
        pitchDeg: cameraState.pitchDeg,
        viewSize: cameraState.viewSize,
        target: cameraState.target,
        position: cameraState.position,
      }),
      render: Object.freeze({
        ...lastRender,
        pixelRatio,
        shadowMapSize: SHADOW_MAP_SIZE,
        canvasCssWidth: cssWidth,
        canvasCssHeight: cssHeight,
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
      }),
      art: artSummary,
    })
  }

  const emitState = (force = false) => {
    if (!options.onState) return
    const timestamp = performance.now()
    if (!force && timestamp - lastEmitTimestamp < 100) return
    lastEmitTimestamp = timestamp
    try {
      options.onState(getSnapshot())
    } catch {
      // Status rendering is observational and must not break the prototype loop.
    }
  }

  const update = (dt: number) => {
    simulationTime += dt
    const step = stepPlayer(movement, pressedKeys, orbitView.yawDeg, dt, {
      bounds: WALK_BOUNDS,
      obstacle: { x: TEMPLE_SITE.x, z: TEMPLE_SITE.z, radius: TEMPLE_SITE.collisionRadius },
      maxSpeed: MAX_MOVE_SPEED,
      reducedMotion,
    })
    movement = step.state
    blockedByTemple = step.blockedByTemple
    atBoundary = step.atBoundary
    playerY = sampleWalkableHeight(grid, movement.x, movement.z)
    traveler.root.position.set(movement.x, playerY, movement.z)
    const speed = Math.hypot(movement.vx, movement.vz)
    if (speed > 0.08) {
      const targetYaw = Math.atan2(movement.vx, movement.vz)
      const turn = reducedMotion ? 1 : 1 - Math.exp(-dt * 12)
      playerYaw = normalizeAngle(playerYaw + normalizeAngle(targetYaw - playerYaw) * turn)
    }
    traveler.root.rotation.y = playerYaw
    const targetGait = Math.min(1, speed / MAX_MOVE_SPEED)
    const gaitResponse = reducedMotion ? 1 : 1 - Math.exp(-dt * 10)
    gaitIntensity += (targetGait - gaitIntensity) * gaitResponse
    gaitPhase += speed * dt * 3.15
    traveler.applyGait(gaitPhase, gaitIntensity, simulationTime, reducedMotion)

    const desiredTarget = desiredCameraTarget()
    if (reducedMotion) {
      cameraTarget.set(desiredTarget.x, desiredTarget.y, desiredTarget.z)
    } else {
      const follow = 1 - Math.exp(-dt * 6)
      cameraTarget.lerp(new THREE.Vector3(desiredTarget.x, desiredTarget.y, desiredTarget.z), follow)
    }
    applyCamera()

    if (constructionPlaying) {
      if (reducedMotion) {
        constructionElapsed = CONSTRUCTION_DURATION
        constructionPlaying = false
        syncConstruction()
      } else {
        constructionElapsed = advanceConstruction(constructionElapsed, dt, false)
        if (constructionElapsed >= CONSTRUCTION_DURATION) constructionPlaying = false
        syncConstruction()
      }
    }
    if (frameCount === 0) emitState(true)
  }

  function renderFrame(timestamp: number) {
    if (disposed) return
    const dt = lastTimestamp === null ? 0 : Math.min(0.05, Math.max(0, (timestamp - lastTimestamp) / 1000))
    lastTimestamp = timestamp
    update(dt)
    renderer.render(scene, camera)
    lastRender = {
      drawCalls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      geometries: renderer.info.memory.geometries,
      textures: renderer.info.memory.textures,
    }
    frameCount += 1
    emitState(false)
    if (!disposed && !document.hidden) rafId = requestAnimationFrame(renderFrame)
    else rafId = null
  }

  function startLoop() {
    if (disposed || rafId !== null || document.hidden) return
    lastTimestamp = null
    rafId = requestAnimationFrame(renderFrame)
  }

  update(0)
  renderer.render(scene, camera)
  lastRender = {
    drawCalls: renderer.info.render.calls,
    triangles: renderer.info.render.triangles,
    geometries: renderer.info.memory.geometries,
    textures: renderer.info.memory.textures,
  }
  frameCount = 1
  startLoop()
  emitState(true)

  const previewConstruction = () => {
    if (disposed) return
    lastInput = 'construction'
    if (reducedMotion) {
      constructionElapsed = CONSTRUCTION_DURATION
      constructionPlaying = false
    } else {
      constructionElapsed = 0
      constructionPlaying = true
    }
    syncConstruction()
    emitState(true)
  }

  const resetView = () => {
    if (disposed) return
    orbitView = { ...DEFAULT_ORBIT_VIEW }
    const target = desiredCameraTarget()
    cameraTarget.set(target.x, target.y, target.z)
    lastInput = 'reset'
    applyCamera()
    emitState(true)
  }

  const dispose = () => {
    if (disposed) return
    disposed = true
    stopForHidden()
    for (let index = cleanups.length - 1; index >= 0; index--) cleanups[index].remove()
    cleanups.length = 0
    listenerCount = 0
    observerCount = 0
    scene.clear()
    bag.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
    emitState(true)
  }

  return Object.freeze({
    get status() {
      return disposed ? 'disposed' : 'mounted'
    },
    getSnapshot,
    previewConstruction,
    resetView,
    dispose,
  })
}
