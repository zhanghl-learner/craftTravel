import { publishHotspots } from '../hotspots/publisher.js'
// CraftTravel runtime orchestrator. City-specific paper composition lives under src/cities/.
import { BEIJING_CITY_ID, SUMMER_PALACE_ID, TEMPLE_OF_HEAVEN_ID } from '../cities/beijing/data.ts'
import { buildBeijingScene, createBeijingHarnessConfig } from '../cities/beijing/scene.js'
import { canOpenLandmark, resolveLandmarkHitId } from '../cities/beijing/landmarkInteraction.ts'
import { SUMMER_REVEAL_COMPLETE_AT, summerLayerProgress } from '../cities/beijing/summerUnfold.ts'
import { getCityDefinition } from '../cities/index.ts'
import { createLandmarkLifecycle, reduceLandmarkLifecycle } from '../landmarks/lifecycle.ts'
import { progressRepository } from '../progress/runtime.ts'
import { EventListenerScope } from '../runtime/eventListenerScope.ts'
import { createCityInteractionLifecycle } from '../runtime/cityInteractionLifecycle.ts'
import { nextProximityState, proximityProgress } from '../travel/proximity.ts'
import { createHarness } from './harness.js'

let sceneInstanceCount = 0
const cityDefinition = getCityDefinition(BEIJING_CITY_ID)
if (!cityDefinition) throw new Error(`Unknown CraftTravel city: ${BEIJING_CITY_ID}`)

const templeDefinition = cityDefinition.landmarks.find(({ id }) => id === TEMPLE_OF_HEAVEN_ID)
if (!templeDefinition) throw new Error(`Missing landmark: ${TEMPLE_OF_HEAVEN_ID}`)
const summerDefinition = cityDefinition.landmarks.find(({ id }) => id === SUMMER_PALACE_ID)
if (!summerDefinition) throw new Error(`Missing landmark: ${SUMMER_PALACE_ID}`)

export function mount({ container }) {
const instanceId = `beijing-${++sceneInstanceCount}`
const wasTempleBuilt = progressRepository.get().landmarks[templeDefinition.id]?.discovered === true
let templeLifecycle = createLandmarkLifecycle({
  landmarkId: templeDefinition.id,
  revealMechanism: templeDefinition.revealMechanism,
  presenceState: 'ACTIVE',
  discovered: wasTempleBuilt,
})

const H = createHarness(createBeijingHarnessConfig(cityDefinition))
container.appendChild(H.renderer.domElement)
const listenerScope = new EventListenerScope()
const cityScene = buildBeijingScene(H, cityDefinition)
const temple = cityScene.landmarks[templeDefinition.id]
if (!temple) throw new Error(`Beijing scene did not return landmark: ${templeDefinition.id}`)
const summer = cityScene.landmarks[summerDefinition.id]
if (!summer) throw new Error(`Beijing scene did not return landmark: ${summerDefinition.id}`)
const summerWasDiscovered = progressRepository.get().landmarks[SUMMER_PALACE_ID]?.discovered === true
const landmarkRuntimeById = {
  [TEMPLE_OF_HEAVEN_ID]: { definition: templeDefinition, get lifecycle() { return templeLifecycle }, set lifecycle(value) { templeLifecycle = value }, proximity: 'UNLOADED', elapsed: 0, scene: temple },
  [SUMMER_PALACE_ID]: { definition: summerDefinition, lifecycle: createLandmarkLifecycle({ landmarkId: SUMMER_PALACE_ID, revealMechanism: summerDefinition.revealMechanism, discovered: summerWasDiscovered }), proximity: 'UNLOADED', elapsed: 0, scene: summer },
}
const landmarkIds = new Set(Object.keys(landmarkRuntimeById))

const { THREE } = H
const TEMPLE = templeDefinition.scenePosition
const HERO_AT = cityScene.hero.start
const DROP_PLAN = temple.dropPlan
const SIGN_DROP = temple.signDrop
const landmarkHandles = temple.handles

H.setHero(cityScene.hero.handle, { stride: cityScene.hero.stride, step: 1.05, surface: () => 'paper' })

let proximityState = 'UNLOADED'
let destination = null
let lastStatusAt = -1
let lastReportedDistance = Math.hypot(HERO_AT.x - TEMPLE.x, HERO_AT.z - TEMPLE.z)
let lastReportedLandmarkId = TEMPLE_OF_HEAVEN_ID
let constructionElapsed = wasTempleBuilt ? 8 : 0
let constructionMessageStage = -1
let blockedFor = 0
let lastHeroX = HERO_AT.x
let lastHeroZ = HERO_AT.z

function legacyConstructionState() {
  if (templeLifecycle.revealState === 'REVEALING') return 'BUILDING'
  if (templeLifecycle.revealState === 'REVEALED') return 'BUILT'
  return 'UNBUILT'
}

function emitStatus(mode, distance, hint) {
  const now = performance.now()
  if (mode === 'WALKING' && now - lastStatusAt < 180) return
  lastStatusAt = now
  lastReportedDistance = distance
  window.dispatchEvent(new CustomEvent('crafttravel:status', { detail: { mode, distance, proximity: proximityState, hint } }))
}

function dropOffset(time, plan) {
  const local = time - plan.start
  if (local <= 0) return plan.height
  if (local < plan.duration) {
    const fall = local / plan.duration
    return plan.height * (1 - fall * fall)
  }
  const impact = local - plan.duration
  if (impact > 0.8) return 0
  return Math.abs(Math.sin(impact * Math.PI * 4.2)) * 0.58 * Math.exp(-impact * 4.2)
}

function insertOffset(time, plan) {
  const local = time - plan.start
  if (local <= 0) return plan.height
  if (local < plan.duration) {
    const fall = local / plan.duration
    return plan.height * (1 - fall * fall)
  }
  const impact = local - plan.duration
  if (impact > 0.7) return 0
  return -Math.sin(impact * Math.PI * 6) * 0.24 * Math.exp(-impact * 5)
}

function updateTempleDrop() {
  temple.tierHandles.forEach((handle, index) => {
    handle.group.position.y = handle.groundY + dropOffset(constructionElapsed, DROP_PLAN[index])
  })
  temple.sign.group.position.y = temple.sign.groundY + insertOffset(constructionElapsed, SIGN_DROP)
}

function updateSummerUnfold(elapsed) {
  summer.handles.forEach((handle, index) => {
    const stage = summer.stages[index]
    const eased = summerLayerProgress(elapsed, stage, summer.delays[index])
    handle.reset(eased)
    if (stage <= 1) handle.pivot.rotation.x = -Math.PI / 2 * eased
  })
}

function beginConstruction(distance) {
  const nextLifecycle = reduceLandmarkLifecycle(templeLifecycle, { type: 'DISCOVERY_TRIGGERED' })
  if (nextLifecycle === templeLifecycle) return
  templeLifecycle = nextLifecycle
  constructionElapsed = 0
  constructionMessageStage = 0
  emitStatus('ARRIVING', distance, '第一层纸构件正从上方落向地基圆环')
}

H.onStep((_time, dt) => {
  const api = window.__papercraft
  if (!api?.heroPos) return
  const dx = TEMPLE.x - api.heroPos.x
  const dz = TEMPLE.z - api.heroPos.z
  const distance = Math.hypot(dx, dz)
  const summerDistance = Math.hypot(summerDefinition.scenePosition.x - api.heroPos.x, summerDefinition.scenePosition.z - api.heroPos.z)
  const nearest = summerDistance < distance ? landmarkRuntimeById[SUMMER_PALACE_ID] : landmarkRuntimeById[TEMPLE_OF_HEAVEN_ID]
  const nearestDistance = nearest.definition.id === SUMMER_PALACE_ID ? summerDistance : distance
  for (const runtime of Object.values(landmarkRuntimeById)) {
    const d = runtime === landmarkRuntimeById[SUMMER_PALACE_ID] ? summerDistance : distance
    runtime.proximity = nextProximityState(runtime.proximity, d)
  }
  proximityState = nextProximityState(proximityState, distance)

  if (templeLifecycle.revealState === 'RESTING' && distance <= templeDefinition.discoveryRadius) beginConstruction(distance)

  if (templeLifecycle.revealState === 'REVEALING') {
    constructionElapsed += dt
    updateTempleDrop()
    const nextStage = constructionElapsed >= 4.25 ? 4 : constructionElapsed >= 3.3 ? 3 : constructionElapsed >= 2.2 ? 2 : constructionElapsed >= 1.15 ? 1 : 0
    if (nextStage !== constructionMessageStage) {
      constructionMessageStage = nextStage
      const hints = [
        '第一层纸构件正从上方落向地基圆环',
        '下层殿身落定，第二层正在下降',
        '第二层已经叠合，攒尖顶从上方落下',
        '三层殿体完成叠合，地标路牌正从空中插入地面',
        '祈年殿营建完成，地标已经永久留在地图上',
      ]
      emitStatus('ARRIVING', distance, hints[nextStage])
    }
    if (constructionElapsed >= 4.85) {
      templeLifecycle = reduceLandmarkLifecycle(templeLifecycle, { type: 'REVEAL_COMPLETED' })
      progressRepository.markLandmarkDiscovered(templeDefinition.id)
      emitStatus('EXPLORING', distance, '祈年殿营建完成，可点击建筑查看介绍')
    }
  }
  const summerRuntime = landmarkRuntimeById[SUMMER_PALACE_ID]
  if (summerRuntime.lifecycle.revealState === 'RESTING' && summerDistance <= summerDefinition.discoveryRadius) {
    summerRuntime.lifecycle = reduceLandmarkLifecycle(summerRuntime.lifecycle, { type: 'DISCOVERY_TRIGGERED' })
    summerRuntime.elapsed = 0
    emitStatus('ARRIVING', summerDistance, '颐和园的湖面纸层正在展开')
  }
  if (summerRuntime.lifecycle.revealState === 'REVEALING') {
    summerRuntime.elapsed += dt
    updateSummerUnfold(summerRuntime.elapsed)
    if (summerRuntime.elapsed >= SUMMER_REVEAL_COMPLETE_AT) {
      summerRuntime.lifecycle = reduceLandmarkLifecycle(summerRuntime.lifecycle, { type: 'REVEAL_COMPLETED' })
      progressRepository.markLandmarkDiscovered(SUMMER_PALACE_ID)
      emitStatus('EXPLORING', summerDistance, '颐和园纸艺景观已展开，可点击查看介绍')
    }
  }
  if (summerRuntime.lifecycle.revealState === 'REVEALED') updateSummerUnfold(SUMMER_REVEAL_COMPLETE_AT)

  if (destination) {
    const mx = destination.x - api.heroPos.x
    const mz = destination.z - api.heroPos.z
    const remaining = Math.hypot(mx, mz)
    const frameMovement = Math.hypot(api.heroPos.x - lastHeroX, api.heroPos.z - lastHeroZ)
    blockedFor = frameMovement < 0.002 ? blockedFor + dt : 0
    if (remaining < 0.45) {
      api.steer(null)
      destination = null
      blockedFor = 0
      emitStatus(nearestDistance <= nearest.definition.interactionRadius ? 'EXPLORING' : 'IDLE', nearestDistance, nearestDistance <= nearest.definition.interactionRadius ? `已到达${nearest.definition.name}，可点击景观查看介绍` : '已到达纸面目的地')
    } else if (blockedFor > 0.65) {
      api.steer(null)
      destination = null
      blockedFor = 0
      emitStatus('IDLE', distance, '已停在最近可达位置，点击其他纸面继续旅行')
    } else {
      api.steer(mx, mz)
      emitStatus('WALKING', nearestDistance, `正沿纸路前往${nearest.definition.name}`)
    }
  } else if (nearest.lifecycle.revealState !== 'REVEALING' && (Math.abs(nearestDistance - lastReportedDistance) > 0.35 || nearest.definition.id !== lastReportedLandmarkId)) {
    const hint = nearest.lifecycle.revealState === 'REVEALED'
      ? `${nearest.definition.name}已经展开，靠近后点击景观可查看介绍`
      : `靠近${nearest.definition.name}，观察纸艺景观展开`
    emitStatus('IDLE', nearestDistance, hint)
  }
  lastReportedLandmarkId = nearest.definition.id

  if (window.__craftTravel) {
    window.__craftTravel.distance = distance
    window.__craftTravel.proximity = proximityState
    window.__craftTravel.progress = proximityProgress(distance, 8, 22)
    window.__craftTravel.nearestLandmarkId = nearest.definition.id
    window.__craftTravel.landmarkDistances = { [TEMPLE_OF_HEAVEN_ID]: distance, [SUMMER_PALACE_ID]: summerDistance }
  }
  lastHeroX = api.heroPos.x
  lastHeroZ = api.heroPos.z
})

const interaction = createCityInteractionLifecycle(
  listenerScope.capture([window, document, H.renderer.domElement], () => H.start()),
  () => { destination = null; blockedFor = 0; pointerStart = null },
)
const papercraftDebug = window.__papercraft

cityScene.ambient.forEach((handle, index) => H.fold(handle, true, Math.min(index * 0.018, 0.45)))
if (templeLifecycle.revealState === 'REVEALED') {
  landmarkHandles.forEach((handle) => handle.reset(1))
  temple.tierHandles.forEach((handle) => { handle.group.position.y = handle.groundY })
  temple.sign.group.position.y = temple.sign.groundY
} else {
  temple.tierHandles.forEach((handle, index) => {
    handle.reset(1)
    handle.group.position.y = handle.groundY + DROP_PLAN[index].height
  })
  temple.sign.reset(1)
  temple.sign.group.position.y = temple.sign.groundY + SIGN_DROP.height
}
summer.handles.forEach((handle, index) => {
  handle.reset(summerWasDiscovered ? 1 : 0)
  if (summer.stages[index] <= 1) handle.pivot.rotation.x = summerWasDiscovered ? -Math.PI / 2 : 0
})

const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const hitPoint = new THREE.Vector3()
let pointerStart = null

listenerScope.add(H.renderer.domElement, 'pointerdown', (event) => {
  if (interaction?.state !== 'ACTIVE') return
  pointerStart = { x: event.clientX, y: event.clientY }
})

listenerScope.add(H.renderer.domElement, 'pointerup', (event) => {
  if (interaction?.state !== 'ACTIVE') return
  if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) return
  pointerStart = null
  const rect = H.renderer.domElement.getBoundingClientRect()
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
  raycaster.setFromCamera(pointer, H.camera)

  const landmarkHit = raycaster.intersectObjects(H.scene.children, true).map((hit) => {
    const id = resolveLandmarkHitId(hit.object, landmarkIds)
    return id ? landmarkRuntimeById[id] : null
  }).find(Boolean)
  if (landmarkHit) {
    const d = window.__craftTravel.landmarkDistances[landmarkHit.definition.id]
    if (canOpenLandmark(landmarkHit.definition, landmarkHit.lifecycle, d)) {
      window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: landmarkHit.definition.id } }))
      emitStatus('EXPLORING', d, `正在阅读${landmarkHit.definition.name}纸艺卡片`)
    } else {
      emitStatus('ARRIVING', d, d >= landmarkHit.definition.interactionRadius ? `靠近${landmarkHit.definition.name}后可查看介绍` : `${landmarkHit.definition.name}正在展开，请稍候片刻`)
    }
    return
  }

  if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
    const area = H.walkArea
    const footMargin = 0.72
    destination = {
      x: Math.max(area.x0 + footMargin, Math.min(area.x1 - footMargin, hitPoint.x)),
      z: Math.max(area.z0 + footMargin, Math.min(area.z1 - footMargin, hitPoint.z)),
    }
    blockedFor = 0
    emitStatus('WALKING', window.__craftTravel.distance, '旅行者正在纸面上步行')
  }
})

listenerScope.add(window, 'crafttravel:close-card', () => {
  const distance = window.__craftTravel.distance
  emitStatus(distance < 10 ? 'EXPLORING' : 'IDLE', distance, distance < 10 ? '继续探索天坛纸景' : '点击纸面继续旅行')
})
listenerScope.add(H.renderer.domElement, 'pointercancel', () => { pointerStart = null })
listenerScope.add(window, 'blur', () => { pointerStart = null })
listenerScope.add(document, 'visibilitychange', () => { if (document.hidden) pointerStart = null })

const debugSurface = {
  ready: true,
  sceneMode: 'CITY_LOCAL',
  sceneInstanceId: instanceId,
  cityId: cityDefinition.id,
  landmarkId: templeDefinition.id,
  progressVersion: progressRepository.get().version,
  progressSource: progressRepository.source,
  distance: Math.hypot(HERO_AT.x - TEMPLE.x, HERO_AT.z - TEMPLE.z),
  landmarkDistances: {
    [TEMPLE_OF_HEAVEN_ID]: Math.hypot(HERO_AT.x - TEMPLE.x, HERO_AT.z - TEMPLE.z),
    [SUMMER_PALACE_ID]: Math.hypot(HERO_AT.x - summerDefinition.scenePosition.x, HERO_AT.z - summerDefinition.scenePosition.z),
  },
  nearestLandmarkId: SUMMER_PALACE_ID,
  proximity: proximityState,
  progress: 0,
  get construction() { return legacyConstructionState() },
  get landmarkState() { return templeLifecycle },
  get destination() { return destination },
  goToTemple() { destination = { x: TEMPLE.x + 4.5, z: TEMPLE.z + 4 } },
  goToLandmark(id) {
    const definition = landmarkRuntimeById[id]?.definition
    if (!definition) return false
    destination = { x: definition.scenePosition.x + (id === TEMPLE_OF_HEAVEN_ID ? 4.5 : -4), z: definition.scenePosition.z + 4 }
    return true
  },
  getLandmarkState(id) { return landmarkRuntimeById[id]?.lifecycle },
  getLandmarkProximity(id) { return landmarkRuntimeById[id]?.proximity },
  summer,
  openLandmark() { window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: templeDefinition.id } })) },
  temple,
}
window.__craftTravel = debugSurface

function emitCurrentStatus() {
  const id = window.__craftTravel?.nearestLandmarkId ?? TEMPLE_OF_HEAVEN_ID
  const runtime = landmarkRuntimeById[id]
  const distance = window.__craftTravel?.landmarkDistances?.[id] ?? lastReportedDistance
  const hint = runtime.lifecycle.revealState === 'REVEALING'
    ? `${runtime.definition.name}正在逐层展开`
    : runtime.lifecycle.revealState === 'REVEALED'
      ? `${runtime.definition.name}已经展开，靠近后点击景观可查看介绍`
      : `靠近${runtime.definition.name}，观察纸艺景观展开`
  emitStatus(runtime.lifecycle.revealState === 'REVEALING' ? 'ARRIVING' : distance < runtime.definition.interactionRadius ? 'EXPLORING' : 'IDLE', distance, hint)
}
listenerScope.add(window, 'crafttravel:request-status', emitCurrentStatus)
const initialStatusTimer = window.setTimeout(() => {
  if (window.__craftTravel === debugSurface) emitCurrentStatus()
}, 0)

const stopHotspots = publishHotspots({ scene: H.scene, camera: H.camera, canvas: H.renderer.domElement, instanceId, cityId: cityDefinition.id, anchors: { [templeDefinition.id]: temple.anchors, [summerDefinition.id]: summer.anchors },
  active: () => interaction?.state === 'ACTIVE',
  eligible: (id) => {
    const runtime = landmarkRuntimeById[id]
    if (!runtime || runtime.lifecycle.revealState !== 'REVEALED' || progressRepository.get().landmarks[id]?.discovered !== true) return false
    const pos = runtime.definition.scenePosition, hero = cityScene.hero.handle.group.position
    return Math.hypot(hero.x - pos.x, hero.z - pos.z) < runtime.definition.interactionRadius
  },
})
let disposed = false
return {
  instanceId,
  interaction,
  dispose() {
    if (disposed) return
    disposed = true
    stopHotspots()
    interaction?.dispose()
    window.clearTimeout(initialStatusTimer)
    H.renderer.setAnimationLoop(null)
    listenerScope.dispose()
    if (window.__craftTravel === debugSurface) delete window.__craftTravel
    if (window.__papercraft === papercraftDebug) delete window.__papercraft
    H.renderer.dispose()
    H.renderer.domElement.remove()
  },
}
}
