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
  roughness = 0.93,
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

export function createTraveler(bag: ResourceBag): TravelerModel {
  const root = new THREE.Group()
  root.name = 'sandbox-traveler'
  const upper = new THREE.Group()
  upper.name = 'traveler-upper'
  root.add(upper)

  const coat = material(bag, P.coat, 0.92)
  const coatDark = material(bag, P.coatDark, 0.94)
  const trousers = material(bag, P.trousers, 0.95)
  const shoe = material(bag, P.shoe, 0.97)
  const skin = material(bag, P.skin, 0.92)
  const hat = material(bag, P.gold, 0.9)
  const hatDeep = material(bag, P.goldDeep, 0.93)
  const backpack = material(bag, P.backpack, 0.96)

  const body = new THREE.Group()
  body.name = 'body'
  const torso = mesh(bag, new THREE.CylinderGeometry(0.25, 0.34, 0.64, 7), coat, 'traveler-coat')
  torso.position.y = 0.82
  body.add(torso)
  const hem = mesh(bag, new THREE.CylinderGeometry(0.34, 0.38, 0.12, 7), coatDark, 'traveler-coat-hem')
  hem.position.y = 0.5
  body.add(hem)
  const scarf = mesh(bag, new THREE.TorusGeometry(0.24, 0.05, 4, 7), hatDeep, 'traveler-scarf')
  scarf.rotation.x = Math.PI / 2
  scarf.position.y = 1.11
  body.add(scarf)
  upper.add(body)

  const head = new THREE.Group()
  head.name = 'head'
  const face = mesh(bag, new THREE.IcosahedronGeometry(0.28, 1), skin, 'traveler-head')
  face.position.y = 1.4
  head.add(face)
  const eyeGeometry = bag.track(new THREE.SphereGeometry(0.034, 6, 4))
  for (const [index, x] of [-0.085, 0.085].entries()) {
    const eye = mesh(bag, eyeGeometry, shoe, `traveler-eye-${index + 1}`)
    eye.position.set(x, 1.43, 0.255)
    eye.scale.set(1, 1, 0.65)
    head.add(eye)
  }
  upper.add(head)

  const hatGroup = new THREE.Group()
  hatGroup.name = 'hat'
  const brim = mesh(bag, new THREE.CylinderGeometry(0.37, 0.43, 0.065, 8), hat, 'traveler-hat-brim')
  brim.position.y = 1.65
  hatGroup.add(brim)
  const crown = mesh(bag, new THREE.ConeGeometry(0.3, 0.24, 8), hatDeep, 'traveler-hat-crown')
  crown.position.y = 1.79
  hatGroup.add(crown)
  upper.add(hatGroup)

  const pack = new THREE.Group()
  pack.name = 'backpack'
  const packBody = mesh(bag, new THREE.BoxGeometry(0.4, 0.47, 0.23), backpack, 'traveler-backpack')
  packBody.position.set(0, 0.89, -0.3)
  pack.add(packBody)
  const packFlap = mesh(bag, new THREE.BoxGeometry(0.35, 0.13, 0.25), hatDeep, 'traveler-backpack-flap')
  packFlap.position.set(0, 1.04, -0.31)
  pack.add(packFlap)
  const bedroll = mesh(bag, new THREE.CylinderGeometry(0.105, 0.105, 0.43, 7), coatDark, 'traveler-bedroll')
  bedroll.rotation.z = Math.PI / 2
  bedroll.position.set(0, 1.19, -0.32)
  pack.add(bedroll)
  upper.add(pack)

  const armGeometry = bag.track(new THREE.BoxGeometry(0.16, 0.5, 0.17))
  const handGeometry = bag.track(new THREE.IcosahedronGeometry(0.095, 0))
  const armLeft = new THREE.Group()
  const armRight = new THREE.Group()
  armLeft.name = 'armLeft'
  armRight.name = 'armRight'
  for (const [group, side] of [[armLeft, -1], [armRight, 1]] as const) {
    group.position.set(side * 0.36, 1.08, 0)
    const limb = mesh(bag, armGeometry, coatDark, `traveler-arm-${side < 0 ? 'left' : 'right'}`)
    limb.position.y = -0.25
    group.add(limb)
    const hand = mesh(bag, handGeometry, skin, `traveler-hand-${side < 0 ? 'left' : 'right'}`)
    hand.position.y = -0.52
    group.add(hand)
    upper.add(group)
  }

  const legGeometry = bag.track(new THREE.BoxGeometry(0.17, 0.48, 0.18))
  const shoeGeometry = bag.track(new THREE.BoxGeometry(0.2, 0.12, 0.31))
  const legLeft = new THREE.Group()
  const legRight = new THREE.Group()
  legLeft.name = 'legLeft'
  legRight.name = 'legRight'
  for (const [group, side] of [[legLeft, -1], [legRight, 1]] as const) {
    group.position.set(side * 0.14, 0.53, 0)
    const leg = mesh(bag, legGeometry, trousers, `traveler-leg-${side < 0 ? 'left' : 'right'}`)
    leg.position.y = -0.23
    group.add(leg)
    const boot = mesh(bag, shoeGeometry, shoe, `traveler-shoe-${side < 0 ? 'left' : 'right'}`)
    boot.position.set(0, -0.47, 0.06)
    group.add(boot)
    root.add(group)
  }

  return Object.freeze({
    root,
    applyGait(phase: number, intensity: number, time: number, reducedMotion: boolean) {
      const motion = reducedMotion ? intensity * 0.38 : intensity
      const wave = Math.sin(phase)
      const stride = wave * 0.62 * motion
      legLeft.rotation.x = stride
      legRight.rotation.x = -stride
      armLeft.rotation.x = -stride * 0.72
      armRight.rotation.x = stride * 0.72
      const idle = reducedMotion ? 0 : Math.sin(time * 1.8) * 0.008
      const bob = (Math.abs(Math.sin(phase * 2)) * 0.028 * motion) + idle
      upper.position.y = bob
      head.rotation.z = reducedMotion ? 0 : Math.sin(time * 1.15) * 0.012 * (1 - motion)
    },
  })
}
