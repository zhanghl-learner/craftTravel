import { describe, expect, it } from 'vitest'
import { chooseProjectedVegetationLod, projectedBoundingSizeCssPx } from '../src/p23/vegetationV11/lod'
import rockManifest from '../src/p23/assets/rock-v1/rock_v1_manifest.json'

const right = [1, 0, 0] as const
const up = [0, .83, -.55] as const
const bounds = (kind: 'rockA' | 'ridgeA') => {
  const source = rockManifest.sourceBoundsBlenderMetres[`${kind}_LOD0`]
  return { min: [source.min[0], source.min[2], source.min[1]] as const,
    max: [source.max[0], source.max[2], source.max[1]] as const }
}
const pixels = (kind: 'rockA' | 'ridgeA', zoom: number, height = 900) =>
  projectedBoundingSizeCssPx(bounds(kind), right, up, 16, zoom, height)

describe('P23 A2.2 rock preview reuses frozen projected CSS-pixel LOD', () => {
  it('selects by projected size and keeps rock and ridge distinct at the same zoom', () => {
    expect(pixels('ridgeA', 1)).toBeGreaterThan(pixels('rockA', 1))
    expect(pixels('rockA', 2)).toBeCloseTo(pixels('rockA', 1) * 2)
    expect(chooseProjectedVegetationLod(pixels('rockA', .3))).toBe(2)
    expect(chooseProjectedVegetationLod(pixels('ridgeA', 2))).toBe(0)
  })

  it('retains hysteresis and jumps directly between far and near levels', () => {
    expect(chooseProjectedVegetationLod(155, 0)).toBe(0)
    expect(chooseProjectedVegetationLod(149, 0)).toBe(1)
    expect(chooseProjectedVegetationLod(165, 1)).toBe(1)
    expect(chooseProjectedVegetationLod(171, 1)).toBe(0)
    expect(chooseProjectedVegetationLod(75, 2)).toBe(2)
    expect(chooseProjectedVegetationLod(81, 2)).toBe(1)
    expect(chooseProjectedVegetationLod(40, 0)).toBe(2)
    expect(chooseProjectedVegetationLod(190, 2)).toBe(0)
  })

  it('uses CSS viewport height; DPR is absent from the projection contract', () => {
    expect(pixels('ridgeA', 1, 1200)).toBeCloseTo(pixels('ridgeA', 1, 600) * 2)
    expect(chooseProjectedVegetationLod(projectedBoundingSizeCssPx(bounds('rockA'),
      right, up, 0, 1, 900))).toBe(2)
    expect(chooseProjectedVegetationLod(projectedBoundingSizeCssPx(bounds('rockA'),
      right, up, 16, Number.NaN, 900))).toBe(2)
    expect(chooseProjectedVegetationLod(projectedBoundingSizeCssPx(bounds('rockA'),
      right, up, 16, 1, 0))).toBe(2)
  })
})
