import { describe, expect, it } from 'vitest'
import { SUMMER_REVEAL_COMPLETE_AT, SUMMER_STAGE_STARTS, summerLayerProgress } from '../src/cities/beijing/summerUnfold'

describe('Summer Palace layer timing', () => {
  it('starts flat, progresses monotonically, and settles before discovery completes', () => {
    expect(SUMMER_STAGE_STARTS).toEqual([0, 0.85, 1.8, 2.8, 3.75])
    for (let stage = 0; stage < 5; stage++) {
      const samples = Array.from({ length: 96 }, (_, i) => summerLayerProgress(i * 0.05, stage, stage === 4 ? 0.14 : 0))
      expect(samples[0]).toBe(0)
      expect(samples.every((value) => value >= 0 && value <= 1)).toBe(true)
      expect(samples.every((value, index) => index === 0 || value >= samples[index - 1])).toBe(true)
      expect(summerLayerProgress(SUMMER_REVEAL_COMPLETE_AT, stage, stage === 4 ? 0.14 : 0)).toBe(1)
    }
  })

  it('is deterministic and restores to the completed pose', () => {
    for (let stage = 0; stage < 5; stage++) {
      const progress = summerLayerProgress(2.2, stage)
      expect(summerLayerProgress(2.2, stage)).toBe(progress)
      expect(summerLayerProgress(SUMMER_REVEAL_COMPLETE_AT, stage)).toBe(1)
    }
    expect(summerLayerProgress(-2, 0)).toBe(0)
    expect(summerLayerProgress(Number.NaN, 0)).toBe(0)
  })
})
