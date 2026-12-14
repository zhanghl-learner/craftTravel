export interface Point2 {
  readonly x: number
  readonly z: number
}

export interface WalkBounds {
  readonly minX: number
  readonly maxX: number
  readonly minZ: number
  readonly maxZ: number
}

export interface TerrainGrid {
  readonly seed: number
  readonly size: number
  readonly half: number
  readonly segments: number
  readonly cell: number
  readonly columns: number
  readonly heights: Float32Array
}

export type TreeKind = 'broadleaf' | 'pine' | 'ornamental'

export interface ScatterItem extends Point2 {
  readonly y: number
  readonly scale: number
  readonly rotation: number
  readonly tone: number
}

export interface TreeScatter extends ScatterItem {
  readonly kind: TreeKind
}

export interface LanternScatter extends ScatterItem {
  readonly side: -1 | 1
}

export interface ScatterPlan {
  readonly trees: readonly TreeScatter[]
  readonly shrubs: readonly ScatterItem[]
  readonly rocks: readonly ScatterItem[]
  readonly lanterns: readonly LanternScatter[]
  readonly flowers: readonly ScatterItem[]
  readonly grassTufts: readonly ScatterItem[]
}

export const SANDBOX_SEED = 20261214
export const TERRAIN_SIZE = 104
export const TERRAIN_HALF = TERRAIN_SIZE / 2
export const TERRAIN_SEGMENTS = 64
export const TERRAIN_CELL = TERRAIN_SIZE / TERRAIN_SEGMENTS

export const TEMPLE_SITE = Object.freeze({
  x: 0,
  z: -5,
  padHeight: 0.85,
  padRadius: 8.8,
  blendRadius: 13.2,
  collisionRadius: 8.05,
})

export const WALK_BOUNDS: WalkBounds = Object.freeze({
  minX: -28,
  maxX: 28,
  minZ: -20,
  maxZ: 28,
})

export const PATH = Object.freeze({
  minZ: 4.1,
  maxZ: 30,
  halfWidth: 2.05,
  visualHalfWidth: 1.56,
  edgeWidth: 0.24,
})

export const ENTRY_PLAZA = Object.freeze({
  x: pathCenterX(27.5),
  z: 27.5,
  radius: 3.8,
  blendRadius: 6.4,
  heightOffset: 0.11,
})

export const PLAYER_START_Z = 17.5

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge0 === edge1) return value < edge0 ? 0 : 1
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function pathCenterX(z: number): number {
  const ramp = smoothstep(4, 15, z)
  return ramp * (1.35 * Math.sin((z - 5) * 0.13) + 0.45 * Math.sin((z + 1) * 0.21))
}

export function pathGrade(z: number): number {
  return TEMPLE_SITE.padHeight + Math.max(0, z - 4) * 0.03
}

export const PLAYER_START: Point2 = Object.freeze({
  x: pathCenterX(PLAYER_START_Z),
  z: PLAYER_START_Z,
})

interface TerrainPhases {
  readonly a: number
  readonly b: number
  readonly c: number
}

function phasesFor(seed: number): TerrainPhases {
  const random = mulberry32(seed ^ 0xA53C9E17)
  return {
    a: random() * Math.PI * 2,
    b: random() * Math.PI * 2,
    c: random() * Math.PI * 2,
  }
}

function naturalHeight(x: number, z: number, phases: TerrainPhases): number {
  const rolling = 0.34 * Math.sin(x * 0.075 + phases.a)
    + 0.26 * Math.cos(z * 0.084 + phases.b)
    + 0.13 * Math.sin((x + z) * 0.12 + phases.c)
  const westHill = 1.75 * Math.exp(-(((x + 24) ** 2) / 112 + ((z + 11) ** 2) / 96))
  const eastHill = 1.55 * Math.exp(-(((x - 25) ** 2) / 132 + ((z + 13) ** 2) / 106))
  const backHill = 2.35 * Math.exp(-(((x - 1) ** 2) / 172 + ((z + 31) ** 2) / 86))
  const rim = smoothstep(34, 50, Math.hypot(x, z + 4)) * 0.85
  return -0.55 + rolling * 0.44 + westHill + eastHill + backHill + rim
}

function shapedHeight(x: number, z: number, phases: TerrainPhases): number {
  let height = naturalHeight(x, z, phases)

  const templeDistance = Math.hypot(x - TEMPLE_SITE.x, z - TEMPLE_SITE.z)
  const pad = 1 - smoothstep(TEMPLE_SITE.padRadius, TEMPLE_SITE.blendRadius, templeDistance)
  height = lerp(height, TEMPLE_SITE.padHeight, pad)

  if (z >= PATH.minZ && z <= PATH.maxZ) {
    const pathWeight = 1 - smoothstep(PATH.halfWidth, PATH.halfWidth + 2.8, Math.abs(x - pathCenterX(z)))
    height = lerp(height, pathGrade(z), pathWeight)
  }

  const startDistance = Math.hypot(x - PLAYER_START.x, z - PLAYER_START.z)
  const startPlaza = 1 - smoothstep(3.2, 6, startDistance)
  height = lerp(height, pathGrade(PLAYER_START_Z), startPlaza)

  if (z >= 22) {
    const entryDistance = Math.hypot(x - ENTRY_PLAZA.x, z - ENTRY_PLAZA.z)
    const entryPlaza = 1 - smoothstep(ENTRY_PLAZA.radius, ENTRY_PLAZA.blendRadius, entryDistance)
    height = lerp(height, pathGrade(27.5), entryPlaza)
  }

  return height
}

export function analyticTerrainHeight(x: number, z: number, seed = SANDBOX_SEED): number {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return TEMPLE_SITE.padHeight
  const clampedX = clamp(x, -TERRAIN_HALF, TERRAIN_HALF)
  const clampedZ = clamp(z, -TERRAIN_HALF, TERRAIN_HALF)
  return shapedHeight(clampedX, clampedZ, phasesFor(seed))
}

export function createTerrainGrid(seed = SANDBOX_SEED): TerrainGrid {
  const phases = phasesFor(seed)
  const columns = TERRAIN_SEGMENTS + 1
  const heights = new Float32Array(columns * columns)
  for (let row = 0; row < columns; row++) {
    const z = -TERRAIN_HALF + row * TERRAIN_CELL
    for (let column = 0; column < columns; column++) {
      const x = -TERRAIN_HALF + column * TERRAIN_CELL
      heights[row * columns + column] = shapedHeight(x, z, phases)
    }
  }
  return Object.freeze({
    seed,
    size: TERRAIN_SIZE,
    half: TERRAIN_HALF,
    segments: TERRAIN_SEGMENTS,
    cell: TERRAIN_CELL,
    columns,
    heights,
  })
}

/** Samples the same two triangles emitted by the visible terrain mesh. */
export function sampleTerrain(grid: TerrainGrid, x: number, z: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return TEMPLE_SITE.padHeight
  const epsilon = 1e-7
  const gridX = clamp((x + grid.half) / grid.cell, 0, grid.segments - epsilon)
  const gridZ = clamp((z + grid.half) / grid.cell, 0, grid.segments - epsilon)
  const column = Math.min(grid.segments - 1, Math.floor(gridX))
  const row = Math.min(grid.segments - 1, Math.floor(gridZ))
  const u = gridX - column
  const v = gridZ - row
  const a = grid.heights[row * grid.columns + column]
  const b = grid.heights[row * grid.columns + column + 1]
  const c = grid.heights[(row + 1) * grid.columns + column]
  const d = grid.heights[(row + 1) * grid.columns + column + 1]
  if (u + v <= 1) return a + u * (b - a) + v * (c - a)
  return b * (1 - v) + c * (1 - u) + d * (u + v - 1)
}

export function sampleWalkableHeight(grid: TerrainGrid, x: number, z: number): number {
  const base = sampleTerrain(grid, x, z)
  const plazaDistance = Math.hypot(x - ENTRY_PLAZA.x, z - ENTRY_PLAZA.z)
  return plazaDistance <= ENTRY_PLAZA.radius ? base + ENTRY_PLAZA.heightOffset : base
}

export function inTerrainBounds(x: number, z: number, margin = 0): boolean {
  const limit = TERRAIN_HALF - margin
  return Number.isFinite(x) && Number.isFinite(z) && x >= -limit && x <= limit && z >= -limit && z <= limit
}

export function isNearPath(x: number, z: number, margin = 0): boolean {
  if (z < PATH.minZ - margin || z > PATH.maxZ + margin) return false
  return Math.abs(x - pathCenterX(z)) <= PATH.halfWidth + margin
}

function jittered(
  anchor: readonly [number, number],
  amount: number,
  random: () => number,
): Point2 {
  return {
    x: anchor[0] + (random() * 2 - 1) * amount,
    z: anchor[1] + (random() * 2 - 1) * amount,
  }
}

function validScatterPoint(
  point: Point2,
  templeClearance: number,
  pathClearance: number,
  startClearance: number,
): boolean {
  if (!inTerrainBounds(point.x, point.z, 5)) return false
  if (Math.hypot(point.x - TEMPLE_SITE.x, point.z - TEMPLE_SITE.z) < templeClearance) return false
  if (isNearPath(point.x, point.z, pathClearance)) return false
  if (Math.hypot(point.x - PLAYER_START.x, point.z - PLAYER_START.z) < startClearance) return false
  return true
}

const BROADLEAF_ANCHORS: readonly (readonly [number, number])[] = [
  [-19, 13], [-22, 5], [-16, -2], [-24, -8], [-15, -15], [-26, -20],
  [-10, -25], [-4, -28], [6, -28], [13, -25], [21, -20], [27, -10],
  [18, 0], [22, 8], [17, 15], [-26, 18], [27, 20], [-12, 25],
]

const PINE_ANCHORS: readonly (readonly [number, number])[] = [
  [-29, 10], [-29, -4], [-22, -24], [-12, -31], [2, -33], [15, -30],
  [29, -18], [31, -3], [29, 13], [-20, 28], [24, 25], [-32, -17],
]

const ORNAMENTAL_ANCHORS: readonly (readonly [number, number])[] = [
  [-13, 9], [-12, 1], [-10, -15], [-17, -10], [13, 9], [12, 1],
  [10, -15], [17, -10], [-7, 12], [8, 12], [-18, -18], [19, -18],
]

const SHRUB_ANCHORS: readonly (readonly [number, number])[] = [
  [-10, 11], [-9, 6], [-8, 1], [-11, -7], [-7, -14], [9, 10],
  [10, 5], [8, 0], [10, -7], [8, -14], [-15, 18], [14, 19],
  [-18, 2], [19, 3], [-14, -22], [15, -21], [5.2, 26], [-3, 26],
  [28, -23], [-28, -27],
]

const ROCK_ANCHORS: readonly (readonly [number, number])[] = [
  [-13, 14], [-11, 9], [-13, -10], [-9, -20], [12, 12], [12, 7],
  [11, -10], [13, -18], [-25, 0], [25, -3], [-18, -30], [19, -28],
]

function pathShoulderAnchors(
  values: readonly number[],
  offset: number,
  alternate = 0,
): readonly (readonly [number, number])[] {
  return values.flatMap((z, index) => {
    const jitter = alternate * ((index % 3) - 1) * 0.12
    return [
      [pathCenterX(z) - offset - jitter, z] as const,
      [pathCenterX(z) + offset + jitter, z + (index % 2 ? 0.16 : -0.12)] as const,
    ]
  })
}

function templeRingAnchors(
  radius: number,
  count: number,
  startAngle: number,
  endAngle: number,
): readonly (readonly [number, number])[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = startAngle + (endAngle - startAngle) * (index / Math.max(1, count - 1))
    return [
      TEMPLE_SITE.x + Math.sin(angle) * radius,
      TEMPLE_SITE.z + Math.cos(angle) * radius,
    ] as const
  })
}

const FLOWER_ANCHORS: readonly (readonly [number, number])[] = [
  ...pathShoulderAnchors([6.2, 8.55, 10.9, 13.2, 15.1, 19.7, 21.9, 24.2, 26.2], PATH.visualHalfWidth + 0.56, 1),
  ...templeRingAnchors(10.15, 16, 0.58, Math.PI * 2 - 0.58),
]

const GRASS_TUFT_ANCHORS: readonly (readonly [number, number])[] = [
  ...pathShoulderAnchors([5.55, 7.25, 8.95, 10.65, 12.35, 14.05, 15.7, 19.25, 21.25, 23.15, 25.15], PATH.visualHalfWidth + 0.34, 0.7),
  ...templeRingAnchors(9.85, 20, 0.32, Math.PI * 2 - 0.32),
  [-15.5, 11.4], [-17.2, 6.8], [-13.4, 16.2], [14.6, 13.1], [17.1, 7.4],
  [13.1, 16.5], [-10.4, -18.3], [10.7, -17.4], [-22.3, -2.2], [22.1, -1.3],
]

function placeScatterItems(
  anchors: readonly (readonly [number, number])[],
  random: () => number,
  grid: TerrainGrid,
  jitter: number,
  scaleMin: number,
  scaleMax: number,
  templeClearance: number,
  pathClearance: number,
  startClearance: number,
): readonly ScatterItem[] {
  const items: ScatterItem[] = []
  for (const anchor of anchors) {
    let point: Point2 | undefined
    for (let attempt = 0; attempt < 6; attempt++) {
      const candidate = jittered(anchor, jitter / (attempt + 1), random)
      if (validScatterPoint(candidate, templeClearance, pathClearance, startClearance)) {
        point = candidate
        break
      }
    }
    if (!point) {
      const fallback = { x: anchor[0], z: anchor[1] }
      if (!validScatterPoint(fallback, templeClearance, pathClearance, startClearance)) continue
      point = fallback
    }
    items.push(Object.freeze({
      x: point.x,
      z: point.z,
      y: sampleTerrain(grid, point.x, point.z),
      scale: lerp(scaleMin, scaleMax, random()),
      rotation: random() * Math.PI * 2,
      tone: Math.floor(random() * 3),
    }))
  }
  return Object.freeze(items)
}

export function createScatterPlan(seed: number, grid: TerrainGrid): ScatterPlan {
  const random = mulberry32(seed ^ 0x51A7E5)
  const broadleaf = placeScatterItems(BROADLEAF_ANCHORS, random, grid, 1.15, 0.88, 1.26, 11.2, 2.25, 3.6)
  const pine = placeScatterItems(PINE_ANCHORS, random, grid, 0.9, 0.9, 1.35, 11.8, 2.25, 4)
  const ornamental = placeScatterItems(ORNAMENTAL_ANCHORS, random, grid, 0.85, 0.86, 1.18, 11.2, 2.25, 3.8)
  const trees: TreeScatter[] = [
    ...broadleaf.map((item) => Object.freeze({ ...item, kind: 'broadleaf' as const })),
    ...pine.map((item) => Object.freeze({ ...item, kind: 'pine' as const })),
    ...ornamental.map((item) => Object.freeze({ ...item, kind: 'ornamental' as const })),
  ]
  const shrubs = placeScatterItems(SHRUB_ANCHORS, random, grid, 0.85, 0.78, 1.28, 9.55, 1.05, 2.5)
  const rocks = placeScatterItems(ROCK_ANCHORS, random, grid, 0.7, 0.7, 1.3, 9.5, 0.95, 2.8)
  const flowers = placeScatterItems(FLOWER_ANCHORS, random, grid, 0.55, 0.7, 1.06, 9.65, -0.3, 1.3)
  const grassTufts = placeScatterItems(GRASS_TUFT_ANCHORS, random, grid, 0.62, 0.76, 1.28, 9.42, -0.26, 1.05)
  const lanternZ = [7.1, 11.6, 20.4, 25.1] as const
  const lanterns: LanternScatter[] = lanternZ.map((z, index) => {
    const side = index % 2 === 0 ? -1 : 1
    const x = pathCenterX(z) + side * (PATH.halfWidth + 1.28)
    return Object.freeze({ x, z, y: sampleTerrain(grid, x, z), scale: 0.92 + (index % 2) * 0.1, rotation: side * 0.14, tone: index % 3, side })
  })
  return Object.freeze({
    trees: Object.freeze(trees),
    shrubs,
    rocks,
    lanterns: Object.freeze(lanterns),
    flowers,
    grassTufts,
  })
}
