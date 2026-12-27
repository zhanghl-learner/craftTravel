import { describe, expect, it } from 'vitest'
import { chooseProjectedVegetationLod, projectedBoundingSizeCssPx } from '../src/p23/vegetationV11/lod'
import type { Bounds3 } from '../src/p23/vegetationV11/lod'

const tree = { min: [-.7, 0, -.7], max: [.7, 2.3, .7] } as const
const shrub = { min: [-.7, 0, -.2], max: [.7, .65, .2] } as const
const right = [1, 0, 0] as const
const up = [0, .84, -.54] as const
const pixels = (zoom: number, height = 900, bounds: Bounds3 = tree) =>
  projectedBoundingSizeCssPx(bounds, right, up, 16, zoom, height)

describe('P23 A2.1 R1 projected orthographic vegetation LOD', () => {
  it('responds to zoom at a fixed camera position and to species size', () => {
    expect(pixels(2)).toBeCloseTo(pixels(1) * 2)
    expect(chooseProjectedVegetationLod(pixels(.4))).toBe(2)
    expect(chooseProjectedVegetationLod(pixels(1))).toBe(1)
    expect(chooseProjectedVegetationLod(pixels(2))).toBe(0)
    expect(pixels(1, 900, shrub)).toBeLessThan(pixels(1))
    expect(chooseProjectedVegetationLod(pixels(1.4))).toBe(0)
    expect(chooseProjectedVegetationLod(pixels(1.4, 900, shrub))).toBe(1)
  })

  it('retains both boundaries and crosses both levels immediately on a large zoom', () => {
    expect(chooseProjectedVegetationLod(155, 0)).toBe(0)
    expect(chooseProjectedVegetationLod(149, 0)).toBe(1)
    expect(chooseProjectedVegetationLod(165, 1)).toBe(1)
    expect(chooseProjectedVegetationLod(171, 1)).toBe(0)
    expect(chooseProjectedVegetationLod(65, 1)).toBe(1)
    expect(chooseProjectedVegetationLod(59, 1)).toBe(2)
    expect(chooseProjectedVegetationLod(75, 2)).toBe(2)
    expect(chooseProjectedVegetationLod(81, 2)).toBe(1)
    expect(chooseProjectedVegetationLod(40, 0)).toBe(2)
    expect(chooseProjectedVegetationLod(190, 2)).toBe(0)
  })

  it('uses CSS height, not DPR, and falls back safely for invalid projection', () => {
    expect(pixels(1, 1200)).toBeCloseTo(pixels(1, 600) * 2)
    expect(projectedBoundingSizeCssPx(tree, right, up, 16, 1, 900)).toBe(pixels(1))
    expect(chooseProjectedVegetationLod(projectedBoundingSizeCssPx(tree, right, up, 0, 1, 900))).toBe(2)
    expect(chooseProjectedVegetationLod(projectedBoundingSizeCssPx(tree, right, up, 16, Infinity, 900))).toBe(2)
    expect(chooseProjectedVegetationLod(projectedBoundingSizeCssPx(tree, right, up, 16, 1, 0))).toBe(2)
    expect(chooseProjectedVegetationLod(Number.NaN)).toBe(2)
    expect(chooseProjectedVegetationLod(-1)).toBe(2)
  })
})
