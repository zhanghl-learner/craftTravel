import { describe, expect, it } from 'vitest'
import {
  calculateProjectedBounds,
  projectGeoGeometry,
  simplifyProjectedGeometry,
  validateGeoLinearRing,
  validateGeoMultiPolygon,
  type GeoMultiPolygon,
  type ProjectedAdministrativeRegionGeometry,
  type ProjectedLinearRing,
  type ProjectedMultiPolygon,
} from '../src/geography/geometry'
import { syntheticProvinceDataset } from './fixtures/syntheticProvinceDataset'

function signedArea(ring: ProjectedLinearRing): number {
  let area = 0
  for (let index = 0; index < ring.length - 1; index++) {
    area += ring[index].x * ring[index + 1].y - ring[index + 1].x * ring[index].y
  }
  return area / 2
}

const detailedProjectedGeometry: ProjectedMultiPolygon = {
  polygons: [
    {
      outer: [
        { x: 0, y: 0 }, { x: 2, y: 0 }, { x: 4, y: 0 }, { x: 6, y: 0 },
        { x: 6, y: 4 }, { x: 3, y: 4 }, { x: 0, y: 4 }, { x: 0, y: 0 },
      ],
      holes: [[
        { x: 2, y: 1 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 4, y: 1 }, { x: 2, y: 1 },
      ]],
    },
    {
      outer: [{ x: 10, y: 0 }, { x: 10.2, y: 0 }, { x: 10.1, y: 0.2 }, { x: 10, y: 0 }],
      holes: [],
    },
  ],
}

describe('province geography structure', () => {
  it('accepts Polygon, MultiPolygon, and hole structure in the synthetic fixture', () => {
    expect(validateGeoMultiPolygon(syntheticProvinceDataset.geometries[0].geometry, 'EPSG:4490')).toEqual([])
    expect(validateGeoMultiPolygon(syntheticProvinceDataset.geometries[1].geometry, 'EPSG:4490')).toEqual([])
    expect(syntheticProvinceDataset.geometries[0].geometry.polygons[0].holes).toHaveLength(1)
    expect(syntheticProvinceDataset.geometries[1].geometry.polygons).toHaveLength(2)
  })

  it('rejects short and unclosed rings', () => {
    const shortRing = syntheticProvinceDataset.geometries[0].geometry.polygons[0].outer.slice(0, 3)
    expect(validateGeoLinearRing(shortRing, 'EPSG:4490')).toContain(
      'ring must contain at least 4 points including closure',
    )
    const openRing = syntheticProvinceDataset.geometries[0].geometry.polygons[0].outer.slice(0, -1)
    expect(validateGeoLinearRing(openRing, 'EPSG:4490')).toContain('ring must be explicitly closed')
  })

  it('rejects empty geometry and non-finite coordinates', () => {
    expect(validateGeoMultiPolygon({ polygons: [] }, 'EPSG:4490')).toContain(
      'multipolygon must contain at least one polygon',
    )
    const invalid = structuredClone(syntheticProvinceDataset.geometries[0].geometry) as GeoMultiPolygon
    const outer = invalid.polygons[0].outer as unknown as { lat: number }[]
    outer[1].lat = Number.NaN
    expect(validateGeoMultiPolygon(invalid, 'EPSG:4490').some((error) => error.includes('latitude'))).toBe(true)
  })

  it('rejects mixed CRS within one dataset geometry', () => {
    const invalid = structuredClone(syntheticProvinceDataset.geometries[0].geometry) as GeoMultiPolygon
    const outer = invalid.polygons[0].outer as unknown as { crs: 'EPSG:4490' | 'EPSG:4326' }[]
    outer[1].crs = 'EPSG:4326'
    expect(validateGeoMultiPolygon(invalid, 'EPSG:4490').some((error) => error.includes('CRS must match'))).toBe(true)
  })
})

describe('province geometry projection', () => {
  it('projects every polygon and hole while normalizing orientation', () => {
    const projected = projectGeoGeometry(syntheticProvinceDataset.geometries[0].geometry)
    expect(projected.polygons).toHaveLength(1)
    expect(projected.polygons[0].holes).toHaveLength(1)
    expect(signedArea(projected.polygons[0].outer)).toBeGreaterThan(0)
    expect(signedArea(projected.polygons[0].holes[0])).toBeLessThan(0)
  })

  it('does not mutate source geography', () => {
    const source = structuredClone(syntheticProvinceDataset.geometries[1].geometry)
    const before = structuredClone(source)
    projectGeoGeometry(source)
    expect(source).toEqual(before)
  })
})

describe('projected ring simplification', () => {
  it('reduces redundant points while preserving rings, holes, and MultiPolygon structure', () => {
    const simplified = simplifyProjectedGeometry(detailedProjectedGeometry, 0.1)
    expect(simplified.polygons).toHaveLength(2)
    expect(simplified.polygons[0].outer.length).toBeLessThan(detailedProjectedGeometry.polygons[0].outer.length)
    expect(simplified.polygons[0].holes).toHaveLength(1)
    expect(simplified.polygons[0].outer.length).toBeGreaterThanOrEqual(4)
    expect(simplified.polygons[0].holes[0].length).toBeGreaterThanOrEqual(4)
  })

  it('does not silently delete a tiny polygon at high tolerance', () => {
    const simplified = simplifyProjectedGeometry(detailedProjectedGeometry, 100)
    expect(simplified.polygons).toHaveLength(2)
    expect(simplified.polygons[1].outer.length).toBeGreaterThanOrEqual(4)
  })

  it('is deterministic and does not mutate projected input', () => {
    const before = structuredClone(detailedProjectedGeometry)
    const first = simplifyProjectedGeometry(detailedProjectedGeometry, 0.1)
    const second = simplifyProjectedGeometry(detailedProjectedGeometry, 0.1)
    expect(first).toEqual(second)
    expect(detailedProjectedGeometry).toEqual(before)
  })
})

describe('projected dataset bounds', () => {
  it('includes every region, polygon, outer ring, and hole', () => {
    const geometries: ProjectedAdministrativeRegionGeometry[] = [
      { regionId: 'fixture-one', geometry: detailedProjectedGeometry },
      {
        regionId: 'fixture-two',
        geometry: {
          polygons: [{
            outer: [{ x: -5, y: -4 }, { x: -1, y: -4 }, { x: -1, y: 8 }, { x: -5, y: -4 }],
            holes: [[{ x: -3, y: -10 }, { x: -2, y: -9 }, { x: -1, y: -10 }, { x: -3, y: -10 }]],
          }],
        },
      },
    ]
    expect(calculateProjectedBounds(geometries)).toEqual({ minX: -5, maxX: 10.2, minY: -10, maxY: 8 })
  })

  it('rejects empty projected datasets', () => {
    expect(() => calculateProjectedBounds([])).toThrow('Cannot calculate bounds for empty projected geography')
  })
})
