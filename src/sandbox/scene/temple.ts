import * as THREE from 'three'
import type { ConstructionGroupName } from './construction'
import { SANDBOX_PALETTE as P } from './palette'
import type { ResourceBag } from './resources'
import { TEMPLE_SITE } from './terrain'

export interface TempleModel {
  readonly root: THREE.Group
  readonly groups: Readonly<Record<ConstructionGroupName, THREE.Group>>
}

export interface TempleTextures {
  readonly stone?: THREE.Texture
  readonly roofTile?: THREE.Texture
  readonly wood?: THREE.Texture
}

export interface RoofProfileSample {
  readonly radius: number
  readonly y: number
  readonly t: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

/** Curved roof profile with a flattened/upturned eave and steep inner crown. */
export function createRoofProfileSamples(
  topRadius: number,
  bottomRadius: number,
  topY: number,
  bottomY: number,
  rings = 12,
): readonly RoofProfileSample[] {
  const safeRings = Math.max(4, Math.trunc(rings))
  const height = Math.max(0.01, topY - bottomY)
  return Object.freeze(Array.from({ length: safeRings + 1 }, (_, index) => {
    const t = index / safeRings
    const baseY = topY - height * (1 - Math.pow(1 - t, 1.78))
    const upturn = 0.11 * height * Math.pow(smoothstep(0.82, 1, t), 2)
    return Object.freeze({
      radius: topRadius + (bottomRadius - topRadius) * t,
      y: baseY + upturn,
      t,
    })
  }))
}

export function createRoofSurfaceGeometry(
  samples: readonly RoofProfileSample[],
  radialSegments = 48,
): THREE.LatheGeometry {
  return new THREE.LatheGeometry(
    samples.map((sample) => new THREE.Vector2(sample.radius, sample.y)),
    radialSegments,
  )
}

function material(
  bag: ResourceBag,
  color: THREE.ColorRepresentation,
  roughness = 0.9,
  options: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  return bag.track(new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0,
    flatShading: true,
    ...options,
  }))
}

function mesh(
  bag: ResourceBag,
  geometry: THREE.BufferGeometry,
  surface: THREE.Material | readonly THREE.Material[],
  name: string,
): THREE.Mesh {
  const result = new THREE.Mesh(bag.track(geometry), surface as THREE.Material | THREE.Material[])
  result.name = name
  result.castShadow = true
  result.receiveShadow = true
  return result
}

function semanticGroup(name: ConstructionGroupName): THREE.Group {
  const group = new THREE.Group()
  group.name = name
  group.userData.constructionGroup = name
  return group
}

const matrixObject = new THREE.Object3D()
function matrixFor(
  x: number,
  y: number,
  z: number,
  rotationX: number,
  rotationY: number,
  rotationZ: number,
  scaleX: number,
  scaleY: number,
  scaleZ: number,
): THREE.Matrix4 {
  matrixObject.position.set(x, y, z)
  matrixObject.rotation.set(rotationX, rotationY, rotationZ)
  matrixObject.scale.set(scaleX, scaleY, scaleZ)
  matrixObject.updateMatrix()
  return matrixObject.matrix.clone()
}

function finishInstances(mesh: THREE.InstancedMesh, receiveShadow = true) {
  mesh.castShadow = true
  mesh.receiveShadow = receiveShadow
  mesh.frustumCulled = false
  mesh.instanceMatrix.needsUpdate = true
  return mesh
}

function createCurvedRoof(
  bag: ResourceBag,
  group: THREE.Group,
  name: string,
  bottomY: number,
  height: number,
  bottomRadius: number,
  topRadius: number,
  surface: THREE.Material,
  eaveMaterial: THREE.Material,
  ribMaterial: THREE.Material,
  radialSegments = 48,
): void {
  const samples = createRoofProfileSamples(topRadius, bottomRadius, bottomY + height, bottomY)
  const roof = mesh(
    bag,
    createRoofSurfaceGeometry(samples, radialSegments),
    surface,
    name,
  )
  group.add(roof)

  const undersideGeometry = bag.track(new THREE.RingGeometry(Math.max(0.2, topRadius * 0.9), bottomRadius - 0.02, radialSegments, 1))
  undersideGeometry.rotateX(Math.PI / 2)
  const underside = mesh(bag, undersideGeometry, eaveMaterial, `${name}-underside`)
  underside.position.y = bottomY + 0.012
  underside.castShadow = false
  group.add(underside)

  const bandHeight = Math.min(0.16, height * 0.16)
  const eaveBand = mesh(
    bag,
    new THREE.CylinderGeometry(bottomRadius - 0.015, bottomRadius + 0.015, bandHeight, radialSegments, 1, true),
    eaveMaterial,
    `${name}-eave-band`,
  )
  eaveBand.position.y = bottomY + bandHeight * 0.55
  group.add(eaveBand)

  const eaveRing = mesh(
    bag,
    new THREE.TorusGeometry(bottomRadius, 0.068, 5, radialSegments),
    eaveMaterial,
    `${name}-eave-rim`,
  )
  eaveRing.rotation.x = Math.PI / 2
  eaveRing.position.y = bottomY + 0.11 * height
  group.add(eaveRing)

  const ridgeCurve = new THREE.CatmullRomCurve3(
    samples.map((sample) => new THREE.Vector3(0, sample.y + 0.018, sample.radius + 0.012)),
    false,
    'centripetal',
    0.5,
  )
  const ridgeGeometry = bag.track(new THREE.TubeGeometry(ridgeCurve, 12, 0.038, 4, false))
  const ridgeCount = 24
  const ridges = new THREE.InstancedMesh(ridgeGeometry, ribMaterial, ridgeCount)
  ridges.name = `${name}-tile-ribs`
  for (let index = 0; index < ridgeCount; index++) {
    const angle = (index + 0.5) / ridgeCount * Math.PI * 2
    ridges.setMatrixAt(index, matrixFor(0, 0, 0, 0, angle, 0, 1, 1, 1))
  }
  finishInstances(ridges, false)
  group.add(ridges)
}

export function createTemple(bag: ResourceBag, textures: TempleTextures = {}): TempleModel {
  const root = new THREE.Group()
  root.name = 'temple-of-heaven-sandbox-model'
  const base = semanticGroup('base')
  const hall = semanticGroup('hall')
  const roofLower = semanticGroup('roofLower')
  const roofMiddle = semanticGroup('roofMiddle')
  const roofUpper = semanticGroup('roofUpper')
  const finial = semanticGroup('finial')
  root.add(base, hall, roofLower, roofMiddle, roofUpper, finial)

  const stone = material(bag, P.stone, 0.96, { map: textures.stone ?? null, flatShading: false })
  const stoneLight = material(bag, P.stoneLight, 0.95, { map: textures.stone ?? null, flatShading: false })
  const stoneShade = material(bag, P.stoneShade, 0.96, { map: textures.stone ?? null, flatShading: false })
  const stoneCarved = material(bag, P.stoneRail, 0.95, { map: textures.stone ?? null, flatShading: true })
  const hallRed = material(bag, P.hallRed, 0.89, { map: textures.wood ?? null, flatShading: false })
  const doorWood = material(bag, P.doorWood, 0.91, { map: textures.wood ?? null, flatShading: false })
  const paintTeal = material(bag, P.paintTeal, 0.89)
  const paintTealLight = material(bag, P.paintTealLight, 0.89)
  const gold = material(bag, P.gold, 0.72, { metalness: 0.04, flatShading: false })
  const goldDeep = material(bag, P.goldDeep, 0.78, { metalness: 0.03 })
  const columnBase = material(bag, P.columnBase, 0.94)
  const eaveMaterial = material(bag, P.roofUnder, 0.94, { flatShading: false, side: THREE.DoubleSide })
  const roofA = material(bag, P.roofLower, 0.82, {
    map: textures.roofTile ?? null,
    flatShading: false,
    side: THREE.DoubleSide,
  })
  const roofB = material(bag, P.roofMiddle, 0.82, {
    map: textures.roofTile ?? null,
    flatShading: false,
    side: THREE.DoubleSide,
  })
  const roofC = material(bag, P.roofUpper, 0.81, {
    map: textures.roofTile ?? null,
    flatShading: false,
    side: THREE.DoubleSide,
  })
  const roofRib = material(bag, P.roofRibLight, 0.85)

  // Stone base: three chamfered tiers, moldings, instanced steps and balustrades.
  const tiers = [
    { radius: 7.15, height: 0.62, y: 0.31, surface: stone, trim: stoneShade },
    { radius: 6.05, height: 0.62, y: 0.93, surface: stoneLight, trim: stoneShade },
    { radius: 4.95, height: 0.62, y: 1.55, surface: stone, trim: stoneShade },
  ]
  tiers.forEach((tier, index) => {
    const body = mesh(
      bag,
      new THREE.CylinderGeometry(tier.radius - 0.09, tier.radius + 0.08, tier.height, 32, 1, false),
      tier.surface,
      `temple-base-tier-${index + 1}`,
    )
    body.position.y = tier.y
    base.add(body)
    const topRim = mesh(
      bag,
      new THREE.TorusGeometry(tier.radius - 0.1, 0.075, 5, 32),
      tier.trim,
      `temple-base-rim-${index + 1}`,
    )
    topRim.rotation.x = Math.PI / 2
    topRim.position.y = tier.y + tier.height / 2 - 0.025
    base.add(topRim)
    const lowerRim = mesh(
      bag,
      new THREE.TorusGeometry(tier.radius + 0.045, 0.045, 4, 32),
      stoneLight,
      `temple-base-lower-line-${index + 1}`,
    )
    lowerRim.rotation.x = Math.PI / 2
    lowerRim.position.y = tier.y - tier.height / 2 + 0.055
    base.add(lowerRim)
  })

  const stepsMaterial = material(bag, '#ffffff', 0.96, { map: textures.stone ?? null })
  const steps = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(1, 1, 1)), stepsMaterial, 5)
  steps.name = 'temple-base-stairs'
  for (let index = 0; index < 5; index++) {
    const top = 1.78 - index * 0.2
    const width = 2.76 - index * 0.09
    steps.setMatrixAt(index, matrixFor(0, top / 2, 7.3 + index * 0.39, 0, 0, 0, width, top, 0.48))
    steps.setColorAt(index, new THREE.Color(index % 2 === 0 ? P.stone : P.stoneLight))
  }
  if (steps.instanceColor) steps.instanceColor.needsUpdate = true
  finishInstances(steps)
  base.add(steps)

  // One instanced baluster geometry across all visible tiers.
  const balusterProfile = [
    new THREE.Vector2(0.095, 0),
    new THREE.Vector2(0.086, 0.05),
    new THREE.Vector2(0.066, 0.09),
    new THREE.Vector2(0.066, 0.42),
    new THREE.Vector2(0.092, 0.47),
    new THREE.Vector2(0.08, 0.53),
    new THREE.Vector2(0.108, 0.58),
  ]
  const balusterGeometry = bag.track(new THREE.LatheGeometry(balusterProfile, 6))
  const balusterMatrices: THREE.Matrix4[] = []
  const railConfigs = [
    { radius: 6.83, y: 0.62, count: 32, gap: 0.46 },
    { radius: 5.73, y: 1.24, count: 28, gap: 0.54 },
    { radius: 4.63, y: 1.86, count: 24, gap: 0.64 },
  ]
  for (const config of railConfigs) {
    for (let index = 0; index < config.count; index++) {
      const angle = index / config.count * Math.PI * 2
      const wrapped = Math.min(Math.abs(angle), Math.PI * 2 - Math.abs(angle))
      if (wrapped < config.gap / 2) continue
      balusterMatrices.push(matrixFor(
        Math.sin(angle) * config.radius,
        config.y,
        Math.cos(angle) * config.radius,
        0,
        angle,
        0,
        1,
        1,
        1,
      ))
    }
    const railGeometry = bag.track(new THREE.TorusGeometry(config.radius, 0.06, 5, 44, Math.PI * 2 - config.gap))
    railGeometry.rotateZ(Math.PI / 2 + config.gap / 2)
    railGeometry.rotateX(Math.PI / 2)
    const rail = mesh(bag, railGeometry, stoneCarved, `temple-base-rail-${config.radius}`)
    rail.position.y = config.y + 0.55
    base.add(rail)
  }
  const balusters = new THREE.InstancedMesh(balusterGeometry, stoneCarved, balusterMatrices.length)
  balusters.name = 'temple-base-balusters'
  balusterMatrices.forEach((matrix, index) => balusters.setMatrixAt(index, matrix))
  finishInstances(balusters)
  base.add(balusters)

  // Hall: plinth, lacquered wall, plinths/shafts/capitals, lattice openings, door and painted beam.
  const topBase = 1.86
  const hallPlinth = mesh(
    bag,
    new THREE.CylinderGeometry(3.47, 3.56, 0.24, 32),
    stoneShade,
    'temple-hall-stone-plinth',
  )
  hallPlinth.position.y = topBase + 0.12
  hall.add(hallPlinth)

  const wall = mesh(
    bag,
    new THREE.CylinderGeometry(3.03, 3.18, 3.12, 32, 1, false),
    hallRed,
    'temple-hall-wall',
  )
  wall.position.y = topBase + 1.72
  hall.add(wall)

  const columnCount = 16
  const shaftGeometry = bag.track(new THREE.CylinderGeometry(0.12, 0.16, 2.96, 10))
  const capitalGeometry = bag.track(new THREE.CylinderGeometry(0.2, 0.14, 0.17, 10))
  const columnBaseGeometry = bag.track(new THREE.CylinderGeometry(0.19, 0.24, 0.17, 10))
  const shafts = new THREE.InstancedMesh(shaftGeometry, hallRed, columnCount)
  const capitals = new THREE.InstancedMesh(capitalGeometry, goldDeep, columnCount)
  const columnBases = new THREE.InstancedMesh(columnBaseGeometry, columnBase, columnCount)
  shafts.name = 'temple-hall-column-shafts'
  capitals.name = 'temple-hall-column-capitals'
  columnBases.name = 'temple-hall-column-bases'
  for (let index = 0; index < columnCount; index++) {
    const angle = (index + 0.5) / columnCount * Math.PI * 2
    const x = Math.sin(angle) * 3.62
    const z = Math.cos(angle) * 3.62
    shafts.setMatrixAt(index, matrixFor(x, topBase + 1.56, z, 0, angle, 0, 1, 1, 1))
    capitals.setMatrixAt(index, matrixFor(x, topBase + 3.02, z, 0, angle, 0, 1, 1, 1))
    columnBases.setMatrixAt(index, matrixFor(x, topBase + 0.085, z, 0, angle, 0, 1, 1, 1))
  }
  for (const instanceMesh of [shafts, capitals, columnBases]) {
    finishInstances(instanceMesh)
    hall.add(instanceMesh)
  }

  const windowAngles = [-Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75, Math.PI]
  const windowPanels = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(0.58, 0.72, 0.07)), doorWood, windowAngles.length)
  const windowBarsH = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(0.49, 0.055, 0.04)), goldDeep, windowAngles.length)
  const windowBarsV = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(0.055, 0.57, 0.04)), goldDeep, windowAngles.length)
  windowPanels.name = 'temple-hall-window-panels'
  windowBarsH.name = 'temple-hall-window-bars-horizontal'
  windowBarsV.name = 'temple-hall-window-bars-vertical'
  windowAngles.forEach((angle, index) => {
    const radius = 3.13
    const x = Math.sin(angle) * radius
    const z = Math.cos(angle) * radius
    windowPanels.setMatrixAt(index, matrixFor(x, topBase + 1.7, z, 0, angle, 0, 1, 1, 1))
    windowBarsH.setMatrixAt(index, matrixFor(Math.sin(angle) * 3.175, topBase + 1.7, Math.cos(angle) * 3.175, 0, angle, 0, 1, 1, 1))
    windowBarsV.setMatrixAt(index, matrixFor(Math.sin(angle) * 3.18, topBase + 1.7, Math.cos(angle) * 3.18, 0, angle, 0, 1, 1, 1))
  })
  for (const instanceMesh of [windowPanels, windowBarsH, windowBarsV]) {
    finishInstances(instanceMesh, instanceMesh !== windowBarsH && instanceMesh !== windowBarsV)
    hall.add(instanceMesh)
  }

  const doorPanel = mesh(bag, new THREE.BoxGeometry(1.18, 1.92, 0.11), doorWood, 'temple-hall-door-panel')
  doorPanel.position.set(0, topBase + 1.12, 3.125)
  hall.add(doorPanel)
  const doorLeft = mesh(bag, new THREE.BoxGeometry(0.14, 2.12, 0.2), paintTeal, 'temple-hall-door-jamb-left')
  doorLeft.position.set(-0.7, topBase + 1.17, 3.15)
  const doorRight = doorLeft.clone()
  doorRight.name = 'temple-hall-door-jamb-right'
  doorRight.position.x = 0.7
  hall.add(doorLeft, doorRight)
  const doorLintel = mesh(bag, new THREE.BoxGeometry(1.58, 0.16, 0.22), goldDeep, 'temple-hall-door-lintel')
  doorLintel.position.set(0, topBase + 2.25, 3.17)
  hall.add(doorLintel)
  const doorHeader = mesh(bag, new THREE.BoxGeometry(1.82, 0.13, 0.25), paintTeal, 'temple-hall-door-header')
  doorHeader.position.set(0, topBase + 2.42, 3.18)
  hall.add(doorHeader)

  const lattice = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(1, 1, 1)), goldDeep, 9)
  lattice.name = 'temple-hall-door-lattice'
  let latticeIndex = 0
  for (const x of [-0.42, -0.21, 0, 0.21, 0.42]) {
    lattice.setMatrixAt(latticeIndex++, matrixFor(x, topBase + 1.13, 3.19, 0, 0, 0, 0.045, 1.45, 0.026))
  }
  for (const y of [0.55, 0.92, 1.29, 1.66]) {
    lattice.setMatrixAt(latticeIndex++, matrixFor(0, topBase + y, 3.195, 0, 0, 0, 0.95, 0.045, 0.028))
  }
  finishInstances(lattice, false)
  hall.add(lattice)

  const knobs = new THREE.InstancedMesh(bag.track(new THREE.SphereGeometry(0.05, 8, 5)), gold, 2)
  knobs.name = 'temple-hall-door-knobs'
  knobs.setMatrixAt(0, matrixFor(-0.22, topBase + 1.03, 3.24, 0, 0, 0, 1, 1, 1))
  knobs.setMatrixAt(1, matrixFor(0.22, topBase + 1.03, 3.24, 0, 0, 0, 1, 1, 1))
  finishInstances(knobs, false)
  hall.add(knobs)

  const paintedBeam = mesh(
    bag,
    new THREE.CylinderGeometry(3.34, 3.34, 0.34, 32, 1, true),
    paintTeal,
    'temple-hall-painted-beam',
  )
  paintedBeam.position.y = topBase + 3.18
  hall.add(paintedBeam)
  for (const y of [topBase + 3.02, topBase + 3.34]) {
    const band = mesh(
      bag,
      new THREE.TorusGeometry(3.35, 0.038, 4, 32),
      goldDeep,
      `temple-hall-beam-trim-${y.toFixed(2)}`,
    )
    band.rotation.x = Math.PI / 2
    band.position.y = y
    hall.add(band)
  }

  const bracketBlock = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(0.27, 0.2, 0.27)), paintTealLight, columnCount)
  const bracketArm = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(0.58, 0.11, 0.17)), paintTeal, columnCount)
  const bracketCap = new THREE.InstancedMesh(bag.track(new THREE.BoxGeometry(0.36, 0.12, 0.31)), goldDeep, columnCount)
  bracketBlock.name = 'temple-hall-bracket-blocks'
  bracketArm.name = 'temple-hall-bracket-arms'
  bracketCap.name = 'temple-hall-bracket-caps'
  for (let index = 0; index < columnCount; index++) {
    const angle = (index + 0.5) / columnCount * Math.PI * 2
    bracketBlock.setMatrixAt(index, matrixFor(Math.sin(angle) * 3.43, topBase + 2.76, Math.cos(angle) * 3.43, 0, angle, 0, 1, 1, 1))
    bracketArm.setMatrixAt(index, matrixFor(Math.sin(angle) * 3.5, topBase + 2.93, Math.cos(angle) * 3.5, 0, angle, 0, 1, 1, 1))
    bracketCap.setMatrixAt(index, matrixFor(Math.sin(angle) * 3.57, topBase + 3.07, Math.cos(angle) * 3.57, 0, angle, 0, 1, 1, 1))
  }
  for (const instanceMesh of [bracketBlock, bracketArm, bracketCap]) {
    finishInstances(instanceMesh)
    hall.add(instanceMesh)
  }

  // Three curved roofs with real thickness, dark underside, tile texture and instanced radial ribs.
  createCurvedRoof(bag, roofLower, 'temple-roof-lower', 4.96, 1.24, 4.72, 3.06, roofA, eaveMaterial, roofRib)
  createCurvedRoof(bag, roofMiddle, 'temple-roof-middle', 5.98, 1.22, 4.06, 2.3, roofB, eaveMaterial, roofRib)
  createCurvedRoof(bag, roofUpper, 'temple-roof-upper', 6.84, 1.72, 3.38, 0.78, roofC, eaveMaterial, roofRib)

  // Layered gilded finial: lotus collar, pearl, neck, upper bead, spire and rings.
  const collarProfile = [
    new THREE.Vector2(0.86, 0),
    new THREE.Vector2(0.86, 0.1),
    new THREE.Vector2(0.72, 0.19),
    new THREE.Vector2(0.57, 0.27),
  ]
  const collar = mesh(bag, new THREE.LatheGeometry(collarProfile, 16), goldDeep, 'temple-finial-collar')
  collar.position.y = 8.46
  finial.add(collar)
  const collarBand = mesh(bag, new THREE.TorusGeometry(0.78, 0.058, 5, 16), gold, 'temple-finial-collar-band')
  collarBand.rotation.x = Math.PI / 2
  collarBand.position.y = 8.54
  finial.add(collarBand)
  const bulb = mesh(bag, new THREE.SphereGeometry(0.43, 16, 10), gold, 'temple-finial-pearl')
  bulb.position.y = 8.9
  finial.add(bulb)
  const neck = mesh(bag, new THREE.CylinderGeometry(0.2, 0.3, 0.18, 12), goldDeep, 'temple-finial-neck')
  neck.position.y = 9.31
  finial.add(neck)
  const upperPearl = mesh(bag, new THREE.SphereGeometry(0.23, 14, 8), gold, 'temple-finial-upper-bead')
  upperPearl.position.y = 9.51
  finial.add(upperPearl)
  const spireProfile = [
    new THREE.Vector2(0.19, 0),
    new THREE.Vector2(0.16, 0.16),
    new THREE.Vector2(0.11, 0.38),
    new THREE.Vector2(0.04, 0.58),
  ]
  const spire = mesh(bag, new THREE.LatheGeometry(spireProfile, 12), goldDeep, 'temple-finial-spire')
  spire.position.y = 9.62
  finial.add(spire)
  const tip = mesh(bag, new THREE.IcosahedronGeometry(0.105, 1), gold, 'temple-finial-tip')
  tip.position.y = 10.23
  finial.add(tip)
  for (const [index, y] of [9.83, 9.97].entries()) {
    const ring = mesh(bag, new THREE.TorusGeometry(0.145 - index * 0.023, 0.028, 4, 12), gold, `temple-finial-spire-ring-${index + 1}`)
    ring.rotation.x = Math.PI / 2
    ring.position.y = y
    finial.add(ring)
  }

  const shadowOmissions = [
    'base-rim', 'base-lower-line', 'base-rail', 'base-balusters',
    'column-capitals', 'column-bases', 'window-',
    'door-jamb', 'door-panel', 'door-lintel', 'door-header', 'door-lattice', 'door-knobs',
    'painted-beam', 'beam-trim', 'bracket-',
    'roof-lower-underside', 'roof-lower-eave-band', 'roof-lower-tile-ribs',
    'roof-middle-underside', 'roof-middle-eave-band', 'roof-middle-tile-ribs',
    'roof-upper-underside', 'roof-upper-eave-band', 'roof-upper-tile-ribs',
    'finial-collar-band', 'finial-neck', 'finial-upper-bead',
    'finial-spire', 'finial-spire-ring', 'finial-tip',
  ]
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return
    if (shadowOmissions.some((token) => object.name.includes(token))) object.castShadow = false
  })
  root.position.set(TEMPLE_SITE.x, TEMPLE_SITE.padHeight, TEMPLE_SITE.z)
  return Object.freeze({
    root,
    groups: Object.freeze({ base, hall, roofLower, roofMiddle, roofUpper, finial }),
  })
}
