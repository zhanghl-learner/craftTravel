import { getCityDefinition } from '../cities'
import { DEFAULT_CITY_ID } from '../travel/sceneMode'
import { BEIJING_CITY_ID } from '../cities/beijing/data'
import type { CityLocalLocation } from '../runtime/travelSceneState'

export type ProductLocation = { readonly type: 'TRAVEL_DESK' } | CityLocalLocation

export function parseProductLocation(search: string, resolveCity: (id: string) => unknown = getCityDefinition): ProductLocation {
  const params = new URLSearchParams(search)
  const cityId = params.get('city')
  if (cityId !== null) {
    if (!resolveCity(cityId)) return { type: 'TRAVEL_DESK' }
    if (cityId === BEIJING_CITY_ID && params.get('runtime') === 'sandbox') return { type: 'CITY_LOCAL', cityId: BEIJING_CITY_ID, runtime: 'sandbox' }
    return { type: 'CITY_LOCAL', cityId }
  }
  if (params.has('view')) return { type: 'TRAVEL_DESK' }
  return { type: 'CITY_LOCAL', cityId: DEFAULT_CITY_ID }
}

export function serializeProductLocation(location: ProductLocation): string {
  return location.type === 'TRAVEL_DESK' ? '?view=desk'
    : `?city=${encodeURIComponent(location.cityId)}${location.runtime === 'sandbox' && location.cityId === BEIJING_CITY_ID ? '&runtime=sandbox' : ''}`
}

export function resolveInitialLocation(search: string): ProductLocation | { readonly type: 'WORLD_MAP' } {
  return new URLSearchParams(search).get('scene') === 'world-map-test'
    ? { type: 'WORLD_MAP' }
    : parseProductLocation(search)
}

export function needsProductNormalization(search: string): boolean {
  const params = new URLSearchParams(search)
  return (params.has('city') || params.has('view') || params.has('runtime')) && search !== serializeProductLocation(parseProductLocation(search))
}
