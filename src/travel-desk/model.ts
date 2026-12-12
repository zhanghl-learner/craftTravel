import type { CityDefinition } from '../cities'
import type { CraftTravelProgressV1 } from '../progress/types'

export interface TravelDeskCityCard {
  readonly cityId: string
  readonly name: string
  readonly totalLandmarks: number
  readonly discoveredLandmarks: number
}

export function buildTravelDeskCities(
  cities: readonly CityDefinition[],
  progress: CraftTravelProgressV1,
): readonly TravelDeskCityCard[] {
  return cities.map((city) => ({
    cityId: city.id,
    name: city.name,
    totalLandmarks: city.landmarks.length,
    discoveredLandmarks: city.landmarks.filter(({ id }) => progress.landmarks[id]?.discovered === true).length,
  }))
}
