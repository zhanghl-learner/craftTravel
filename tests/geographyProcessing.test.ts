import { describe, expect, it } from 'vitest'
import {
  fitProjectedBoundsToNationalMap,
  processProvinceDataset,
  validateRawProvinceDataset,
  type ProvinceProcessingConfig,
  type RawProvinceDataset,
} from '../src/geography/processing'
import { syntheticProvinceDataset } from './fixtures/syntheticProvinceDataset'

const processingConfig: ProvinceProcessingConfig = {
  processedDatasetId: 'synthetic-provinces-processed',
  processingVersion: 'ct-province-v1',
  mapWidth: 100,
  simplificationTolerance: 20_000,
}

describe('province dataset relationships', () => {
  it('accepts the complete synthetic source dataset', () => {
    expect(validateRawProvinceDataset(syntheticProvinceDataset)).toEqual([])
  })

  it('rejects duplicate region and geometry IDs', () => {
    const invalid: RawProvinceDataset = {
      ...syntheticProvinceDataset,
      regions: [...syntheticProvinceDataset.regions, { ...syntheticProvinceDataset.regions[0] }],
      geometries: [...syntheticProvinceDataset.geometries, { ...syntheticProvinceDataset.geometries[0] }],
    }
    const errors = validateRawProvinceDataset(invalid)
    expect(errors).toContain('region id fixture-north must be unique')
    expect(errors).toContain('geometry region id fixture-north must be unique')
  })

  it('rejects orphan and missing geometry relationships', () => {
    const orphan = {
      ...syntheticProvinceDataset.geometries[0],
      regionId: 'fixture-orphan',
    }
    const invalid: RawProvinceDataset = {
      ...syntheticProvinceDataset,
      geometries: [orphan, syntheticProvinceDataset.geometries[1]],
    }
    const errors = validateRawProvinceDataset(invalid)
    expect(errors).toContain('geometry region id fixture-orphan does not reference a region')
    expect(errors).toContain('region fixture-north must have exactly one geometry entry')
  })
})

describe('aspect-preserving national-map fitting', () => {
  it('uses one uniform scale and centers the fitted bounds', () => {
    const fit = fitProjectedBoundsToNationalMap(
      { minX: 0, maxX: 1000, minY: 0, maxY: 500 },
      100,
      10,
      -5,
    )
    expect(fit.scale).toBe(0.1)
    expect(fit.bounds).toEqual({ minX: -40, maxX: 60, minY: -30, maxY: 20 })
    const xScale = (fit.bounds.maxX - fit.bounds.minX) / 1000
    const yScale = (fit.bounds.maxY - fit.bounds.minY) / 500
    expect(xScale).toBe(yScale)
  })

  it('rejects degenerate projected bounds', () => {
    expect(() => fitProjectedBoundsToNationalMap(
      { minX: 0, maxX: 0, minY: 0, maxY: 10 },
      100,
    )).toThrow()
  })
})

describe('province preprocessing pipeline', () => {
  it('processes Polygon, MultiPolygon, and holes end to end with provenance', () => {
    const processed = processProvinceDataset(syntheticProvinceDataset, processingConfig)
    expect(processed.manifest.sourceDatasetId).toBe(syntheticProvinceDataset.sourceMetadata.id)
    expect(processed.sourceMetadata).toEqual(syntheticProvinceDataset.sourceMetadata)
    expect(processed.manifest.regionCount).toBe(2)
    expect(processed.geometries).toHaveLength(2)
    expect(processed.geometries[0].polygons[0].holes).toHaveLength(1)
    expect(processed.geometries[1].polygons).toHaveLength(2)
  })

  it('derives bounds from processed input and preserves aspect ratio', () => {
    const processed = processProvinceDataset(syntheticProvinceDataset, processingConfig)
    const projected = processed.manifest.projectedBounds
    const target = processed.manifest.nationalMapBounds
    const xScale = (target.maxX - target.minX) / (projected.maxX - projected.minX)
    const yScale = (target.maxY - target.minY) / (projected.maxY - projected.minY)
    expect(xScale).toBeCloseTo(yScale, 12)
    expect(target.minX).toBeCloseTo(-50)
    expect(target.maxX).toBeCloseTo(50)
  })

  it('does not mutate raw source data', () => {
    const source = structuredClone(syntheticProvinceDataset)
    const before = structuredClone(source)
    processProvinceDataset(source, processingConfig)
    expect(source).toEqual(before)
  })

  it('produces a JSON-serializable renderer-independent asset', () => {
    const processed = processProvinceDataset(syntheticProvinceDataset, processingConfig)
    const serialized = JSON.stringify(processed)
    expect(JSON.parse(serialized)).toEqual(processed)
    expect(serialized).not.toContain('THREE')
  })

  it('is deterministic for the same source and config', () => {
    expect(processProvinceDataset(syntheticProvinceDataset, processingConfig)).toEqual(
      processProvinceDataset(syntheticProvinceDataset, processingConfig),
    )
  })
})
