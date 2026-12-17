import * as THREE from 'three'
import type { ResourceBag } from '../scene/resources'
import type { LandscapeAssetBundle } from './assets'
import {
  ROCK_GARDEN_ANCHORS,
  sampleLandscapeTerrain,
  type LandscapeGrid,
  type LandscapePlan,
  type VegetationInstance,
} from './plan'

interface CrownInstance {
  readonly item: VegetationInstance
  readonly part: number
  readonly matrix: THREE.Matrix4
  readonly color: THREE.Color
}

const BROADLEAF_PALETTE = ['#78a853', '#8fb75b', '#679b50', '#a1c264'] as const
const FLOWER_PALETTE = ['#df91a8', '#eaa2b2', '#cf7e99', '#f0afbc'] as const
const PINE_PALETTE = ['#32705c', '#3c7b66', '#2b6657'] as const

function seeded(seed: number): () => number {
  let value = seed >>> 0
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0
    return value / 4294967296
  }
}

function instanceMatrix(position: THREE.Vector3, scale: THREE.Vector3, rotationY = 0, rotationZ = 0): THREE.Matrix4 {
  const object = new THREE.Object3D()
  object.position.copy(position)
  object.rotation.set(0, rotationY, rotationZ)
  object.scale.copy(scale)
  object.updateMatrix()
  return object.matrix.clone()
}

function transformedLocal(item: VegetationInstance, x: number, y: number, z: number): THREE.Vector3 {
  const cosine = Math.cos(item.rotation)
  const sine = Math.sin(item.rotation)
  return new THREE.Vector3(
    item.x + (x * cosine + z * sine) * item.scale,
    item.y + y * item.scale,
    item.z + (-x * sine + z * cosine) * item.scale,
  )
}

export function buildCrowns(plan: LandscapePlan, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-unified-crowns'
  const broadCrowns: CrownInstance[] = []
  const pineCrowns: CrownInstance[] = []
  const broadleafGeometry = bag.track(new THREE.IcosahedronGeometry(1, 1))
  const pineGeometry = bag.track(new THREE.ConeGeometry(1, 1, 7, 1))
  const broadleafMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.94,
    metalness: 0,
    flatShading: true,
  }))
  const pineMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.95,
    metalness: 0,
    flatShading: true,
  }))
  const trees = plan.vegetation.filter((item) => item.category === 'tree')
  trees.forEach((item, treeIndex) => {
    const random = seeded(0x6a09 + treeIndex * 977)
    if (item.assetId === 'pine-1') {
      const palette = PINE_PALETTE
      const tiers = [
        { y: 1.82, x: 0, z: 0, radius: 1.68, height: 1.85 },
        { y: 2.82, x: -0.08, z: 0.04, radius: 1.34, height: 1.78 },
        { y: 3.68, x: 0.05, z: -0.04, radius: 0.96, height: 1.62 },
      ]
      tiers.forEach((tier, part) => {
        const jitter = 0.92 + random() * 0.16
        pineCrowns.push({
          item,
          part,
          matrix: instanceMatrix(
            transformedLocal(item, tier.x, tier.y, tier.z),
            new THREE.Vector3(tier.radius * jitter * item.scale, tier.height * item.scale, tier.radius * jitter * item.scale),
            item.rotation + part * 0.37,
          ),
          color: new THREE.Color(palette[(treeIndex + part) % palette.length]),
        })
      })
      return
    }
    const flower = item.assetId === 'flower-tree'
    const palette = flower ? FLOWER_PALETTE : BROADLEAF_PALETTE
    const blobs = flower
      ? [
          { x: 0, y: 3.05, z: 0, sx: 1.55, sy: 1.26, sz: 1.42 },
          { x: -0.95, y: 2.72, z: 0.12, sx: 1.2, sy: 1.08, sz: 1.1 },
          { x: 0.92, y: 2.78, z: 0.04, sx: 1.24, sy: 1.1, sz: 1.14 },
          { x: 0.06, y: 3.52, z: -0.08, sx: 1.1, sy: 0.98, sz: 1.04 },
        ]
      : [
          { x: 0, y: 3.12, z: 0, sx: 1.62, sy: 1.28, sz: 1.48 },
          { x: -1.02, y: 2.72, z: 0.12, sx: 1.25, sy: 1.08, sz: 1.15 },
          { x: 0.95, y: 2.78, z: -0.06, sx: 1.3, sy: 1.12, sz: 1.2 },
        ]
    blobs.forEach((blob, part) => {
      const jitter = 0.94 + random() * 0.12
      broadCrowns.push({
        item,
        part,
        matrix: instanceMatrix(
          transformedLocal(item, blob.x, blob.y, blob.z),
          new THREE.Vector3(blob.sx * jitter * item.scale, blob.sy * jitter * item.scale, blob.sz * jitter * item.scale),
          item.rotation + part * 0.41,
        ),
        color: new THREE.Color(palette[(treeIndex + part) % palette.length]),
      })
    })
  })

  const addInstances = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    entries: readonly CrownInstance[],
    name: string,
  ): void => {
    const mesh = new THREE.InstancedMesh(geometry, material, entries.length)
    entries.forEach((entry, index) => {
      mesh.setMatrixAt(index, entry.matrix)
      mesh.setColorAt(index, entry.color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
    mesh.castShadow = true
    mesh.receiveShadow = true
    mesh.name = name
    group.add(mesh)
  }
  addInstances(broadleafGeometry, broadleafMaterial, broadCrowns, 'unified-broadleaf-crowns')
  addInstances(pineGeometry, pineMaterial, pineCrowns, 'unified-pine-crowns')
  return group
}

export function buildRockGarden(grid: LandscapeGrid, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-rock-garden'
  const rockGeometry = bag.track(new THREE.CylinderGeometry(0.82, 1.06, 1, 5, 1, false))
  const mossGeometry = bag.track(new THREE.IcosahedronGeometry(1, 0))
  const rockMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#b7aa91',
    roughness: 0.97,
    metalness: 0,
    flatShading: true,
  }))
  const mossMaterial = bag.track(new THREE.MeshStandardMaterial({
    color: '#89a95f',
    roughness: 0.98,
    metalness: 0,
    flatShading: true,
  }))
  const rocks = new THREE.InstancedMesh(rockGeometry, rockMaterial, ROCK_GARDEN_ANCHORS.length)
  const moss = new THREE.InstancedMesh(mossGeometry, mossMaterial, ROCK_GARDEN_ANCHORS.length)
  ROCK_GARDEN_ANCHORS.forEach((anchor, index) => {
    const ground = sampleLandscapeTerrain(grid, anchor.x, anchor.z)
    const centerY = ground + anchor.sy * 0.34
    rocks.setMatrixAt(index, instanceMatrix(
      new THREE.Vector3(anchor.x, centerY, anchor.z),
      new THREE.Vector3(anchor.sx, anchor.sy, anchor.sz),
      anchor.rotation,
      (anchor.shade - 0.5) * 0.12,
    ))
    rocks.setColorAt(index, new THREE.Color().setHSL(0.105, 0.12, 0.62 + anchor.shade * 0.1))
    moss.setMatrixAt(index, instanceMatrix(
      new THREE.Vector3(anchor.x, centerY + anchor.sy * 0.48, anchor.z),
      new THREE.Vector3(anchor.sx * 0.78, anchor.sy * 0.17, anchor.sz * 0.74),
      anchor.rotation + 0.2,
    ))
    moss.setColorAt(index, new THREE.Color(anchor.shade > 0.5 ? '#91ae62' : '#7fa25b'))
  })
  for (const mesh of [rocks, moss]) {
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
    mesh.castShadow = true
    mesh.receiveShadow = true
    group.add(mesh)
  }
  rocks.name = 'layered-waterfall-cliffs'
  moss.name = 'waterfall-cliff-moss'
  return group
}

function buildFarForestBackdrop(grid: LandscapeGrid, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-far-forest'
  const geometry = bag.track(new THREE.ConeGeometry(1, 1, 6, 1))
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.98,
    metalness: 0,
    flatShading: true,
  }))
  const instances: { readonly matrix: THREE.Matrix4; readonly color: THREE.Color }[] = []
  const random = seeded(0x22b1)
  for (let row = 0; row < 3; row++) {
    const z = -27 - row * 4.5
    const count = 12 + row * 2
    for (let column = 0; column < count; column++) {
      const x = -48 + column / (count - 1) * 96 + (random() - 0.5) * 2.2
      const size = 1.05 + random() * 0.65 + row * 0.08
      const ground = sampleLandscapeTerrain(grid, x, z)
      const colorIndex = Math.min(3, row + (random() > 0.5 ? 1 : 0))
      for (let tier = 0; tier < 2; tier++) {
        const radius = size * (tier === 0 ? 1.05 : 0.76)
        const height = size * (tier === 0 ? 1.95 : 1.7)
        instances.push({
          matrix: instanceMatrix(
            new THREE.Vector3(x + (tier === 0 ? 0 : 0.05), ground + height * 0.52 + tier * size * 0.76, z - tier * 0.12),
            new THREE.Vector3(radius, height, radius),
            random() * Math.PI,
          ),
          color: new THREE.Color(['#397668', '#477f6d', '#568b75', '#608f83'][colorIndex]),
        })
      }
    }
  }
  const forest = new THREE.InstancedMesh(geometry, material, instances.length)
  instances.forEach((instance, index) => {
    forest.setMatrixAt(index, instance.matrix)
    forest.setColorAt(index, instance.color)
  })
  forest.instanceMatrix.needsUpdate = true
  if (forest.instanceColor) forest.instanceColor.needsUpdate = true
  forest.computeBoundingSphere()
  forest.name = 'far-hill-canopy-belt'
  group.add(forest)
  return group
}

export function buildMountainBackdrop(bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-mountain-ridge'
  const geometry = bag.track(new THREE.ConeGeometry(1, 1, 7, 1, false))
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.98,
    metalness: 0,
    flatShading: true,
  }))
  const specs: readonly [number, number, number, number, number, string][] = [
    [-42, -32, 12, 10, 6, '#6f9faf'],
    [-31, -34, 11, 13, 6, '#7aa8ae'],
    [-19, -32, 12, 10, 6, '#6e9eab'],
    [-7, -35, 13, 14, 7, '#7eabad'],
    [6, -33, 12, 11, 6, '#709da9'],
    [19, -35, 13, 14, 7, '#79a7aa'],
    [32, -32, 12, 11, 6, '#709eab'],
    [43, -34, 12, 10, 6, '#789f9d'],
    [-49, -34, 10, 9, 6, '#7a9f9f'],
  ]
  const mountains = new THREE.InstancedMesh(geometry, material, specs.length)
  specs.forEach(([x, z, sx, sy, sz, color], index) => {
    mountains.setMatrixAt(index, instanceMatrix(new THREE.Vector3(x, sy * 0.5 - 0.6, z), new THREE.Vector3(sx, sy, sz), index * 0.37))
    mountains.setColorAt(index, new THREE.Color(color))
  })
  mountains.instanceMatrix.needsUpdate = true
  if (mountains.instanceColor) mountains.instanceColor.needsUpdate = true
  mountains.computeBoundingSphere()
  mountains.receiveShadow = false
  mountains.name = 'three-dimensional-mountain-backdrop'
  group.add(mountains)
  return group
}

function buildGroundGarden(plan: LandscapePlan, bag: ResourceBag): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-ground-garden'
  const geometry = bag.track(new THREE.IcosahedronGeometry(1, 0))
  const material = bag.track(new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.96,
    metalness: 0,
    flatShading: true,
  }))
  const random = seeded(0x51a7)
  const flowerPalette = ['#f2b5bc', '#f3d16c', '#fff0cf', '#d99bc4', '#f2a16d'] as const
  const instances: { readonly matrix: THREE.Matrix4; readonly color: THREE.Color }[] = []
  for (const item of plan.vegetation) {
    if (item.category === 'shrub') {
      instances.push({
        matrix: instanceMatrix(
          new THREE.Vector3(item.x, item.y + 0.34 * item.scale, item.z),
          new THREE.Vector3(0.62 * item.scale, 0.42 * item.scale, 0.58 * item.scale),
          item.rotation,
        ),
        color: new THREE.Color(item.assetId === 'shrub-flowering' ? '#c992a5' : '#668f52'),
      })
    } else if (item.category === 'flower') {
      for (let bloom = 0; bloom < 3; bloom++) {
        const angle = item.rotation + bloom * 2.094
        const radius = 0.18 + random() * 0.22
        const size = 0.14 + random() * 0.09
        instances.push({
          matrix: instanceMatrix(
            new THREE.Vector3(
              item.x + Math.cos(angle) * radius,
              item.y + size * 0.9,
              item.z + Math.sin(angle) * radius,
            ),
            new THREE.Vector3(size, size * 0.72, size),
            angle,
          ),
          color: new THREE.Color(flowerPalette[Math.floor(random() * flowerPalette.length)]),
        })
      }
    }
  }
  const garden = new THREE.InstancedMesh(geometry, material, instances.length)
  instances.forEach((instance, index) => {
    garden.setMatrixAt(index, instance.matrix)
    garden.setColorAt(index, instance.color)
  })
  garden.instanceMatrix.needsUpdate = true
  if (garden.instanceColor) garden.instanceColor.needsUpdate = true
  garden.computeBoundingSphere()
  garden.castShadow = true
  garden.receiveShadow = true
  garden.name = 'low-poly-shrubs-and-blooms'
  group.add(garden)
  return group
}

function buildNaturalLandforms(assets: LandscapeAssetBundle, grid: LandscapeGrid): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-natural-landforms'
  const ridges = assets.natural.ridges.clone(true)
  ridges.name = 'continuous-natural-ridges'
  ridges.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.castShadow = false
      object.receiveShadow = false
    }
  })
  group.add(ridges)
  const moduleIds = ['cliff-shelf', 'cliff-shoulder', 'cliff-corner', 'cliff-mossblock'] as const
  const dummy = new THREE.Object3D()
  moduleIds.forEach((moduleId, moduleIndex) => {
    const source = assets.natural.cliffs.get(moduleId)
    if (!source) throw new Error('Natural cliff module is unavailable')
    const anchors = ROCK_GARDEN_ANCHORS.filter((_, index) => index % moduleIds.length === moduleIndex)
    source.updateMatrixWorld(true)
    const moduleInverse = source.matrixWorld.clone().invert()
    source.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      const mesh = new THREE.InstancedMesh(object.geometry, object.material, anchors.length)
      const local = moduleInverse.clone().multiply(object.matrixWorld)
      anchors.forEach((anchor, index) => {
        dummy.position.set(anchor.x, sampleLandscapeTerrain(grid, anchor.x, anchor.z) + 0.015, anchor.z)
        dummy.quaternion.setFromEuler(new THREE.Euler(0, anchor.rotation, 0))
        dummy.scale.setScalar(anchor.radius / 1.35)
        dummy.updateMatrix()
        mesh.setMatrixAt(index, dummy.matrix.clone().multiply(local))
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
      // Cliff shadows are already painted by terrain contact and kept out of the shadow pass;
      // this funds spatial tree LOD without dropping any visible geometry or tree shadow.
      mesh.castShadow = false
      mesh.receiveShadow = true
      mesh.name = `instances:${moduleId}:${object.material.name}`
      group.add(mesh)
    })
  })
  return group
}

export function buildLandscapeArtDirection(
  assets: LandscapeAssetBundle,
  plan: LandscapePlan,
  grid: LandscapeGrid,
  bag: ResourceBag,
): THREE.Group {
  const group = new THREE.Group()
  group.name = 'landscape-art-direction'
  group.add(
    buildNaturalLandforms(assets, grid),
    buildFarForestBackdrop(grid, bag),
    buildGroundGarden(plan, bag),
  )
  return group
}
