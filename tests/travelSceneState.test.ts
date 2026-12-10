import { describe, expect, it } from 'vitest'
import {
  canExecuteTravelIntent,
  completeSceneTransition,
  initialTravelSceneState,
  requestTravel,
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

  it('returns from a city to World Map through the same explicit transition state', () => {
    const city = initialTravelSceneState({ type: 'CITY_LOCAL', cityId: 'beijing' })
    const transitioning = requestWorldMapReturn(city)

    expect(transitioning.status).toBe('TRANSITIONING')
    expect(completeSceneTransition(transitioning)).toEqual({
      status: 'ACTIVE', location: { type: 'WORLD_MAP' },
    })
  })

  it('keeps WALK unavailable in code and rejects unknown city destinations', () => {
    expect(canExecuteTravelIntent({ mode: 'WALK', destinationCityId: 'beijing' })).toBe(false)
    expect(canExecuteTravelIntent({ mode: 'FAST_TRAVEL', destinationCityId: 'missing-city' })).toBe(false)
  })

  it('ignores duplicate requests while a transition is active', () => {
    const world = initialTravelSceneState({ type: 'WORLD_MAP' })
    const transitioning = requestTravel(world, { mode: 'FAST_TRAVEL', destinationCityId: 'beijing' })

    expect(requestTravel(transitioning, { mode: 'FAST_TRAVEL', destinationCityId: 'beijing' })).toBe(transitioning)
    expect(requestWorldMapReturn(transitioning)).toBe(transitioning)
  })
})
