import { describe, expect, it } from 'vitest'
import {
  DEFAULT_ORBIT_VIEW,
  SANDBOX_CAMERA,
  computeCameraState,
  followCameraTarget,
  normalizeOrbitView,
  projectWorldToCss,
  rotateOrbit,
  zoomOrbit,
} from '../src/sandbox/scene/camera'
import {
  CONSTRUCTION_DURATION,
  CONSTRUCTION_GROUP_NAMES,
  advanceConstruction,
  evaluateConstruction,
} from '../src/sandbox/scene/construction'
import { ResourceBag } from '../src/sandbox/scene/resources'
import {
  ENTRY_PLAZA,
  PATH,
  PLAYER_START,
  SANDBOX_SEED,
  TEMPLE_SITE,
  WALK_BOUNDS,
  analyticTerrainHeight,
  createScatterPlan,
  createTerrainGrid,
  inTerrainBounds,
  isNearPath,
  pathCenterX,
  pathGrade,
  sampleTerrain,
  sampleWalkableHeight,
} from '../src/sandbox/scene/terrain'
import {
  clampToWalkArea,
  createMovementState,
  keyboardMoveVector,
  resolveCircleObstacle,
  setClickDestination,
  stepPlayer,
  type PlayerMovementState,
  type StepContext,
} from '../src/sandbox/interaction/movement'

describe('sandbox deterministic terrain and scatter', () => {
  const grid = createTerrainGrid(SANDBOX_SEED)

  it('creates one finite deterministic grid and samples the visible triangles consistently', () => {
    const repeated = createTerrainGrid(SANDBOX_SEED)
    const otherSeed = createTerrainGrid(SANDBOX_SEED + 1)
    expect(Array.from(grid.heights)).toEqual(Array.from(repeated.heights))
    expect(Array.from(grid.heights)).not.toEqual(Array.from(otherSeed.heights))
    expect(grid.heights).toHaveLength((grid.segments + 1) ** 2)
    expect(Array.from(grid.heights).every(Number.isFinite)).toBe(true)

    for (const [column, row] of [[0, 0], [11, 29], [32, 35], [64, 64]]) {
      const x = -grid.half + column * grid.cell
      const z = -grid.half + row * grid.cell
      expect(sampleTerrain(grid, x, z)).toBeCloseTo(grid.heights[row * grid.columns + column], 6)
      expect(analyticTerrainHeight(x, z, SANDBOX_SEED)).toBeCloseTo(grid.heights[row * grid.columns + column], 5)
    }

    const x = 0.31
    const z = 8.27
    const epsilon = 1e-4
    const center = sampleTerrain(grid, x, z)
    expect(sampleTerrain(grid, x + epsilon, z)).toBeCloseTo(center, 3)
    expect(sampleTerrain(grid, x, z + epsilon)).toBeCloseTo(center, 3)
    expect(sampleTerrain(grid, NaN, Infinity)).toBe(TEMPLE_SITE.padHeight)
  })

  it('keeps the path, temple pad, and entrance plaza levels coherent and finite', () => {
    const z = 17.5
    expect(sampleTerrain(grid, pathCenterX(z), z)).toBeCloseTo(pathGrade(z), 4)
    expect(sampleTerrain(grid, TEMPLE_SITE.x, TEMPLE_SITE.z)).toBeCloseTo(TEMPLE_SITE.padHeight, 5)
    expect(sampleWalkableHeight(grid, ENTRY_PLAZA.x, ENTRY_PLAZA.z) - sampleTerrain(grid, ENTRY_PLAZA.x, ENTRY_PLAZA.z))
      .toBeCloseTo(ENTRY_PLAZA.heightOffset, 6)
    expect(inTerrainBounds(PLAYER_START.x, PLAYER_START.z, 5)).toBe(true)
    expect(inTerrainBounds(500, 0, 5)).toBe(false)
  })

  it('scatters repeatable low-poly vegetation while protecting the path, start and temple', () => {
    const plan = createScatterPlan(SANDBOX_SEED, grid)
    const repeated = createScatterPlan(SANDBOX_SEED, grid)
    const other = createScatterPlan(SANDBOX_SEED + 1, grid)
    expect(plan).toEqual(repeated)
    expect(plan.trees[0]).not.toEqual(other.trees[0])
    expect(plan.trees.filter((item) => item.kind === 'broadleaf')).toHaveLength(18)
    expect(plan.trees.filter((item) => item.kind === 'pine')).toHaveLength(12)
    expect(plan.shrubs).toHaveLength(20)
    expect(plan.rocks).toHaveLength(12)
    expect(plan.lanterns).toHaveLength(4)

    for (const tree of plan.trees) {
      expect(Number.isFinite(tree.y)).toBe(true)
      expect(tree.y).toBeCloseTo(sampleTerrain(grid, tree.x, tree.z), 6)
      expect(Math.hypot(tree.x - TEMPLE_SITE.x, tree.z - TEMPLE_SITE.z)).toBeGreaterThan(11)
      expect(isNearPath(tree.x, tree.z, 2.2)).toBe(false)
      expect(Math.hypot(tree.x - PLAYER_START.x, tree.z - PLAYER_START.z)).toBeGreaterThan(3.5)
    }
    for (const item of [...plan.shrubs, ...plan.rocks]) {
      expect(Math.hypot(item.x - TEMPLE_SITE.x, item.z - TEMPLE_SITE.z)).toBeGreaterThan(9.4)
      expect(isNearPath(item.x, item.z, 0.9)).toBe(false)
      expect(inTerrainBounds(item.x, item.z)).toBe(true)
    }
    for (const lantern of plan.lanterns) {
      expect(Math.abs(lantern.x - pathCenterX(lantern.z))).toBeGreaterThan(PATH.halfWidth + 1.2)
      expect(Math.abs(lantern.x - pathCenterX(lantern.z))).toBeLessThan(PATH.halfWidth + 1.4)
      expect(lantern.y).toBeCloseTo(sampleTerrain(grid, lantern.x, lantern.z), 6)
    }
  })
})

describe('sandbox movement intent, bounds and collision', () => {
  const context: StepContext = {
    bounds: WALK_BOUNDS,
    obstacle: { x: TEMPLE_SITE.x, z: TEMPLE_SITE.z, radius: TEMPLE_SITE.collisionRadius },
    maxSpeed: 4.8,
  }

  it('normalizes camera-relative WASD/arrow vectors and cancels click intent on keyboard input', () => {
    expect(keyboardMoveVector(['KeyW'], 0)).toEqual({ x: 0, z: -1 })
    expect(keyboardMoveVector(['KeyD'], 0)).toEqual({ x: 1, z: 0 })
    const diagonal = keyboardMoveVector(['KeyW', 'ArrowRight'], 0)
    expect(Math.hypot(diagonal.x, diagonal.z)).toBeCloseTo(1, 8)
    expect(diagonal.x).toBeGreaterThan(0.7)
    expect(diagonal.z).toBeLessThan(-0.7)
    expect(keyboardMoveVector(['KeyW'], -90).x).toBeCloseTo(1, 8)
    expect(keyboardMoveVector(['KeyW', 'KeyS'], 0)).toEqual({ x: 0, z: 0 })

    const clicked = setClickDestination(createMovementState(PLAYER_START), { x: 4, z: 12 }, WALK_BOUNDS)
    expect(clicked.destination).toEqual({ x: 4, z: 12 })
    const moved = stepPlayer(clicked, ['KeyW'], 0, 0.05, context)
    expect(moved.state.destination).toBeNull()
    expect(moved.state.z).toBeLessThan(PLAYER_START.z)
  })

  it('clamps to the walkable area and resolves the simple temple footprint without penetration', () => {
    expect(clampToWalkArea({ x: 500, z: -500 }, WALK_BOUNDS).point).toEqual({ x: WALK_BOUNDS.maxX, z: WALK_BOUNDS.minZ })
    const resolved = resolveCircleObstacle({ x: 0, z: -4 }, context.obstacle)
    expect(resolved.blocked).toBe(true)
    expect(Math.hypot(resolved.point.x - context.obstacle.x, resolved.point.z - context.obstacle.z))
      .toBeCloseTo(context.obstacle.radius, 6)

    let state: PlayerMovementState = setClickDestination(
      createMovementState({ x: 0, z: 3.8 }),
      { x: 0, z: -12 },
      WALK_BOUNDS,
    )
    for (let index = 0; index < 80; index++) {
      state = stepPlayer(state, [], 0, 0.05, context).state
      expect(Math.hypot(state.x - TEMPLE_SITE.x, state.z - TEMPLE_SITE.z))
        .toBeGreaterThanOrEqual(TEMPLE_SITE.collisionRadius - 1e-6)
    }

    let boundary = createMovementState({ x: 0, z: WALK_BOUNDS.maxZ - 0.2 })
    let result = stepPlayer(boundary, ['KeyS'], 0, 0.05, context)
    for (let index = 0; index < 8; index++) {
      boundary = result.state
      result = stepPlayer(boundary, ['KeyS'], 0, 0.05, context)
    }
    expect(result.state.z).toBe(WALK_BOUNDS.maxZ)
    expect(result.atBoundary).toBe(true)
  })
})

describe('sandbox orthographic camera and construction preview', () => {
  it('clamps orbit/zoom and projects the target to the CSS viewport centre without going underground', () => {
    expect(normalizeOrbitView({ yawDeg: 540, pitchDeg: 99, viewSize: 999 })).toEqual({
      yawDeg: 180,
      pitchDeg: SANDBOX_CAMERA.maxPitchDeg,
      viewSize: SANDBOX_CAMERA.maxViewSize,
    })
    expect(zoomOrbit(DEFAULT_ORBIT_VIEW, -9999).viewSize).toBe(SANDBOX_CAMERA.minViewSize)
    expect(rotateOrbit(DEFAULT_ORBIT_VIEW, 9999, 9999).pitchDeg).toBe(SANDBOX_CAMERA.maxPitchDeg)
    const target = followCameraTarget({ x: 8, y: 1.3, z: 18 })
    const camera = computeCameraState(DEFAULT_ORBIT_VIEW, 1440 / 900, target)
    expect(camera.position.y).toBeGreaterThan(20)
    expect([camera.position.x, camera.position.y, camera.position.z, camera.forward.x, camera.up.y].every(Number.isFinite)).toBe(true)
    const centre = projectWorldToCss(target, camera, { width: 1440, height: 900 })
    expect(centre.x).toBeCloseTo(720, 6)
    expect(centre.y).toBeCloseTo(450, 6)
    expect(centre.inFront).toBe(true)
  })

  it('runs a deterministic grouped build, supports replay and completes immediately for reduced motion', () => {
    expect(CONSTRUCTION_GROUP_NAMES).toEqual(['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial'])
    const start = evaluateConstruction(0)
    expect(start.groups.every((group) => !group.visible)).toBe(true)
    const mid = evaluateConstruction(1.5)
    expect(mid.completed).toBe(false)
    expect(mid.groups.find((group) => group.name === 'base')?.visible).toBe(true)
    expect(mid.groups.find((group) => group.name === 'roofLower')?.progress).toBeGreaterThan(0)
    expect(mid.groups.find((group) => group.name === 'finial')?.visible).toBe(false)
    const complete = evaluateConstruction(CONSTRUCTION_DURATION)
    expect(complete.completed).toBe(true)
    expect(complete.groups.every((group) => group.visible && group.scale === 1 && group.offsetY === 0)).toBe(true)
    const reduced = evaluateConstruction(0, true)
    expect(reduced.completed).toBe(true)
    expect(reduced.groups.every((group) => group.visible)).toBe(true)
    expect(advanceConstruction(0, 0.02)).toBeCloseTo(0.02, 8)
    expect(advanceConstruction(CONSTRUCTION_DURATION - 0.01, 1)).toBe(CONSTRUCTION_DURATION)
    expect(advanceConstruction(0, 0.02, true)).toBe(CONSTRUCTION_DURATION)
  })
})

describe('sandbox resource ownership', () => {
  it('tracks shared resources once and makes disposal idempotent', () => {
    const bag = new ResourceBag()
    const disposed: string[] = []
    const first = { dispose: () => disposed.push('first') }
    const second = { dispose: () => disposed.push('second') }
    bag.track(first)
    bag.track(first)
    bag.track(second)
    expect(bag.size).toBe(2)
    bag.dispose()
    bag.dispose()
    expect(disposed).toEqual(['first', 'second'])
    expect(bag.size).toBe(0)
  })
})
