import { describe, expect, it } from 'vitest'
import { chooseVegetationLod } from '../src/p23/vegetationV1/lod'

describe('P23 A2.1 vegetation distance LOD', () => {
  it('selects all three levels and keeps stable buckets within hysteresis', () => {
    expect([5, 14, 23].map(distance => chooseVegetationLod(distance))).toEqual([0, 1, 2])
    expect(chooseVegetationLod(10.7, 0)).toBe(0)
    expect(chooseVegetationLod(11.4, 0)).toBe(1)
    expect(chooseVegetationLod(10.2, 1)).toBe(1)
    expect(chooseVegetationLod(9.6, 1)).toBe(0)
    expect(chooseVegetationLod(17.4, 1)).toBe(1)
    expect(chooseVegetationLod(17.9, 1)).toBe(2)
    expect(chooseVegetationLod(16.5, 2)).toBe(2)
    expect(chooseVegetationLod(16.1, 2)).toBe(1)
  })
})
