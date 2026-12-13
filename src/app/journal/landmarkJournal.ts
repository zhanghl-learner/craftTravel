import type { CityDefinition } from '../../cities'
import type { CraftTravelProgressV1 } from '../../progress/types'
import type { JournalDraft } from './model'

export interface LandmarkJournalIntent { readonly cityId: string; readonly landmarkId: string }

export function landmarkJournalDraft(cities: readonly CityDefinition[], intent: LandmarkJournalIntent): JournalDraft | null {
  const city = cities.find((c) => c.id === intent.cityId)
  if (!city?.landmarks.some((l) => l.id === intent.landmarkId)) return null
  return { cityId: intent.cityId, landmarkId: intent.landmarkId, title: '', note: '', visitedOn: '' }
}

export function explorationStamps(cities: readonly CityDefinition[], progress: CraftTravelProgressV1) {
  return cities.map((city) => ({ cityId: city.id, name: city.name, stamps: city.landmarks.map((landmark) => ({
    landmarkId: landmark.id, name: landmark.name, discovered: progress.landmarks[landmark.id]?.discovered === true,
  })) }))
}
