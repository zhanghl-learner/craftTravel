import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import {
  buildEntrancePlaza,
  buildPath,
  buildTerrain,
} from '../src/sandbox/scene/environment'
import { ResourceBag } from '../src/sandbox/scene/resources'
import {
  createRoofProfileSamples,
  createRoofSurfaceGeometry,
  createTemple,
} from '../src/sandbox/scene/temple'
import {
  PATH,
  SANDBOX_SEED,
  TEMPLE_SITE,
  createScatterPlan,
  createTerrainGrid,
  inTerrainBounds,
  pathCenterX,
  sampleTerrain,
} from '../src/sandbox/scene/terrain'
import { createTraveler } from '../src/sandbox/scene/traveler'

function expectFiniteBox(box: THREE.Box3) {
  expect([box.min.x, box.min.y, box.min.z, box.max.x, box.max.y, box.max.z].every(Number.isFinite)).toBe(true)
}

describe('P22-A R1 sandbox art geometry', () => {
  it('builds a curved roof profile with a steep crown, flattening slope and upturned eave', () => {
    const samples = createRoofProfileSamples(0.9, 4.7, 8.2, 5, 12)
    expect(samples).toHaveLength(13)
    expect(samples[0].radius).toBeCloseTo(0.9, 8)
    expect(samples[0].y).toBeCloseTo(8.2, 8)
    expect(samples.at(-1)?.radius).toBeCloseTo(4.7, 8)
    expect(samples.every((sample) => Number.isFinite(sample.radius) && Number.isFinite(sample.y))).toBe(true)

    const drops = samples.slice(1).map((sample, index) => samples[index].y - sample.y)
    expect(drops[0]).toBeGreaterThan(drops[5])
    expect(drops.at(-1)).toBeLessThan(0)
    expect(samples.at(-1)!.y).toBeGreaterThan(samples.at(-2)!.y)

    const geometry = createRoofSurfaceGeometry(samples, 48)
    const position = geometry.getAttribute('position')
    expect(position.count).toBeGreaterThan(400)
    for (let index = 0; index < position.count; index++) {
      expect([position.getX(index), position.getY(index), position.getZ(index)].every(Number.isFinite)).toBe(true)
    }
    geometry.computeBoundingBox()
    expectFiniteBox(geometry.boundingBox!)
  })

  it('creates the detailed semantic Temple within its artistic footprint and triangle budget', () => {
    const bag = new ResourceBag()
    const temple = createTemple(bag)
    for (const name of ['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial']) {
      expect(temple.root.getObjectByName(name)).toBeInstanceOf(THREE.Group)
    }
    expect(temple.root.getObjectByName('temple-roof-lower-tile-ribs')).toBeInstanceOf(THREE.InstancedMesh)
    expect((temple.root.getObjectByName('temple-roof-lower-tile-ribs') as THREE.InstancedMesh).count).toBe(24)
    expect(temple.root.getObjectByName('temple-base-balusters')).toBeInstanceOf(THREE.InstancedMesh)
    expect(temple.root.getObjectByName('temple-hall-door-lattice')).toBeInstanceOf(THREE.InstancedMesh)
    expect(temple.root.getObjectByName('temple-hall-bracket-arms')).toBeInstanceOf(THREE.InstancedMesh)

    temple.root.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(temple.root)
    expectFiniteBox(bounds)
    const size = bounds.getSize(new THREE.Vector3())
    expect(size.y).toBeGreaterThan(9.5)
    expect(size.y).toBeLessThan(11.5)
    expect(size.x).toBeGreaterThan(12)
    expect(size.x).toBeLessThan(18)
    expect(size.z).toBeGreaterThan(12)
    expect(size.z).toBeLessThan(18)
    expect(bounds.min.y).toBeCloseTo(TEMPLE_SITE.padHeight, 3)

    let meshes = 0
    temple.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      meshes += 1
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      for (const material of materials) {
        expect(material).toBeInstanceOf(THREE.MeshStandardMaterial)
        const standard = material as THREE.MeshStandardMaterial
        expect(Number.isFinite(standard.roughness)).toBe(true)
        expect(standard.roughness).toBeGreaterThanOrEqual(0.65)
        expect(standard.metalness).toBeLessThanOrEqual(0.05)
      }
    })
    expect(meshes).toBeGreaterThan(35)
    bag.dispose()
  })

  it('uses shared-vertex terrain normals, UVs and terrain-conforming paver/plaza geometry', () => {
    const grid = createTerrainGrid(SANDBOX_SEED)
    const bag = new ResourceBag()
    const terrain = buildTerrain(grid, bag)
    const terrainGeometry = terrain.geometry as THREE.BufferGeometry
    expect(terrainGeometry.index?.count).toBe(grid.segments * grid.segments * 6)
    expect(terrainGeometry.getAttribute('position').count).toBe(grid.columns * grid.columns)
    expect(terrainGeometry.getAttribute('normal').count).toBe(grid.columns * grid.columns)
    expect(terrainGeometry.getAttribute('uv').count).toBe(grid.columns * grid.columns)
    const normal = terrainGeometry.getAttribute('normal')
    for (const index of [0, 513, normal.count - 1]) {
      const length = Math.hypot(normal.getX(index), normal.getY(index), normal.getZ(index))
      expect(length).toBeCloseTo(1, 3)
    }
    expect((terrain.material as THREE.MeshStandardMaterial).flatShading).toBe(false)

    const path = buildPath(grid, bag)
    const road = path.getObjectByName('path-road') as THREE.Mesh
    expect(road.geometry.getAttribute('uv').count).toBe(road.geometry.getAttribute('position').count)
    road.geometry.computeBoundingBox()
    expectFiniteBox(road.geometry.boundingBox!)

    const entrance = buildEntrancePlaza(bag)
    entrance.updateMatrixWorld(true)
    const entranceBounds = new THREE.Box3().setFromObject(entrance)
    expectFiniteBox(entranceBounds)
    expect(entranceBounds.max.y - entranceBounds.min.y).toBeGreaterThan(0.1)
    bag.dispose()
  })

  it('keeps new ornamental, flower and grass clusters deterministic and out of the Temple/path footprint', () => {
    const grid = createTerrainGrid(SANDBOX_SEED)
    const first = createScatterPlan(SANDBOX_SEED, grid)
    const second = createScatterPlan(SANDBOX_SEED, grid)
    expect(first).toEqual(second)
    expect([...new Set(first.trees.map((item) => item.kind))].sort()).toEqual(['broadleaf', 'ornamental', 'pine'])
    expect(first.trees.filter((item) => item.kind === 'ornamental')).toHaveLength(12)
    expect(first.flowers.length).toBeGreaterThanOrEqual(30)
    expect(first.grassTufts.length).toBeGreaterThanOrEqual(40)

    for (const item of [...first.flowers, ...first.grassTufts]) {
      expect(Number.isFinite(item.x) && Number.isFinite(item.z) && Number.isFinite(item.y)).toBe(true)
      expect(item.y).toBeCloseTo(sampleTerrain(grid, item.x, item.z), 6)
      expect(inTerrainBounds(item.x, item.z, 5)).toBe(true)
      expect(Math.hypot(item.x - TEMPLE_SITE.x, item.z - TEMPLE_SITE.z)).toBeGreaterThan(9.3)
      if (item.z >= PATH.minZ && item.z <= PATH.maxZ) {
        expect(Math.abs(item.x - pathCenterX(item.z))).toBeGreaterThan(PATH.visualHalfWidth + 0.1)
      }
    }
  })

  it('keeps rounded traveler groups, grounding origin and finite material/gait state', () => {
    const bag = new ResourceBag()
    const traveler = createTraveler(bag)
    for (const name of ['body', 'head', 'hat', 'backpack', 'armLeft', 'armRight', 'legLeft', 'legRight']) {
      expect(traveler.root.getObjectByName(name)).toBeInstanceOf(THREE.Group)
    }
    traveler.root.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(traveler.root)
    expectFiniteBox(bounds)
    const size = bounds.getSize(new THREE.Vector3())
    expect(size.y).toBeGreaterThan(1.75)
    expect(size.y).toBeLessThan(2.1)
    expect(bounds.min.y).toBeGreaterThanOrEqual(-0.03)
    expect(bounds.min.y).toBeLessThanOrEqual(0.08)

    traveler.applyGait(1.4, 1, 2.3, false)
    expect(Number.isFinite(traveler.root.getObjectByName('legLeft')!.rotation.x)).toBe(true)
    expect(Number.isFinite(traveler.root.getObjectByName('armRight')!.rotation.x)).toBe(true)
    traveler.applyGait(1.4, 1, 2.3, true)
    expect(Math.abs(traveler.root.getObjectByName('legLeft')!.rotation.x)).toBeLessThan(0.3)
    bag.dispose()
  })
})
