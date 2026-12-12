import { getCityDefinition } from '../cities'
import { DEFAULT_CITY_ID } from '../travel/sceneMode'

export type ProductLocation = { readonly type: 'TRAVEL_DESK' } | { readonly type: 'CITY_LOCAL'; readonly cityId: string }

export function parseProductLocation(search: string, resolveCity: (id: string) => unknown = getCityDefinition): ProductLocation {
  const params = new URLSearchParams(search)
  const cityId = params.get('city')
  if (cityId !== null) return resolveCity(cityId) ? { type: 'CITY_LOCAL', cityId } : { type: 'TRAVEL_DESK' }
  if (params.has('view')) return { type: 'TRAVEL_DESK' }
  return { type: 'CITY_LOCAL', cityId: DEFAULT_CITY_ID }
}

export function serializeProductLocation(location: ProductLocation): string {
  return location.type === 'TRAVEL_DESK' ? '?view=desk' : `?city=${encodeURIComponent(location.cityId)}`
}

export function resolveInitialLocation(search: string): ProductLocation | { readonly type: 'WORLD_MAP' } {
  return new URLSearchParams(search).get('scene') === 'world-map-test'
    ? { type: 'WORLD_MAP' }
    : parseProductLocation(search)
}

export function needsProductNormalization(search: string): boolean {
  const params = new URLSearchParams(search)
  return (params.has('city') || params.has('view')) && search !== serializeProductLocation(parseProductLocation(search))
}
