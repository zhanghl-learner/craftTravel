import { describe, expect, it } from 'vitest'
import { guangzhouCity } from '../src/cities/guangzhou/data'
import { beijingCity } from '../src/cities/beijing/data'
import { buildTravelDeskCities } from '../src/travel-desk/model'
import { createEmptyProgress, markLandmarkDiscovered } from '../src/progress/schema'

describe('Travel Desk model', () => {
  it('derives deterministic city cards from definitions and empty progress', () => {
    expect(buildTravelDeskCities([beijingCity, guangzhouCity], createEmptyProgress())).toEqual([
      { cityId: 'beijing', name: '北京', totalLandmarks: 1, discoveredLandmarks: 0 },
      { cityId: 'guangzhou', name: '广州', totalLandmarks: 1, discoveredLandmarks: 0 },
    ])
  })

  it('counts only landmarks belonging to each city', () => {
    const progress = markLandmarkDiscovered(markLandmarkDiscovered(createEmptyProgress(), 'temple-of-heaven'), 'canton-tower')
    expect(buildTravelDeskCities([beijingCity, guangzhouCity], progress).map(({ discoveredLandmarks }) => discoveredLandmarks)).toEqual([1, 1])
    const unknown = markLandmarkDiscovered(progress, 'unlisted-landmark')
    expect(buildTravelDeskCities([beijingCity, guangzhouCity], unknown).map(({ discoveredLandmarks }) => discoveredLandmarks)).toEqual([1, 1])
  })

  it('reports partial and complete discovery without city completion state', () => {
    const progress = markLandmarkDiscovered(createEmptyProgress(), 'canton-tower')
    expect(buildTravelDeskCities([beijingCity, guangzhouCity], progress)).toMatchObject([
      { cityId: 'beijing', discoveredLandmarks: 0, totalLandmarks: 1 },
      { cityId: 'guangzhou', discoveredLandmarks: 1, totalLandmarks: 1 },
    ])
  })
})
