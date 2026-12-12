import { describe, expect, it } from 'vitest'
import {
  createEmptyProgress,
  decodeProgress,
  getDiscoveredEncounterIds,
  markEncounterDiscovered,
  markJourneyCompleted,
  markLandmarkDiscovered,
} from '../src/progress/schema'

describe('player progress schema', () => {
  it('creates and round-trips an empty V1 document', () => {
    const empty = createEmptyProgress()
    expect(empty).toEqual({ version: 1, landmarks: {}, journeys: {}, encounters: {} })
    expect(decodeProgress(JSON.parse(JSON.stringify(empty)))).toEqual({ status: 'VALID', progress: empty })
  })

  it('normalizes valid records and strips unknown fields', () => {
    expect(decodeProgress({
      version: 1,
      futureRoot: true,
      landmarks: { 'temple-of-heaven': { discovered: true, rendererHandle: 'never-persist' } },
      journeys: { 'synthetic-walk-demo': { completed: false, midpoint: 0.5 } },
      encounters: { 'fixture-scenic-reveal': { discovered: true, animationTime: 2 } },
    })).toEqual({
      status: 'VALID',
      progress: {
        version: 1,
        landmarks: { 'temple-of-heaven': { discovered: true } },
        journeys: { 'synthetic-walk-demo': { completed: false } },
        encounters: { 'fixture-scenic-reveal': { discovered: true } },
      },
    })
  })

  it('distinguishes future versions from invalid V1 documents', () => {
    expect(decodeProgress({ version: 2, landmarks: {}, journeys: {}, encounters: {} })).toEqual({
      status: 'UNSUPPORTED_VERSION', version: 2,
    })
    for (const invalid of [
      null,
      {},
      { version: 1, landmarks: [], journeys: {}, encounters: {} },
      { version: 1, landmarks: { 'Bad ID': { discovered: true } }, journeys: {}, encounters: {} },
      { version: 1, landmarks: {}, journeys: { trip: { completed: 'yes' } }, encounters: {} },
      { version: 1, landmarks: {}, journeys: {}, encounters: { scenic: null } },
    ]) expect(decodeProgress(invalid).status).toBe('INVALID')
  })

  it('updates facts immutably, idempotently, and without losing other domains', () => {
    const empty = createEmptyProgress()
    const withLandmark = markLandmarkDiscovered(empty, 'temple-of-heaven')
    const withEncounter = markEncounterDiscovered(withLandmark, 'fixture-scenic-reveal')
    const complete = markJourneyCompleted(withEncounter, 'synthetic-walk-demo')

    expect(empty.landmarks).toEqual({})
    expect(complete).toEqual({
      version: 1,
      landmarks: { 'temple-of-heaven': { discovered: true } },
      journeys: { 'synthetic-walk-demo': { completed: true } },
      encounters: { 'fixture-scenic-reveal': { discovered: true } },
    })
    expect(markLandmarkDiscovered(complete, 'temple-of-heaven')).toBe(complete)
    expect(markEncounterDiscovered(complete, 'fixture-scenic-reveal')).toBe(complete)
    expect(markJourneyCompleted(complete, 'synthetic-walk-demo')).toBe(complete)
  })

  it('keeps discoveries for two production landmarks in the same V1 document', () => {
    const temple = markLandmarkDiscovered(createEmptyProgress(), 'temple-of-heaven')
    const both = markLandmarkDiscovered(temple, 'canton-tower')
    expect(both.landmarks).toEqual({
      'temple-of-heaven': { discovered: true },
      'canton-tower': { discovered: true },
    })
  })

  it('restores only authored encounter ids that were discovered', () => {
    const progress = markEncounterDiscovered(createEmptyProgress(), 'fixture-scenic-reveal')
    expect(getDiscoveredEncounterIds(progress, ['unknown-scenic', 'fixture-scenic-reveal'])).toEqual([
      'fixture-scenic-reveal',
    ])
  })
})
