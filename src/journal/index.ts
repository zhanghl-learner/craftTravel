import { getCityDefinition } from '../cities'
import { createJournalRepository } from './repository'
import type { JournalDependencies, JournalLocationContext } from './types'

export const registeredJournalLocations: JournalLocationContext = {
  hasCity: (cityId) => getCityDefinition(cityId) !== undefined,
  hasLandmark: (cityId, landmarkId) => getCityDefinition(cityId)?.landmarks.some((landmark) => landmark.id === landmarkId) === true,
}

export function createLocalJournalRepository(options: Omit<JournalDependencies, 'locations'> = {}) {
  return createJournalRepository({ ...options, locations: registeredJournalLocations })
}

export { createJournalRepository } from './repository'
export { validateJournalEntry, validateJournalPhoto, validatePhotoBlob } from './validation'
export * from './types'
