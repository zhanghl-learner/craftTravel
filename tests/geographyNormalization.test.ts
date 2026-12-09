import { describe, expect, it } from 'vitest'
import { applyMapArtAdjustment, normalizeProjectedCoordinate } from '../src/geography/normalization'
import type { NationalMapBounds, ProjectedBounds } from '../src/geography/types'

const sourceBounds: ProjectedBounds = { minX: 0, maxX: 1000, minY: 0, maxY: 800 }
const targetBounds: NationalMapBounds = { minX: -50, maxX: 50, minY: -40, maxY: 40 }

describe('geography normalization', () => {
  it('maps the source center to the target center', () => {
    expect(normalizeProjectedCoordinate({ x: 500, y: 400 }, sourceBounds, targetBounds)).toEqual({ x: 0, y: 0 })
  })

  it('maps source corners to matching target corners', () => {
    expect(normalizeProjectedCoordinate({ x: 0, y: 0 }, sourceBounds, targetBounds)).toEqual({ x: -50, y: -40 })
    expect(normalizeProjectedCoordinate({ x: 1000, y: 800 }, sourceBounds, targetBounds)).toEqual({ x: 50, y: 40 })
  })

  it('keeps north in the positive national-map y direction', () => {
    const south = normalizeProjectedCoordinate({ x: 500, y: 100 }, sourceBounds, targetBounds)
    const north = normalizeProjectedCoordinate({ x: 500, y: 700 }, sourceBounds, targetBounds)
    expect(north.y).toBeGreaterThan(south.y)
  })

  it('rejects zero-width or zero-height source bounds', () => {
    expect(() => normalizeProjectedCoordinate(
      { x: 0, y: 0 },
      { ...sourceBounds, maxX: sourceBounds.minX },
      targetBounds,
    )).toThrow('Projected source bounds width must be positive')
    expect(() => normalizeProjectedCoordinate(
      { x: 0, y: 0 },
      { ...sourceBounds, maxY: sourceBounds.minY },
      targetBounds,
    )).toThrow('Projected source bounds height must be positive')
  })

  it('does not mutate projected input or bounds', () => {
    const coordinate = Object.freeze({ x: 250, y: 200 })
    const source = Object.freeze({ ...sourceBounds })
    const target = Object.freeze({ ...targetBounds })
    normalizeProjectedCoordinate(coordinate, source, target)
    expect(coordinate).toEqual({ x: 250, y: 200 })
    expect(source).toEqual(sourceBounds)
    expect(target).toEqual(targetBounds)
  })
})

describe('map art adjustment', () => {
  it('uses identity defaults', () => {
    expect(applyMapArtAdjustment({ x: 12, y: -4 })).toEqual({ x: 12, y: -4 })
  })

  it('applies scale and post-projection offsets', () => {
    expect(applyMapArtAdjustment(
      { x: 12, y: -4 },
      { scale: 2, offsetX: 3, offsetY: -5 },
    )).toEqual({ x: 27, y: -13 })
  })

  it('rejects invalid scale and offsets', () => {
    expect(() => applyMapArtAdjustment({ x: 1, y: 2 }, { scale: 0 })).toThrow()
    expect(() => applyMapArtAdjustment({ x: 1, y: 2 }, { offsetX: Number.NaN })).toThrow()
  })
})
