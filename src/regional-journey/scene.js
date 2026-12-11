// PAPER SPEC — CT-P6-JOURNEY-SCENE-002
// BRIEF      Synthetic player-controlled journey; an accordion travel scroll, never a real route or China map.
// SUBJECT    One continuous narrow paper corridor with three unequal authored folds driven by JourneyPlan.paperLength.
// STOCK      Warm fibrous travel-journal card on a darker tabletop sheet; every standing form has a printed cut edge.
// PALETTE    parchment #ead9b6; ochre #c69b59; indigo #466879; vermilion #a54b3d; sage #758266; ink #4a3327.
// LIGHT      Side-warm key with umber shadows; matte Lambert paper only.
// LENS       28° macro lens, 48° pitch, guided follow that keeps the next scroll fold in view.
// GROUND     Long printed scrapbook strip, dashed stitched route, segment seams and quiet journey motifs.
// LAYOUT     Three continuous authored polylines; corridor width 4.4; route length follows paperLength, never km.
// MOTION     Traveler walks by keys/click; SCENIC hills unfold from creases once; no scale-pop or autoplay completion.
// LIFE       Sparse abstract field cards and route tabs only; no real place, weather, city, or landmark content.
// TYPES      Multi-card T-built traveler; facing route tabs; layered scenic hill cards on individual hinges.
// SOUND      Harness paper footsteps and flap events only.
// BANNED     Real geography, km UI, GIS roads, Landmark lifecycle, midway resume, renderer persistence, NavMesh, physics, glossy materials.
// QA         Settled, mid-rise, close/walking, corridor clamp, encounter once, completion, two lifecycle loops.

import * as P2 from 'papercraft/lib/paperkit-2d.js'
import { makeCard } from 'papercraft/lib/paperkit-3d.js'
import { createHarness } from '../papercraft/harness.js'
import { progressRepository } from '../progress/runtime.ts'
import { getDiscoveredEncounterIds } from '../progress/schema.ts'
import { EventListenerScope } from '../runtime/eventListenerScope.ts'
import { revealJourneyEncounters } from './encounters.ts'
import {
  clampPointToJourneyCorridor,
  isJourneyComplete,
  resolveJourneyProgress,
} from './progression.ts'
import {
  SYNTHETIC_JOURNEY_ENCOUNTERS,
  SYNTHETIC_JOURNEY_LAYOUT,
} from './syntheticJourney.ts'

const C = {
  table: '#b9a77d', tableDark: '#a58d64', stock: '#f7edd7', strip: '#ead9b6', stripLight: '#f3e5c8',
  stripDark: '#cfb47c', ink: '#4a3327', ochre: '#c69b59', indigo: '#466879', indigoDark: '#304c5b',
  vermilion: '#a54b3d', vermilionDark: '#73352f', sage: '#758266', sageDark: '#4f6150', gold: '#d8aa4d',
  skin: '#e8c39e', trousers: '#554b42', shadow: '#80523b',
}

const START = SYNTHETIC_JOURNEY_LAYOUT.segments[0].points[0]
const END = SYNTHETIC_JOURNEY_LAYOUT.segments.at(-1).points.at(-1)
const PROGRESS_EVENT_INTERVAL = 140
const PROGRESS_EVENT_DELTA = 0.01
let sceneInstanceCount = 0

function paintPaper(base, accent, motif = 'dot') {
  return (P) => {
    P.gradient(P2.shade(base, 0.13), P2.shade(base, -0.15), 0.48)
    P.felt(0.68)
    P.marks(motif, { color: accent, alpha: 0.48, size: 0.075, density: 0.42 })
    P.innerShade(C.ink, { alpha: 0.24, blurPx: 7 })
  }
}

function buildTraveler(H) {
  const { THREE } = H
  const group = new THREE.Group()
  const body = new THREE.Group()
  const limbs = []
  group.add(body)
  let cardSeed = 920
  const rect = (w, h) => P2.shape.roundedRect(w, h, Math.min(w, h) * 0.22)
  const polygon = (count, width, height) => Array.from({ length: count }, (_, index) => {
    const angle = index / count * Math.PI * 2
    return [Math.cos(angle) * width / 2, (Math.sin(angle) + 1) * height / 2]
  })
  const addCard = (points, paint, { x = 0, y = 0, z = 0, ry = 0, parent = body, name = '' } = {}) => {
    const card = makeCard(points, {
      paint, paper: H.paper, thickness: 0.055, edgeWidth: 0.045, pxPerUnit: 62,
      seed: cardSeed++, back: 'mirror', folds: [],
    })
    card.position.set(x, y, z)
    card.rotation.y = ry
    card.name = name
    parent.add(card)
    return card
  }

  addCard(rect(0.88, 1.22), paintPaper(C.indigo, C.gold, 'stripe'), { y: 1.02, z: 0.04, name: 'journey coat front' })
  addCard(rect(0.5, 1.16), paintPaper(C.indigoDark, C.gold, 'stripe'), { y: 1.05, z: -0.31, ry: -Math.PI / 2, name: 'journey coat profile' })
  addCard(polygon(24, 0.76, 0.76), paintPaper(C.skin, C.vermilion, 'dot'), { y: 2.3, z: 0.12, name: 'journey face' })
  addCard(polygon(24, 0.48, 0.68), paintPaper(P2.shade(C.skin, -0.05), C.ink, 'dot'), { y: 2.34, z: -0.28, ry: -Math.PI / 2, name: 'journey head profile' })
  addCard(rect(1.14, 0.25), paintPaper(C.ochre, C.vermilion, 'stripe'), { y: 3.01, z: 0.17, name: 'journey hat brim' })
  addCard(P2.shape.mound(P2.rng(921), { w: 0.8, h: 0.48, lobes: 5, depth: 0.18 }), paintPaper(C.ochre, C.vermilion, 'stripe'), { y: 3.06, z: 0.11, name: 'journey hat crown' })
  addCard(rect(0.7, 1.02), paintPaper(C.vermilion, C.gold, 'brick'), { y: 1.13, z: -0.76, name: 'journey pack' })
  addCard(rect(0.38, 0.92), paintPaper(C.vermilionDark, C.gold, 'brick'), { y: 1.16, z: -1.05, ry: -Math.PI / 2, name: 'journey pack profile' })

  for (const [index, x] of [-0.3, 0.3].entries()) {
    const hip = new THREE.Group()
    hip.position.set(x, 1.2, -0.13)
    body.add(hip)
    addCard(rect(0.24, 1), paintPaper(C.trousers, C.ochre), { y: -0.98, parent: hip, name: `journey leg ${index}` })
    addCard(rect(0.18, 0.91), paintPaper(P2.shade(C.trousers, -0.08), C.ochre), { y: -0.94, z: -0.15, ry: -Math.PI / 2, parent: hip, name: `journey leg profile ${index}` })
    limbs.push({ pivot: hip, side: index ? -1 : 1, amount: 0.42 })
  }
  for (const [index, x] of [-0.6, 0.6].entries()) {
    const shoulder = new THREE.Group()
    shoulder.position.set(x, 2.02, 0)
    body.add(shoulder)
    addCard(rect(0.21, 0.88), paintPaper(C.indigo, C.gold), { y: -0.82, parent: shoulder, name: `journey arm ${index}` })
    addCard(rect(0.16, 0.8), paintPaper(C.indigoDark, C.gold), { y: -0.78, z: -0.13, ry: -Math.PI / 2, parent: shoulder, name: `journey arm profile ${index}` })
    limbs.push({ pivot: shoulder, side: index ? 1 : -1, amount: 0.34 })
  }
  group.userData.stride = (walked, gait) => {
    const wave = Math.sin(walked * 4.4) * gait
    for (const limb of limbs) limb.pivot.rotation.x = wave * limb.side * limb.amount
    body.position.y = Math.abs(Math.sin(walked * 4.4)) * 0.025 * gait
  }
  return group
}

function addRouteDecor(H) {
  const ambient = []
  const random = P2.rng(20261210)
  const mound = (w, h, lobes = 6) => P2.shape.mound(random, { w, h, lobes, depth: 0.22 })
  const plans = [
    [-4.1, 19, C.sage, 1.05], [4.15, 15, C.ochre, 0.9], [-4.2, 11, C.indigo, 0.82],
    [4.2, 5, C.sage, 1], [-4.15, 1, C.vermilion, 0.78], [4.1, -7, C.ochre, 0.92],
    [-4.2, -12, C.indigo, 0.88], [4.15, -17, C.sage, 1.03], [-4.1, -23, C.vermilion, 0.84],
  ]
  for (const [x, z, color, scale] of plans) {
    ambient.push(H.popup(P2.roughen(mound(2.8 * scale, 1.55 * scale), random, { amp: 0.03 }), paintPaper(color, C.stripLight, 'leaf'), {
      x, z, scale, sway: 0.14, res: 0.8,
    }))
  }
  for (const [index, z] of [20, 13, 5.5, -7.5, -15, -24].entries()) {
    const x = index % 2 ? -4.5 : 4.5
    const tab = [[-0.18, 0], [0.18, 0], [0.18, 1.15], [0.58, 1.4], [0.18, 1.65], [-0.18, 1.65]]
    ambient.push(H.popup(tab, paintPaper(index % 2 ? C.indigo : C.vermilion, C.gold, 'stripe'), {
      x, z, cross: 'half-front', second: { scale: 0.55, ymax: 0.92 }, scale: 0.78, res: 0.8,
    }))
  }
  return ambient
}

function buildScenicReveal(H) {
  const random = P2.rng(603)
  const scenic = []
  const layers = [
    { x: -3.9, z: -1.7, w: 4.3, h: 2.2, color: C.sageDark },
    { x: -4.15, z: -2.2, w: 4.8, h: 2.8, color: C.sage },
    { x: -3.65, z: -2.8, w: 4, h: 3.4, color: C.indigo },
    { x: -4.05, z: -3.35, w: 3.4, h: 3.9, color: C.ochre },
  ]
  for (const [index, layer] of layers.entries()) {
    const points = P2.roughen(P2.shape.mound(random, { w: layer.w, h: layer.h, lobes: 5 + index, depth: 0.2 }), random, { amp: 0.025 })
    scenic.push(H.popup(points, paintPaper(layer.color, index % 2 ? C.gold : C.stripLight, index % 2 ? 'chevron' : 'stripe'), {
      x: layer.x, z: layer.z, yaw: -0.12, order: 14 + index * 0.22, res: 0.9,
    }))
  }
  return scenic
}

export function mount({ container }, session) {
  if (!session || session.journeyId !== 'synthetic-walk-demo') {
    throw new Error('Regional Journey requires the supported synthetic session')
  }
  const instanceId = `regional-journey-${++sceneInstanceCount}`
  const progressAtMount = progressRepository.get()
  const persistedEncounterIds = getDiscoveredEncounterIds(
    progressAtMount,
    SYNTHETIC_JOURNEY_ENCOUNTERS.map(({ id }) => id),
  )
  const journeyPreviouslyCompleted = progressAtMount.journeys[session.journeyId]?.completed === true
  const H = createHarness({
    ground: C.table,
    stock: C.stock,
    bounds: { x0: -10, x1: 10, z0: -31, z1: 27 },
    view: { yaw: 0, pitch: 48, dist: 29, fov: 28, target: [0, 1.6, 17], follow: [0, -6.5] },
    testView: { dist: 24, target: [0, 1.6, -2] },
    light: {
      key: '#ffd8ae', keyIntensity: 3, fill: '#ecdac1', fillIntensity: 0.78,
      leak: C.shadow, softness: 0.25, maxPenumbra: 0.9,
    },
    lens: {
      maxBlur: 14, focusBand: 0.36, ramp: 0.3, haze: '#c5ad82', hazeStart: 34,
      hazeEnd: 76, hazeAmount: 0.16, greenDesat: 0.08,
    },
    walkArea: { x0: -3.05, x1: 3.05, z0: -27.2, z1: 23.2 },
    subject: [START.x, START.z],
    play: true,
    autoOpen: false,
  })
  container.appendChild(H.renderer.domElement)
  const listenerScope = new EventListenerScope()
  const { THREE } = H

  H.printGround(({ g, ppu, X, Z, washes, drifts, rnd }) => {
    washes([C.table, C.tableDark, '#c8b88f', '#aa936c'])
    g.save()
    g.fillStyle = C.strip
    g.strokeStyle = P2.rgba(C.ink, 0.46)
    g.lineWidth = 0.09 * ppu
    g.beginPath()
    g.moveTo(X(-5.65), Z(25.5)); g.lineTo(X(5.55), Z(25.1));
    g.lineTo(X(5.8), Z(-29)); g.lineTo(X(-5.5), Z(-28.7)); g.closePath(); g.fill(); g.stroke()

    for (const z of [8, -10]) {
      g.strokeStyle = P2.rgba(C.ink, 0.32)
      g.lineWidth = 0.055 * ppu
      g.setLineDash([0.35 * ppu, 0.2 * ppu])
      g.beginPath(); g.moveTo(X(-5.3), Z(z)); g.lineTo(X(5.3), Z(z)); g.stroke()
      g.setLineDash([])
      g.strokeStyle = 'rgba(255,247,225,.5)'
      g.beginPath(); g.moveTo(X(-5.3), Z(z + 0.16)); g.lineTo(X(5.3), Z(z + 0.16)); g.stroke()
    }

    const routePoints = SYNTHETIC_JOURNEY_LAYOUT.segments.flatMap((segment, index) => index ? segment.points.slice(1) : segment.points)
    g.strokeStyle = P2.rgba(C.vermilionDark, 0.55)
    g.lineWidth = 0.26 * ppu
    g.lineCap = 'round'
    g.setLineDash([0.42 * ppu, 0.32 * ppu])
    g.beginPath()
    routePoints.forEach((point, index) => index ? g.lineTo(X(point.x), Z(point.z)) : g.moveTo(X(point.x), Z(point.z)))
    g.stroke()
    g.setLineDash([])
    for (const [index, point] of [routePoints[0], routePoints[3], routePoints[6], routePoints.at(-1)].entries()) {
      g.fillStyle = index === 3 ? C.vermilion : index % 2 ? C.indigo : C.ochre
      g.beginPath(); g.arc(X(point.x), Z(point.z), 0.28 * ppu, 0, Math.PI * 2); g.fill()
      g.strokeStyle = P2.rgba(C.stock, 0.8); g.lineWidth = 0.08 * ppu; g.stroke()
    }
    g.restore()

    drifts((x, y) => {
      g.fillStyle = rnd() > 0.5 ? 'rgba(85,57,36,.12)' : 'rgba(255,246,223,.24)'
      g.beginPath(); g.ellipse(x, y, 1 + rnd() * 2.2, 0.4 + rnd(), rnd() * Math.PI, 0, Math.PI * 2); g.fill()
    }, { density: 0.16 })
  })

  const ambient = addRouteDecor(H)
  const scenicHandles = buildScenicReveal(H)
  const traveler = buildTraveler(H)
  const heroHandle = H.popup(null, null, { node: traveler, height: 3.5, x: START.x, z: START.z, sway: 0.06 })
  ambient.push(heroHandle)
  H.setHero(heroHandle, { stride: traveler.userData.stride, step: 1.02, surface: () => 'paper' })

  H.walk.block((x, z) => resolveJourneyProgress(session.plan, SYNTHETIC_JOURNEY_LAYOUT, { x, z }).distanceFromPath > SYNTHETIC_JOURNEY_LAYOUT.corridorWidth / 2)

  let destination = null
  let revealedEncounterIds = [...persistedEncounterIds]
  let progress = resolveJourneyProgress(session.plan, SYNTHETIC_JOURNEY_LAYOUT, START)
  let completionSent = false
  let lastProgressEventAt = -Infinity
  let lastProgressEventValue = -1

  function emitProgress(force = false) {
    const now = performance.now()
    if (!force && now - lastProgressEventAt < PROGRESS_EVENT_INTERVAL && Math.abs(progress.overallProgress - lastProgressEventValue) < PROGRESS_EVENT_DELTA) return
    lastProgressEventAt = now
    lastProgressEventValue = progress.overallProgress
    window.dispatchEvent(new CustomEvent('crafttravel:journey-progress', {
      detail: {
        journeyId: session.journeyId,
        segmentIndex: progress.segmentIndex,
        segmentProgress: progress.segmentProgress,
        overallProgress: progress.overallProgress,
      },
    }))
  }

  function revealEncounter(encounterId) {
    progressRepository.markEncounterDiscovered(encounterId)
    scenicHandles.forEach((handle, index) => H.fold(handle, true, index * 0.1))
    window.dispatchEvent(new CustomEvent('crafttravel:journey-encounter', {
      detail: { journeyId: session.journeyId, encounterId, kind: 'SCENIC' },
    }))
  }

  H.onStep((_time, _dt) => {
    const api = window.__papercraft
    if (!api?.heroPos) return
    progress = resolveJourneyProgress(session.plan, SYNTHETIC_JOURNEY_LAYOUT, api.heroPos)
    emitProgress()

    const nextRevealed = revealJourneyEncounters(SYNTHETIC_JOURNEY_ENCOUNTERS, progress, revealedEncounterIds)
    for (const encounterId of nextRevealed) {
      if (!revealedEncounterIds.includes(encounterId)) revealEncounter(encounterId)
    }
    revealedEncounterIds = nextRevealed

    if (destination) {
      const dx = destination.x - api.heroPos.x
      const dz = destination.z - api.heroPos.z
      if (Math.hypot(dx, dz) < 0.38) {
        api.steer(null)
        destination = null
      } else api.steer(dx, dz)
    }

    if (!completionSent && isJourneyComplete(progress, 0.98)) {
      completionSent = true
      progressRepository.markJourneyCompleted(session.journeyId)
      api.steer(null)
      destination = null
      emitProgress(true)
      window.dispatchEvent(new CustomEvent('crafttravel:journey-complete', {
        detail: { journeyId: session.journeyId },
      }))
    }
  })

  listenerScope.capture([window, document, H.renderer.domElement], () => H.start())
  const papercraftDebug = window.__papercraft
  ambient.forEach((handle, index) => H.fold(handle, true, Math.min(index * 0.025, 0.35)))
  scenicHandles.forEach((handle) => handle.reset(persistedEncounterIds.length ? 1 : 0))

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hitPoint = new THREE.Vector3()
  let pointerStart = null

  listenerScope.add(H.renderer.domElement, 'pointerdown', (event) => {
    pointerStart = { x: event.clientX, y: event.clientY }
  })
  listenerScope.add(H.renderer.domElement, 'pointerup', (event) => {
    if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7 || completionSent) {
      pointerStart = null
      return
    }
    pointerStart = null
    const rect = H.renderer.domElement.getBoundingClientRect()
    pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
    raycaster.setFromCamera(pointer, H.camera)
    if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
      destination = clampPointToJourneyCorridor(session.plan, SYNTHETIC_JOURNEY_LAYOUT, hitPoint)
    }
  })

  const debugSurface = {
    ready: true,
    sceneMode: 'REGIONAL_JOURNEY',
    sceneInstanceId: instanceId,
    journeyId: session.journeyId,
    progressVersion: progressRepository.get().version,
    progressSource: progressRepository.source,
    journeyPreviouslyCompleted,
    segmentCount: session.plan.segments.length,
    totalPaperLength: session.plan.totalPaperLength,
    get segmentIndex() { return progress.segmentIndex },
    get segmentProgress() { return progress.segmentProgress },
    get overallProgress() { return progress.overallProgress },
    get revealedEncounterIds() { return [...revealedEncounterIds] },
    get destination() { return destination },
    get completed() { return completionSent },
    routeToEnd() { window.__papercraft?.walkPath?.([[0, 8], [0, -10], [END.x, END.z]]) },
  }
  window.__craftTravel = debugSurface
  emitProgress(true)

  let disposed = false
  return {
    instanceId,
    dispose() {
      if (disposed) return
      disposed = true
      H.renderer.setAnimationLoop(null)
      listenerScope.dispose()
      if (window.__craftTravel === debugSurface) delete window.__craftTravel
      if (window.__papercraft === papercraftDebug) delete window.__papercraft
      H.renderer.dispose()
      H.renderer.domElement.remove()
    },
  }
}
