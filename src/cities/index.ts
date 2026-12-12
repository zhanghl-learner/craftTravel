import { beijingCity } from './beijing/data'
import { guangzhouCity } from './guangzhou/data'
import { assertValidCityDefinition, type CityDefinition } from './types'

const definitions = [beijingCity, guangzhouCity].map(assertValidCityDefinition)

export const cityDefinitions: Readonly<Record<string, CityDefinition>> = Object.freeze(
  Object.fromEntries(definitions.map((city) => [city.id, city])),
)

export function getCityDefinition(cityId: string): CityDefinition | undefined {
  return cityDefinitions[cityId]
}

export function listCityDefinitions(): readonly CityDefinition[] {
  return definitions
}

export type { CityDefinition, GeoCoordinate, LandmarkDefinition, ScenePosition } from './types'
export { validateCityDefinition } from './types'
