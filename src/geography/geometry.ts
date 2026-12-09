import { normalizeProjectedCoordinate } from './normalization'
import { projectGeoCoordinate } from './projection'
import type {
  AlbersProjectionConfig,
  GeoCoordinate,
  GeographicCrs,
  NationalMapBounds,
  NationalMapCoordinate,
  ProjectedBounds,
  ProjectedCoordinate,
} from './types'
import { validateGeoCoordinate } from './validation'
import { isStableAsciiId } from '../shared/stableId'

export type GeoLinearRing = readonly GeoCoordinate[]

export interface GeoPolygon {
  readonly outer: GeoLinearRing
  readonly holes: readonly GeoLinearRing[]
}

export interface GeoMultiPolygon {
  readonly polygons: readonly GeoPolygon[]
}

export type ProjectedLinearRing = readonly ProjectedCoordinate[]

export interface ProjectedPolygon {
  readonly outer: ProjectedLinearRing
  readonly holes: readonly ProjectedLinearRing[]
}

export interface ProjectedMultiPolygon {
  readonly polygons: readonly ProjectedPolygon[]
}

export type NationalMapLinearRing = readonly NationalMapCoordinate[]

export interface NationalMapPolygon {
  readonly outer: NationalMapLinearRing
  readonly holes: readonly NationalMapLinearRing[]
}

export interface RawAdministrativeRegionGeometry {
  readonly regionId: string
  readonly geometry: GeoMultiPolygon
}

export interface ProjectedAdministrativeRegionGeometry {
  readonly regionId: string
  readonly geometry: ProjectedMultiPolygon
}

export interface AdministrativeRegionGeometry {
  readonly regionId: string
  readonly polygons: readonly NationalMapPolygon[]
}

function sameGeoCoordinate(a: GeoCoordinate, b: GeoCoordinate): boolean {
  return a.lat === b.lat && a.lng === b.lng && a.crs === b.crs
}

export function validateGeoLinearRing(
  ring: GeoLinearRing,
  expectedCrs: GeographicCrs,
): readonly string[] {
  const errors: string[] = []
  if (ring.length < 4) errors.push('ring must contain at least 4 points including closure')
  ring.forEach((coordinate, index) => {
    for (const error of validateGeoCoordinate(coordinate)) errors.push(`point ${index} ${error}`)
    if (coordinate.crs !== expectedCrs) errors.push(`point ${index} CRS must match dataset CRS ${expectedCrs}`)
  })
  if (ring.length > 0 && !sameGeoCoordinate(ring[0], ring[ring.length - 1])) {
    errors.push('ring must be explicitly closed')
  }
  return errors
}

export function validateGeoMultiPolygon(
  geometry: GeoMultiPolygon,
  expectedCrs: GeographicCrs,
): readonly string[] {
  const errors: string[] = []
  if (geometry.polygons.length === 0) errors.push('multipolygon must contain at least one polygon')
  geometry.polygons.forEach((polygon, polygonIndex) => {
    const outerErrors = validateGeoLinearRing(polygon.outer, expectedCrs)
    errors.push(...outerErrors.map((error) => `polygon ${polygonIndex} outer ${error}`))
    polygon.holes.forEach((hole, holeIndex) => {
      const holeErrors = validateGeoLinearRing(hole, expectedCrs)
      errors.push(...holeErrors.map((error) => `polygon ${polygonIndex} hole ${holeIndex} ${error}`))
    })
  })
  return errors
}

function signedArea(ring: ProjectedLinearRing): number {
  let area = 0
  for (let index = 0; index < ring.length - 1; index++) {
    const current = ring[index]
    const next = ring[index + 1]
    area += current.x * next.y - next.x * current.y
  }
  return area / 2
}

function orientProjectedRing(ring: ProjectedLinearRing, counterClockwise: boolean): ProjectedLinearRing {
  const isCounterClockwise = signedArea(ring) > 0
  if (isCounterClockwise === counterClockwise) return ring.map((point) => ({ ...point }))
  const first = ring[0]
  return [
    { ...first },
    ...ring.slice(1, -1).reverse().map((point) => ({ ...point })),
    { ...first },
  ]
}

/** Projects every outer and hole ring, normalizing outer rings CCW and holes CW. */
export function projectGeoGeometry(
  geometry: GeoMultiPolygon,
  config?: AlbersProjectionConfig,
): ProjectedMultiPolygon {
  const firstCoordinate = geometry.polygons[0]?.outer[0]
  if (!firstCoordinate) throw new Error('Cannot project empty geography')
  const errors = validateGeoMultiPolygon(geometry, firstCoordinate.crs)
  if (errors.length) throw new Error(`Invalid source geometry: ${errors.join('; ')}`)

  return {
    polygons: geometry.polygons.map((polygon) => ({
      outer: orientProjectedRing(polygon.outer.map((coordinate) => projectGeoCoordinate(coordinate, config)), true),
      holes: polygon.holes.map((hole) => (
        orientProjectedRing(hole.map((coordinate) => projectGeoCoordinate(coordinate, config)), false)
      )),
    })),
  }
}

function squaredDistanceToSegment(
  point: ProjectedCoordinate,
  start: ProjectedCoordinate,
  end: ProjectedCoordinate,
): number {
  const dx = end.x - start.x
  const dy = end.y - start.y
  if (dx === 0 && dy === 0) return (point.x - start.x) ** 2 + (point.y - start.y) ** 2
  const projection = ((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx * dx + dy * dy)
  const ratio = Math.max(0, Math.min(1, projection))
  const x = start.x + ratio * dx
  const y = start.y + ratio * dy
  return (point.x - x) ** 2 + (point.y - y) ** 2
}

function simplifyOpenLine(
  points: readonly ProjectedCoordinate[],
  toleranceSquared: number,
): ProjectedCoordinate[] {
  if (points.length <= 2) return points.map((point) => ({ ...point }))
  let maxDistance = -1
  let splitIndex = -1
  for (let index = 1; index < points.length - 1; index++) {
    const distance = squaredDistanceToSegment(points[index], points[0], points[points.length - 1])
    if (distance > maxDistance) {
      maxDistance = distance
      splitIndex = index
    }
  }
  if (maxDistance <= toleranceSquared) return [{ ...points[0] }, { ...points[points.length - 1] }]
  const left = simplifyOpenLine(points.slice(0, splitIndex + 1), toleranceSquared)
  const right = simplifyOpenLine(points.slice(splitIndex), toleranceSquared)
  return [...left.slice(0, -1), ...right]
}

function simplifyClosedRing(ring: ProjectedLinearRing, tolerance: number): ProjectedLinearRing {
  if (tolerance === 0 || ring.length <= 4) return ring.map((point) => ({ ...point }))
  const vertices = ring.slice(0, -1)
  let splitIndex = 1
  let farthestDistance = -1
  for (let index = 1; index < vertices.length; index++) {
    const distance = (vertices[index].x - vertices[0].x) ** 2 + (vertices[index].y - vertices[0].y) ** 2
    if (distance > farthestDistance) {
      farthestDistance = distance
      splitIndex = index
    }
  }
  const toleranceSquared = tolerance * tolerance
  const firstArc = simplifyOpenLine(vertices.slice(0, splitIndex + 1), toleranceSquared)
  const secondArc = simplifyOpenLine([...vertices.slice(splitIndex), vertices[0]], toleranceSquared)
  const simplifiedVertices = [...firstArc, ...secondArc.slice(1, -1)]
  if (simplifiedVertices.length < 3) return ring.map((point) => ({ ...point }))
  return [...simplifiedVertices, { ...simplifiedVertices[0] }]
}

export function simplifyProjectedGeometry(
  geometry: ProjectedMultiPolygon,
  tolerance: number,
): ProjectedMultiPolygon {
  if (!Number.isFinite(tolerance) || tolerance < 0) {
    throw new Error('Simplification tolerance must be finite and non-negative')
  }
  return {
    polygons: geometry.polygons.map((polygon) => ({
      outer: orientProjectedRing(simplifyClosedRing(polygon.outer, tolerance), true),
      holes: polygon.holes.map((hole) => orientProjectedRing(simplifyClosedRing(hole, tolerance), false)),
    })),
  }
}

export function calculateProjectedBounds(
  geometries: readonly ProjectedAdministrativeRegionGeometry[],
): ProjectedBounds {
  let minX = Number.POSITIVE_INFINITY
  let maxX = Number.NEGATIVE_INFINITY
  let minY = Number.POSITIVE_INFINITY
  let maxY = Number.NEGATIVE_INFINITY
  let pointCount = 0

  for (const region of geometries) {
    const rings = region.geometry.polygons.flatMap((polygon) => [polygon.outer, ...polygon.holes])
    for (const ring of rings) {
      for (const point of ring) {
        if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
          throw new Error('Projected bounds require finite coordinates')
        }
        minX = Math.min(minX, point.x)
        maxX = Math.max(maxX, point.x)
        minY = Math.min(minY, point.y)
        maxY = Math.max(maxY, point.y)
        pointCount++
      }
    }
  }
  if (pointCount === 0) throw new Error('Cannot calculate bounds for empty projected geography')
  if (maxX <= minX || maxY <= minY) throw new Error('Projected geography bounds must have positive width and height')
  return { minX, maxX, minY, maxY }
}

export function normalizeProjectedRegionGeometry(
  region: ProjectedAdministrativeRegionGeometry,
  sourceBounds: ProjectedBounds,
  targetBounds: NationalMapBounds,
): AdministrativeRegionGeometry {
  if (!isStableAsciiId(region.regionId)) throw new Error('Geometry region id must be a stable ASCII id')
  return {
    regionId: region.regionId,
    polygons: region.geometry.polygons.map((polygon) => ({
      outer: polygon.outer.map((point) => normalizeProjectedCoordinate(point, sourceBounds, targetBounds)),
      holes: polygon.holes.map((hole) => (
        hole.map((point) => normalizeProjectedCoordinate(point, sourceBounds, targetBounds))
      )),
    })),
  }
}
