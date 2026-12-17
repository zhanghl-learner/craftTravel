import { keyboardMoveVector } from '../interaction/movement'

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

export interface LandscapeCurvePoint extends Point2 {
  readonly y: number
  readonly width: number
}

export interface LandscapeGrid {
  readonly seed: number
  readonly size: number
  readonly half: number
  readonly segments: number
  readonly cell: number
  readonly columns: number
  readonly heights: Float32Array
}

export type LandscapeAssetId =
  | 'broadleaf-1'
  | 'broadleaf-2'
  | 'broadleaf-3'
  | 'pine-1'
  | 'flower-tree'
  | 'shrub-common'
  | 'shrub-flowering'
  | 'flower-3-group'
  | 'flower-4-group'
  | 'grass-tall'
  | 'rock-medium-1'
  | 'rock-medium-3'

export type VegetationBand = 0 | 1 | 2

export interface VegetationInstance {
  readonly id: string
  readonly assetId: LandscapeAssetId
  readonly category: 'tree' | 'shrub' | 'flower' | 'grass' | 'rock'
  readonly band: VegetationBand
  readonly x: number
  readonly y: number
  readonly z: number
  readonly scale: number
  readonly rotation: number
}

export interface LandscapeObstacle {
  readonly x: number
  readonly z: number
  readonly radius: number
  readonly kind: 'tree' | 'rock' | 'lantern'
}

export interface RockGardenAnchor {
  readonly x: number
  readonly z: number
  readonly sx: number
  readonly sy: number
  readonly sz: number
  readonly rotation: number
  readonly radius: number
  readonly shade: number
}

export interface LandscapePlan {
  readonly seed: number
  readonly vegetation: readonly VegetationInstance[]
  readonly lanterns: readonly VegetationInstance[]
  readonly obstacles: readonly LandscapeObstacle[]
  readonly treeCount: number
  readonly shrubCount: number
  readonly flowerCount: number
  readonly grassCount: number
  readonly rockCount: number
}

export type LandscapeSurfaceType = 'land' | 'path' | 'plaza' | 'bridge' | 'water' | 'obstacle' | 'boundary' | 'cliff'

export interface LandscapeSurfaceSample {
  readonly x: number
  readonly z: number
  readonly y: number
  readonly type: LandscapeSurfaceType
  readonly walkable: boolean
}

export interface LandscapeMovementState extends Point2 {
  readonly vx: number
  readonly vz: number
  readonly destination: Point2 | null
  readonly blockedSeconds: number
}

export type LandscapeBlockReason = 'none' | 'temple' | 'obstacle' | 'water' | 'boundary' | 'cliff'

export interface LandscapeStepResult {
  readonly state: LandscapeMovementState
  readonly blocked: LandscapeBlockReason
  readonly atBoundary: boolean
}

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export const LANDSCAPE_SEED = 20261214
export const LANDSCAPE_SIZE = 104
export const LANDSCAPE_HALF = LANDSCAPE_SIZE / 2
export const LANDSCAPE_SEGMENTS = 88
export const LANDSCAPE_CELL = LANDSCAPE_SIZE / LANDSCAPE_SEGMENTS

export const LANDSCAPE_BOUNDS: WalkBounds = Object.freeze({
  minX: -31,
  maxX: 32,
  minZ: -19,
  maxZ: 32,
})

export const LANDSCAPE_TEMPLE = Object.freeze({
  x: 5,
  z: -5,
  padHeight: 2.4,
  plazaRadius: 11.7,
  blendRadius: 16.0,
  collisionRadius: 7.35,
})

export const LANDSCAPE_BRIDGE = Object.freeze({
  x: -5,
  z: 14.8,
  halfLength: 2.7,
  halfWidth: 1.05,
  bankHeight: 1.65,
  crestHeight: 2.35,
})

const MAIN_CONTROLS: readonly LandscapeCurvePoint[] = Object.freeze([
  { x: 2.8, z: 31, y: 1.0, width: 2.05 },
  { x: 3.1, z: 27.5, y: 1.08, width: 2.05 },
  { x: 4.2, z: 23.2, y: 1.26, width: 1.95 },
  { x: 6.5, z: 19.2, y: 1.48, width: 1.9 },
  { x: 8.9, z: 15.4, y: 1.72, width: 1.85 },
  { x: 9.4, z: 10.8, y: 1.98, width: 1.85 },
  { x: 8.0, z: 6.5, y: 2.23, width: 1.95 },
  { x: 5.2, z: 2.4, y: 2.39, width: 2.15 },
])

const EAST_BRANCH_CONTROLS: readonly LandscapeCurvePoint[] = Object.freeze([
  { x: 8.9, z: 15.4, y: 1.72, width: 1.52 },
  { x: 5.7, z: 15.15, y: 1.69, width: 1.5 },
  { x: 2.0, z: 14.9, y: 1.67, width: 1.5 },
  { x: -2.3, z: 14.8, y: 1.65, width: 1.6 },
])

const WEST_BRANCH_CONTROLS: readonly LandscapeCurvePoint[] = Object.freeze([
  { x: -7.7, z: 14.8, y: 1.65, width: 1.6 },
  { x: -11.2, z: 15.8, y: 1.57, width: 1.5 },
  { x: -14.4, z: 18.4, y: 1.49, width: 1.42 },
  { x: -16.5, z: 22.0, y: 1.42, width: 1.4 },
])

const WATER_CONTROLS: readonly LandscapeCurvePoint[] = Object.freeze([
  { x: -16.0, z: -22.4, y: 6.5, width: 0.12 },
  { x: -15.6, z: -21.5, y: 6.4, width: 0.42 },
  { x: -15.2, z: -20.2, y: 6.25, width: 0.74 },
  { x: -14.5, z: -17.2, y: 5.75, width: 1.05 },
  { x: -13.8, z: -13.4, y: 5.08, width: 1.55 },
  { x: -13.4, z: -11.45, y: 4.62, width: 1.7 },
  { x: -13.1, z: -8.9, y: 3.25, width: 1.72 },
  { x: -12.4, z: -6.1, y: 3.05, width: 1.82 },
  { x: -12.7, z: -3.7, y: 2.42, width: 1.88 },
  { x: -11.7, z: 0.1, y: 1.38, width: 2.75 },
  { x: -11.2, z: 4.6, y: 1.18, width: 4.55 },
  { x: -10.8, z: 8.5, y: 1.15, width: 5.2 },
  { x: -8.3, z: 12.2, y: 1.11, width: 1.45 },
  { x: -5.0, z: 14.8, y: 1.08, width: 1.15 },
  { x: -4.2, z: 18.2, y: 1.05, width: 1.42 },
  { x: -7.0, z: 22.2, y: 1.12, width: 1.82 },
  { x: -11.0, z: 27.0, y: 1.38, width: 2.0 },
  { x: -12.2, z: 29.5, y: 1.48, width: 0.2 },
])

function catmull(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t
  const t3 = t2 * t
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

function sampleCurve(controls: readonly LandscapeCurvePoint[], steps = 5): readonly LandscapeCurvePoint[] {
  const result: LandscapeCurvePoint[] = []
  for (let index = 0; index < controls.length - 1; index++) {
    const p0 = controls[Math.max(0, index - 1)]
    const p1 = controls[index]
    const p2 = controls[index + 1]
    const p3 = controls[Math.min(controls.length - 1, index + 2)]
    for (let step = 0; step < steps; step++) {
      const t = step / steps
      result.push(Object.freeze({
        x: catmull(p0.x, p1.x, p2.x, p3.x, t),
        z: catmull(p0.z, p1.z, p2.z, p3.z, t),
        y: catmull(p0.y, p1.y, p2.y, p3.y, t),
        width: Math.max(0.55, catmull(p0.width, p1.width, p2.width, p3.width, t)),
      }))
    }
  }
  result.push(controls.at(-1)!)
  return Object.freeze(result)
}

export const MAIN_PATH = sampleCurve(MAIN_CONTROLS)
export const EAST_BRANCH = sampleCurve(EAST_BRANCH_CONTROLS)
export const WEST_BRANCH = sampleCurve(WEST_BRANCH_CONTROLS)
export const WATER_COURSE = sampleCurve(WATER_CONTROLS, 7)
export const LANDSCAPE_PATHS = Object.freeze([MAIN_PATH, EAST_BRANCH, WEST_BRANCH])

export const PLAYER_START = Object.freeze({
  x: MAIN_CONTROLS[1].x,
  z: MAIN_CONTROLS[1].z,
  y: MAIN_CONTROLS[1].y,
})

export interface CurveQuery {
  readonly distance: number
  readonly y: number
  readonly width: number
  readonly x: number
  readonly z: number
}

export function nearestOnCurve(curve: readonly LandscapeCurvePoint[], x: number, z: number): CurveQuery {
  let best: CurveQuery = { distance: Number.POSITIVE_INFINITY, y: curve[0].y, width: curve[0].width, x: curve[0].x, z: curve[0].z }
  for (let index = 0; index < curve.length - 1; index++) {
    const a = curve[index]
    const b = curve[index + 1]
    const dx = b.x - a.x
    const dz = b.z - a.z
    const length2 = dx * dx + dz * dz
    const t = length2 > 1e-10 ? clamp(((x - a.x) * dx + (z - a.z) * dz) / length2, 0, 1) : 0
    const px = a.x + dx * t
    const pz = a.z + dz * t
    const distance = Math.hypot(x - px, z - pz)
    if (distance < best.distance) {
      best = { distance, y: lerp(a.y, b.y, t), width: lerp(a.width, b.width, t), x: px, z: pz }
    }
  }
  return best
}

export function waterAt(x: number, z: number): CurveQuery {
  return nearestOnCurve(WATER_COURSE, x, z)
}

export function bridgeHeight(x: number): number {
  const normalized = clamp((x - LANDSCAPE_BRIDGE.x) / LANDSCAPE_BRIDGE.halfLength, -1, 1)
  return LANDSCAPE_BRIDGE.bankHeight + (LANDSCAPE_BRIDGE.crestHeight - LANDSCAPE_BRIDGE.bankHeight) * (1 - normalized * normalized)
}

export function isOnBridge(x: number, z: number, radius = 0): boolean {
  return Math.abs(x - LANDSCAPE_BRIDGE.x) <= LANDSCAPE_BRIDGE.halfLength + 0.45
    && Math.abs(z - LANDSCAPE_BRIDGE.z) <= LANDSCAPE_BRIDGE.halfWidth - radius + 0.08
}

function gaussian(x: number, z: number, cx: number, cz: number, sx: number, sz: number): number {
  const dx = (x - cx) / sx
  const dz = (z - cz) / sz
  return Math.exp(-(dx * dx + dz * dz))
}

function naturalHeight(x: number, z: number): number {
  const rolling = 0.14 * Math.sin(x * 0.16) + 0.12 * Math.cos(z * 0.14) + 0.07 * Math.sin((x - z) * 0.21)
  const hills = 0.68
    + rolling
    + 6.1 * gaussian(x, z, -29, -27, 8.5, 5.5)
    + 4.9 * gaussian(x, z, -4, -36, 10, 4.8)
    + 5.6 * gaussian(x, z, 23, -35, 10.5, 5.2)
    + 3.55 * gaussian(x, z, -22, -18, 10.5, 12)
    + 2.75 * gaussian(x, z, 11, -34, 22, 10)
    + 1.65 * gaussian(x, z, 31, -16, 12, 16)
    + 4.6 * gaussian(x, z, -20, -28, 12, 8)
    + 5.4 * gaussian(x, z, 8, -30, 14, 8)
    + 4.7 * gaussian(x, z, 30, -27, 10, 7)
    + 3.2 * gaussian(x, z, -18, -21, 10, 7)
    + 3.5 * gaussian(x, z, 7, -22, 12, 7)
    + 2.8 * gaussian(x, z, 30, -20, 9, 6)
    + 0.55 * smoothstep(34, 50, Math.hypot(x, z + 5))
  const horizonWeight = smoothstep(27, 35, -z)
  const horizonFloor = 1.05 + rolling * 0.55 + 0.28 * Math.sin(x * 0.13)
  return lerp(hills, horizonFloor, horizonWeight)
}

function shapedHeight(x: number, z: number): number {
  let height = naturalHeight(x, z)
  const templeDistance = Math.hypot(x - LANDSCAPE_TEMPLE.x, z - LANDSCAPE_TEMPLE.z)
  const plazaWeight = 1 - smoothstep(LANDSCAPE_TEMPLE.plazaRadius - 2.5, LANDSCAPE_TEMPLE.blendRadius, templeDistance)
  height = lerp(height, LANDSCAPE_TEMPLE.padHeight, plazaWeight)

  for (const path of LANDSCAPE_PATHS) {
    const query = nearestOnCurve(path, x, z)
    const weight = 1 - smoothstep(query.width * 0.86, query.width + 2.25, query.distance)
    height = lerp(height, query.y, weight)
  }

  const water = waterAt(x, z)
  const waterWeight = 1 - smoothstep(water.width - 0.1, water.width + 2.15, water.distance)
  if (waterWeight > 0) {
    const center = clamp(water.distance / Math.max(water.width, 0.1), 0, 1)
    const bed = water.y - 0.48 - (1 - center) * 0.18
    const bank = water.y - 0.12
    const target = water.distance <= water.width ? bed : bank
    height = lerp(height, target, waterWeight)
  }
  return height
}

export function createLandscapeGrid(seed = LANDSCAPE_SEED): LandscapeGrid {
  if (seed !== LANDSCAPE_SEED) {
    // The layout has authored anchors; seed changes only the deterministic placement jitter downstream.
  }
  const columns = LANDSCAPE_SEGMENTS + 1
  const heights = new Float32Array(columns * columns)
  for (let row = 0; row < columns; row++) {
    const z = -LANDSCAPE_HALF + row * LANDSCAPE_CELL
    for (let column = 0; column < columns; column++) {
      const x = -LANDSCAPE_HALF + column * LANDSCAPE_CELL
      heights[row * columns + column] = shapedHeight(x, z)
    }
  }
  return Object.freeze({ seed, size: LANDSCAPE_SIZE, half: LANDSCAPE_HALF, segments: LANDSCAPE_SEGMENTS, cell: LANDSCAPE_CELL, columns, heights })
}

/** Interpolates the same two triangles as the visible terrain mesh. */
export function sampleLandscapeTerrain(grid: LandscapeGrid, x: number, z: number): number {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return LANDSCAPE_TEMPLE.padHeight
  const epsilon = 1e-7
  const gx = clamp((x + grid.half) / grid.cell, 0, grid.segments - epsilon)
  const gz = clamp((z + grid.half) / grid.cell, 0, grid.segments - epsilon)
  const column = Math.min(grid.segments - 1, Math.floor(gx))
  const row = Math.min(grid.segments - 1, Math.floor(gz))
  const u = gx - column
  const v = gz - row
  const a = grid.heights[row * grid.columns + column]
  const b = grid.heights[row * grid.columns + column + 1]
  const c = grid.heights[(row + 1) * grid.columns + column]
  const d = grid.heights[(row + 1) * grid.columns + column + 1]
  if (u + v <= 1) return a + u * (b - a) + v * (c - a)
  return b * (1 - v) + c * (1 - u) + d * (u + v - 1)
}

export function terrainSlope(grid: LandscapeGrid, x: number, z: number): number {
  const dx = sampleLandscapeTerrain(grid, x + 0.45, z) - sampleLandscapeTerrain(grid, x - 0.45, z)
  const dz = sampleLandscapeTerrain(grid, x, z + 0.45) - sampleLandscapeTerrain(grid, x, z - 0.45)
  return Math.hypot(dx, dz) / 0.9
}

export function pathSurfaceAt(x: number, z: number): { readonly matched: boolean; readonly y: number; readonly distanceRatio: number } {
  let best = { distance: Number.POSITIVE_INFINITY, width: 1, y: 0 }
  for (const curve of LANDSCAPE_PATHS) {
    const query = nearestOnCurve(curve, x, z)
    if (query.distance < best.distance) best = { distance: query.distance, width: query.width, y: query.y }
  }
  return { matched: best.distance <= best.width * 0.94, y: best.y, distanceRatio: best.distance / best.width }
}

function validPlacement(
  grid: LandscapeGrid,
  x: number,
  z: number,
  clearance: number,
  placed: readonly Point2[],
  spacing: number,
): boolean {
  if (x < -LANDSCAPE_HALF + 4 || x > LANDSCAPE_HALF - 4 || z < -LANDSCAPE_HALF + 4 || z > LANDSCAPE_HALF - 4) return false
  if (Math.hypot(x - LANDSCAPE_TEMPLE.x, z - LANDSCAPE_TEMPLE.z) < LANDSCAPE_TEMPLE.collisionRadius + clearance) return false
  const water = waterAt(x, z)
  if (water.distance < water.width + 0.65 + clearance) return false
  for (const path of LANDSCAPE_PATHS) {
    if (nearestOnCurve(path, x, z).distance < nearestOnCurve(path, x, z).width + 0.55 + clearance) return false
  }
  if (isOnBridge(x, z, 0) || terrainSlope(grid, x, z) > 1.25) return false
  for (const point of placed) if (Math.hypot(x - point.x, z - point.z) < spacing) return false
  return true
}

function seededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6D2B79F5) >>> 0
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

const HERO_TREES: readonly (readonly [LandscapeAssetId, number, number, number, VegetationBand])[] = [
  ['broadleaf-1', 16.2, 22.6, 1.28, 1],
  ['broadleaf-1', -19.4, 24.0, 1.16, 1],
  ['flower-tree', -17.4, 4.0, 1.16, 0],
  ['flower-tree', 15.0, 1.4, 1.2, 1],
  ['pine-1', -18.8, -8.7, 1.24, 0],
  ['broadleaf-2', -3.2, -12.1, 1.16, 1],
]

const MID_TREE_ANCHORS: readonly (readonly [number, number])[] = [
  [20.8, 11], [24.5, 5], [18.2, -3], [24.2, -10], [28.2, 11], [17.2, -15],
  [23.2, -18], [30.5, -3], [29.0, 19], [21.5, 18], [-22.8, 16], [-24.5, 9],
  [-22.5, 1], [-25.0, -8], [-28.0, -14], [-23.0, -21], [-17.5, 20.5], [-13.0, -4.5],
  [15.2, 18.0], [20.5, 22.5], [-20.0, 18.0], [-12.0, 24.5], [26.0, 23.5], [18.5, 8.5],
  [-24.0, -17.0], [-19.5, -21.5], [-29.5, -9.0], [-26.5, 3.0], [25.0, -17.0],
  [31.0, -12.0], [32.0, 5.0], [28.5, 25.0], [-27.0, 20.0], [13.0, -14.0],
]

const FAR_TREE_ANCHORS: readonly (readonly [number, number])[] = [
  [-39, -15], [-35, -22], [-30, -27], [-25, -30], [-19, -28], [-13, -31], [-7, -27], [-1, -31],
  [5, -28], [11, -31], [17, -27], [23, -30], [29, -25], [35, -20], [40, -13], [36, 1],
  [38, 10], [34, 19], [-34, 10], [-35, 22], [-31, 28], [31, 28],
  [-38, -27], [-33, -33], [-22, -34], [-13, -35], [-5, -32], [3, -34], [12, -32],
  [20, -33], [28, -29], [34, -27], [37, -8], [31, 33], [-26, 34],
]

const SHRUB_ANCHORS: readonly (readonly [number, number])[] = [
  [-16.5, 9.5], [-16.8, 15.8], [-13.0, 21], [-11.5, 16.8], [-8.2, 17.0], [-3.8, 17.8],
  [12.4, 17.0], [13.5, 12.0], [14.2, 8.0], [12.7, 3.2], [11.8, -1.8], [15.8, -7.5],
  [19.8, -10.5], [20.5, 3.5], [24.0, 13.0], [-14.8, -12.2], [-10.0, -15.6], [-3.4, -16.8],
  [1.2, -15.2], [9.2, -16.0], [-20.4, 11.5], [-20.2, 19.5], [27.5, 1.5], [25.0, 21.0],
]

const FLOWER_ANCHORS: readonly (readonly [number, number])[] = [
  [-14.0, 12.8], [-15.5, 18.6], [-11.8, 19.4], [-8.8, 18.8], [-5.8, 18.2],
  [12.5, 20.5], [15.5, 16.0], [12.5, 10.0], [13.1, 5.5], [12.0, 0.8],
  [18.2, 8.5], [20.2, 0.0], [-20.6, 13.2], [-23.2, 18.0], [-5.4, -16.0], [2.8, -17.2],
  [10.2, -17.6], [18.6, -12.0], [-10.4, 22.8], [-15.8, 23.2], [24.0, -5.0], [27.0, 15.0],
  [-2.6, 21.5], [9.8, 22.4], [-18.0, 1.0], [-18.0, 13.5], [18.4, 17.4], [7.8, -13.2],
]

const GRASS_ANCHORS: readonly (readonly [number, number])[] = [
  [-15.2, 10.5], [-15.8, 13.7], [-12.8, 17.0], [-9.8, 19.5], [-6.2, 16.2], [-2.0, 18.0],
  [0.0, 23.0], [8.0, 22.2], [11.2, 18.4], [13.5, 13.4], [14.5, 9.2], [12.5, 4.0],
  [13.0, -3.0], [16.5, -9.2], [20.0, -1.5], [22.0, 8.0], [25.5, 17.0], [-18.8, 7.0],
  [-20.5, 20.5], [-23.0, 23.0], [-13.8, -4.8], [-18.5, -13.5], [-10.0, -18.0], [-4.2, -15.0],
  [3.0, -16.5], [8.0, -14.5], [15.0, -16.0], [24.0, -15.0], [29.0, 4.0], [-27.0, 3.0],
]

const ROCK_ANCHORS: readonly (readonly [LandscapeAssetId, number, number, number])[] = [
  ['rock-medium-1', -15.3, -15.2, 1.55],
  ['rock-medium-3', -11.6, -13.8, 1.35],
  ['rock-medium-1', -15.7, -6.2, 1.25],
  ['rock-medium-3', -7.1, -3.4, 1.0],
  ['rock-medium-1', -16.0, 9.2, 1.2],
  ['rock-medium-3', -14.8, 11.4, 0.95],
  ['rock-medium-1', -2.5, 12.4, 1.15],
  ['rock-medium-3', 0.2, 16.9, 1.05],
  ['rock-medium-1', 14.0, 17.0, 1.05],
  ['rock-medium-3', 19.0, 7.0, 1.15],
  ['rock-medium-1', 22.5, -8.0, 1.3],
  ['rock-medium-3', -22.0, -4.0, 1.2],
  ['rock-medium-1', -25.5, 13.5, 1.5],
  ['rock-medium-3', 28.0, 13.0, 1.35],
]

const LANTERN_ANCHORS: readonly (readonly [number, number])[] = [
  [5.4, 27.8], [8.8, 19.8], [12.0, 15.0], [-0.4, 17.0], [-9.0, 16.8], [-17.0, 18.5],
]

/** Authored rock-garden shelves flank the two visual drops without entering any travel corridor. */
export const ROCK_GARDEN_ANCHORS: readonly RockGardenAnchor[] = Object.freeze([
  { x: -16.4, z: -16.2, sx: 1.55, sy: 1.8, sz: 1.25, rotation: 0.28, radius: 1.42, shade: 0.32 },
  { x: -11.9, z: -16.0, sx: 1.35, sy: 1.45, sz: 1.15, rotation: 1.62, radius: 1.28, shade: 0.72 },
  { x: -17.3, z: -13.9, sx: 1.7, sy: 2.35, sz: 1.38, rotation: 2.28, radius: 1.55, shade: 0.48 },
  { x: -11.6, z: -13.8, sx: 1.38, sy: 1.9, sz: 1.14, rotation: 0.72, radius: 1.3, shade: 0.88 },
  { x: -16.9, z: -11.3, sx: 1.82, sy: 2.2, sz: 1.42, rotation: 1.82, radius: 1.62, shade: 0.18 },
  { x: -15.4, z: -10.1, sx: 1.08, sy: 1.18, sz: 0.86, rotation: 2.8, radius: 0.98, shade: 0.62 },
  { x: -11.25, z: -11.0, sx: 1.42, sy: 1.85, sz: 1.18, rotation: 2.46, radius: 1.32, shade: 0.36 },
  { x: -16.35, z: -8.3, sx: 1.5, sy: 1.75, sz: 1.2, rotation: 0.46, radius: 1.38, shade: 0.8 },
  { x: -10.45, z: -8.3, sx: 1.28, sy: 1.48, sz: 1.04, rotation: 1.3, radius: 1.18, shade: 0.08 },
  { x: -15.15, z: -6.2, sx: 1.05, sy: 1.05, sz: 0.9, rotation: 2.12, radius: 0.95, shade: 0.5 },
  { x: -9.85, z: -6.15, sx: 0.92, sy: 0.88, sz: 0.78, rotation: 0.64, radius: 0.82, shade: 0.92 },
])

export function createLandscapePlan(grid: LandscapeGrid, seed = LANDSCAPE_SEED): LandscapePlan {
  const random = seededRandom(seed ^ 0x72B5A19)
  const placed: Point2[] = []
  const vegetation: VegetationInstance[] = []
  const sequence = { value: 0 }
  const add = (
    assetId: LandscapeAssetId,
    category: VegetationInstance['category'],
    band: VegetationBand,
    x: number,
    z: number,
    scale: number,
    clearance: number,
    spacing: number,
  ): boolean => {
    if (!validPlacement(grid, x, z, clearance, placed, spacing)) return false
    placed.push({ x, z })
    vegetation.push(Object.freeze({
      id: `${assetId}-${sequence.value++}`,
      assetId,
      category,
      band,
      x,
      y: sampleLandscapeTerrain(grid, x, z),
      z,
      scale,
      rotation: random() * Math.PI * 2,
    }))
    return true
  }

  for (const [assetId, x, z, scale, band] of HERO_TREES) {
    add(assetId, 'tree', band, x, z, scale, 1.1, 2.2)
  }
  const midSpecies: readonly LandscapeAssetId[] = ['broadleaf-1', 'broadleaf-2', 'broadleaf-3', 'pine-1']
  MID_TREE_ANCHORS.forEach(([x, z], index) => {
    const assetId: LandscapeAssetId = index % 7 === 4 ? 'pine-1' : index % 6 === 3 ? 'flower-tree' : midSpecies[index % 4]
    add(assetId, 'tree', 1, x, z, 1.0 + random() * 0.34, 0.8, 1.65)
  })
  const farSpecies: readonly LandscapeAssetId[] = ['broadleaf-1', 'broadleaf-2', 'broadleaf-3', 'pine-1']
  FAR_TREE_ANCHORS.forEach(([x, z], index) => {
    add(index % 3 === 0 ? 'pine-1' : farSpecies[index % 2], 'tree', 2, x, z, 0.9 + random() * 0.5, 0.5, 1.35)
  })
  SHRUB_ANCHORS.forEach(([x, z], index) => {
    add(index % 3 === 0 ? 'shrub-flowering' : 'shrub-common', 'shrub', 2, x, z, 0.82 + random() * 0.32, 0.25, 0.85)
  })
  FLOWER_ANCHORS.forEach(([x, z], index) => {
    add(index % 2 === 0 ? 'flower-3-group' : 'flower-4-group', 'flower', 2, x, z, 0.78 + random() * 0.34, 0.08, 0.55)
  })
  GRASS_ANCHORS.forEach(([x, z]) => {
    add('grass-tall', 'grass', 2, x, z, 0.78 + random() * 0.38, 0.03, 0.38)
  })
  for (const [assetId, x, z, scale] of ROCK_ANCHORS) {
    add(assetId, 'rock', 1, x, z, scale, 0.2, 1.0)
  }

  const lanterns: VegetationInstance[] = []
  for (const [x, z] of LANTERN_ANCHORS) {
    const water = waterAt(x, z)
    if (
      x < -LANDSCAPE_HALF + 3 || x > LANDSCAPE_HALF - 3 || z < -LANDSCAPE_HALF + 3 || z > LANDSCAPE_HALF - 3
      || water.distance < water.width + 0.5
      || Math.hypot(x - LANDSCAPE_TEMPLE.x, z - LANDSCAPE_TEMPLE.z) < LANDSCAPE_TEMPLE.collisionRadius + 0.5
      || isOnBridge(x, z, 0)
      || placed.some((point) => Math.hypot(x - point.x, z - point.z) < 0.45)
    ) continue
    const item = Object.freeze({
      id: `lantern-${lanterns.length}`,
      assetId: 'rock-medium-1' as const,
      category: 'rock' as const,
      band: 1 as const,
      x,
      y: sampleLandscapeTerrain(grid, x, z),
      z,
      scale: 0.48,
      rotation: random() * Math.PI * 2,
    })
    lanterns.push(item)
    placed.push({ x, z })
  }

  const obstacles: LandscapeObstacle[] = []
  for (const item of vegetation) {
    if (item.category === 'tree') obstacles.push(Object.freeze({ x: item.x, z: item.z, radius: 0.32 + item.scale * 0.14, kind: 'tree' }))
    else if (item.category === 'rock') obstacles.push(Object.freeze({ x: item.x, z: item.z, radius: 0.3 + item.scale * 0.28, kind: 'rock' }))
  }
  for (const item of lanterns) obstacles.push(Object.freeze({ x: item.x, z: item.z, radius: 0.38, kind: 'lantern' }))
  for (const item of ROCK_GARDEN_ANCHORS) obstacles.push(Object.freeze({ x: item.x, z: item.z, radius: item.radius * 1.15, kind: 'rock' }))

  return Object.freeze({
    seed,
    vegetation: Object.freeze(vegetation),
    lanterns: Object.freeze(lanterns),
    obstacles: Object.freeze(obstacles),
    treeCount: vegetation.filter((item) => item.category === 'tree').length,
    shrubCount: vegetation.filter((item) => item.category === 'shrub').length,
    flowerCount: vegetation.filter((item) => item.category === 'flower').length,
    grassCount: vegetation.filter((item) => item.category === 'grass').length,
    rockCount: vegetation.filter((item) => item.category === 'rock').length,
  })
}

export function landscapeSurfaceAt(
  grid: LandscapeGrid,
  plan: LandscapePlan,
  x: number,
  z: number,
  radius = 0,
): LandscapeSurfaceSample {
  if (!Number.isFinite(x) || !Number.isFinite(z)) {
    return Object.freeze({ x: 0, z: 0, y: LANDSCAPE_TEMPLE.padHeight, type: 'boundary', walkable: false })
  }
  if (isOnBridge(x, z, radius)) {
    return Object.freeze({ x, z, y: bridgeHeight(x), type: 'bridge', walkable: true })
  }
  const water = waterAt(x, z)
  if (water.distance <= water.width + radius + 0.36) {
    return Object.freeze({ x, z, y: sampleLandscapeTerrain(grid, x, z), type: 'water', walkable: false })
  }
  if (x < LANDSCAPE_BOUNDS.minX + radius || x > LANDSCAPE_BOUNDS.maxX - radius || z < LANDSCAPE_BOUNDS.minZ + radius || z > LANDSCAPE_BOUNDS.maxZ - radius) {
    return Object.freeze({ x, z, y: sampleLandscapeTerrain(grid, x, z), type: 'boundary', walkable: false })
  }
  const y = sampleLandscapeTerrain(grid, x, z)
  if (Math.hypot(x - LANDSCAPE_TEMPLE.x, z - LANDSCAPE_TEMPLE.z) < LANDSCAPE_TEMPLE.collisionRadius + radius) {
    return Object.freeze({ x, z, y, type: 'obstacle', walkable: false })
  }
  for (const obstacle of plan.obstacles) {
    if (Math.hypot(x - obstacle.x, z - obstacle.z) < obstacle.radius + radius) {
      return Object.freeze({ x, z, y, type: 'obstacle', walkable: false })
    }
  }
  const path = pathSurfaceAt(x, z)
  if (path.matched) return Object.freeze({ x, z, y, type: 'path', walkable: true })
  if (Math.hypot(x - LANDSCAPE_TEMPLE.x, z - LANDSCAPE_TEMPLE.z) <= LANDSCAPE_TEMPLE.plazaRadius) {
    return Object.freeze({ x, z, y, type: 'plaza', walkable: true })
  }
  if (terrainSlope(grid, x, z) > 0.92) return Object.freeze({ x, z, y, type: 'cliff', walkable: false })
  return Object.freeze({ x, z, y, type: 'land', walkable: true })
}

export function createLandscapeMovement(point: Point2): LandscapeMovementState {
  return Object.freeze({ x: point.x, z: point.z, vx: 0, vz: 0, destination: null, blockedSeconds: 0 })
}

export function stepLandscapeMovement(
  state: LandscapeMovementState,
  pressed: Iterable<string>,
  yawDegrees: number,
  dtSeconds: number,
  grid: LandscapeGrid,
  plan: LandscapePlan,
  maxSpeed = 4.7,
): LandscapeStepResult {
  const dt = clamp(Number.isFinite(dtSeconds) ? dtSeconds : 0, 0, 0.05)
  if (dt <= 0) return Object.freeze({ state, blocked: 'none', atBoundary: false })
  const keys = keyboardMoveVector(pressed, yawDegrees)
  const hasKeyboard = Math.hypot(keys.x, keys.z) > 0.001
  let destination = hasKeyboard ? null : state.destination
  let desiredX = 0
  let desiredZ = 0
  if (hasKeyboard) {
    desiredX = keys.x * maxSpeed
    desiredZ = keys.z * maxSpeed
  } else if (destination) {
    const dx = destination.x - state.x
    const dz = destination.z - state.z
    const distance = Math.hypot(dx, dz)
    if (distance <= 0.1) destination = null
    else {
      const speed = Math.min(maxSpeed, distance * 3.4, distance / dt)
      desiredX = dx / distance * speed
      desiredZ = dz / distance * speed
    }
  }
  const response = 1 - Math.exp(-dt * 12)
  let vx = state.vx + (desiredX - state.vx) * response
  let vz = state.vz + (desiredZ - state.vz) * response
  const substeps = Math.max(1, Math.ceil((maxSpeed * dt) / 0.11))
  const subDt = dt / substeps
  let x = state.x
  let z = state.z
  let blocked: LandscapeBlockReason = 'none'
  let atBoundary = false
  const classifyBlock = (sample: LandscapeSurfaceSample): LandscapeBlockReason => {
    if (sample.type === 'water') return 'water'
    if (sample.type === 'boundary') return 'boundary'
    if (sample.type === 'cliff') return 'cliff'
    if (sample.type === 'obstacle') return Math.hypot(x - LANDSCAPE_TEMPLE.x, z - LANDSCAPE_TEMPLE.z) < LANDSCAPE_TEMPLE.collisionRadius + 0.42 ? 'temple' : 'obstacle'
    return 'none'
  }
  for (let step = 0; step < substeps; step++) {
    const nextX = x + vx * subDt
    const nextZ = z + vz * subDt
    const full = landscapeSurfaceAt(grid, plan, nextX, nextZ, 0.42)
    if (full.walkable) {
      x = nextX
      z = nextZ
      continue
    }
    const tryX = landscapeSurfaceAt(grid, plan, nextX, z, 0.42)
    const tryZ = landscapeSurfaceAt(grid, plan, x, nextZ, 0.42)
    if (tryX.walkable) {
      x = nextX
      vz = 0
      blocked = classifyBlock(full)
    } else if (tryZ.walkable) {
      z = nextZ
      vx = 0
      blocked = classifyBlock(full)
    } else {
      if (full.type === 'boundary') atBoundary = true
      blocked = classifyBlock(full)
      vx = 0
      vz = 0
      break
    }
  }
  const progressed = Math.hypot(x - state.x, z - state.z) > 0.001
  let blockedSeconds = 0
  if (destination && !hasKeyboard) {
    blockedSeconds = progressed ? 0 : (state.blockedSeconds ?? 0) + dt
    if (blockedSeconds >= 0.35) {
      destination = null
      vx = 0
      vz = 0
      blockedSeconds = 0
    }
  }
  if (destination && Math.hypot(destination.x - x, destination.z - z) <= 0.14) destination = null
  return Object.freeze({
    state: Object.freeze({ x, z, vx, vz, destination, blockedSeconds }),
    blocked,
    atBoundary,
  })
}

export function selectLandscapeLod(baseBand: VegetationBand, viewSize: number, previous: VegetationBand): VegetationBand {
  if (viewSize < (previous === baseBand ? 23 : 21.5)) return Math.max(0, previous - 1) as VegetationBand
  if (viewSize > (previous === baseBand ? 38 : 40)) return Math.min(2, previous + 1) as VegetationBand
  return previous
}

export interface SpatialLandscapeLodView {
  readonly playerX: number
  readonly playerZ: number
  readonly targetX: number
  readonly targetY: number
  readonly targetZ: number
  readonly yawDeg: number
  readonly pitchDeg: number
  readonly viewSize: number
  readonly aspect: number
  readonly viewportHeight: number
  readonly effectiveDpr: number
  readonly quality: 'standard' | 'high'
}

/** Pure per-instance display decision. Collision and surface data never consume this result. */
export function selectSpatialLandscapeLod(
  item: Pick<VegetationInstance, 'x' | 'y' | 'z' | 'scale'>,
  previous: VegetationBand | 3,
  view: SpatialLandscapeLodView,
): VegetationBand | 3 {
  const values = [item.x, item.y, item.z, item.scale, view.playerX, view.playerZ, view.targetX, view.targetY,
    view.targetZ, view.yawDeg, view.pitchDeg, view.viewSize, view.aspect, view.viewportHeight, view.effectiveDpr]
  if (values.some((value) => !Number.isFinite(value)) || view.viewSize <= 0 || view.aspect <= 0 || view.viewportHeight <= 0 || view.effectiveDpr <= 0) return previous
  const yaw = view.yawDeg * Math.PI / 180
  const pitch = view.pitchDeg * Math.PI / 180
  const dx = item.x - view.targetX
  const dy = item.y - view.targetY
  const dz = item.z - view.targetZ
  const right = dx * Math.cos(yaw) - dz * Math.sin(yaw)
  const up = -Math.sin(yaw) * Math.sin(pitch) * dx + Math.cos(pitch) * dy - Math.cos(yaw) * Math.sin(pitch) * dz
  // Conservative crown/trunk radius in world units; projected against both orthographic axes.
  const radius = item.scale * 3.1
  if (Math.abs(right) > view.viewSize * view.aspect * 0.5 + radius || Math.abs(up) > view.viewSize * 0.5 + radius) {
    return Math.hypot(dx, dz) <= 12 * view.viewSize / 36 ? 2 : 3
  }
  const playerDistance = Math.hypot(item.x - view.playerX, item.z - view.playerZ)
  const projectedPixels = item.scale * view.effectiveDpr * view.viewportHeight * (view.quality === 'high' ? 1.12 : 1) / view.viewSize
  const nearLimit = previous === 0 ? 8.8 : 8.0
  const midLimit = previous === 2 ? 19.8 : 18.0
  if (playerDistance <= nearLimit || projectedPixels >= 37) return 0
  if (playerDistance <= midLimit || projectedPixels >= 18) return 1
  return 2
}
