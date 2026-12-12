import { describe, expect, it } from 'vitest'
import { cityDefinitions, getCityDefinition, listCityDefinitions, validateCityDefinition } from '../src/cities'
import { BEIJING_CITY_ID, SUMMER_PALACE_ID, TEMPLE_OF_HEAVEN_ID, beijingCity } from '../src/cities/beijing/data'
import { CANTON_TOWER_ID, GUANGZHOU_CITY_ID, guangzhouCity } from '../src/cities/guangzhou/data'
import type { CityDefinition } from '../src/cities/types'

const temple = beijingCity.landmarks.find((landmark) => landmark.id === TEMPLE_OF_HEAVEN_ID)
const summer = beijingCity.landmarks.find((landmark) => landmark.id === SUMMER_PALACE_ID)
const cantonTower = guangzhouCity.landmarks.find((landmark) => landmark.id === CANTON_TOWER_ID)

describe('city definition', () => {
  it('registers Beijing under its stable city id', () => {
    expect(getCityDefinition('beijing')).toBe(beijingCity)
    expect(cityDefinitions.beijing).toBe(beijingCity)
  })

  it('lists registered cities in declaration order', () => {
    expect(listCityDefinitions().map(({ id }) => id)).toEqual(['beijing', 'guangzhou'])
  })

  it('keeps the Beijing city id stable', () => {
    expect(BEIJING_CITY_ID).toBe('beijing')
    expect(beijingCity.id).toBe(BEIJING_CITY_ID)
  })

  it('registers Guangzhou under its stable city id', () => {
    expect(GUANGZHOU_CITY_ID).toBe('guangzhou')
    expect(getCityDefinition(GUANGZHOU_CITY_ID)).toBe(guangzhouCity)
    expect(cityDefinitions.guangzhou).toBe(guangzhouCity)
  })

  it('registers Canton Tower with vertical assembly and an artistic position', () => {
    expect(CANTON_TOWER_ID).toBe('canton-tower')
    expect(cantonTower).toMatchObject({
      id: CANTON_TOWER_ID,
      revealMechanism: 'vertical-assembly',
      scenePosition: { x: -8, z: -10 },
      discoveryRadius: 20,
      interactionRadius: 11,
    })
  })

  it('leaves unverified Guangzhou geography absent', () => {
    expect('geo' in guangzhouCity).toBe(false)
    expect(cantonTower && 'geo' in cantonTower).toBe(false)
    expect(validateCityDefinition(guangzhouCity)).toEqual([])
  })

  it('keeps production landmark ids globally unique', () => {
    const ids = Object.values(cityDefinitions).flatMap((city) => city.landmarks.map(({ id }) => id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('contains exactly one Temple of Heaven landmark id', () => {
    expect(beijingCity.landmarks.filter((landmark) => landmark.id === TEMPLE_OF_HEAVEN_ID)).toHaveLength(1)
  })
  it('registers two independent Beijing landmarks with valid artistic positions', () => {
    expect(beijingCity.landmarks).toHaveLength(2)
    expect(summer?.revealMechanism).toBe('layered-unfold')
    expect(summer?.scenePosition).toEqual({ x: 12.5, z: -13 })
    expect(summer?.discoveryRadius).toBeGreaterThan(summer?.interactionRadius ?? 0)
    expect(temple?.scenePosition.x).not.toBe(summer?.scenePosition.x)
    expect(validateCityDefinition(beijingCity)).toEqual([])
  })

  it('declares the Temple historical construction mechanism', () => {
    expect(temple?.revealMechanism).toBe('historical-construction')
  })

  it('keeps the Temple artistic scene position separate', () => {
    expect(temple?.scenePosition).toEqual({ x: -11.5, z: -13 })
  })

  it('allows authoritative geographic coordinates to remain absent', () => {
    expect('geo' in beijingCity).toBe(false)
    expect(temple && 'geo' in temple).toBe(false)
    expect(validateCityDefinition(beijingCity)).toEqual([])
  })

  it('rejects duplicate landmark ids', () => {
    const duplicate: CityDefinition = {
      ...beijingCity,
      landmarks: [...beijingCity.landmarks, { ...beijingCity.landmarks[0] }],
    }
    expect(validateCityDefinition(duplicate)).toContain(
      'Landmark temple-of-heaven id must be unique within its city',
    )
  })

  it('rejects invalid landmark radii', () => {
    const invalid: CityDefinition = {
      ...beijingCity,
      landmarks: [{ ...beijingCity.landmarks[0], discoveryRadius: 0, interactionRadius: -1 }],
    }
    expect(validateCityDefinition(invalid)).toEqual(expect.arrayContaining([
      'Landmark temple-of-heaven discovery radius must be positive',
      'Landmark temple-of-heaven interaction radius must be positive',
    ]))
  })

  it('rejects non-finite scene coordinates and out-of-range geographic coordinates', () => {
    const invalid: CityDefinition = {
      ...beijingCity,
      geo: { lat: 91, lng: Number.NaN, crs: 'EPSG:4490' },
      landmarks: [{ ...beijingCity.landmarks[0], scenePosition: { x: Number.POSITIVE_INFINITY, z: -13 } }],
    }
    expect(validateCityDefinition(invalid)).toHaveLength(3)
  })
})
