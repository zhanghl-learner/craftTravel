import { publishHotspots } from '../../hotspots/publisher.js'
// PAPER SPEC — CT-P9 Guangzhou local vignette
// Brief: a calm Pearl River waterfront pop-up with a modern vertical landmark, clearly distinct from Beijing.
// Subject: Canton Tower assembles from four hinged cardstock silhouettes; no falling blocks and no scale-from-zero.
// Stock: matte pearl-white and warm-grey card, 0.08-unit cut edges, printed fibre and restrained ink motifs.
// Palette: muted cyan river, pearl white, warm grey, grey-green foliage, small vermilion accents, blue-green shadows.
// Light: warm side key, cool soft fill, coloured teal-grey contact shadows; never glossy or photoreal.
// Lens: 28° macro lens, 48° pitch, narrow focus band, ground extending beyond every frame edge.
// Ground: pale stone promenade beside layered cyan paper ribbons; no geographic or proportional claim.
// Layout: tower off-centre near the promenade, river behind it, abstract skyline and subtropical greenery in depth layers.
// Motion: lower frame, waist, upper frame, crown and sign rotate upward on creases in a 3.8 s vertical sequence.
// Contrast: pearl tower against cyan water and warm ground; vermilion is an accent rather than Beijing's dominant road.

import * as P2 from 'papercraft/lib/paperkit-2d.js'
import { makeCard } from 'papercraft/lib/paperkit-3d.js'
import { createLandmarkLifecycle, reduceLandmarkLifecycle } from '../../landmarks/lifecycle.ts'
import { progressRepository } from '../../progress/runtime.ts'
import { EventListenerScope } from '../../runtime/eventListenerScope.ts'
import { createCityInteractionLifecycle } from '../../runtime/cityInteractionLifecycle.ts'
import { nextProximityState, proximityProgress } from '../../travel/proximity.ts'
import { createHarness } from '../../papercraft/harness.js'
import { getCityDefinition } from '../index.ts'
import { CANTON_TOWER_ID, GUANGZHOU_CITY_ID } from './data.ts'

const C = {
  stock: '#eee9dc', ground: '#d8d0c1', groundDark: '#bdb4a6', promenade: '#e6dfd3',
  river: '#78adb0', riverDark: '#527f85', riverLight: '#a6cbca', pearl: '#f2eee4',
  warmGrey: '#8d877d', ink: '#405257', cyan: '#84bdbb', cyanDark: '#47777a',
  green: '#647d68', greenDark: '#455f50', vermilion: '#aa5549', gold: '#c69b58',
  coat: '#3f6678', trousers: '#544a3d', skin: '#edcba8', backpack: '#a64b32', hat: '#d8a83f',
}

const HERO_START = { x: 12, z: 9 }
const ASSEMBLY_TIMELINE = [0, 0.72, 1.48, 2.2, 2.92]
const ASSEMBLY_DURATION = 3.8
let sceneInstanceCount = 0

const cityDefinition = getCityDefinition(GUANGZHOU_CITY_ID)
if (!cityDefinition) throw new Error(`Unknown CraftTravel city: ${GUANGZHOU_CITY_ID}`)
const towerDefinition = cityDefinition.landmarks.find(({ id }) => id === CANTON_TOWER_ID)
if (!towerDefinition) throw new Error(`Missing landmark: ${CANTON_TOWER_ID}`)

function createHarnessConfig() {
  const tower = towerDefinition.scenePosition
  return {
    ground: C.ground,
    stock: C.stock,
    bounds: { x0: -44, x1: 44, z0: -42, z1: 32 },
    view: { pitch: 48, dist: 60, fov: 28, target: [0, 2.2, -5], follow: [-7, -8] },
    testView: { dist: 30, target: [0, 2.2, -5] },
    light: { key: '#ffe0bc', keyIntensity: 2.8, fill: '#d8ece8', fillIntensity: 0.76, leak: '#557d78', softness: 0.3, maxPenumbra: 1.3 },
    lens: { maxBlur: 15, haze: '#b7cfca', hazeStart: 40, hazeEnd: 96, hazeAmount: 0.2, greenDesat: 0.06 },
    walkArea: { x0: -24, x1: 23, z0: -19, z1: 17 },
    camBox: { x0: -5, x1: 5, z0: -10, z1: -2 },
    subject: [tower.x, tower.z],
    play: true,
    autoOpen: false,
  }
}

function buildGuangzhouScene(H) {
  const { THREE } = H
  const tower = towerDefinition.scenePosition
  const ambient = []
  let random = P2.rng(20261211)

  const paperPaint = (base, accent = C.ink, motif = 'dot') => (P) => {
    P.gradient(P2.shade(base, 0.1), P2.shade(base, -0.12), 0.5)
    P.felt(0.68)
    P.marks(motif, { color: accent, alpha: 0.38, size: 0.075, density: 0.48 })
    P.innerShade(C.ink, { alpha: 0.22, blurPx: 7 })
  }

  H.printGround(({ g, ppu, X, Z, washes, drifts, rnd }) => {
    washes([C.ground, C.promenade, C.groundDark, '#e1dacb'])

    g.fillStyle = C.riverDark
    g.beginPath()
    g.moveTo(X(-44), Z(-25))
    g.bezierCurveTo(X(-20), Z(-30), X(6), Z(-22), X(44), Z(-28))
    g.lineTo(X(44), Z(-42)); g.lineTo(X(-44), Z(-42)); g.closePath(); g.fill()
    g.fillStyle = C.river
    g.beginPath()
    g.moveTo(X(-44), Z(-23.5))
    g.bezierCurveTo(X(-19), Z(-28), X(8), Z(-20.5), X(44), Z(-26))
    g.lineTo(X(44), Z(-34)); g.bezierCurveTo(X(10), Z(-27), X(-18), Z(-34), X(-44), Z(-29)); g.closePath(); g.fill()
    g.strokeStyle = P2.rgba(C.riverLight, 0.68); g.lineWidth = 0.18 * ppu
    for (let i = 0; i < 5; i++) {
      g.beginPath(); g.moveTo(X(-38 + i * 7), Z(-27 + (i % 2)))
      g.bezierCurveTo(X(-25 + i * 6), Z(-25), X(-8 + i * 5), Z(-29), X(16 + i * 3), Z(-25.5)); g.stroke()
    }

    g.strokeStyle = P2.rgba(C.pearl, 0.72); g.lineWidth = 1.15 * ppu
    g.beginPath(); g.moveTo(X(-44), Z(-20.8)); g.bezierCurveTo(X(-16), Z(-24.6), X(10), Z(-18.2), X(44), Z(-23)); g.stroke()
    g.strokeStyle = P2.rgba(C.warmGrey, 0.45); g.lineWidth = 0.13 * ppu; g.stroke()

    for (let ring = 0; ring < 4; ring++) {
      g.strokeStyle = ring % 2 ? P2.rgba(C.cyanDark, 0.45) : P2.rgba(C.pearl, 0.82)
      g.lineWidth = (0.14 + ring * 0.025) * ppu
      g.beginPath(); g.ellipse(X(tower.x), Z(tower.z), (3.7 - ring * 0.34) * ppu, (2.65 - ring * 0.23) * ppu, -0.08, 0, Math.PI * 2); g.stroke()
    }
    drifts((x, y) => {
      g.strokeStyle = P2.rgba(rnd() > 0.5 ? C.cyanDark : C.warmGrey, 0.17)
      g.lineWidth = 1; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + 3, y - 1); g.stroke()
    }, { density: 0.18 })
  })

  function addSkyline(x, z, width, height, color) {
    const pts = [[-width / 2, 0]]
    let cursor = -width / 2
    while (cursor < width / 2 - 0.4) {
      const w = 0.7 + random() * 1.1
      const h = height * (0.45 + random() * 0.55)
      pts.push([cursor, h], [Math.min(width / 2, cursor + w), h])
      cursor += w + 0.18
    }
    pts.push([width / 2, 0])
    const handle = H.popup(pts, paperPaint(color, C.pearl, 'brick'), { x, z, scale: 0.78, sway: 0.04 })
    ambient.push(handle)
  }

  function addTree(x, z, scale = 1) {
    const canopy = P2.shape.mound(random, { w: 4.6, h: 5.3, lobes: 9, depth: 0.5 })
    const handle = H.popup(P2.roughen(canopy, random, { amp: 0.03 }), (P) => {
      P.gradient(P2.shade(C.green, 0.14), P2.shade(C.greenDark, -0.08), 0.48)
      P.felt(0.7); P.marks('leaf', { color: '#b4c6a8', alpha: 0.48, size: 0.08, density: 0.58 })
      P.marks('stripe', { color: C.warmGrey, alpha: 0.35, size: 0.07, region: { ...P.box, x0: P.box.x0 + P.box.w * 0.46, x1: P.box.x0 + P.box.w * 0.54 } })
      P.innerShade(C.ink, { alpha: 0.2, blurPx: 7 })
    }, { x, z, cross: true, scale: scale * 0.58, sway: 0.35 })
    ambient.push(handle)
  }

  function addShrub(x, z, scale = 1) {
    const pts = P2.shape.mound(random, { w: 3.6, h: 1.7, lobes: 8, depth: 0.3 })
    ambient.push(H.popup(P2.roughen(pts, random, { amp: 0.035 }), paperPaint(C.greenDark, C.cyan, 'leaf'), { x, z, scale: scale * 0.64, sway: 0.22 }))
  }

  addSkyline(-19, -27, 15, 8.5, '#a9b3ac')
  addSkyline(10, -27.5, 18, 10, '#c4c5bb')
  addSkyline(29, -29, 12, 7, '#94aaa7')
  for (const [x, z, s] of [[-20, -17, 0.9], [-14, -19, 0.72], [6, -18, 0.8], [17, -17, 0.9], [22, -9, 0.85], [-21, 4, 0.92], [16, 8, 0.78]]) addTree(x, z, s)
  for (const [x, z, s] of [[-17, -13, 0.9], [3, -15, 0.8], [13, -12, 1], [-15, 8, 0.9], [5, 11, 0.8]]) addShrub(x, z, s)

  function towerPaint(base, accent, motif = 'chevron') {
    return (P) => {
      P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.16), 0.52)
      P.felt(0.6)
      P.marks(motif, { color: accent, alpha: 0.58, size: 0.085, density: 0.62 })
      P.marks('stripe', { color: C.pearl, alpha: 0.34, size: 0.045 })
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 })
    }
  }

  const towerParts = [
    H.popup([[-1.75, 0], [-1.48, 3.35], [1.48, 3.35], [1.75, 0]], towerPaint(C.warmGrey, C.vermilion, 'brick'), { x: tower.x, z: tower.z, yaw: -0.08, cross: 'half-front', second: { scale: 0.58, ymax: 2.8 }, edge: 0.075, sight: true }),
    H.popup([[-1.18, 0], [-0.68, 7.25], [0.68, 7.25], [1.18, 0]], towerPaint(C.cyanDark, C.pearl), { x: tower.x, z: tower.z - 0.08, yaw: -0.08, edge: 0.075, sight: true }),
    H.popup([[-0.78, 0], [-0.7, 6.8], [-1.12, 9.85], [-0.82, 11.1], [0.82, 11.1], [1.12, 9.85], [0.7, 6.8], [0.78, 0]], towerPaint(C.pearl, C.cyanDark), { x: tower.x, z: tower.z - 0.16, yaw: -0.08, edge: 0.075, sight: true }),
    H.popup([[-0.24, 0], [-0.24, 10.7], [-0.12, 12.7], [0, 15], [0.12, 12.7], [0.24, 10.7], [0.24, 0]], towerPaint(C.vermilion, C.gold, 'dot'), { x: tower.x, z: tower.z - 0.24, yaw: -0.08, edge: 0.07, sight: true }),
  ]

  const signPts = [[-0.12, 0], [0.12, 0], [0.12, 1.35], [1.25, 1.35], [1.42, 1.7], [1.25, 2.05], [-1.25, 2.05], [-1.42, 1.7], [-1.25, 1.35], [-0.12, 1.35]]
  const sign = H.popup(signPts, (P) => {
    P.gradient(C.pearl, '#c8bdac', 0.5); P.felt(0.65); P.marks('stripe', { color: C.cyanDark, alpha: 0.28, size: 0.07 })
    P.layer((g) => { g.fillStyle = C.ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 0.44px serif'; g.fillText('广州塔', 0, 1.72) }, C.ink, { lip: 0.25, shadow: 0.32, depth: 0.22 })
    P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 })
  }, { x: tower.x + 4, z: tower.z + 2.3, yaw: -0.2, cross: 'half-front', second: { scale: 0.58, ymax: 1.26 }, scale: 0.92, edge: 0.075 })

  const landmarkHandles = [...towerParts, sign]
  for (const handle of landmarkHandles) handle.group.traverse((object) => { object.userData.landmarkId = towerDefinition.id })
  H.spots.cantonTower = [tower.x, tower.z]

  function heroDoll() {
    const group = new THREE.Group()
    const body = new THREE.Group(); group.add(body)
    const limbs = []
    const polygon = (n, radius) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.cos(a) * radius, (Math.sin(a) + 1) * radius] })
    const rect = (w, h) => P2.shape.roundedRect(w, h, Math.min(w, h) * 0.24)
    const paint = (base, accent = C.gold) => (P) => { P.gradient(P2.shade(base, 0.1), P2.shade(base, -0.12), 0.5); P.felt(0.65); P.marks('dot', { color: accent, alpha: 0.44, size: 0.07 }); P.innerShade(C.ink, { alpha: 0.24, blurPx: 5 }) }
    const addCard = (pts, cardPaint, { x = 0, y = 0, z = 0, ry = 0, parent = body, name = '' } = {}) => {
      const card = makeCard(pts, { paint: cardPaint, paper: H.paper, thickness: 0.055, edgeWidth: 0.045, pxPerUnit: 68, seed: 900 + body.children.length, back: 'mirror', folds: [] })
      card.position.set(x, y, z); card.rotation.y = ry; card.name = name; parent.add(card); return card
    }
    addCard(rect(0.9, 1.25), paint(C.coat), { y: 1.05, z: 0.04, name: 'coat front' })
    addCard(rect(0.55, 1.2), paint(P2.shade(C.coat, -0.08)), { y: 1.07, z: -0.33, ry: -Math.PI / 2, name: 'coat profile' })
    addCard(polygon(28, 0.38), paint(C.skin, C.vermilion), { y: 2.34, z: 0.12, name: 'face' })
    addCard(polygon(28, 0.35), paint(P2.shade(C.skin, -0.05), C.ink), { y: 2.36, z: -0.3, ry: -Math.PI / 2, name: 'head profile' })
    addCard(P2.shape.roundedRect(1.18, 0.28, 0.12), paint(C.hat, C.vermilion), { y: 3.05, z: 0.18, name: 'hat brim' })
    addCard(P2.shape.mound(random, { w: 0.82, h: 0.5, lobes: 5, depth: 0.2 }), paint(C.hat, C.vermilion), { y: 3.12, z: 0.12, name: 'hat crown' })
    addCard(rect(0.72, 1.05), paint(C.backpack), { y: 1.15, z: -0.8, name: 'backpack' })
    addCard(rect(0.42, 0.95), paint(P2.shade(C.backpack, -0.08)), { y: 1.2, z: -1.15, ry: -Math.PI / 2, name: 'backpack profile' })
    for (const [i, x] of [-0.31, 0.31].entries()) {
      const hip = new THREE.Group(); hip.position.set(x, 1.22, -0.13); body.add(hip)
      addCard(rect(0.25, 1.04), paint(C.trousers), { y: -1.02, parent: hip, name: `leg ${i}` })
      addCard(rect(0.2, 0.96), paint(P2.shade(C.trousers, -0.08)), { y: -0.98, z: -0.16, ry: -Math.PI / 2, parent: hip, name: `leg profile ${i}` })
      limbs.push({ pivot: hip, side: i ? -1 : 1, amount: 0.42 })
    }
    for (const [i, x] of [-0.62, 0.62].entries()) {
      const shoulder = new THREE.Group(); shoulder.position.set(x, 2.05, 0); body.add(shoulder)
      addCard(rect(0.22, 0.92), paint(C.coat), { y: -0.86, parent: shoulder, name: `arm ${i}` })
      addCard(rect(0.17, 0.84), paint(P2.shade(C.coat, -0.08)), { y: -0.82, z: -0.14, ry: -Math.PI / 2, parent: shoulder, name: `arm profile ${i}` })
      limbs.push({ pivot: shoulder, side: i ? 1 : -1, amount: 0.34 })
    }
    group.userData.stride = (walked, gait) => { const wave = Math.sin(walked * 4.4) * gait; for (const limb of limbs) limb.pivot.rotation.x = wave * limb.side * limb.amount; body.position.y = Math.abs(Math.sin(walked * 4.4)) * 0.025 * gait }
    return group
  }

  const doll = heroDoll()
  const heroStart = H.flags.TEST ? { x: 5, z: 0 } : HERO_START
  const heroHandle = H.popup(null, null, { node: doll, height: 3.55, x: heroStart.x, z: heroStart.z, sway: 0.08, scale: 1 })
  ambient.push(heroHandle)

  const card = (handle) => { let mesh; handle.group.traverse((object) => { if (!mesh && object.isMesh) mesh = object }); return mesh }
  const anchors = {
    'waist-surface': { object: card(towerParts[2]), point: [0.8799999952316284, 9.250000317891438, 0.03999999910593033] },
    'base-surface': { object: card(towerParts[0]), point: [-0.4933333396911621, 1.1166666348775227, 0.03999999910593033] },
  }
  for (const anchor of Object.values(anchors)) { Object.freeze(anchor.point); Object.freeze(anchor) }
  Object.freeze(anchors)
  return { anchors, hero: { handle: heroHandle, stride: doll.userData.stride, start: heroStart }, ambient, tower: { handles: landmarkHandles, parts: towerParts, sign } }
}

export function mount({ container }) {
  const instanceId = `guangzhou-${++sceneInstanceCount}`
  const restored = progressRepository.get().landmarks[towerDefinition.id]?.discovered === true
  let lifecycle = createLandmarkLifecycle({ landmarkId: towerDefinition.id, revealMechanism: towerDefinition.revealMechanism, presenceState: 'ACTIVE', discovered: restored })
  const H = createHarness(createHarnessConfig())
  container.appendChild(H.renderer.domElement)
  const listenerScope = new EventListenerScope()
  const cityScene = buildGuangzhouScene(H)
  const { THREE } = H
  const TOWER = towerDefinition.scenePosition
  const HERO_AT = cityScene.hero.start
  H.setHero(cityScene.hero.handle, { stride: cityScene.hero.stride, step: 1.05, surface: () => 'paper' })

  let proximityState = 'UNLOADED'
  let destination = null
  let lastStatusAt = -1
  let lastReportedDistance = Math.hypot(HERO_AT.x - TOWER.x, HERO_AT.z - TOWER.z)
  let assemblyElapsed = restored ? ASSEMBLY_DURATION : 0
  let assemblyStage = restored ? 5 : -1
  let assemblyStarted = false
  let blockedFor = 0
  let lastHeroX = HERO_AT.x
  let lastHeroZ = HERO_AT.z

  const constructionState = () => lifecycle.revealState === 'REVEALING' ? 'BUILDING' : lifecycle.revealState === 'REVEALED' ? 'BUILT' : 'UNBUILT'
  function emitStatus(mode, distance, hint) {
    const now = performance.now(); if (mode === 'WALKING' && now - lastStatusAt < 180) return
    lastStatusAt = now; lastReportedDistance = distance
    window.dispatchEvent(new CustomEvent('crafttravel:status', { detail: { mode, distance, proximity: proximityState, hint } }))
  }

  function beginAssembly(distance) {
    const next = reduceLandmarkLifecycle(lifecycle, { type: 'DISCOVERY_TRIGGERED' })
    if (next === lifecycle) return
    lifecycle = next; assemblyElapsed = 0; assemblyStage = 0; assemblyStarted = false
    emitStatus('ARRIVING', distance, '底部纸构件正沿折痕向上竖起')
  }

  H.onStep((_time, dt) => {
    const api = window.__papercraft
    if (!api?.heroPos) return
    const distance = Math.hypot(TOWER.x - api.heroPos.x, TOWER.z - api.heroPos.z)
    proximityState = nextProximityState(proximityState, distance)
    if (lifecycle.revealState === 'RESTING' && distance <= towerDefinition.discoveryRadius) beginAssembly(distance)

    if (lifecycle.revealState === 'REVEALING') {
      if (!assemblyStarted) {
        assemblyStarted = true
        cityScene.tower.parts.forEach((handle, index) => H.fold(handle, true, ASSEMBLY_TIMELINE[index]))
        H.fold(cityScene.tower.sign, true, ASSEMBLY_TIMELINE[4])
      }
      assemblyElapsed += dt
      const nextStage = assemblyElapsed >= 3.45 ? 4 : assemblyElapsed >= 2.65 ? 3 : assemblyElapsed >= 1.85 ? 2 : assemblyElapsed >= 0.95 ? 1 : 0
      if (nextStage !== assemblyStage) {
        assemblyStage = nextStage
        emitStatus('ARRIVING', distance, [
          '底部纸构件正沿折痕向上竖起', '下部站稳，收腰结构正向上延展', '上部框架正在翻起并与塔身叠合', '冠部与天线完成，地标路牌正在竖起', '广州塔竖向装配完成，将永久留在城市纸景中',
        ][nextStage])
      }
      if (assemblyElapsed >= ASSEMBLY_DURATION) {
        lifecycle = reduceLandmarkLifecycle(lifecycle, { type: 'REVEAL_COMPLETED' })
        progressRepository.markLandmarkDiscovered(towerDefinition.id)
        emitStatus('EXPLORING', distance, '广州塔装配完成，可点击建筑查看介绍')
      }
    }

    if (destination) {
      const mx = destination.x - api.heroPos.x; const mz = destination.z - api.heroPos.z; const remaining = Math.hypot(mx, mz)
      const moved = Math.hypot(api.heroPos.x - lastHeroX, api.heroPos.z - lastHeroZ); blockedFor = moved < 0.002 ? blockedFor + dt : 0
      if (remaining < 0.45) { api.steer(null); destination = null; blockedFor = 0; emitStatus(distance <= 9 ? 'EXPLORING' : 'IDLE', distance, distance <= 9 ? '已到达广州塔，可点击建筑查看介绍' : '已到达纸面目的地') }
      else if (blockedFor > 0.65) { api.steer(null); destination = null; blockedFor = 0; emitStatus('IDLE', distance, '已停在最近可达位置，点击其他纸面继续旅行') }
      else { api.steer(mx, mz); emitStatus('WALKING', distance, lifecycle.revealState === 'REVEALING' ? '沿滨水纸岸靠近正在装配的广州塔' : lifecycle.revealState === 'REVEALED' ? '沿珠江纸带前往已展开的广州塔' : distance < towerDefinition.discoveryRadius + 1 ? '已进入发现范围，竖向装配即将开始…' : '前往珠江滨水纸景中的地标圆环') }
    } else if (lifecycle.revealState !== 'REVEALING' && Math.abs(distance - lastReportedDistance) > 0.35) {
      emitStatus('IDLE', distance, lifecycle.revealState === 'REVEALED' ? (distance < towerDefinition.interactionRadius ? '广州塔就在前方，可点击查看介绍' : '已展开的广州塔会一直留在滨水纸景中') : (distance < towerDefinition.discoveryRadius + 1 ? '已接近地标范围，塔身即将逐段竖起' : '点击纸面，前往珠江滨水的地标圆环'))
    }
    if (window.__craftTravel) { window.__craftTravel.distance = distance; window.__craftTravel.proximity = proximityState; window.__craftTravel.progress = proximityProgress(distance, 8, 24) }
    lastHeroX = api.heroPos.x; lastHeroZ = api.heroPos.z
  })

  const interaction = createCityInteractionLifecycle(
    listenerScope.capture([window, document, H.renderer.domElement], () => H.start()),
    () => { destination = null; blockedFor = 0; pointerStart = null },
  )
  const papercraftDebug = window.__papercraft
  cityScene.ambient.forEach((handle, index) => H.fold(handle, true, Math.min(index * 0.025, 0.5)))
  cityScene.tower.handles.forEach((handle) => handle.reset(restored ? 1 : 0))

  const raycaster = new THREE.Raycaster(); const pointer = new THREE.Vector2(); const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0); const hitPoint = new THREE.Vector3(); let pointerStart = null
  listenerScope.add(H.renderer.domElement, 'pointerdown', (event) => { if (interaction?.state === 'ACTIVE') pointerStart = { x: event.clientX, y: event.clientY } })
  listenerScope.add(H.renderer.domElement, 'pointerup', (event) => {
    if (interaction?.state !== 'ACTIVE') return
    if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) return
    pointerStart = null; const rect = H.renderer.domElement.getBoundingClientRect(); pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1); raycaster.setFromCamera(pointer, H.camera)
    const hit = raycaster.intersectObjects(H.scene.children, true).find(({ object }) => { for (let current = object; current; current = current.parent) if (current.userData.landmarkId === towerDefinition.id) return true; return false })
    if (hit && window.__craftTravel.distance < towerDefinition.interactionRadius) {
      if (lifecycle.revealState === 'REVEALED') { window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: towerDefinition.id } })); emitStatus('EXPLORING', window.__craftTravel.distance, '正在阅读广州塔纸艺卡片') }
      else emitStatus('ARRIVING', window.__craftTravel.distance, lifecycle.revealState === 'REVEALING' ? '广州塔正在逐段竖起，请稍候片刻' : '这里目前只有地标圆环，再靠近一些触发装配')
      return
    }
    if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) { const area = H.walkArea; const margin = 0.72; destination = { x: Math.max(area.x0 + margin, Math.min(area.x1 - margin, hitPoint.x)), z: Math.max(area.z0 + margin, Math.min(area.z1 - margin, hitPoint.z)) }; blockedFor = 0; emitStatus('WALKING', window.__craftTravel.distance, '旅行者正在滨水纸面上步行') }
  })
  listenerScope.add(window, 'crafttravel:close-card', () => { const distance = window.__craftTravel.distance; emitStatus(distance < 10 ? 'EXPLORING' : 'IDLE', distance, distance < 10 ? '继续探索珠江滨水纸景' : '点击纸面继续旅行') })
  listenerScope.add(H.renderer.domElement, 'pointercancel', () => { pointerStart = null })
  listenerScope.add(window, 'blur', () => { pointerStart = null })
  listenerScope.add(document, 'visibilitychange', () => { if (document.hidden) pointerStart = null })

  const debugSurface = {
    ready: true, sceneMode: 'CITY_LOCAL', sceneInstanceId: instanceId, cityId: cityDefinition.id, landmarkId: towerDefinition.id,
    progressVersion: progressRepository.get().version, progressSource: progressRepository.source,
    distance: Math.hypot(HERO_AT.x - TOWER.x, HERO_AT.z - TOWER.z), proximity: proximityState, progress: 0,
    get construction() { return constructionState() }, get assembly() { return assemblyStage }, get landmarkState() { return lifecycle }, get destination() { return destination },
    goToLandmark() { destination = { x: TOWER.x + 4.2, z: TOWER.z + 3.6 } },
    openLandmark() { window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: towerDefinition.id } })) },
    cantonTower: cityScene.tower,
  }
  window.__craftTravel = debugSurface
  function emitCurrentStatus() {
    const distance = window.__craftTravel?.distance ?? lastReportedDistance
    const hint = lifecycle.revealState === 'REVEALED'
      ? (distance < towerDefinition.interactionRadius ? '广州塔就在前方，可点击查看介绍' : '广州塔已经完成装配，并会一直留在珠江滨水纸景中')
      : lifecycle.revealState === 'REVEALING'
        ? '广州塔正在逐段竖起'
        : '珠江滨水的地标圆环等待发现，靠近后广州塔将逐段竖起'
    emitStatus(lifecycle.revealState === 'REVEALING' ? 'ARRIVING' : distance < towerDefinition.interactionRadius ? 'EXPLORING' : 'IDLE', distance, hint)
  }
  listenerScope.add(window, 'crafttravel:request-status', emitCurrentStatus)
  const initialStatusTimer = window.setTimeout(() => {
    if (window.__craftTravel === debugSurface) emitCurrentStatus()
  }, 0)

  const stopHotspots = publishHotspots({ scene: H.scene, camera: H.camera, canvas: H.renderer.domElement, instanceId, cityId: GUANGZHOU_CITY_ID, anchors: { [towerDefinition.id]: cityScene.anchors },
    active: () => interaction?.state === 'ACTIVE',
    eligible: () => lifecycle.revealState === 'REVEALED' && progressRepository.get().landmarks[towerDefinition.id]?.discovered === true && Math.hypot(cityScene.hero.handle.group.position.x - TOWER.x, cityScene.hero.handle.group.position.z - TOWER.z) < towerDefinition.interactionRadius,
  })
  let disposed = false
  return { instanceId, interaction, dispose() { if (disposed) return; disposed = true; stopHotspots(); interaction?.dispose(); window.clearTimeout(initialStatusTimer); H.renderer.setAnimationLoop(null); listenerScope.dispose(); if (window.__craftTravel === debugSurface) delete window.__craftTravel; if (window.__papercraft === papercraftDebug) delete window.__papercraft; H.renderer.dispose(); H.renderer.domElement.remove() } }
}
