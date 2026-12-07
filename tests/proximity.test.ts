import { describe, expect, it } from 'vitest'
import { nextProximityState, proximityProgress, type ProximityState } from '../src/travel/proximity'

function travel(initial: ProximityState, distances: number[]) {
  return distances.reduce((state, distance) => nextProximityState(state, distance), initial)
}

describe('proximity lifecycle', () => {
  it('opens in ordered stages while approaching', () => {
    expect(travel('UNLOADED', [16, 11, 10, 7])).toBe('OPEN')
  })

  it('uses different open and fold thresholds to prevent chatter', () => {
    expect(nextProximityState('OPEN', 12.5)).toBe('OPEN')
    expect(nextProximityState('OPEN', 14)).toBe('FOLDING')
    expect(nextProximityState('FOLDING', 11)).toBe('UNFOLDING')
  })

  it('folds before unloading when the traveler leaves', () => {
    expect(nextProximityState('OPEN', 15)).toBe('FOLDING')
    expect(nextProximityState('FOLDING', 18)).toBe('FOLDED')
    expect(nextProximityState('FOLDED', 21)).toBe('UNLOADED')
  })

  it('clamps progress and handles a zero-width range', () => {
    expect(proximityProgress(20)).toBe(0)
    expect(proximityProgress(8)).toBe(1)
    expect(proximityProgress(12.5)).toBeCloseTo(0.5)
    expect(proximityProgress(4, 8, 8)).toBe(1)
  })
})
