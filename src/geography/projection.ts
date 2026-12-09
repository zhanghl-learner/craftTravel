import type { AlbersProjectionConfig, GeoCoordinate, ProjectedCoordinate } from './types'
import { assertValidGeoCoordinate } from './validation'

const DEG_TO_RAD = Math.PI / 180
const EARTH_RADIUS_METERS = 6_371_008.8

export const CHINA_ALBERS_CONFIG = Object.freeze({
  centralMeridian: 105,
  standardParallel1: 25,
  standardParallel2: 47,
  latitudeOfOrigin: 0,
}) satisfies AlbersProjectionConfig

function assertFiniteLatitude(value: number, label: string) {
  if (!Number.isFinite(value) || value < -90 || value > 90) {
    throw new Error(`${label} must be finite and between -90 and 90`)
  }
}

function assertValidConfig(config: AlbersProjectionConfig) {
  if (!Number.isFinite(config.centralMeridian) || config.centralMeridian < -180 || config.centralMeridian > 180) {
    throw new Error('Albers central meridian must be finite and between -180 and 180')
  }
  assertFiniteLatitude(config.standardParallel1, 'Albers standard parallel 1')
  assertFiniteLatitude(config.standardParallel2, 'Albers standard parallel 2')
  assertFiniteLatitude(config.latitudeOfOrigin, 'Albers latitude of origin')

  const n = (Math.sin(config.standardParallel1 * DEG_TO_RAD) + Math.sin(config.standardParallel2 * DEG_TO_RAD)) / 2
  if (Math.abs(n) < 1e-12) throw new Error('Albers standard parallels produce a degenerate cone')
}

function wrapLongitudeDelta(radians: number): number {
  const fullTurn = Math.PI * 2
  return ((radians + Math.PI) % fullTurn + fullTurn) % fullTurn - Math.PI
}

/**
 * Projects geographic longitude/latitude with the standard spherical Albers
 * equal-area conic equations. Output is in metres on a display-projection
 * sphere. CRS identity is validated and preserved on the input object; this
 * function does not perform EPSG:4490/EPSG:4326 datum conversion.
 */
export function projectGeoCoordinate(
  coordinate: GeoCoordinate,
  config: AlbersProjectionConfig = CHINA_ALBERS_CONFIG,
): ProjectedCoordinate {
  assertValidGeoCoordinate(coordinate)
  assertValidConfig(config)

  const phi = coordinate.lat * DEG_TO_RAD
  const lambda = coordinate.lng * DEG_TO_RAD
  const lambda0 = config.centralMeridian * DEG_TO_RAD
  const phi0 = config.latitudeOfOrigin * DEG_TO_RAD
  const phi1 = config.standardParallel1 * DEG_TO_RAD
  const phi2 = config.standardParallel2 * DEG_TO_RAD

  const n = (Math.sin(phi1) + Math.sin(phi2)) / 2
  const c = Math.cos(phi1) ** 2 + 2 * n * Math.sin(phi1)
  const rho = EARTH_RADIUS_METERS * Math.sqrt(Math.max(0, c - 2 * n * Math.sin(phi))) / n
  const rho0 = EARTH_RADIUS_METERS * Math.sqrt(Math.max(0, c - 2 * n * Math.sin(phi0))) / n
  const theta = n * wrapLongitudeDelta(lambda - lambda0)

  return {
    x: rho * Math.sin(theta),
    y: rho0 - rho * Math.cos(theta),
  }
}
