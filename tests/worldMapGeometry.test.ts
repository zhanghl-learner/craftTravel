import { describe, expect, it } from 'vitest'
import type { ProcessedProvinceDataset } from '../src/geography/processing'
import { createThreeShape, createWorldMapDescriptors } from '../src/world-map/geometry'
import { syntheticProcessedWorldMap } from '../src/world-map/syntheticProcessedDataset'

describe('world-map geometry adapter', () => {
  it('creates one logical descriptor per region', () => {
    const descriptors = createWorldMapDescriptors(syntheticProcessedWorldMap)
    expect(descriptors.map(({ regionId }) => regionId)).toEqual(['fixture-north', 'fixture-south'])
  })

  it('preserves a real polygon hole in THREE.Shape', () => {
    const [north] = createWorldMapDescriptors(syntheticProcessedWorldMap)
    const shape = createThreeShape(north.polygons[0])
    expect(shape.holes).toHaveLength(1)
    expect(shape.extractPoints(12).holes[0].length).toBeGreaterThanOrEqual(5)
  })

  it('keeps every MultiPolygon child under one region identity', () => {
    const south = createWorldMapDescriptors(syntheticProcessedWorldMap)[1]
    expect(south.regionId).toBe('fixture-south')
    expect(south.polygons).toHaveLength(2)
  })

  it('rejects empty polygon collections', () => {
    const invalid: ProcessedProvinceDataset = {
      ...syntheticProcessedWorldMap,
      geometries: [
        { ...syntheticProcessedWorldMap.geometries[0], polygons: [] },
        syntheticProcessedWorldMap.geometries[1],
      ],
    }
    expect(() => createWorldMapDescriptors(invalid)).toThrow('must contain at least one polygon')
  })

  it('rejects unclosed rings', () => {
    const source = syntheticProcessedWorldMap.geometries[0]
    const polygon = source.polygons[0]
    const invalid: ProcessedProvinceDataset = {
      ...syntheticProcessedWorldMap,
      geometries: [
        { ...source, polygons: [{ ...polygon, outer: polygon.outer.slice(0, -1) }] },
        syntheticProcessedWorldMap.geometries[1],
      ],
    }
    expect(() => createWorldMapDescriptors(invalid)).toThrow('must be explicitly closed')
  })

  it('does not mutate the processed source asset', () => {
    const before = structuredClone(syntheticProcessedWorldMap)
    createWorldMapDescriptors(syntheticProcessedWorldMap)
    expect(syntheticProcessedWorldMap).toEqual(before)
  })
})
