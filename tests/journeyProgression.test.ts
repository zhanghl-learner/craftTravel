import { describe, expect, it } from 'vitest'
import {
  clampPointToJourneyCorridor,
  isJourneyComplete,
  measurePolyline,
  resolveJourneyProgress,
  validateJourneySceneLayout,
} from '../src/regional-journey/progression'
import {
  SYNTHETIC_JOURNEY_LAYOUT,
  createSyntheticJourneySession,
} from '../src/regional-journey/syntheticJourney'

const session = createSyntheticJourneySession()
const plan = session.plan

describe('journey progression', () => {
  it('resolves deterministic start, midpoint, and end progress', () => {
    expect(resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0, z: 22 })).toMatchObject({
      segmentIndex: 0, segmentProgress: 0, overallProgress: 0,
    })

    const midpoint = resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: -1, z: -4 })
    expect(midpoint.segmentIndex).toBe(1)
    expect(midpoint.segmentProgress).toBeCloseTo(2 / 3, 1)
    expect(midpoint.overallProgress).toBeCloseTo((14 + 18 * midpoint.segmentProgress) / 48)

    expect(resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0, z: -26 })).toMatchObject({
      segmentIndex: 2, segmentProgress: 1, overallProgress: 1,
    })
  })

  it('uses paperLength rather than equal segment weighting', () => {
    const boundary = resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0, z: 8 })
    expect(boundary.segmentIndex).toBe(0)
    expect(boundary.segmentProgress).toBe(1)
    expect(boundary.overallProgress).toBeCloseTo(14 / 48)
  })

  it('allows progress to move backwards and clamps beyond path ends', () => {
    const forward = resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0, z: -20 })
    const backward = resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0, z: 15 })
    expect(backward.overallProgress).toBeLessThan(forward.overallProgress)
    expect(resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0, z: 40 }).overallProgress).toBe(0)
    expect(resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0, z: -40 }).overallProgress).toBe(1)
  })

  it('constrains points to the authored corridor envelope', () => {
    const inside = clampPointToJourneyCorridor(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 1, z: 17 })
    expect(inside).toEqual({ x: 1, z: 17 })
    const outside = clampPointToJourneyCorridor(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 20, z: 17 })
    const projected = resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, outside)
    expect(projected.distanceFromPath).toBeCloseTo(SYNTHETIC_JOURNEY_LAYOUT.corridorWidth / 2)
  })

  it('validates segment coverage, finite points, and paperLength-scale paths', () => {
    expect(validateJourneySceneLayout(plan, SYNTHETIC_JOURNEY_LAYOUT)).toEqual([])
    expect(measurePolyline(SYNTHETIC_JOURNEY_LAYOUT.segments[0].points)).toBeGreaterThan(14)
    expect(validateJourneySceneLayout(plan, {
      corridorWidth: 0,
      segments: [{ segmentIndex: 0, points: [{ x: 0, z: 0 }, { x: Number.NaN, z: 1 }] }],
    })).toEqual(expect.arrayContaining([
      'Journey corridorWidth must be finite and greater than zero',
      'Journey layout must contain exactly one layout for each plan segment',
      'Journey layout segment 0 points must contain finite x and z values',
      'Journey layout is missing segment 1',
      'Journey layout is missing segment 2',
    ]))
  })

  it('uses an explicit completion threshold without autoplay time', () => {
    const almost = resolveJourneyProgress(plan, SYNTHETIC_JOURNEY_LAYOUT, { x: 0.15, z: -25.2 })
    expect(isJourneyComplete(almost, 0.98)).toBe(true)
    expect(isJourneyComplete({ ...almost, overallProgress: 0.979 }, 0.98)).toBe(false)
    expect(() => isJourneyComplete(almost, 1.2)).toThrow(/threshold/)
  })
})
