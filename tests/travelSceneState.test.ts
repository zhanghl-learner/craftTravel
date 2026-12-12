import { describe, expect, it } from 'vitest'
import {
  canExecuteTravelIntent,
  completeSceneTransition,
  initialTravelSceneState,
  requestTravel,
  requestJourneyReturn,
  requestSyntheticJourney,
  requestTravelDeskReturn,
  requestWorldMapReturn,
} from '../src/runtime/travelSceneState'

describe('travel scene state', () => {
  it('creates active Beijing and World Map initial states', () => {
    expect(initialTravelSceneState({ type: 'CITY_LOCAL', cityId: 'beijing' })).toEqual({
      status: 'ACTIVE', location: { type: 'CITY_LOCAL', cityId: 'beijing' },
    })
    expect(initialTravelSceneState({ type: 'WORLD_MAP' })).toEqual({
      status: 'ACTIVE', location: { type: 'WORLD_MAP' },
    })
  })

  it('transitions from World Map to Beijing through FAST_TRAVEL', () => {
    const world = initialTravelSceneState({ type: 'WORLD_MAP' })
    const transitioning = requestTravel(world, { mode: 'FAST_TRAVEL', destinationCityId: 'beijing' })

    expect(transitioning).toEqual({
      status: 'TRANSITIONING',
      from: { type: 'WORLD_MAP' },
      to: { type: 'CITY_LOCAL', cityId: 'beijing' },
      travelMode: 'FAST_TRAVEL',
    })
    expect(completeSceneTransition(transitioning)).toEqual({
      status: 'ACTIVE', location: { type: 'CITY_LOCAL', cityId: 'beijing' },
    })
  })

  it('transitions from World Map to Guangzhou through FAST_TRAVEL', () => {
    const world = initialTravelSceneState({ type: 'WORLD_MAP' })
    expect(requestTravel(world, { mode: 'FAST_TRAVEL', destinationCityId: 'guangzhou' })).toEqual({
      status: 'TRANSITIONING',
      from: { type: 'WORLD_MAP' },
      to: { type: 'CITY_LOCAL', cityId: 'guangzhou' },
      travelMode: 'FAST_TRAVEL',
    })
  })

  it('returns from a city to World Map through the same explicit transition state', () => {
    const city = initialTravelSceneState({ type: 'CITY_LOCAL', cityId: 'beijing' })
    const transitioning = requestWorldMapReturn(city)

    expect(transitioning.status).toBe('TRANSITIONING')
    expect(completeSceneTransition(transitioning)).toEqual({
      status: 'ACTIVE', location: { type: 'WORLD_MAP' },
    })
  })

  it('supports product navigation between City Local and Travel Desk', () => {
    const beijing = initialTravelSceneState({ type: 'CITY_LOCAL', cityId: 'beijing' })
    const toDesk = requestTravelDeskReturn(beijing)
    expect(toDesk).toEqual({
      status: 'TRANSITIONING', from: { type: 'CITY_LOCAL', cityId: 'beijing' },
      to: { type: 'TRAVEL_DESK' }, travelMode: 'FAST_TRAVEL',
    })
    const desk = completeSceneTransition(toDesk)
    expect(requestTravel(desk, { mode: 'FAST_TRAVEL', destinationCityId: 'guangzhou' })).toEqual({
      status: 'TRANSITIONING', from: { type: 'TRAVEL_DESK' },
      to: { type: 'CITY_LOCAL', cityId: 'guangzhou' }, travelMode: 'FAST_TRAVEL',
    })
    const guangzhouDesk = requestTravelDeskReturn(initialTravelSceneState({ type: 'CITY_LOCAL', cityId: 'guangzhou' }))
    expect(guangzhouDesk.status).toBe('TRANSITIONING')
    if (guangzhouDesk.status === 'TRANSITIONING') expect(guangzhouDesk.to.type).toBe('TRAVEL_DESK')
  })

  it('keeps WALK unavailable in code and rejects unknown city destinations', () => {
    expect(canExecuteTravelIntent({ mode: 'WALK', destinationCityId: 'beijing' })).toBe(false)
    expect(canExecuteTravelIntent({ mode: 'FAST_TRAVEL', destinationCityId: 'missing-city' })).toBe(false)
  })

  it('enters the synthetic Regional Journey through a prototype-specific WALK action', () => {
    const world = initialTravelSceneState({ type: 'WORLD_MAP' })
    const transitioning = requestSyntheticJourney(world, 'synthetic-walk-demo')
    expect(transitioning).toEqual({
      status: 'TRANSITIONING',
      from: { type: 'WORLD_MAP' },
      to: { type: 'REGIONAL_JOURNEY', journeyId: 'synthetic-walk-demo' },
      travelMode: 'WALK',
    })
    expect(completeSceneTransition(transitioning)).toEqual({
      status: 'ACTIVE',
      location: { type: 'REGIONAL_JOURNEY', journeyId: 'synthetic-walk-demo' },
    })
  })

  it('returns a Regional Journey to World Map without creating a City Local mapping', () => {
    const journey = {
      status: 'ACTIVE' as const,
      location: { type: 'REGIONAL_JOURNEY' as const, journeyId: 'synthetic-walk-demo' },
    }
    const transitioning = requestJourneyReturn(journey)
    expect(transitioning).toMatchObject({
      status: 'TRANSITIONING',
      to: { type: 'WORLD_MAP' },
      travelMode: 'WALK',
    })
    expect(completeSceneTransition(transitioning)).toEqual({
      status: 'ACTIVE', location: { type: 'WORLD_MAP' },
    })
  })

  it('rejects malformed synthetic journey IDs without unlocking production WALK', () => {
    const world = initialTravelSceneState({ type: 'WORLD_MAP' })
    expect(requestSyntheticJourney(world, 'Bad ID')).toBe(world)
    expect(canExecuteTravelIntent({ mode: 'WALK', destinationCityId: 'beijing' })).toBe(false)
  })

  it('ignores duplicate requests while a transition is active', () => {
    const world = initialTravelSceneState({ type: 'WORLD_MAP' })
    const transitioning = requestTravel(world, { mode: 'FAST_TRAVEL', destinationCityId: 'beijing' })

    expect(requestTravel(transitioning, { mode: 'FAST_TRAVEL', destinationCityId: 'beijing' })).toBe(transitioning)
    expect(requestWorldMapReturn(transitioning)).toBe(transitioning)
    expect(requestSyntheticJourney(transitioning, 'synthetic-walk-demo')).toBe(transitioning)
    expect(requestJourneyReturn(transitioning)).toBe(transitioning)
    expect(requestTravelDeskReturn(transitioning)).toBe(transitioning)
  })
})
