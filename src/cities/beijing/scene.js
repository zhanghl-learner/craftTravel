// Beijing-specific paper composition. Runtime lifecycle and interaction remain in papercraft/scene.js.
import * as P2 from 'papercraft/lib/paperkit-2d.js'
import { hinge, makeCard, prismFold } from 'papercraft/lib/paperkit-3d.js'
import { SUMMER_PALACE_ID, TEMPLE_OF_HEAVEN_ID } from './data.ts'

export const BEIJING_PALETTE = {
  page: '#f5ead2', ground: '#d9c89e', groundDark: '#c8b783', road: '#a93b2f', roadDark: '#7a2825',
  red: '#a93b2f', redDark: '#742722', teal: '#3e746f', tealDark: '#2d5858', gold: '#d7a23a',
  pine: '#49634a', gingko: '#d8a83f', trunk: '#75503b', stone: '#d6c9ad', stoneDark: '#ad9a7a',
  coat: '#3f6678', trousers: '#544a3d', skin: '#edcba8', backpack: '#a64b32', ink: '#3a2318',
}

export const BEIJING_HERO_START = { x: 10, z: 8 }

const TEMPLE_SCALE = 0.78
const ENVIRONMENT_SCALE = 0.62
const DROP_PLAN = [
  { start: 0.2, duration: 0.85, height: 48 },
  { start: 1.25, duration: 0.85, height: 56 },
  { start: 2.3, duration: 0.85, height: 64 },
]
const SIGN_DROP = { start: 3.35, duration: 0.72, height: 42 }

export function createBeijingHarnessConfig(cityDefinition) {
  const temple = cityDefinition.landmarks.find(({ id }) => id === TEMPLE_OF_HEAVEN_ID)
  if (!temple) throw new Error(`Beijing scene requires landmark ${TEMPLE_OF_HEAVEN_ID}`)
  const C = BEIJING_PALETTE
  return {
    ground: C.ground,
    stock: C.page,
    bounds: { x0: -44, x1: 44, z0: -44, z1: 30 },
    view: { pitch: 48, dist: 58, fov: 27, target: [0, 1.7, -5], follow: [-7.5, -8] },
    testView: { dist: 28, target: [0, 1.7, -5] },
    light: { key: '#ffd7aa', keyIntensity: 3, fill: '#f1dbc0', fillIntensity: 0.82, leak: '#8b5433', softness: 0.27, maxPenumbra: 1.25 },
    lens: { maxBlur: 16, haze: '#cfb98e', hazeStart: 38, hazeEnd: 92, hazeAmount: 0.2, greenDesat: 0.1 },
    walkArea: { x0: -21, x1: 19, z0: -27, z1: 14 },
    camBox: { x0: -4, x1: 4, z0: -9, z1: -2 },
    subject: [temple.scenePosition.x, temple.scenePosition.z],
    play: true,
    autoOpen: false,
  }
}

export function buildBeijingScene(H, cityDefinition) {
  const definition = cityDefinition.landmarks.find(({ id }) => id === TEMPLE_OF_HEAVEN_ID)
  if (!definition) throw new Error(`Beijing scene requires landmark ${TEMPLE_OF_HEAVEN_ID}`)
  const summerDefinition = cityDefinition.landmarks.find(({ id }) => id === SUMMER_PALACE_ID)
  if (!summerDefinition) throw new Error(`Beijing scene requires landmark ${SUMMER_PALACE_ID}`)

  const C = BEIJING_PALETTE
  const TEMPLE = definition.scenePosition
  const SUMMER = summerDefinition.scenePosition
  const SITE = { signX: TEMPLE.x + 4.1, signZ: TEMPLE.z + 2.2 }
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

    for (let ring = 3; ring >= 0; ring--) {
      g.strokeStyle = ring % 2 ? P2.rgba(C.stoneDark, 0.48) : P2.rgba('#f0e3c8', 0.7)
      g.lineWidth = (0.18 + ring * 0.04) * ppu
      g.beginPath()
      g.ellipse(X(TEMPLE.x), Z(TEMPLE.z), (4 - ring * 0.36) * ppu, (3.08 - ring * 0.27) * ppu, 0, 0, Math.PI * 2)
      g.stroke()
    }
    g.strokeStyle = P2.rgba(C.tealDark, 0.7)
    g.lineWidth = 0.24 * ppu
    g.beginPath()
    g.ellipse(X(SUMMER.x), Z(SUMMER.z), 4.5 * ppu, 3.35 * ppu, -0.15, 0, Math.PI * 2)
    g.stroke()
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
      at: new THREE.Vector3(TEMPLE.x, 0.035, TEMPLE.z), yaw: 0, open: 1,
      size: 0.66 + index * 0.06, flat: Math.PI / 2 - 0.012, rest: 0,
    })
    Object.assign(handle, {
      order: 7 + index * 0.2, swayAmp: 0, size: 0.66 + index * 0.06,
      x: TEMPLE.x, z: TEMPLE.z, jit: 0, id: H.hinges.length, sight: true, groundY: 0.035,
    })
    node.userData.follow?.(1)
    H.hinges.push(handle)
    H.scene.add(handle.group)
    return handle
  }

  function buildTemple() {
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
        h: spec.h, roof: 'pyramid', roofH: spec.roofH, paper: H.paper, seed: spec.seed,
        thickness: 0.075, edgeWidth: 0.075, center: true,
        paints: { wall: templePaint(spec.wall, C.gold), roof: templePaint(spec.roof, C.gold) },
        print: { pxPerUnit: 46, effects: 1 },
      })
      return registerConstructionHinge(node, spec, index)
    })

    const signPts = [
      [-0.14, 0], [0.14, 0], [0.14, 1.5], [1.34, 1.5], [1.58, 1.88],
      [1.34, 2.26], [-1.34, 2.26], [-1.58, 1.88], [-1.34, 1.5], [-0.14, 1.5],
    ]
    const sign = H.popup(signPts, signPaint, {
      x: SITE.signX, z: SITE.signZ, yaw: -0.18, cross: 'half-front',
      second: { scale: 0.62, ymax: 1.42 }, scale: 0.92, edge: 0.075,
    })
    sign.groundY = sign.group.position.y
    landmarkHandles.push(...tierHandles, sign)
    for (const handle of landmarkHandles) {
      handle.group.traverse((object) => { object.userData.landmarkId = definition.id })
    }
    H.spots.temple = [TEMPLE.x, TEMPLE.z]
    return { definition, tierHandles, sign, handles: landmarkHandles, dropPlan: DROP_PLAN, signDrop: SIGN_DROP }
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
  function buildSummerPalace() {
    const handles = []
    const stages = []
    const add = (pts, paint, x, z, stage, options = {}) => {
      const handle = H.popup(pts, paint, { x: SUMMER.x + x, z: SUMMER.z + z, yaw: 0, edge: 0.065, ...options })
      handle.group.traverse((object) => { object.userData.landmarkId = SUMMER_PALACE_ID })
      handles.push(handle)
      stages.push(stage)
      return handle
    }
    // Five separate hinged layers: a water flap, lake leaves, hill folds, then garden silhouettes.
    add([[-3.5, 0], [3.4, 0], [3.35, 2.55], [2.1, 3.45], [-1.7, 3.25], [-3.4, 2.15]],
      paintPaper('#2f6875', '#b5d9d4', 'wave'), 0, 2.25, 0, { scale: 0.96, self: true })
    add([[-2.85, 0], [2.85, 0], [2.65, 1.65], [0.3, 2.65], [-2.65, 1.7]],
      paintPaper('#63a4a9', '#d8e9dd', 'wave'), -0.25, 1.85, 1, { scale: 0.91, self: true })
    add([[-1.5, 0], [1.5, 0], [2.45, 1.15], [1.4, 2.55], [0.2, 3.1], [-1.2, 2.3], [-2.4, 1.1]],
      paintPaper(C.pine, '#c7be78', 'leaf'), 0.5, -1.35, 2, { scale: 0.98 })
    add([[-1.2, 0], [1.2, 0], [1.85, 0.95], [0.6, 2.1], [-0.65, 1.8], [-1.7, 0.8]],
      paintPaper('#718665', '#dfc88b', 'leaf'), 0.45, -1.05, 2, { scale: 0.86 })
    const pavilion = [[-0.85, 0], [0.85, 0], [0.85, 1.25], [1.15, 1.25], [0, 2.05], [-1.15, 1.25], [-0.85, 1.25]]
    add(pavilion, templePaint(C.red, C.gold), 0.4, -2.05, 3, { cross: 'half-front', scale: 0.75 })
    add(pavilion, templePaint(C.redDark, C.gold), -2.1, -0.95, 3, { cross: 'half-front', scale: 0.54 })
    add([[-1.8, 0], [1.8, 0], [1.8, 0.5], [-1.8, 0.5]], paintPaper(C.stone, C.stoneDark, 'brick'), 1.1, 1.55, 4, { scale: 0.65 })
    add([[-0.12, 0], [0.12, 0], [0.12, 1.25], [1.1, 1.25], [1.3, 1.65], [-1.3, 1.65], [-1.1, 1.25], [-0.12, 1.25]],
      (P) => { P.gradient('#ead8ad', '#c99b55', 0.48); P.felt(0.6); P.layer((g) => { g.fillStyle = C.ink; g.textAlign = 'center'; g.font = '700 0.4px serif'; g.fillText('颐和园', 0, 1.48) }, C.ink) }, 3.45, 0.6, 4, { cross: 'half-front', scale: 0.72 })
    return { definition: summerDefinition, handles, stages }
  }
  const summer = buildSummerPalace()
  if (H.flags.TEST) {
    addTree(5, -7, 'gingko', 0.85)
    addShrub(-4.5, -4, C.pine, 0.9)
  } else {
    const treePlan = [
      [-18, -23, 'pine', 1.15], [-13, -25, 'gingko', 1], [5, -25, 'pine', 1.05], [11, -21, 'gingko', 1.12],
      [-18, -6, 'gingko', 0.92], [18, -7, 'pine', 1.12], [-15, 8, 'pine', 1.2], [-7, 12, 'gingko', 1.05],
      [15, 9, 'gingko', 1.2], [21, -1, 'pine', 1.25], [-24, -14, 'gingko', 1.18], [2, 14, 'pine', 1.1],
    ]
    for (const [x, z, kind, scale] of treePlan) addTree(x, z, kind, scale)
    for (const [x, z, color, scale] of [
      [-18, -17, C.pine, 1], [2, -18, C.gingko, 0.8], [6, -10, C.pine, 1], [-3, -3, C.gingko, 0.9],
      [12, 2, C.pine, 1.1], [-11, 2, C.pine, 0.92], [5, 8, C.gingko, 0.85], [-18, 12, C.gingko, 1.15],
    ]) addShrub(x, z, color, scale)
    for (const [x, z, scale] of [[-18, -12, 0.9], [1, -13, 0.82], [-2, -5, 0.76], [8, -2, 0.74]]) addStoneLantern(x, z, scale)
  }

  const doll = heroDoll()
  const heroStart = H.flags.TEST ? { x: 4, z: -2 } : BEIJING_HERO_START
  const heroHandle = H.popup(null, null, { node: doll, height: 3.55, x: heroStart.x, z: heroStart.z, sway: 0.08, scale: 1 })
  ambient.push(heroHandle)

  return {
    cityId: cityDefinition.id,
    hero: { handle: heroHandle, stride: doll.userData.stride, start: heroStart },
    ambient,
    landmarks: { [definition.id]: temple, [summerDefinition.id]: summer },
  }
}
