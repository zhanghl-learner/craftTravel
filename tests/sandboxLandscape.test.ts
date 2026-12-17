import fs from 'node:fs'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { inspectGlb } from '../src/sandbox/assets/glbInspection'
import {
  LANDSCAPE_BRIDGE,
  LANDSCAPE_SEED,
  LANDSCAPE_TEMPLE,
  PLAYER_START,
  ROCK_GARDEN_ANCHORS,
  bridgeHeight,
  createLandscapeGrid,
  createLandscapeMovement,
  createLandscapePlan,
  landscapeSurfaceAt,
  pathSurfaceAt,
  sampleLandscapeTerrain,
  selectLandscapeLod,
  selectSpatialLandscapeLod,
  stepLandscapeMovement,
  terrainSlope,
  waterAt,
  type LandscapeMovementState,
  type Point2,
} from '../src/sandbox/landscape/plan'

const ROOT = process.cwd()
const ASSET_DIR = path.join(ROOT, 'src/sandbox/assets')
const LANDSCAPE_DIR = path.join(ASSET_DIR, 'landscape')

describe('P22-A R2b deterministic five-zone landscape plan', () => {
  const grid = createLandscapeGrid()
  const plan = createLandscapePlan(grid)

  it('is deterministic, continuous and dense enough for the approved landscape bands', () => {
    const repeated = createLandscapePlan(createLandscapeGrid(), LANDSCAPE_SEED)
    expect(plan.vegetation).toEqual(repeated.vegetation)
    expect(plan.obstacles).toEqual(repeated.obstacles)
    expect(plan.treeCount).toBeGreaterThanOrEqual(45)
    expect(plan.shrubCount).toBeGreaterThanOrEqual(18)
    expect(plan.flowerCount).toBeGreaterThanOrEqual(20)
    expect(plan.grassCount).toBeGreaterThanOrEqual(24)
    expect(plan.rockCount).toBeGreaterThanOrEqual(8)
    expect(plan.lanterns).toHaveLength(6)
    expect(new Set(plan.vegetation.map((item) => item.id)).size).toBe(plan.vegetation.length)
    expect([...Array(grid.segments + 1)].every((_, row) => (
      [...Array(grid.columns)].every((__, column) => Number.isFinite(grid.heights[row * grid.columns + column]))
    ))).toBe(true)
    expect(grid.heights.length).toBe((grid.segments + 1) ** 2)
  })

  it('keeps every vegetation anchor grounded, clear of water, Temple and main paths', () => {
    for (const item of plan.vegetation) {
      expect(item.y).toBeCloseTo(sampleLandscapeTerrain(grid, item.x, item.z), 6)
      expect(Number.isFinite(item.rotation) && item.rotation >= 0 && item.rotation < Math.PI * 2).toBe(true)
      expect(item.scale).toBeGreaterThan(0.3)
      expect(waterAt(item.x, item.z).distance).toBeGreaterThan(waterAt(item.x, item.z).width + 0.55)
      expect(Math.hypot(item.x - LANDSCAPE_TEMPLE.x, item.z - LANDSCAPE_TEMPLE.z))
        .toBeGreaterThan(LANDSCAPE_TEMPLE.collisionRadius + 0.4)
    }
    for (const lantern of plan.lanterns) {
      expect(waterAt(lantern.x, lantern.z).distance).toBeGreaterThan(waterAt(lantern.x, lantern.z).width + 0.45)
    }
  })

  it('samples the emitted terrain triangles, keeps water below banks and arches the bridge correctly', () => {
    const x = 6.37
    const z = 12.81
    const gx = (x + grid.half) / grid.cell
    const gz = (z + grid.half) / grid.cell
    const column = Math.floor(gx)
    const row = Math.floor(gz)
    const u = gx - column
    const v = gz - row
    const a = grid.heights[row * grid.columns + column]
    const b = grid.heights[row * grid.columns + column + 1]
    const c = grid.heights[(row + 1) * grid.columns + column]
    const expected = u + v <= 1 ? a + u * (b - a) + v * (c - a) : b * (1 - v) + c * (1 - u) + grid.heights[(row + 1) * grid.columns + column + 1] * (u + v - 1)
    expect(sampleLandscapeTerrain(grid, x, z)).toBeCloseTo(expected, 8)
    expect(terrainSlope(grid, LANDSCAPE_TEMPLE.x, LANDSCAPE_TEMPLE.z)).toBeLessThan(0.02)

    const pond = waterAt(-10.8, 8.5)
    expect(sampleLandscapeTerrain(grid, -10.8, 8.5)).toBeLessThan(pond.y - 0.38)
    expect(bridgeHeight(LANDSCAPE_BRIDGE.x - LANDSCAPE_BRIDGE.halfLength)).toBeCloseTo(LANDSCAPE_BRIDGE.bankHeight, 8)
    expect(bridgeHeight(LANDSCAPE_BRIDGE.x + LANDSCAPE_BRIDGE.halfLength)).toBeCloseTo(LANDSCAPE_BRIDGE.bankHeight, 8)
    expect(bridgeHeight(LANDSCAPE_BRIDGE.x)).toBeCloseTo(LANDSCAPE_BRIDGE.crestHeight, 8)
    expect(bridgeHeight(LANDSCAPE_BRIDGE.x) - LANDSCAPE_BRIDGE.bankHeight).toBeGreaterThan(0.6)
  })

  it('uses one authoritative surface definition for path, bridge precedence, water and obstacles', () => {
    const spawn = landscapeSurfaceAt(grid, plan, PLAYER_START.x, PLAYER_START.z, 0)
    expect(spawn.type).toBe('path')
    expect(spawn.walkable).toBe(true)
    expect(spawn.y).toBeCloseTo(sampleLandscapeTerrain(grid, PLAYER_START.x, PLAYER_START.z), 8)

    const pond = landscapeSurfaceAt(grid, plan, -10.8, 8.5, 0.42)
    expect(pond.type).toBe('water')
    expect(pond.walkable).toBe(false)

    const bridge = landscapeSurfaceAt(grid, plan, -5, 14.8, 0.42)
    expect(bridge.type).toBe('bridge')
    expect(bridge.walkable).toBe(true)
    expect(bridge.y).toBeCloseTo(LANDSCAPE_BRIDGE.crestHeight, 8)
    expect(landscapeSurfaceAt(grid, plan, -5, 13.45, 0.42).walkable).toBe(false)

    expect(landscapeSurfaceAt(grid, plan, LANDSCAPE_TEMPLE.x, LANDSCAPE_TEMPLE.z, 0.42)).toMatchObject({ type: 'obstacle', walkable: false })
    expect(landscapeSurfaceAt(grid, plan, 35, 0, 0.42)).toMatchObject({ type: 'boundary', walkable: false })
  })

  it('keeps authored waterfall rock shelves grounded in the obstacle/surface authority', () => {
    for (const anchor of ROCK_GARDEN_ANCHORS) {
      expect(pathSurfaceAt(anchor.x, anchor.z).matched).toBe(false)
      expect(landscapeSurfaceAt(grid, plan, anchor.x, anchor.z, 0.42).walkable).toBe(false)
      expect(plan.obstacles).toContainEqual({ x: anchor.x, z: anchor.z, radius: anchor.radius * 1.15, kind: 'rock' })
      expect(Number.isFinite(sampleLandscapeTerrain(grid, anchor.x, anchor.z))).toBe(true)
    }
  })

  it('substeps large dt, rejects the bank/water and completes the authored bridge round-trip', () => {
    let state: LandscapeMovementState = createLandscapeMovement(PLAYER_START)
    const waypoints: readonly Point2[] = [
      { x: 4.2, z: 23.2 },
      { x: 6.5, z: 19.2 },
      { x: 8.9, z: 15.4 },
      { x: 5.7, z: 15.15 },
      { x: 2.0, z: 14.9 },
      { x: -1.75, z: 14.8 },
      { x: -5, z: 14.8 },
      { x: -7.35, z: 14.8 },
      { x: -8.6, z: 14.9 },
      { x: -11.2, z: 15.8 },
      { x: -14.4, z: 18.4 },
      { x: -16.5, z: 22.0 },
      { x: -14.4, z: 18.4 },
      { x: -11.2, z: 15.8 },
      { x: -8.6, z: 14.9 },
      { x: -7.35, z: 14.8 },
      { x: -5, z: 14.8 },
      { x: -1.75, z: 14.8 },
      { x: 8.9, z: 15.4 },
      { x: 10.6, z: 2.1 },
    ]
    for (const waypoint of waypoints) {
      state = Object.freeze({ ...state, destination: waypoint })
      let reached = false
      for (let step = 0; step < 3600; step++) {
        const result = stepLandscapeMovement(state, [], -24, 1 / 60, grid, plan)
        state = result.state
        const surface = landscapeSurfaceAt(grid, plan, state.x, state.z, 0.42)
        expect(surface.type).not.toBe('water')
        expect(surface.walkable).toBe(true)
        if (!state.destination) {
          reached = Math.hypot(state.x - waypoint.x, state.z - waypoint.z) <= 0.18
          break
        }
      }
      expect(reached, JSON.stringify({
        waypoint,
        state,
        surface: landscapeSurfaceAt(grid, plan, state.x, state.z, 0.42),
        westProbe: landscapeSurfaceAt(grid, plan, -7.9, 14.9, 0.42),
        nearObstacles: plan.obstacles.filter((item) => Math.hypot(item.x + 7.9, item.z - 14.9) < 2.5),
      })).toBe(true)
    }

    let bankState: LandscapeMovementState = Object.freeze({
      ...createLandscapeMovement({ x: 1.0, z: 12.8 }),
      destination: { x: -10.8, z: 8.5 },
    })
    const blockReasons: string[] = []
    for (let step = 0; step < 1200; step++) {
      const result = stepLandscapeMovement(bankState, [], -24, 0.05, grid, plan)
      bankState = result.state
      if (result.blocked !== 'none') blockReasons.push(result.blocked)
      expect(landscapeSurfaceAt(grid, plan, bankState.x, bankState.z, 0.42).type).not.toBe('water')
    }
    expect(bankState.destination).toBeNull()
    expect(bankState.vx).toBe(0)
    expect(bankState.vz).toBe(0)
    expect(blockReasons.some((reason) => reason === 'water' || reason === 'obstacle')).toBe(true)
  })

  it('switches LOD with explicit hysteresis', () => {
    expect(selectLandscapeLod(1, 30, 1)).toBe(1)
    expect(selectLandscapeLod(1, 22.5, 1)).toBe(0)
    expect(selectLandscapeLod(1, 23, 0)).toBe(0)
    expect(selectLandscapeLod(1, 39, 0)).toBe(0)
    expect(selectLandscapeLod(1, 40.5, 0)).toBe(1)
    expect(selectLandscapeLod(1, 38, 1)).toBe(1)
    expect(selectLandscapeLod(1, 40.5, 1)).toBe(2)
    expect(selectLandscapeLod(1, 38, 2)).toBe(2)
    expect(selectLandscapeLod(1, 22, 2)).toBe(2)
    expect(selectLandscapeLod(1, 21.3, 2)).toBe(1)
    expect(selectLandscapeLod(1, 20.5, 1)).toBe(0)
  })

  it('selects spatial tree LOD from player proximity, camera projection, DPR and valid bounds', () => {
    const item = { x: 2, y: 1, z: 2, scale: 1 }
    const base = { playerX: 2, playerZ: 2, targetX: 0, targetY: 2, targetZ: 0, yawDeg: 0, pitchDeg: 27,
      viewSize: 36, aspect: 16 / 9, viewportHeight: 900, effectiveDpr: 1, quality: 'standard' as const }
    expect(selectSpatialLandscapeLod(item, 3, base)).toBe(0)
    expect(selectSpatialLandscapeLod(item, 0, { ...base, playerX: 30, playerZ: 30 })).toBe(1)
    expect(selectSpatialLandscapeLod(item, 2, { ...base, playerX: 30, playerZ: 30, targetX: 60 })).toBe(3)
    expect(selectSpatialLandscapeLod(item, 3, { ...base, targetX: 100 })).toBe(3)
    expect(selectSpatialLandscapeLod(item, 3, { ...base, playerX: Number.NaN })).toBe(3)
    expect(selectSpatialLandscapeLod(item, 3, { ...base, viewSize: 0 })).toBe(3)
    expect(selectSpatialLandscapeLod(item, 3, { ...base, effectiveDpr: 2, quality: 'high' })).toBe(0)
    expect(selectSpatialLandscapeLod(item, 3, { ...base, playerX: 18, playerZ: 2, targetX: 2 })).toBe(1)
    expect(selectSpatialLandscapeLod(item, 1, { ...base, playerX: 18, playerZ: 2, targetX: 2 })).toBe(1)
    const small = { x: 0, y: 1, z: 0, scale: 0.4 }
    const farView = { ...base, playerX: 25, playerZ: 0, targetX: 0 }
    expect(selectSpatialLandscapeLod(small, 3, farView)).toBe(2)
    expect(selectSpatialLandscapeLod(small, 3, { ...farView, viewportHeight: 768 })).toBe(2)
    expect(selectSpatialLandscapeLod(small, 3, { ...farView, effectiveDpr: 2, quality: 'high' })).toBe(1)
    expect(selectSpatialLandscapeLod(small, 3, { ...farView, aspect: 4 / 3, viewportHeight: 768, effectiveDpr: 2, quality: 'high' })).toBe(1)
    expect(selectSpatialLandscapeLod(small, 3, { ...farView, viewportHeight: 0 })).toBe(3)
  })
})

describe('P22-A R2b derived runtime GLBs', () => {
  const report = JSON.parse(fs.readFileSync(path.join(LANDSCAPE_DIR, 'build-report.json'), 'utf8')) as {
    temple: { file: string; bytes: number; transformedMeshes: number }
    environment: { id: string; file: string; triangles: { lod0: number; lod1: number; lod2: number } }[]
  }

  it('stays within the runtime byte budget with self-contained finite GLBs and all six Temple nodes', () => {
    const files = ['temple-of-heaven-landscape.glb', ...report.environment.map((item) => item.file)]
    const totalBytes = files.reduce((total, file) => total + fs.statSync(path.join(LANDSCAPE_DIR, file)).size, 0)
    expect(totalBytes).toBe(12_952_260)
    expect(totalBytes).toBeLessThanOrEqual(15 * 1024 * 1024)
    expect(files).toHaveLength(13)
    expect(report.environment).toHaveLength(12)
    for (const file of files) {
      const inspection = inspectGlb(fs.readFileSync(path.join(LANDSCAPE_DIR, file)))
      expect(inspection.externalUris).toEqual([])
      expect(inspection.nonFiniteAccessorBounds).toBe(0)
      expect(inspection.bounds).not.toBeNull()
      expect(inspection.bounds!.min.every(Number.isFinite)).toBe(true)
      expect(inspection.bounds!.max.every(Number.isFinite)).toBe(true)
    }
    const temple = inspectGlb(fs.readFileSync(path.join(LANDSCAPE_DIR, 'temple-of-heaven-landscape.glb')))
    expect(temple.nodeNames).toEqual(expect.arrayContaining(['TempleAsset', 'base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial']))
    expect(temple.triangleCount).toBe(58_936)
    expect(temple.bounds!.max[1] - temple.bounds!.min[1]).toBeCloseTo(10.612, 2)
  })

  it('loads the Blender natural kit instead of the five historical tree requests', () => {
    const naturalDirectory = path.join(LANDSCAPE_DIR, 'natural')
    const manifest = JSON.parse(fs.readFileSync(path.join(naturalDirectory, 'natural-assets.manifest.json'), 'utf8')) as {
      blender: string
      files: Record<string, { bytes: number; sha256: string }>
    }
    expect(manifest.blender).toBe('5.3.1')
    const treeIds = new Set(['broadleaf-1', 'broadleaf-2', 'broadleaf-3', 'pine-1', 'flower-tree'])
    const historicalNonTrees = report.environment.filter((item) => !treeIds.has(item.id)).map((item) => item.file)
    const runtimeFiles = [
      path.join(LANDSCAPE_DIR, 'temple-of-heaven-landscape.glb'),
      ...historicalNonTrees.map((file) => path.join(LANDSCAPE_DIR, file)),
      ...Object.keys(manifest.files).map((file) => path.join(naturalDirectory, file)),
    ]
    expect(runtimeFiles).toHaveLength(11)
    expect(runtimeFiles.reduce((total, file) => total + fs.statSync(file).size, 0)).toBe(5_485_952)
    for (const [file, expected] of Object.entries(manifest.files)) {
      const bytes = fs.readFileSync(path.join(naturalDirectory, file))
      expect(bytes.length).toBe(expected.bytes)
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(expected.sha256)
      const inspection = inspectGlb(bytes)
      expect(inspection.externalUris).toEqual([])
      expect(inspection.nonFiniteAccessorBounds).toBe(0)
    }
    const trees = inspectGlb(fs.readFileSync(path.join(naturalDirectory, 'cozy-trees.glb')))
    expect(trees.nodeNames).toEqual(expect.arrayContaining(
      ['broadleaf-1', 'broadleaf-2', 'broadleaf-3', 'pine-1', 'flower-tree'].flatMap((id) => [`${id}__lod0`, `${id}__lod1`, `${id}__lod2`]),
    ))
    const cliffs = inspectGlb(fs.readFileSync(path.join(naturalDirectory, 'natural-cliffs.glb')))
    expect(cliffs.nodeNames).toEqual(expect.arrayContaining(['cliff-shelf', 'cliff-shoulder', 'cliff-corner', 'cliff-mossblock']))
    const ridges = inspectGlb(fs.readFileSync(path.join(naturalDirectory, 'natural-ridges.glb')))
    expect(ridges.nodeNames).toEqual(expect.arrayContaining(['ridge-far', 'ridge-mid', 'ridge-near']))
  })

  it('contains real three-level LOD geometry with decreasing triangle counts in one shared-texture GLB', () => {
    for (const item of report.environment) {
      const inspection = inspectGlb(fs.readFileSync(path.join(LANDSCAPE_DIR, item.file)))
      expect(inspection.nodeNames).toEqual(expect.arrayContaining(['lod0', 'lod1', 'lod2']))
      expect(item.triangles.lod0).toBeGreaterThan(0)
      expect(item.triangles.lod1).toBeGreaterThan(0)
      expect(item.triangles.lod2).toBeGreaterThan(0)
      expect(item.triangles.lod1).toBeLessThanOrEqual(Math.ceil(item.triangles.lod0 * 0.36))
      expect(item.triangles.lod2).toBeLessThanOrEqual(Math.ceil(item.triangles.lod0 * 0.11))
      expect(inspection.textureCount).toBeGreaterThan(0)
      expect(inspection.images.every((image) => image.width !== null && image.height !== null && Math.max(image.width, image.height) <= 512)).toBe(true)
    }
  })
})
