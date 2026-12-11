import { TEMPLE_OF_HEAVEN_ID } from '../cities/beijing/data'
import { createEmptyProgress, markLandmarkDiscovered } from './schema'
import type { CraftTravelProgressV1, ProgressSaveResult, ProgressStorage } from './types'

export const LEGACY_TEMPLE_BUILT_KEY = 'crafttravel:temple-built-v11'
export const LEGACY_TEMPLE_BUILT_VALUE = 'built'

export function migrateLegacyTempleProgress(value: string | null): CraftTravelProgressV1 | null {
  return value === LEGACY_TEMPLE_BUILT_VALUE
    ? markLandmarkDiscovered(createEmptyProgress(), TEMPLE_OF_HEAVEN_ID)
    : null
}

export function writeLegacyTempleBuilt(storage: ProgressStorage): ProgressSaveResult {
  try {
    storage.setItem(LEGACY_TEMPLE_BUILT_KEY, LEGACY_TEMPLE_BUILT_VALUE)
    return { status: 'SAVED' }
  } catch (error) {
    return { status: 'FAILED', error }
  }
}
