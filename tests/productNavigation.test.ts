import { describe, expect, it } from 'vitest'
import { needsProductNormalization, parseProductLocation, resolveInitialLocation, serializeProductLocation } from '../src/navigation/productLocation'

describe('product URL navigation', () => {
  it('parses default, desk, and registered cities', () => {
    expect(resolveInitialLocation('')).toEqual({ type: 'CITY_LOCAL', cityId: 'beijing' })
    expect(resolveInitialLocation('?view=desk')).toEqual({ type: 'TRAVEL_DESK' })
    expect(resolveInitialLocation('?city=guangzhou')).toEqual({ type: 'CITY_LOCAL', cityId: 'guangzhou' })
    expect(resolveInitialLocation('?scene=world-map-test&city=guangzhou')).toEqual({ type: 'WORLD_MAP' })
  })
  it('normalizes invalid and mixed product queries', () => {
    expect(parseProductLocation('?city=unknown')).toEqual({ type: 'TRAVEL_DESK' })
    expect(parseProductLocation('?view=unknown')).toEqual({ type: 'TRAVEL_DESK' })
    expect(parseProductLocation('?view=desk&city=guangzhou')).toEqual({ type: 'CITY_LOCAL', cityId: 'guangzhou' })
    expect(needsProductNormalization('?city=unknown')).toBe(true)
    expect(needsProductNormalization('')).toBe(false)
  })
  it('uses the resolver and stable city IDs', () => {
    expect(parseProductLocation('?city=future-city', (id) => id === 'future-city')).toEqual({ type: 'CITY_LOCAL', cityId: 'future-city' })
    expect(serializeProductLocation({ type: 'TRAVEL_DESK' })).toBe('?view=desk')
    expect(serializeProductLocation({ type: 'CITY_LOCAL', cityId: 'guangzhou' })).toBe('?city=guangzhou')
  })
  it('admits only an explicit Beijing sandbox URL and preserves old URLs', () => {
    const sandbox = { type: 'CITY_LOCAL' as const, cityId: 'beijing' as const, runtime: 'sandbox' as const }
    expect(parseProductLocation('?city=beijing&runtime=sandbox')).toEqual(sandbox)
    expect(serializeProductLocation(sandbox)).toBe('?city=beijing&runtime=sandbox')
    expect(needsProductNormalization('?city=beijing&runtime=sandbox')).toBe(false)
    expect(parseProductLocation('?city=guangzhou&runtime=sandbox')).toEqual({ type: 'CITY_LOCAL', cityId: 'guangzhou' })
    expect(parseProductLocation('?runtime=sandbox')).toEqual({ type: 'CITY_LOCAL', cityId: 'beijing' })
    expect(parseProductLocation('?city=beijing&runtime=unknown')).toEqual({ type: 'CITY_LOCAL', cityId: 'beijing' })
    expect(needsProductNormalization('?city=guangzhou&runtime=sandbox')).toBe(true)
    expect(needsProductNormalization('?runtime=sandbox')).toBe(true)
    expect(serializeProductLocation({ type: 'CITY_LOCAL', cityId: 'beijing' })).toBe('?city=beijing')
    expect(serializeProductLocation({ type: 'CITY_LOCAL', cityId: 'guangzhou' })).toBe('?city=guangzhou')
  })
})
