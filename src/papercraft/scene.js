// CraftTravel runtime orchestrator. City-specific paper composition lives under src/cities/.
import { BEIJING_CITY_ID, TEMPLE_OF_HEAVEN_ID } from '../cities/beijing/data.ts'
import { buildBeijingScene, createBeijingHarnessConfig } from '../cities/beijing/scene.js'
import { getCityDefinition } from '../cities/index.ts'
import { createLandmarkLifecycle, reduceLandmarkLifecycle } from '../landmarks/lifecycle.ts'
import { progressRepository } from '../progress/runtime.ts'
import { EventListenerScope } from '../runtime/eventListenerScope.ts'
import { nextProximityState, proximityProgress } from '../travel/proximity.ts'
import { createHarness } from './harness.js'

let sceneInstanceCount = 0
const cityDefinition = getCityDefinition(BEIJING_CITY_ID)
if (!cityDefinition) throw new Error(`Unknown CraftTravel city: ${BEIJING_CITY_ID}`)

const templeDefinition = cityDefinition.landmarks.find(({ id }) => id === TEMPLE_OF_HEAVEN_ID)
if (!templeDefinition) throw new Error(`Missing landmark: ${TEMPLE_OF_HEAVEN_ID}`)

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
      emitStatus(distance <= 9 ? 'EXPLORING' : 'IDLE', distance, distance <= 9 ? '已到达天坛，可点击建筑查看介绍' : '已到达纸面目的地')
    } else if (blockedFor > 0.65) {
      api.steer(null)
      destination = null
      blockedFor = 0
      emitStatus('IDLE', distance, '已停在最近可达位置，点击其他纸面继续旅行')
    } else {
      api.steer(mx, mz)
      const constructionState = legacyConstructionState()
      const hint = constructionState === 'BUILDING'
        ? '沿朱砂纸路靠近施工中的祈年殿'
        : constructionState === 'BUILT'
          ? '沿朱砂纸路前往已经建成的祈年殿'
          : distance < templeDefinition.discoveryRadius + 1 ? '已进入营建范围，第一层构件即将落下…' : '沿朱砂纸路前往道路左侧的天坛地基'
      emitStatus('WALKING', distance, hint)
    }
  } else if (templeLifecycle.revealState !== 'REVEALING' && Math.abs(distance - lastReportedDistance) > 0.35) {
    const constructionState = legacyConstructionState()
    const hint = constructionState === 'BUILT'
      ? (distance < templeDefinition.interactionRadius ? '祈年殿就在前方，可点击建筑查看介绍' : '已建成的祈年殿会一直留在地图上')
      : (distance < templeDefinition.discoveryRadius + 1 ? '已接近营建范围，三层构件即将依次落下' : '点击纸质地面，前往道路左侧的天坛地基')
    emitStatus('IDLE', distance, hint)
  }

  if (window.__craftTravel) {
    window.__craftTravel.distance = distance
    window.__craftTravel.proximity = proximityState
    window.__craftTravel.progress = proximityProgress(distance, 8, 22)
  }
  lastHeroX = api.heroPos.x
  lastHeroZ = api.heroPos.z
})

listenerScope.capture([window, document, H.renderer.domElement], () => H.start())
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

const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
const hitPoint = new THREE.Vector3()
let pointerStart = null

listenerScope.add(H.renderer.domElement, 'pointerdown', (event) => {
  pointerStart = { x: event.clientX, y: event.clientY }
})

listenerScope.add(H.renderer.domElement, 'pointerup', (event) => {
  if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) return
  pointerStart = null
  const rect = H.renderer.domElement.getBoundingClientRect()
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
  raycaster.setFromCamera(pointer, H.camera)

  const landmarkHit = raycaster.intersectObjects(H.scene.children, true).find((hit) => {
    for (let object = hit.object; object; object = object.parent) if (object.userData.landmarkId === templeDefinition.id) return true
    return false
  })
  if (landmarkHit && window.__craftTravel.distance < templeDefinition.interactionRadius) {
    if (templeLifecycle.revealState === 'REVEALED') {
      window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: templeDefinition.id } }))
      emitStatus('EXPLORING', window.__craftTravel.distance, '正在阅读天坛纸艺卡片')
    } else {
      emitStatus('ARRIVING', window.__craftTravel.distance, templeLifecycle.revealState === 'REVEALING' ? '祈年殿正在逐层落下叠合，请稍候片刻' : '这里目前只有地基圆环，再靠近一些触发搭建')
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

const debugSurface = {
  ready: true,
  sceneMode: 'CITY_LOCAL',
  sceneInstanceId: instanceId,
  cityId: cityDefinition.id,
  landmarkId: templeDefinition.id,
  progressVersion: progressRepository.get().version,
  progressSource: progressRepository.source,
  distance: Math.hypot(HERO_AT.x - TEMPLE.x, HERO_AT.z - TEMPLE.z),
  proximity: proximityState,
  progress: 0,
  get construction() { return legacyConstructionState() },
  get landmarkState() { return templeLifecycle },
  get destination() { return destination },
  goToTemple() { destination = { x: TEMPLE.x + 4.5, z: TEMPLE.z + 4 } },
  openLandmark() { window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: templeDefinition.id } })) },
  temple,
}
window.__craftTravel = debugSurface

function emitCurrentStatus() {
  const distance = window.__craftTravel?.distance ?? lastReportedDistance
  const construction = legacyConstructionState()
  const hint = construction === 'BUILT'
    ? (distance < templeDefinition.interactionRadius ? '祈年殿就在前方，可点击建筑查看介绍' : '祈年殿已经建成，并会一直留在道路左侧')
    : construction === 'BUILDING'
      ? '祈年殿正在逐层落下叠合'
      : '道路左侧是祈年殿地基圆环，抵达圆环前就会触发逐层搭建'
  emitStatus(construction === 'BUILDING' ? 'ARRIVING' : distance < templeDefinition.interactionRadius ? 'EXPLORING' : 'IDLE', distance, hint)
}
listenerScope.add(window, 'crafttravel:request-status', emitCurrentStatus)
const initialStatusTimer = window.setTimeout(() => {
  if (window.__craftTravel === debugSurface) emitCurrentStatus()
}, 0)

let disposed = false
return {
  instanceId,
  dispose() {
    if (disposed) return
    disposed = true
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
