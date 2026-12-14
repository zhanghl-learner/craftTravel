import * as THREE from 'three'
import { SANDBOX_PALETTE as P } from './palette'
import type { ResourceBag } from './resources'

export interface TravelerModel {
  readonly root: THREE.Group
  applyGait(phase: number, intensity: number, time: number, reducedMotion: boolean): void
}

function material(
  bag: ResourceBag,
  color: THREE.ColorRepresentation,
  roughness = 0.92,
  options: THREE.MeshStandardMaterialParameters = {},
): THREE.MeshStandardMaterial {
  return bag.track(new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0,
    flatShading: false,
    ...options,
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

function roundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel: number,
): THREE.ExtrudeGeometry {
  const halfWidth = width / 2
  const halfHeight = height / 2
  const corner = Math.min(radius, halfWidth, halfHeight)
  const shape = new THREE.Shape()
  shape.moveTo(-halfWidth + corner, -halfHeight)
  shape.lineTo(halfWidth - corner, -halfHeight)
  shape.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + corner)
  shape.lineTo(halfWidth, halfHeight - corner)
  shape.quadraticCurveTo(halfWidth, halfHeight, halfWidth - corner, halfHeight)
  shape.lineTo(-halfWidth + corner, halfHeight)
  shape.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - corner)
  shape.lineTo(-halfWidth, -halfHeight + corner)
  shape.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + corner, -halfHeight)
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    curveSegments: 3,
    bevelEnabled: bevel > 0,
    bevelSegments: 2,
    bevelSize: bevel,
    bevelThickness: bevel,
  })
  geometry.translate(0, 0, -depth / 2)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  return geometry
}

function latheGeometry(points: readonly (readonly [number, number])[], segments = 10): THREE.LatheGeometry {
  return new THREE.LatheGeometry(points.map(([radius, y]) => new THREE.Vector2(radius, y)), segments)
}

const matrixObject = new THREE.Object3D()
function matrixFor(
  x: number,
  y: number,
  z: number,
  rotationX: number,
  rotationY: number,
  rotationZ: number,
  scaleX = 1,
  scaleY = 1,
  scaleZ = 1,
): THREE.Matrix4 {
  matrixObject.position.set(x, y, z)
  matrixObject.rotation.set(rotationX, rotationY, rotationZ)
  matrixObject.scale.set(scaleX, scaleY, scaleZ)
  matrixObject.updateMatrix()
  return matrixObject.matrix.clone()
}

export function createTraveler(bag: ResourceBag): TravelerModel {
  const root = new THREE.Group()
  root.name = 'sandbox-traveler'
  const upper = new THREE.Group()
  upper.name = 'traveler-upper'
  root.add(upper)

  const coat = material(bag, P.coat, 0.9)
  const coatDark = material(bag, P.coatDark, 0.92)
  const trousers = material(bag, P.trousers, 0.93)
  const shoe = material(bag, P.shoe, 0.94)
  const sole = material(bag, P.sole, 0.97)
  const skin = material(bag, P.skin, 0.89)
  const skinShade = material(bag, P.skinShade, 0.9)
  const cheek = material(bag, P.cheek, 0.9)
  const hair = material(bag, P.hair, 0.95)
  const hat = material(bag, P.gold, 0.88)
  const hatDeep = material(bag, P.goldDeep, 0.9)
  const backpack = material(bag, P.backpack, 0.95)
  const backpackDark = material(bag, P.backpackDark, 0.96)

  const body = new THREE.Group()
  body.name = 'body'
  const torso = mesh(
    bag,
    latheGeometry([[0.31, 0], [0.36, 0.06], [0.35, 0.25], [0.31, 0.5], [0.24, 0.64], [0.2, 0.69]], 10),
    coat,
    'traveler-coat',
  )
  torso.position.y = 0.47
  body.add(torso)
  const hem = mesh(bag, new THREE.CylinderGeometry(0.36, 0.39, 0.12, 12), coatDark, 'traveler-coat-hem')
  hem.position.y = 0.49
  body.add(hem)
  const placket = mesh(bag, roundedBoxGeometry(0.055, 0.59, 0.032, 0.018, 0.008), coatDark, 'traveler-coat-placket')
  placket.position.set(0, 0.79, 0.34)
  body.add(placket)
  const pocketGeometry = bag.track(roundedBoxGeometry(0.14, 0.095, 0.03, 0.03, 0.01))
  const pockets = new THREE.InstancedMesh(pocketGeometry, coatDark, 2)
  pockets.name = 'traveler-coat-pockets'
  pockets.setMatrixAt(0, matrixFor(-0.17, 0.68, 0.33, 0, 0, 0.08, 1, 1, 1))
  pockets.setMatrixAt(1, matrixFor(0.17, 0.68, 0.33, 0, 0, -0.08, 1, 1, 1))
  pockets.instanceMatrix.needsUpdate = true
  pockets.castShadow = true
  body.add(pockets)
  const buttonGeometry = bag.track(new THREE.SphereGeometry(0.034, 8, 5))
  const buttons = new THREE.InstancedMesh(buttonGeometry, hat, 2)
  buttons.name = 'traveler-coat-buttons'
  buttons.setMatrixAt(0, matrixFor(0, 0.69, 0.365, 0, 0, 0, 1, 1, 0.65))
  buttons.setMatrixAt(1, matrixFor(0, 0.92, 0.36, 0, 0, 0, 1, 1, 0.65))
  buttons.instanceMatrix.needsUpdate = true
  body.add(buttons)
  const scarf = mesh(bag, new THREE.TorusGeometry(0.235, 0.055, 5, 12), hatDeep, 'traveler-scarf')
  scarf.rotation.x = Math.PI / 2
  scarf.position.y = 1.13
  body.add(scarf)
  upper.add(body)

  const head = new THREE.Group()
  head.name = 'head'
  head.position.y = 1.4
  const face = mesh(bag, new THREE.SphereGeometry(0.31, 14, 9), skin, 'traveler-head')
  face.scale.set(1, 0.96, 0.96)
  head.add(face)
  const skinDetailGeometry = bag.track(new THREE.SphereGeometry(0.055, 8, 5))
  const skinDetails = new THREE.InstancedMesh(skinDetailGeometry, skinShade, 3)
  skinDetails.name = 'traveler-ears-and-nose'
  skinDetails.setMatrixAt(0, matrixFor(-0.3, 0.025, 0, 0, 0, 0, 0.55, 1, 0.72))
  skinDetails.setMatrixAt(1, matrixFor(0.3, 0.025, 0, 0, 0, 0, 0.55, 1, 0.72))
  skinDetails.setMatrixAt(2, matrixFor(0, -0.02, 0.31, 0, 0, 0, 0.95, 0.85, 1.1))
  skinDetails.instanceMatrix.needsUpdate = true
  head.add(skinDetails)
  const eyeGeometry = bag.track(new THREE.SphereGeometry(0.037, 8, 5))
  const eyes = new THREE.InstancedMesh(eyeGeometry, hair, 2)
  eyes.name = 'traveler-eyes'
  eyes.setMatrixAt(0, matrixFor(-0.1, 0.045, 0.292, 0, 0, 0, 1, 1.12, 0.58))
  eyes.setMatrixAt(1, matrixFor(0.1, 0.045, 0.292, 0, 0, 0, 1, 1.12, 0.58))
  eyes.instanceMatrix.needsUpdate = true
  head.add(eyes)
  const cheekGeometry = bag.track(new THREE.SphereGeometry(0.058, 8, 5))
  const cheeks = new THREE.InstancedMesh(cheekGeometry, cheek, 2)
  cheeks.name = 'traveler-cheeks'
  cheeks.setMatrixAt(0, matrixFor(-0.16, -0.035, 0.265, 0, 0, 0, 1, 0.65, 0.32))
  cheeks.setMatrixAt(1, matrixFor(0.16, -0.035, 0.265, 0, 0, 0, 1, 0.65, 0.32))
  cheeks.instanceMatrix.needsUpdate = true
  head.add(cheeks)
  const mouth = mesh(bag, new THREE.TorusGeometry(0.06, 0.014, 4, 8, Math.PI), hair, 'traveler-mouth')
  mouth.position.set(0, -0.085, 0.293)
  mouth.rotation.set(Math.PI / 2, 0, Math.PI)
  head.add(mouth)
  const hairCap = mesh(
    bag,
    new THREE.SphereGeometry(0.323, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.42),
    hair,
    'traveler-hair-cap',
  )
  hairCap.position.set(0, 0.015, -0.036)
  hairCap.rotation.x = -0.08
  hairCap.scale.set(1, 0.96, 1)
  head.add(hairCap)
  const sideTuftGeometry = bag.track(new THREE.SphereGeometry(0.105, 8, 5))
  const sideTufts = new THREE.InstancedMesh(sideTuftGeometry, hair, 2)
  sideTufts.name = 'traveler-side-hair'
  sideTufts.setMatrixAt(0, matrixFor(-0.25, 0.005, 0.052, 0, 0, -0.18, 0.55, 1, 0.72))
  sideTufts.setMatrixAt(1, matrixFor(0.25, 0.005, 0.052, 0, 0, 0.18, 0.55, 1, 0.72))
  sideTufts.instanceMatrix.needsUpdate = true
  head.add(sideTufts)
  upper.add(head)

  const hatGroup = new THREE.Group()
  hatGroup.name = 'hat'
  hatGroup.position.y = 1.66
  const brim = mesh(bag, new THREE.CylinderGeometry(0.39, 0.49, 0.062, 14), hat, 'traveler-hat-brim')
  brim.position.y = -0.01
  hatGroup.add(brim)
  const crown = mesh(
    bag,
    latheGeometry([[0.3, 0], [0.33, 0.075], [0.315, 0.17], [0.255, 0.26], [0.13, 0.315], [0.03, 0.33]], 14),
    hatDeep,
    'traveler-hat-crown',
  )
  crown.position.y = 0.01
  hatGroup.add(crown)
  const hatBand = mesh(bag, new THREE.TorusGeometry(0.308, 0.032, 4, 14), coatDark, 'traveler-hat-band')
  hatBand.rotation.x = Math.PI / 2
  hatBand.position.y = 0.095
  hatGroup.add(hatBand)
  const hatTip = mesh(bag, new THREE.SphereGeometry(0.052, 8, 5), hat, 'traveler-hat-tip')
  hatTip.position.y = 0.35
  hatGroup.add(hatTip)
  upper.add(hatGroup)

  const pack = new THREE.Group()
  pack.name = 'backpack'
  const packBody = mesh(bag, roundedBoxGeometry(0.43, 0.5, 0.26, 0.13, 0.055), backpack, 'traveler-backpack')
  packBody.position.set(0, 0.9, -0.32)
  pack.add(packBody)
  const packFlap = mesh(bag, roundedBoxGeometry(0.37, 0.16, 0.29, 0.07, 0.035), hatDeep, 'traveler-backpack-flap')
  packFlap.position.set(0, 1.055, -0.325)
  pack.add(packFlap)
  const packPocket = mesh(bag, roundedBoxGeometry(0.24, 0.16, 0.09, 0.055, 0.025), backpackDark, 'traveler-backpack-pocket')
  packPocket.position.set(0, 0.78, -0.48)
  pack.add(packPocket)
  const bedroll = mesh(bag, new THREE.CylinderGeometry(0.11, 0.11, 0.44, 10), coatDark, 'traveler-bedroll')
  bedroll.rotation.z = Math.PI / 2
  bedroll.position.set(0, 1.23, -0.34)
  pack.add(bedroll)
  const bedrollBandGeometry = bag.track(new THREE.TorusGeometry(0.119, 0.022, 4, 10))
  const bedrollBands = new THREE.InstancedMesh(bedrollBandGeometry, hatDeep, 2)
  bedrollBands.name = 'traveler-bedroll-bands'
  bedrollBands.setMatrixAt(0, matrixFor(-0.125, 1.23, -0.34, 0, Math.PI / 2, 0))
  bedrollBands.setMatrixAt(1, matrixFor(0.125, 1.23, -0.34, 0, Math.PI / 2, 0))
  bedrollBands.instanceMatrix.needsUpdate = true
  pack.add(bedrollBands)
  const strapGeometry = bag.track(roundedBoxGeometry(0.075, 0.57, 0.034, 0.026, 0.011))
  const straps = new THREE.InstancedMesh(strapGeometry, backpack, 2)
  straps.name = 'traveler-backpack-straps'
  straps.setMatrixAt(0, matrixFor(-0.18, 0.83, 0.322, 0, 0, 0.1, 1, 1, 1))
  straps.setMatrixAt(1, matrixFor(0.18, 0.83, 0.322, 0, 0, -0.1, 1, 1, 1))
  straps.instanceMatrix.needsUpdate = true
  pack.add(straps)
  const buckleGeometry = bag.track(new THREE.BoxGeometry(0.078, 0.048, 0.02))
  const buckles = new THREE.InstancedMesh(buckleGeometry, hat, 2)
  buckles.name = 'traveler-backpack-buckles'
  buckles.setMatrixAt(0, matrixFor(-0.205, 0.79, 0.345, 0, 0, 0.1, 1, 1, 1))
  buckles.setMatrixAt(1, matrixFor(0.205, 0.79, 0.345, 0, 0, -0.1, 1, 1, 1))
  buckles.instanceMatrix.needsUpdate = true
  pack.add(buckles)
  upper.add(pack)

  const armGeometry = bag.track(latheGeometry([[0.095, 0], [0.115, 0.06], [0.11, 0.22], [0.095, 0.43]], 8))
  const cuffGeometry = bag.track(new THREE.CylinderGeometry(0.125, 0.115, 0.105, 10))
  const handGeometry = bag.track(new THREE.SphereGeometry(0.102, 10, 6))
  const armLeft = new THREE.Group()
  const armRight = new THREE.Group()
  armLeft.name = 'armLeft'
  armRight.name = 'armRight'
  for (const [group, side] of [[armLeft, -1], [armRight, 1]] as const) {
    group.position.set(side * 0.4, 1.06, 0)
    group.rotation.z = side * 0.08
    const limb = mesh(bag, armGeometry, coat, `traveler-arm-${side < 0 ? 'left' : 'right'}`)
    limb.rotation.z = Math.PI
    limb.position.y = 0.02
    group.add(limb)
    const cuff = mesh(bag, cuffGeometry, coatDark, `traveler-cuff-${side < 0 ? 'left' : 'right'}`)
    cuff.position.y = -0.43
    group.add(cuff)
    const hand = mesh(bag, handGeometry, skin, `traveler-hand-${side < 0 ? 'left' : 'right'}`)
    hand.position.y = -0.52
    hand.scale.set(0.95, 1, 0.96)
    group.add(hand)
    upper.add(group)
  }

  const legGeometry = bag.track(new THREE.CylinderGeometry(0.09, 0.125, 0.47, 9))
  const shoeGeometry = bag.track(roundedBoxGeometry(0.23, 0.145, 0.35, 0.085, 0.04))
  const soleGeometry = bag.track(roundedBoxGeometry(0.235, 0.048, 0.36, 0.065, 0.018))
  const legLeft = new THREE.Group()
  const legRight = new THREE.Group()
  legLeft.name = 'legLeft'
  legRight.name = 'legRight'
  for (const [group, side] of [[legLeft, -1], [legRight, 1]] as const) {
    group.position.set(side * 0.145, 0.55, 0)
    const leg = mesh(bag, legGeometry, trousers, `traveler-leg-${side < 0 ? 'left' : 'right'}`)
    leg.position.y = -0.235
    group.add(leg)
    const boot = mesh(bag, shoeGeometry, shoe, `traveler-shoe-${side < 0 ? 'left' : 'right'}`)
    boot.position.set(0, -0.43, 0.055)
    group.add(boot)
    const bootSole = mesh(bag, soleGeometry, sole, `traveler-sole-${side < 0 ? 'left' : 'right'}`)
    bootSole.position.set(0, -0.507, 0.06)
    group.add(bootSole)
    root.add(group)
  }

  const shadowKeep = new Set([
    'traveler-coat',
    'traveler-coat-hem',
    'traveler-head',
    'traveler-hair-cap',
    'traveler-hat-brim',
    'traveler-hat-crown',
    'traveler-backpack',
    'traveler-arm-left',
    'traveler-arm-right',
    'traveler-leg-left',
    'traveler-leg-right',
    'traveler-shoe-left',
    'traveler-shoe-right',
  ])
  root.traverse((object) => {
    if (object instanceof THREE.Mesh) object.castShadow = shadowKeep.has(object.name)
  })

  return Object.freeze({
    root,
    applyGait(phase: number, intensity: number, time: number, reducedMotion: boolean) {
      const motion = reducedMotion ? intensity * 0.38 : intensity
      const wave = Math.sin(phase)
      const stride = wave * 0.56 * motion
      legLeft.rotation.x = stride
      legRight.rotation.x = -stride
      armLeft.rotation.x = -stride * 0.68
      armRight.rotation.x = stride * 0.68
      const idle = reducedMotion ? 0 : Math.sin(time * 1.8) * 0.008
      const bob = (Math.abs(Math.sin(phase * 2)) * 0.026 * motion) + idle
      upper.position.y = bob
      upper.rotation.x = motion * 0.03
      pack.rotation.x = -motion * 0.018 + Math.abs(Math.sin(phase * 2)) * 0.018 * motion
      head.rotation.z = reducedMotion ? 0 : Math.sin(time * 1.1) * 0.012 * (1 - motion)
      head.rotation.y = reducedMotion ? 0 : Math.sin(time * 0.72 + 0.6) * 0.035 * (1 - motion)
    },
  })
}
