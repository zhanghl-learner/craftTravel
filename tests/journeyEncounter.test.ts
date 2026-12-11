import { describe, expect, it } from 'vitest'
import {
  revealJourneyEncounters,
  validateJourneyEncounters,
} from '../src/regional-journey/encounters'
import {
  SYNTHETIC_JOURNEY_ENCOUNTERS,
  createSyntheticJourneySession,
} from '../src/regional-journey/syntheticJourney'
import type { JourneyRuntimeProgress } from '../src/regional-journey/types'

const plan = createSyntheticJourneySession().plan
const progress = (segmentIndex: number, segmentProgress: number): JourneyRuntimeProgress => ({
  segmentIndex,
  segmentProgress,
  overallProgress: 0,
  distanceFromPath: 0,
  pointOnPath: { x: 0, z: 0 },
})

describe('journey encounters', () => {
  it('reveals only after crossing its authored trigger', () => {
    expect(revealJourneyEncounters(SYNTHETIC_JOURNEY_ENCOUNTERS, progress(1, 0.54), [])).toEqual([])
    expect(revealJourneyEncounters(SYNTHETIC_JOURNEY_ENCOUNTERS, progress(1, 0.55), [])).toEqual(['fixture-scenic-reveal'])
  })

  it('is idempotent and walking backwards never unreveals an encounter', () => {
    const revealed = revealJourneyEncounters(SYNTHETIC_JOURNEY_ENCOUNTERS, progress(1, 0.8), [])
    expect(revealJourneyEncounters(SYNTHETIC_JOURNEY_ENCOUNTERS, progress(1, 0.8), revealed)).toEqual(revealed)
    expect(revealJourneyEncounters(SYNTHETIC_JOURNEY_ENCOUNTERS, progress(0, 0.2), revealed)).toEqual(revealed)
  })

  it('reveals passed encounters in authored deterministic order', () => {
    const encounters = [
      ...SYNTHETIC_JOURNEY_ENCOUNTERS,
      { id: 'fixture-second-scenic', nodeId: 'fixture-city-b-node', kind: 'SCENIC' as const, segmentIndex: 2, triggerProgress: 0.2 },
    ]
    expect(revealJourneyEncounters(encounters, progress(2, 0.3), [])).toEqual([
      'fixture-scenic-reveal',
      'fixture-second-scenic',
    ])
  })

  it('validates trigger bounds and identity without Landmark dependencies', () => {
    expect(validateJourneyEncounters(plan, SYNTHETIC_JOURNEY_ENCOUNTERS)).toEqual([])
    expect(validateJourneyEncounters(plan, [{
      id: 'Bad ID', nodeId: 'fixture-scenic-1', kind: 'SCENIC', segmentIndex: 9, triggerProgress: 1.1,
    }])).toEqual(expect.arrayContaining([
      'Journey encounter Bad ID id must be a stable ASCII id',
      'Journey encounter Bad ID segmentIndex must reference a plan segment',
      'Journey encounter Bad ID triggerProgress must be finite and between zero and one',
    ]))
  })
})
