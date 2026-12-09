import { describe, expect, it } from 'vitest'
import { CHINA_ALBERS_CONFIG, projectGeoCoordinate } from '../src/geography/projection'
import type { GeoCoordinate } from '../src/geography/types'
import { validateGeoCoordinate } from '../src/geography/validation'

const testCoordinate: GeoCoordinate = { lat: 35, lng: 105, crs: 'EPSG:4490' }

describe('geography projection', () => {
  it('is deterministic for the same geographic input', () => {
    expect(projectGeoCoordinate(testCoordinate)).toEqual(projectGeoCoordinate(testCoordinate))
  })

  it.each(['EPSG:4490', 'EPSG:4326'] as const)('returns finite output for %s input', (crs) => {
    const projected = projectGeoCoordinate({ lat: 31, lng: 112, crs })
    expect(Number.isFinite(projected.x)).toBe(true)
    expect(Number.isFinite(projected.y)).toBe(true)
  })

  it('places the central meridian on x zero with east/west symmetry nearby', () => {
    const center = projectGeoCoordinate(testCoordinate)
    const west = projectGeoCoordinate({ ...testCoordinate, lng: 100 })
    const east = projectGeoCoordinate({ ...testCoordinate, lng: 110 })
    expect(center.x).toBeCloseTo(0, 8)
    expect(east.x).toBeCloseTo(-west.x, 8)
    expect(east.y).toBeCloseTo(west.y, 8)
  })

  it('preserves east-to-west ordering in the China display interval', () => {
    const west = projectGeoCoordinate({ ...testCoordinate, lng: 95 })
    const east = projectGeoCoordinate({ ...testCoordinate, lng: 115 })
    expect(east.x).toBeGreaterThan(west.x)
  })

  it('keeps north in the positive projected y direction', () => {
    const south = projectGeoCoordinate({ ...testCoordinate, lat: 25 })
    const north = projectGeoCoordinate({ ...testCoordinate, lat: 45 })
    expect(north.y).toBeGreaterThan(south.y)
  })

  it('rejects invalid latitude, longitude, and unknown CRS', () => {
    expect(() => projectGeoCoordinate({ lat: 91, lng: 105, crs: 'EPSG:4490' })).toThrow()
    expect(() => projectGeoCoordinate({ lat: 35, lng: Number.POSITIVE_INFINITY, crs: 'EPSG:4490' })).toThrow()
    expect(() => projectGeoCoordinate({ lat: 35, lng: 105, crs: 'UNKNOWN' } as unknown as GeoCoordinate)).toThrow()
  })

  it('does not mutate its geographic input', () => {
    const input = Object.freeze({ ...testCoordinate })
    const before = { ...input }
    projectGeoCoordinate(input)
    expect(input).toEqual(before)
  })

  it('uses the confirmed China Albers configuration by default', () => {
    expect(CHINA_ALBERS_CONFIG).toEqual({
      centralMeridian: 105,
      standardParallel1: 25,
      standardParallel2: 47,
      latitudeOfOrigin: 0,
    })
    expect(projectGeoCoordinate(testCoordinate)).toEqual(
      projectGeoCoordinate(testCoordinate, CHINA_ALBERS_CONFIG),
    )
  })

  it('validates geographic coordinates independently of projection', () => {
    expect(validateGeoCoordinate(testCoordinate)).toEqual([])
    expect(validateGeoCoordinate({ ...testCoordinate, crs: 'UNKNOWN' } as unknown as GeoCoordinate)).toContain(
      'CRS must be EPSG:4490 or EPSG:4326',
    )
  })
})
