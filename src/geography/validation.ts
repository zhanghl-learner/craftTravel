import { isStableAsciiId } from '../shared/stableId'
import type { AdministrativeRegion, GeoCoordinate, GeographicCrs } from './types'

export const SUPPORTED_GEOGRAPHIC_CRS = ['EPSG:4490', 'EPSG:4326'] as const

export function isSupportedGeographicCrs(value: unknown): value is GeographicCrs {
  return typeof value === 'string' && SUPPORTED_GEOGRAPHIC_CRS.includes(value as GeographicCrs)
}

export function validateGeoCoordinate(coordinate: GeoCoordinate): readonly string[] {
  const errors: string[] = []
  if (!Number.isFinite(coordinate.lat) || coordinate.lat < -90 || coordinate.lat > 90) {
    errors.push('latitude must be finite and between -90 and 90')
  }
  if (!Number.isFinite(coordinate.lng) || coordinate.lng < -180 || coordinate.lng > 180) {
    errors.push('longitude must be finite and between -180 and 180')
  }
  if (!isSupportedGeographicCrs(coordinate.crs)) {
    errors.push('CRS must be EPSG:4490 or EPSG:4326')
  }
  return errors
}

export function assertValidGeoCoordinate(coordinate: GeoCoordinate): GeoCoordinate {
  const errors = validateGeoCoordinate(coordinate)
  if (errors.length) throw new Error(`Invalid geographic coordinate: ${errors.join('; ')}`)
  return coordinate
}

export function validateAdministrativeRegion(region: AdministrativeRegion): readonly string[] {
  const errors: string[] = []
  if (!isStableAsciiId(region.id)) errors.push('Region id must be a non-empty stable ASCII id')
  if (!region.name.trim()) errors.push('Region name must be non-empty')
  if (region.level !== 'province') errors.push('Region level must be province')
  if (region.capitalCityId !== undefined && !isStableAsciiId(region.capitalCityId)) {
    errors.push('Capital city id must be a non-empty stable ASCII id')
  }
  return errors
}
