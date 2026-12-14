import * as THREE from 'three'
import type { ConstructionGroupName } from './construction'
import { SANDBOX_PALETTE as P } from './palette'
import type { ResourceBag } from './resources'
import { TEMPLE_SITE } from './terrain'

export interface TempleModel {
  readonly root: THREE.Group
  readonly groups: Readonly<Record<ConstructionGroupName, THREE.Group>>
}

function material(
  bag: ResourceBag,
  color: THREE.ColorRepresentation,
  roughness = 0.9,
): THREE.MeshStandardMaterial {
  return bag.track(new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0,
    flatShading: true,
  }))
}

function mesh(
  bag: ResourceBag,
  geometry: THREE.BufferGeometry,
  surface: THREE.Material,
  name: string,
): THREE.Mesh {
  const result = new THREE.Mesh(bag.track(geometry), surface)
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

export function createTemple(bag: ResourceBag): TempleModel {
  const root = new THREE.Group()
  root.name = 'temple-of-heaven-sandbox-model'
  const base = semanticGroup('base')
  const hall = semanticGroup('hall')
  const roofLower = semanticGroup('roofLower')
  const roofMiddle = semanticGroup('roofMiddle')
  const roofUpper = semanticGroup('roofUpper')
  const finial = semanticGroup('finial')
  root.add(base, hall, roofLower, roofMiddle, roofUpper, finial)

  const stone = material(bag, P.stone, 0.96)
  const stoneShade = material(bag, P.stoneShade, 0.97)
  const hallRed = material(bag, P.hallRed, 0.88)
  const hallDark = material(bag, P.hallDark, 0.91)
  const roofA = material(bag, P.roofLower, 0.87)
  const roofB = material(bag, P.roofMiddle, 0.87)
  const roofC = material(bag, P.roofUpper, 0.86)
  const roofDeep = material(bag, P.roofDeep, 0.9)
  const gold = material(bag, P.gold, 0.76)
  const goldDeep = material(bag, P.goldDeep, 0.8)

  const tiers = [
    { radius: 7.15, height: 0.62, y: 0.31 },
    { radius: 6.05, height: 0.62, y: 0.93 },
    { radius: 4.95, height: 0.62, y: 1.55 },
  ]
  tiers.forEach((tier, index) => {
    const body = mesh(
      bag,
      new THREE.CylinderGeometry(tier.radius - 0.09, tier.radius, tier.height, 16, 1, false),
      index % 2 === 0 ? stone : stoneShade,
      `temple-base-tier-${index + 1}`,
    )
    body.position.y = tier.y
    base.add(body)
    const rim = mesh(
      bag,
      new THREE.TorusGeometry(tier.radius - 0.1, 0.085, 4, 16),
      stoneShade,
      `temple-base-rim-${index + 1}`,
    )
    rim.rotation.x = Math.PI / 2
    rim.position.y = tier.y + tier.height / 2 - 0.025
    base.add(rim)
  })

  const stepDepths = [0.44, 0.44, 0.44, 0.44, 0.44]
  for (let index = 0; index < 5; index++) {
    const top = 1.76 - index * 0.21
    const width = 2.72 - index * 0.1
    const step = mesh(
      bag,
      new THREE.BoxGeometry(width, top, stepDepths[index]),
      index % 2 === 0 ? stone : stoneShade,
      `temple-base-step-${index + 1}`,
    )
    step.position.set(0, top / 2, 7.28 + index * 0.39)
    base.add(step)
  }

  const topBase = 1.86
  const wall = mesh(
    bag,
    new THREE.CylinderGeometry(3.06, 3.22, 3.45, 16, 1, false),
    hallRed,
    'temple-hall-wall',
  )
  wall.position.y = topBase + 1.725
  hall.add(wall)

  const columnGeometry = bag.track(new THREE.CylinderGeometry(0.14, 0.18, 3.02, 7))
  const columns = new THREE.InstancedMesh(columnGeometry, hallRed, 16)
  columns.name = 'temple-hall-column-colonnade'
  const dummy = new THREE.Object3D()
  for (let index = 0; index < 16; index++) {
    const angle = (index + 0.5) / 16 * Math.PI * 2
    dummy.position.set(Math.sin(angle) * 3.58, topBase + 1.51, Math.cos(angle) * 3.58)
    dummy.rotation.set(0, angle, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    columns.setMatrixAt(index, dummy.matrix)
  }
  columns.instanceMatrix.needsUpdate = true
  columns.castShadow = true
  columns.receiveShadow = true
  columns.frustumCulled = false
  hall.add(columns)

  const windowGeometry = bag.track(new THREE.BoxGeometry(0.46, 0.52, 0.06))
  const windows = new THREE.InstancedMesh(windowGeometry, hallDark, 7)
  windows.name = 'temple-hall-recessed-openings'
  const windowAngles = [-Math.PI * 0.75, -Math.PI * 0.5, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75, Math.PI]
  windowAngles.forEach((angle, index) => {
    dummy.position.set(Math.sin(angle) * 3.12, topBase + 1.72, Math.cos(angle) * 3.12)
    dummy.rotation.set(0, angle, 0)
    dummy.scale.set(1, 1, 1)
    dummy.updateMatrix()
    windows.setMatrixAt(index, dummy.matrix)
  })
  windows.instanceMatrix.needsUpdate = true
  windows.castShadow = false
  windows.receiveShadow = true
  windows.frustumCulled = false
  hall.add(windows)

  const door = mesh(bag, new THREE.BoxGeometry(1.3, 1.95, 0.15), hallDark, 'temple-hall-door')
  door.position.set(0, topBase + 1.04, 3.13)
  hall.add(door)
  const lintel = mesh(bag, new THREE.BoxGeometry(1.62, 0.14, 0.18), goldDeep, 'temple-hall-door-lintel')
  lintel.position.set(0, topBase + 2.08, 3.16)
  hall.add(lintel)
  const crownRing = mesh(bag, new THREE.TorusGeometry(3.3, 0.11, 4, 16), goldDeep, 'temple-hall-crown-ring')
  crownRing.rotation.x = Math.PI / 2
  crownRing.position.y = topBase + 3.35
  hall.add(crownRing)

  const addRoof = (
    group: THREE.Group,
    name: string,
    bottomY: number,
    height: number,
    bottomRadius: number,
    topRadius: number,
    surface: THREE.Material,
  ) => {
    const roof = mesh(
      bag,
      new THREE.CylinderGeometry(topRadius, bottomRadius, height, 16, 1, false),
      surface,
      name,
    )
    roof.position.y = bottomY + height / 2
    group.add(roof)
    const eave = mesh(
      bag,
      new THREE.TorusGeometry(bottomRadius, 0.105, 4, 16),
      roofDeep,
      `${name}-eave`,
    )
    eave.rotation.x = Math.PI / 2
    eave.position.y = bottomY + 0.015
    group.add(eave)
  }
  addRoof(roofLower, 'temple-roof-lower', 4.98, 1.1, 4.7, 3.22, roofA)
  addRoof(roofMiddle, 'temple-roof-middle', 6.02, 1.02, 4.04, 2.5, roofB)
  addRoof(roofUpper, 'temple-roof-upper', 6.94, 1.33, 3.35, 1.06, roofC)

  const collar = mesh(bag, new THREE.CylinderGeometry(0.68, 0.82, 0.34, 10), gold, 'temple-finial-collar')
  collar.position.y = 8.43
  finial.add(collar)
  const collarRing = mesh(bag, new THREE.TorusGeometry(0.75, 0.075, 4, 10), goldDeep, 'temple-finial-ring')
  collarRing.rotation.x = Math.PI / 2
  collarRing.position.y = 8.33
  finial.add(collarRing)
  const bulb = mesh(bag, new THREE.IcosahedronGeometry(0.43, 1), gold, 'temple-finial-bulb')
  bulb.position.y = 8.9
  finial.add(bulb)
  const spire = mesh(bag, new THREE.CylinderGeometry(0.075, 0.22, 0.98, 8), goldDeep, 'temple-finial-spire')
  spire.position.y = 9.58
  finial.add(spire)
  const tip = mesh(bag, new THREE.IcosahedronGeometry(0.15, 0), gold, 'temple-finial-tip')
  tip.position.y = 10.1
  finial.add(tip)

  root.position.set(TEMPLE_SITE.x, TEMPLE_SITE.padHeight, TEMPLE_SITE.z)
  return Object.freeze({
    root,
    groups: Object.freeze({ base, hall, roofLower, roofMiddle, roofUpper, finial }),
  })
}
