// CraftTravel Phase 0 — original Beijing paper test card.
// Upstream harness and runtime remain unmodified; this file contains all city-specific art and interaction.
import * as P2 from 'papercraft/lib/paperkit-2d.js'
import { hinge, makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js'
import { createHarness } from './harness.js'
import { createLandmarkLifecycle, reduceLandmarkLifecycle } from '../landmarks/lifecycle.ts'
import { nextProximityState, proximityProgress } from '../travel/proximity.ts'

const C = {
  page: '#f5ead2', ground: '#d9c89e', groundDark: '#c8b783', road: '#a93b2f', roadDark: '#7a2825',
  red: '#a93b2f', redDark: '#742722', teal: '#3e746f', tealDark: '#2d5858', gold: '#d7a23a',
  pine: '#49634a', gingko: '#d8a83f', trunk: '#75503b', stone: '#d6c9ad', stoneDark: '#ad9a7a',
  coat: '#3f6678', trousers: '#544a3d', skin: '#edcba8', backpack: '#a64b32', ink: '#3a2318',
}

const TEMPLE = { x: -11.5, z: -13 }
const TEMPLE_ID = 'temple-of-heaven'
const HERO_AT = { x: 10, z: 8 }
const SITE = { signX: TEMPLE.x + 4.1, signZ: TEMPLE.z + 2.2 }
const BUILD_KEY = 'crafttravel:temple-built-v11'
const TEMPLE_SCALE = 0.78
const ENVIRONMENT_SCALE = 0.62
const CONSTRUCTION_TRIGGER_RADIUS = 18
const DROP_PLAN = [
  { start: 0.2, duration: 0.85, height: 48 },
  { start: 1.25, duration: 0.85, height: 56 },
  { start: 2.3, duration: 0.85, height: 64 },
]
const SIGN_DROP = { start: 3.35, duration: 0.72, height: 42 }
const wasTempleBuilt = (() => {
  try { return localStorage.getItem(BUILD_KEY) === 'built' } catch { return false }
})()
let templeLifecycle = createLandmarkLifecycle({
  landmarkId: TEMPLE_ID,
  revealMechanism: 'historical-construction',
  presenceState: 'ACTIVE',
  discovered: wasTempleBuilt,
})
const H = createHarness({
  ground: C.ground,
  stock: C.page,
  bounds: { x0: -44, x1: 44, z0: -44, z1: 30 },
  view: { pitch: 48, dist: 58, fov: 27, target: [0, 1.7, -5], follow: [-7.5, -8] },
  testView: { dist: 28, target: [0, 1.7, -5] },
  light: { key: '#ffd7aa', keyIntensity: 3, fill: '#f1dbc0', fillIntensity: 0.82, leak: '#8b5433', softness: 0.27, maxPenumbra: 1.25 },
  lens: { maxBlur: 16, haze: '#cfb98e', hazeStart: 38, hazeEnd: 92, hazeAmount: 0.2, greenDesat: 0.1 },
  walkArea: { x0: -21, x1: 19, z0: -27, z1: 14 },
  camBox: { x0: -4, x1: 4, z0: -9, z1: -2 },
  subject: [TEMPLE.x, TEMPLE.z],
  play: true,
  autoOpen: false,
})

const { THREE } = H
const ambient = []
const landmarkHandles = []
const D = P2.draw2
let random = P2.rng(20261207)

const paintPaper = (base, accent = C.gold, motif = 'dot') => (P) => {
  P.gradient(P2.shade(base, 0.11), P2.shade(base, -0.13), 0.48)
  P.felt(0.65)
  P.marks(motif, { color: accent, alpha: 0.48, size: 0.08, density: 0.45 })
  P.innerShade(P2.mix(base, C.ink, 0.5), { alpha: 0.28, blurPx: 7 })
}

const roadX = (z) => 3.2 + z * 0.36 + Math.sin(z * 0.18 + 0.7) * 2.6 + Math.sin(z * 0.08) * 1.8

H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.ground, C.groundDark, '#e4d6b4', '#d1c294'])
  torn(band(roadX, (z) => 1.45 + Math.sin(z * 0.31) * 0.12), C.road, 'rgba(250,235,205,.42)')
  ribbon(roadX, 0.86, P2.rgba(C.roadDark, 0.5), undefined, undefined, 0.22)
  ribbon((z) => roadX(z) - 0.32, 0.12, P2.rgba('#efd9b6', 0.58), undefined, undefined, 0.1)

  // Temple plaza: concentric printed paper rings, not raised terrain.
  for (let ring = 3; ring >= 0; ring--) {
    g.strokeStyle = ring % 2 ? P2.rgba(C.stoneDark, 0.48) : P2.rgba('#f0e3c8', 0.7)
    g.lineWidth = (0.18 + ring * 0.04) * ppu
    g.beginPath()
    g.ellipse(X(TEMPLE.x), Z(TEMPLE.z), (4 - ring * 0.36) * ppu, (3.08 - ring * 0.27) * ppu, 0, 0, Math.PI * 2)
    g.stroke()
  }
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2
    const r = 3.45 + (i % 3) * 0.18
    g.fillStyle = i % 2 ? P2.rgba(C.stoneDark, 0.38) : P2.rgba('#f3e6cc', 0.68)
    g.beginPath()
    g.arc(X(TEMPLE.x + Math.cos(a) * r), Z(TEMPLE.z + Math.sin(a) * r * 0.62), 0.06 * ppu, 0, 7)
    g.fill()
  }
  drifts((x, y) => {
    if (rnd() < 0.7) {
      g.strokeStyle = P2.rgba('#876f4e', 0.22)
      g.lineWidth = 1
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 4, y - 3 - rnd() * 4); g.stroke()
    } else {
      g.fillStyle = P2.rgba(C.gingko, 0.42)
      g.beginPath(); g.ellipse(x, y, 2.5, 1.2, rnd() * Math.PI, 0, 7); g.fill()
    }
  }, { density: 0.28 })
})

const mound = (w, h, lobes = 7) => P2.shape.mound(random, { w, h, lobes, depth: 0.22 })

function addTree(x, z, kind = 'gingko', scale = 1) {
  const pine = kind === 'pine'
  const h = pine ? 7.2 : 6.2
  const pts = pine
    ? [[-0.32, 0], [-0.32, 1.8], [-2.2, 1.8], [-0.72, 3.1], [-2, 3.1], [-0.55, 4.5], [-1.55, 4.5], [0, h], [1.55, 4.5], [0.55, 4.5], [2, 3.1], [0.72, 3.1], [2.2, 1.8], [0.32, 1.8], [0.32, 0]]
    : P2.shape.mound(random, { w: 5.2, h, lobes: 10, depth: 0.56 })
  const base = pine ? C.pine : C.gingko
  const paint = (P) => {
    P.gradient(P2.shade(base, 0.15), P2.shade(base, -0.18), 0.5)
    P.felt(0.75)
    P.marks(pine ? 'chevron' : 'leaf', { color: pine ? '#b9c49a' : '#f3d26e', alpha: 0.64, size: 0.09, density: 0.7 })
    P.marks('stripe', { color: C.trunk, alpha: 0.32, size: 0.08, region: { ...P.box, x0: P.box.x0 + P.box.w * 0.43, x1: P.box.x0 + P.box.w * 0.57 } })
    P.innerShade(C.ink, { alpha: 0.23, blurPx: 8 })
  }
  const handle = H.popup(P2.roughen(pts, random, { amp: 0.035 }), paint, {
    x, z, cross: true, sway: 0.45, solid: 0.55, scale: scale * ENVIRONMENT_SCALE,
  })
  ambient.push(handle)
  return handle
}

function addShrub(x, z, color, scale = 1) {
  const handle = H.popup(P2.roughen(mound(4.2 * scale * ENVIRONMENT_SCALE, 2.2 * scale * ENVIRONMENT_SCALE, 8), random), paintPaper(color, '#f2d9a5', 'leaf'), {
    x, z, sway: 0.32, solid: 0.35,
  })
  ambient.push(handle)
}

function addStoneLantern(x, z, scale = 1) {
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.16, 0, 0.32, 1.65, 0.06)
    D.rect(g, -0.48, 1.45, 0.96, 0.55, 0.08)
    D.poly(g, [[-0.62, 2], [0, 2.35], [0.62, 2]])
    D.rect(g, -0.36, 0, 0.72, 0.18, 0.05)
  }, { w: 1.4, h: 2.4, name: 'stone lantern' })
  const handle = H.popup(pts, paintPaper(C.stone, C.redDark, 'brick'), {
    x, z, cross: 'half-front', scale: scale * ENVIRONMENT_SCALE, solid: 0.28,
  })
  ambient.push(handle)
}

function polygon(n, radius, squash = 1) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    return [Math.cos(a) * radius, Math.sin(a) * radius * squash]
  })
}

function templePaint(base, ornament = C.gold) {
  return (P) => {
    P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.16), 0.5)
    P.felt(0.55)
    P.marks('stripe', { color: ornament, alpha: 0.58, size: 0.09 })
    P.marks('dot', { color: '#f2dfad', alpha: 0.42, size: 0.045, density: 0.35 })
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 })
  }
}

function signPaint(P) {
  P.gradient('#ead8ad', '#c99b55', 0.48)
  P.felt(0.62)
  P.marks('brick', { color: C.redDark, alpha: 0.34, size: 0.08 })
  P.layer((g) => {
    g.fillStyle = C.ink
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = '700 0.48px serif'
    g.fillText('祈年殿', 0, 1.9)
  }, C.ink, { lip: 0.3, shadow: 0.35, depth: 0.25 })
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 })
}

function registerConstructionHinge(node, spec, index) {
  node.position.y = spec.y
  const handle = hinge(node, {
    at: new THREE.Vector3(TEMPLE.x, 0.035, TEMPLE.z),
    yaw: 0,
    open: 1,
    size: 0.66 + index * 0.06,
    flat: Math.PI / 2 - 0.012,
    rest: 0,
  })
  Object.assign(handle, {
    order: 7 + index * 0.2,
    swayAmp: 0,
    size: 0.66 + index * 0.06,
    x: TEMPLE.x,
    z: TEMPLE.z,
    jit: 0,
    id: H.hinges.length,
    sight: true,
    groundY: 0.035,
  })
  node.userData.follow?.(1)
  H.hinges.push(handle)
  H.scene.add(handle.group)
  return handle
}

function buildTemple() {
  // Three complete paper volumes wait above the camera and fall into the printed foundation rings
  // on the first visit. They never fade, scale, or get replaced by different geometry.
  const tierSpecs = [
    { radius: 3.72, sides: 10, y: 0.04, h: 1.42, roofH: 1.02, wall: C.redDark, roof: C.tealDark, seed: 610 },
    { radius: 2.92, sides: 10, y: 1.48, h: 1.26, roofH: 0.94, wall: C.red, roof: C.teal, seed: 710 },
    { radius: 2.12, sides: 10, y: 2.76, h: 1.14, roofH: 1.52, wall: C.redDark, roof: C.tealDark, seed: 810 },
  ].map((spec) => ({
    ...spec,
    radius: spec.radius * TEMPLE_SCALE,
    y: 0.04 + (spec.y - 0.04) * TEMPLE_SCALE,
    h: spec.h * TEMPLE_SCALE,
    roofH: spec.roofH * TEMPLE_SCALE,
  }))
  const tierHandles = tierSpecs.map((spec, index) => {
    const node = prismFold(polygon(spec.sides, spec.radius, 0.72), {
      h: spec.h,
      roof: 'pyramid',
      roofH: spec.roofH,
      paper: H.paper,
      seed: spec.seed,
      thickness: 0.075,
      edgeWidth: 0.075,
      center: true,
      paints: {
        wall: templePaint(spec.wall, C.gold),
        roof: templePaint(spec.roof, C.gold),
      },
      print: { pxPerUnit: 46, effects: 1 },
    })
    return registerConstructionHinge(node, spec, index)
  })

  const signPts = [
    [-0.14, 0], [0.14, 0], [0.14, 1.5], [1.34, 1.5], [1.58, 1.88],
    [1.34, 2.26], [-1.34, 2.26], [-1.58, 1.88], [-1.34, 1.5], [-0.14, 1.5],
  ]
  const sign = H.popup(signPts, signPaint, {
    x: SITE.signX,
    z: SITE.signZ,
    yaw: -0.18,
    cross: 'half-front',
    second: { scale: 0.62, ymax: 1.42 },
    scale: 0.92,
    edge: 0.075,
  })
  sign.groundY = sign.group.position.y
  landmarkHandles.push(...tierHandles, sign)

  for (const handle of landmarkHandles) handle.group.traverse((object) => { object.userData.landmarkId = TEMPLE_ID })
  H.spots.temple = [TEMPLE.x, TEMPLE.z]
  return { tierHandles, sign }
}

function plainPaint(color, accent = null) {
  return (P) => {
    P.gradient(P2.shade(color, 0.1), P2.shade(color, -0.12), 0.5)
    P.felt(0.65)
    if (accent) P.marks('dot', { color: accent, alpha: 0.5, size: 0.08, density: 0.45 })
    P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 })
  }
}

function heroDoll() {
  const group = new THREE.Group()
  const body = new THREE.Group()
  group.add(body)
  const limbs = []
  const thickness = 0.055

  const addCard = (pts, paint, { x = 0, y = 0, z = 0, ry = 0, parent = body, name = '' } = {}) => {
    const card = makeCard(pts, { paint, paper: H.paper, thickness, edgeWidth: 0.045, pxPerUnit: 68, seed: 400 + group.children.length + body.children.length, back: 'mirror', folds: [] })
    card.position.set(x, y, z); card.rotation.y = ry; card.name = name; parent.add(card)
    return card
  }
  const rect = (w, h) => P2.shape.roundedRect(w, h, Math.min(w, h) * 0.24)
  const oval = (w, h) => polygon(28, 0.5).map(([x, y]) => [x * w, (y + 0.5) * h])

  addCard(rect(0.9, 1.25), plainPaint(C.coat, C.gold), { y: 1.05, z: 0.04, name: 'coat front' })
  addCard(rect(0.55, 1.2), plainPaint(P2.shade(C.coat, -0.08), C.gold), { y: 1.07, z: -0.33, ry: -Math.PI / 2, name: 'coat profile' })
  addCard(oval(0.76, 0.76), plainPaint(C.skin, '#a24a35'), { y: 2.34, z: 0.12, name: 'face' })
  addCard(oval(0.52, 0.7), plainPaint(P2.shade(C.skin, -0.05), C.ink), { y: 2.36, z: -0.3, ry: -Math.PI / 2, name: 'head profile' })
  addCard(P2.shape.roundedRect(1.18, 0.28, 0.12), plainPaint(C.gingko, C.red), { y: 3.05, z: 0.18, name: 'hat brim' })
  addCard(mound(0.82, 0.5, 5), plainPaint(C.gingko, C.red), { y: 3.12, z: 0.12, name: 'hat crown' })
  // The backpack has its own rear layers, clear of the torso profile's sweep.
  addCard(P2.shape.roundedRect(0.72, 1.05, 0.2), plainPaint(C.backpack, C.gold), { y: 1.15, z: -0.8, name: 'backpack' })
  addCard(P2.shape.roundedRect(0.42, 0.95, 0.16), plainPaint(P2.shade(C.backpack, -0.08), C.gold), { y: 1.2, z: -1.15, ry: -Math.PI / 2, name: 'backpack profile' })

  for (const [i, x] of [-0.31, 0.31].entries()) {
    const hip = new THREE.Group(); hip.position.set(x, 1.22, -0.13); body.add(hip)
    addCard(rect(0.25, 1.04), plainPaint(C.trousers, '#b08d55'), { y: -1.02, parent: hip, name: `leg ${i}` })
    addCard(rect(0.2, 0.96), plainPaint(P2.shade(C.trousers, -0.08)), { y: -0.98, z: -0.16, ry: -Math.PI / 2, parent: hip, name: `leg profile ${i}` })
    limbs.push({ pivot: hip, side: i ? -1 : 1, amount: 0.42 })
  }
  for (const [i, x] of [-0.62, 0.62].entries()) {
    const shoulder = new THREE.Group(); shoulder.position.set(x, 2.05, 0); body.add(shoulder)
    addCard(rect(0.22, 0.92), plainPaint(C.coat, C.gold), { y: -0.86, parent: shoulder, name: `arm ${i}` })
    addCard(rect(0.17, 0.84), plainPaint(P2.shade(C.coat, -0.08)), { y: -0.82, z: -0.14, ry: -Math.PI / 2, parent: shoulder, name: `arm profile ${i}` })
    limbs.push({ pivot: shoulder, side: i ? 1 : -1, amount: 0.34 })
  }

  group.userData.stride = (walked, gait) => {
    const wave = Math.sin(walked * 4.4) * gait
    for (const limb of limbs) limb.pivot.rotation.x = wave * limb.side * limb.amount
    body.position.y = Math.abs(Math.sin(walked * 4.4)) * 0.025 * gait
  }
  return group
}

const temple = buildTemple()

if (H.flags.TEST) {
  addTree(5, -7, 'gingko', 0.85)
  addShrub(-4.5, -4, C.pine, 0.9)
} else {
  const treePlan = [
    [-18, -23, 'pine', 1.15], [-13, -25, 'gingko', 1], [5, -25, 'pine', 1.05], [11, -21, 'gingko', 1.12],
    [-18, -6, 'gingko', 0.92], [15, -8, 'pine', 1.12], [-15, 8, 'pine', 1.2], [-7, 12, 'gingko', 1.05],
    [15, 9, 'gingko', 1.2], [21, -1, 'pine', 1.25], [-24, -14, 'gingko', 1.18], [2, 14, 'pine', 1.1],
  ]
  for (const [x, z, kind, scale] of treePlan) addTree(x, z, kind, scale)
  for (const [x, z, color, scale] of [
    [-18, -17, C.pine, 1], [2, -18, C.gingko, 0.8], [8, -12, C.pine, 1], [-3, -3, C.gingko, 0.9],
    [12, 2, C.pine, 1.1], [-11, 2, C.pine, 0.92], [5, 8, C.gingko, 0.85], [-18, 12, C.gingko, 1.15],
  ]) addShrub(x, z, color, scale)
  for (const [x, z, scale] of [[-18, -12, 0.9], [1, -13, 0.82], [-2, -5, 0.76], [8, -2, 0.74]]) addStoneLantern(x, z, scale)
}

const doll = heroDoll()
const hero = H.popup(null, null, { node: doll, height: 3.55, x: H.flags.TEST ? 4 : HERO_AT.x, z: H.flags.TEST ? -2 : HERO_AT.z, sway: 0.08, scale: 1 })
H.setHero(hero, { stride: doll.userData.stride, step: 1.05, surface: () => 'paper' })
ambient.push(hero)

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

  if (templeLifecycle.revealState === 'RESTING' && distance <= CONSTRUCTION_TRIGGER_RADIUS) beginConstruction(distance)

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
      try { localStorage.setItem(BUILD_KEY, 'built') } catch { /* storage can be unavailable */ }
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
          : distance < CONSTRUCTION_TRIGGER_RADIUS + 1 ? '已进入营建范围，第一层构件即将落下…' : '沿朱砂纸路前往道路左侧的天坛地基'
      emitStatus('WALKING', distance, hint)
    }
  } else if (templeLifecycle.revealState !== 'REVEALING' && Math.abs(distance - lastReportedDistance) > 0.35) {
    const constructionState = legacyConstructionState()
    const hint = constructionState === 'BUILT'
      ? (distance < 13 ? '祈年殿就在前方，可点击建筑查看介绍' : '已建成的祈年殿会一直留在地图上')
      : (distance < CONSTRUCTION_TRIGGER_RADIUS + 1 ? '已接近营建范围，三层构件即将依次落下' : '点击纸质地面，前往道路左侧的天坛地基')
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

H.start()

// The landscape is permanent. Completed volumes begin above the camera for the one-time drop sequence.
ambient.forEach((handle, index) => H.fold(handle, true, Math.min(index * 0.018, 0.45)))
if (templeLifecycle.revealState === 'REVEALED') {
  landmarkHandles.forEach((handle) => handle.reset(1))
  temple.tierHandles.forEach((handle) => {
    handle.group.position.y = handle.groundY
  })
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

H.renderer.domElement.addEventListener('pointerdown', (event) => {
  pointerStart = { x: event.clientX, y: event.clientY }
})

H.renderer.domElement.addEventListener('pointerup', (event) => {
  if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) return
  pointerStart = null
  const rect = H.renderer.domElement.getBoundingClientRect()
  pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
  raycaster.setFromCamera(pointer, H.camera)

  const landmarkHit = raycaster.intersectObjects(H.scene.children, true).find((hit) => {
    for (let object = hit.object; object; object = object.parent) if (object.userData.landmarkId === TEMPLE_ID) return true
    return false
  })
  if (landmarkHit && window.__craftTravel.distance < 13) {
    if (templeLifecycle.revealState === 'REVEALED') {
      window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: TEMPLE_ID } }))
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

window.addEventListener('crafttravel:close-card', () => {
  const distance = window.__craftTravel.distance
  emitStatus(distance < 10 ? 'EXPLORING' : 'IDLE', distance, distance < 10 ? '继续探索天坛纸景' : '点击纸面继续旅行')
})

window.__craftTravel = {
  ready: true,
  distance: Math.hypot(HERO_AT.x - TEMPLE.x, HERO_AT.z - TEMPLE.z),
  proximity: proximityState,
  progress: 0,
  get construction() { return legacyConstructionState() },
  get landmarkState() { return templeLifecycle },
  get destination() { return destination },
  goToTemple() { destination = { x: TEMPLE.x + 4.5, z: TEMPLE.z + 4 } },
  openLandmark() { window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: TEMPLE_ID } })) },
  temple,
}

emitStatus('IDLE', window.__craftTravel.distance, wasTempleBuilt ? '祈年殿已经建成，并会一直留在道路左侧' : '道路左侧是祈年殿地基圆环，抵达圆环前就会触发逐层搭建')
