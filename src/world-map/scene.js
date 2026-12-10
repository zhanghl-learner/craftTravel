// PAPER SPEC — CT-P4-WORLD-MAP-001
// BRIEF      Synthetic two-region renderer test; quiet tabletop atlas; no China outline, real names, hero, routes, or cities.
// SUBJECT    A thick die-cut paper map; first read is the hole, then the detached MultiPolygon island and lifted region.
// STOCK      Warm watercolour cardstock, 0.26-unit map thickness, quiet fibre and mottle from the shared paper system.
// PALETTE    board #ded1b5/#cabb98; north #b95c49/#7f332f/#e7b86f; south #3f7773/#285454/#d1a54c;
//            ink #39271d; edge #6b4632; shadow #8a5a3b; cream #efe4ca.
// LIGHT      Warm key #ffd8ad from side/up; fill 0.27 of key; amber-brown shadow leak #8a5a3b.
// LENS       28° FOV, 52° pitch, 42% sharp band, 14px max blur; paper board extends past every frame edge.
// FORMAT     Live responsive 16:9-authored prototype; browser verification at 1440×900.
// GROUND     Neutral printed atlas board with registration grid, fibre marks, and no geographic claims.
// LAYOUT     North card upper-left; South main card below/right; detached South island at far right; central hole exposed.
// MOTION     Hover rises 0.28 units, selection rests at 0.18; exponential damping, no scale, bounce, fade, or geometry rebuild.
// LIFE       None: this is a renderer/material/interaction test, not a populated travel scene.
// TYPES      Each polygon is a horizontal die-cut card; MultiPolygon children share one logical THREE.Group.
// SOUND      None.
// BANNED     Flat GIS plane, neon outline, gloss, real geography, real province labels, traveler, teleport, scale-pop.
// QA         Default Beijing, overview, hole, MultiPolygon, north/south hover, selection switch/clear, console errors.

import { makeCard } from 'papercraft/lib/paperkit-3d.js'
import { createHarness } from '../papercraft/harness.js'
import { EventListenerScope } from '../runtime/eventListenerScope.ts'
import { createWorldMapDescriptors, createThreeShape } from './geometry.ts'
import {
  initialRegionInteractionState,
  reduceRegionInteraction,
  resolveRegionId,
} from './interaction.ts'
import { syntheticProcessedWorldMap } from './syntheticProcessedDataset.ts'

const PALETTE = {
  board: '#ded1b5', boardDark: '#cabb98', stock: '#f3e8d0', ink: '#39271d',
  edge: '#6b4632', shadow: '#8a5a3b', cream: '#efe4ca',
  north: '#b95c49', northDark: '#7f332f', northAccent: '#e7b86f',
  south: '#3f7773', southDark: '#285454', southAccent: '#d1a54c',
}

const PAPER_THICKNESS = 0.26
let sceneInstanceCount = 0

export function mount({ container }) {
const instanceId = `world-map-${++sceneInstanceCount}`
const H = createHarness({
  ground: PALETTE.board,
  stock: PALETTE.stock,
  bounds: { x0: -42, x1: 42, z0: -34, z1: 30 },
  view: { yaw: -2, pitch: 52, dist: 52, fov: 28, target: [-4, 0.7, 0] },
  testView: { dist: 32, target: [0, 0.7, 0] },
  light: {
    key: '#ffd8ad', keyIntensity: 3, fill: '#eed9c0', fillIntensity: 0.81,
    leak: PALETTE.shadow, softness: 0.24, maxPenumbra: 0.82,
  },
  lens: {
    maxBlur: 14, focusBand: 0.34, ramp: 0.31, haze: '#cbb995',
    hazeStart: 48, hazeEnd: 110, hazeAmount: 0.12, greenDesat: 0.06,
  },
  subject: [0, 0],
  play: false,
  autoOpen: false,
})
container.appendChild(H.renderer.domElement)
const listenerScope = new EventListenerScope()

const { THREE, P2 } = H

H.printGround(({ g, ppu, X, Z, rnd, washes, drifts }) => {
  washes([PALETTE.board, PALETTE.boardDark, '#e8ddc6', '#d3c4a5'])

  g.save()
  g.strokeStyle = 'rgba(90,67,42,.12)'
  g.lineWidth = Math.max(1, 0.035 * ppu)
  g.setLineDash([0.34 * ppu, 0.28 * ppu])
  for (let x = -36; x <= 36; x += 6) {
    g.beginPath(); g.moveTo(X(x), Z(-28)); g.lineTo(X(x), Z(24)); g.stroke()
  }
  for (let z = -28; z <= 24; z += 6) {
    g.beginPath(); g.moveTo(X(-36), Z(z)); g.lineTo(X(36), Z(z)); g.stroke()
  }
  g.setLineDash([])
  g.strokeStyle = 'rgba(111,67,43,.26)'
  g.lineWidth = 0.08 * ppu
  g.beginPath(); g.ellipse(X(0), Z(0), 21 * ppu, 15 * ppu, -0.04, 0, Math.PI * 2); g.stroke()
  g.restore()

  drifts((x, y) => {
    g.fillStyle = rnd() > 0.5 ? 'rgba(111,78,48,.17)' : 'rgba(250,239,214,.28)'
    g.beginPath(); g.ellipse(x, y, 1.2 + rnd() * 2.5, 0.5 + rnd(), rnd() * Math.PI, 0, Math.PI * 2); g.fill()
  }, { density: 0.18 })
})

const descriptors = createWorldMapDescriptors(syntheticProcessedWorldMap)
const regionGroups = new Map()
const regionMeshes = []

function regionPaint(base, dark, accent, motif) {
  return (P) => {
    P.gradient(P2.shade(base, 0.16), P2.shade(base, -0.18), 0.46)
    P.felt(0.62)
    P.marks(motif, { color: accent, alpha: 0.48, size: 0.075, density: 0.38 })
    P.marks('dot', { color: PALETTE.cream, alpha: 0.22, size: 0.035, density: 0.25 })
    P.innerShade(dark, { alpha: 0.24, blurPx: 9 })
  }
}

descriptors.forEach((descriptor, regionIndex) => {
  const group = new THREE.Group()
  const baseElevation = 0.035 + regionIndex * 0.018
  group.name = `world-map-region:${descriptor.regionId}`
  group.userData.regionId = descriptor.regionId
  group.userData.regionName = descriptor.name
  group.userData.baseElevation = baseElevation
  group.position.y = baseElevation

  const north = descriptor.regionId === 'fixture-north'
  const paint = north
    ? regionPaint(PALETTE.north, PALETTE.northDark, PALETTE.northAccent, 'stripe')
    : regionPaint(PALETTE.south, PALETTE.southDark, PALETTE.southAccent, 'brick')

  descriptor.polygons.forEach((polygon, polygonIndex) => {
    const shape = createThreeShape(polygon)
    const mesh = makeCard(polygon.outer, {
      paint,
      paper: H.paper,
      thickness: PAPER_THICKNESS,
      edgeWidth: 0.11,
      edgeColor: PALETTE.edge,
      contact: null,
      pxPerUnit: 30,
      seed: 4100 + regionIndex * 100 + polygonIndex,
      back: false,
      folds: [],
      holes: polygon.holes,
    })
    mesh.name = `world-map-polygon:${descriptor.regionId}:${polygonIndex}`
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = PAPER_THICKNESS / 2
    mesh.userData.regionId = descriptor.regionId
    mesh.userData.polygonIndex = polygonIndex
    mesh.userData.holeCount = shape.holes.length
    group.add(mesh)
    regionMeshes.push(mesh)
  })

  H.scene.add(group)
  regionGroups.set(descriptor.regionId, group)
})

let interaction = initialRegionInteractionState

function setHover(regionId) {
  interaction = regionId
    ? reduceRegionInteraction(interaction, { type: 'HOVER_REGION', regionId })
    : reduceRegionInteraction(interaction, { type: 'CLEAR_HOVER' })
  H.renderer.domElement.style.cursor = regionId ? 'pointer' : 'default'
}

function setSelection(regionId) {
  interaction = regionId
    ? reduceRegionInteraction(interaction, { type: 'SELECT_REGION', regionId })
    : reduceRegionInteraction(interaction, { type: 'CLEAR_SELECTION' })
  const region = syntheticProcessedWorldMap.regions.find(({ id }) => id === interaction.selectedRegionId)
  window.dispatchEvent(new CustomEvent('crafttravel:region-select', {
    detail: { regionId: interaction.selectedRegionId, name: region?.name ?? null },
  }))
}

H.onStep((_time, dt) => {
  const damping = 1 - Math.exp(-Math.min(dt, 0.05) * 11)
  for (const [regionId, group] of regionGroups) {
    const hovered = interaction.hoveredRegionId === regionId
    const selected = interaction.selectedRegionId === regionId
    const rise = hovered ? (selected ? 0.34 : 0.28) : selected ? 0.18 : 0
    const targetY = group.userData.baseElevation + rise
    group.position.y += (targetY - group.position.y) * damping
  }
})

listenerScope.capture([window, document, H.renderer.domElement], () => H.start())
const papercraftDebug = window.__papercraft

const raycaster = new THREE.Raycaster()
const pointer = new THREE.Vector2()
let pointerStart = null

function hitRegion(event) {
  const rect = H.renderer.domElement.getBoundingClientRect()
  pointer.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1,
  )
  raycaster.setFromCamera(pointer, H.camera)
  return resolveRegionId(raycaster.intersectObjects(regionMeshes, false)[0]?.object ?? null)
}

listenerScope.add(H.renderer.domElement, 'pointermove', (event) => setHover(hitRegion(event)))
listenerScope.add(H.renderer.domElement, 'pointerleave', () => setHover(null))
listenerScope.add(H.renderer.domElement, 'pointerdown', (event) => {
  pointerStart = { x: event.clientX, y: event.clientY }
})
listenerScope.add(H.renderer.domElement, 'pointerup', (event) => {
  if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 7) {
    pointerStart = null
    return
  }
  pointerStart = null
  setSelection(hitRegion(event))
})

const debugSurface = {
  ready: true,
  sceneMode: 'WORLD_MAP',
  sceneInstanceId: instanceId,
  regionIds: descriptors.map(({ regionId }) => regionId),
  get hoveredRegionId() { return interaction.hoveredRegionId },
  get selectedRegionId() { return interaction.selectedRegionId },
  hoverRegion(regionId) { setHover(regionGroups.has(regionId) ? regionId : null) },
  selectRegion(regionId) { setSelection(regionGroups.has(regionId) ? regionId : null) },
  clearSelection() { setSelection(null) },
  regionGroups,
}
window.__craftTravel = debugSurface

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
