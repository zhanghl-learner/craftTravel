import { describe, expect, it } from 'vitest'
import { resolveSceneMode } from '../src/travel/sceneMode'

describe('scene mode resolution', () => {
  it('keeps Beijing as the default entry', () => {
    expect(resolveSceneMode('')).toEqual({ type: 'CITY_LOCAL', cityId: 'beijing' })
  })

  it('opens the explicit synthetic world-map prototype query', () => {
    expect(resolveSceneMode('?scene=world-map-test')).toEqual({ type: 'WORLD_MAP' })
  })

  it('falls back to Beijing for unknown scene values', () => {
    expect(resolveSceneMode('?scene=china-map')).toEqual({ type: 'CITY_LOCAL', cityId: 'beijing' })
  })
})
