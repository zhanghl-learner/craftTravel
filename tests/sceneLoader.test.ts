import { describe, expect, it } from 'vitest'
import { loadSceneModule } from '../src/runtime/sceneLoader'
import { createSyntheticJourneySession } from '../src/regional-journey/syntheticJourney'

describe('scene loader', () => {
  it('creates loaders for World Map, Beijing, and Guangzhou', () => {
    expect(loadSceneModule({ type: 'WORLD_MAP' })).toBeTypeOf('function')
    expect(loadSceneModule({ type: 'CITY_LOCAL', cityId: 'beijing' })).toBeTypeOf('function')
    expect(loadSceneModule({ type: 'CITY_LOCAL', cityId: 'guangzhou' })).toBeTypeOf('function')
  })

  it('creates a typed closure for the supported synthetic Regional Journey', () => {
    const session = createSyntheticJourneySession()
    expect(loadSceneModule({ type: 'REGIONAL_JOURNEY', journeyId: session.journeyId }, session)).toBeTypeOf('function')
  })

  it('rejects missing, mismatched, and unknown journey sessions', () => {
    const session = createSyntheticJourneySession()
    expect(() => loadSceneModule({ type: 'REGIONAL_JOURNEY', journeyId: session.journeyId })).toThrow(/session is unavailable/)
    expect(() => loadSceneModule({ type: 'REGIONAL_JOURNEY', journeyId: 'other-journey' }, session)).toThrow(/session is unavailable/)
    expect(() => loadSceneModule(
      { type: 'REGIONAL_JOURNEY', journeyId: 'other-journey' },
      { ...session, journeyId: 'other-journey' },
    )).toThrow(/Unsupported CraftTravel regional journey/)
  })

  it('rejects unsupported city scenes', () => {
    expect(() => loadSceneModule({ type: 'CITY_LOCAL', cityId: 'missing-city' })).toThrow(/Unsupported CraftTravel city scene/)
  })
})
