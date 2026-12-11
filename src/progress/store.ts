import { TEMPLE_OF_HEAVEN_ID } from '../cities/beijing/data'
import {
  LEGACY_TEMPLE_BUILT_KEY,
  migrateLegacyTempleProgress,
  writeLegacyTempleBuilt,
} from './migration'
import {
  createEmptyProgress,
  decodeProgress,
  markEncounterDiscovered,
  markJourneyCompleted,
  markLandmarkDiscovered,
} from './schema'
import {
  CRAFT_TRAVEL_PROGRESS_KEY,
  type CraftTravelProgressV1,
  type ProgressLoadResult,
  type ProgressLoadSource,
  type ProgressSaveResult,
  type ProgressStorage,
} from './types'

export function saveProgress(
  storage: ProgressStorage,
  progress: CraftTravelProgressV1,
): ProgressSaveResult {
  const decoded = decodeProgress(progress)
  if (decoded.status !== 'VALID') return { status: 'FAILED', error: new Error('Cannot save invalid CraftTravel progress') }
  try {
    storage.setItem(CRAFT_TRAVEL_PROGRESS_KEY, JSON.stringify(decoded.progress))
    return { status: 'SAVED' }
  } catch (error) {
    return { status: 'FAILED', error }
  }
}

export function loadProgress(storage: ProgressStorage): ProgressLoadResult {
  let currentValue: string | null
  try {
    currentValue = storage.getItem(CRAFT_TRAVEL_PROGRESS_KEY)
  } catch (error) {
    return { progress: createEmptyProgress(), source: 'STORAGE_UNAVAILABLE', writesBlocked: false, error }
  }

  if (currentValue !== null) {
    let parsed: unknown
    try {
      parsed = JSON.parse(currentValue)
    } catch (error) {
      return { progress: createEmptyProgress(), source: 'CORRUPT', writesBlocked: false, error }
    }
    const decoded = decodeProgress(parsed)
    if (decoded.status === 'VALID') return { progress: decoded.progress, source: 'CURRENT', writesBlocked: false }
    if (decoded.status === 'UNSUPPORTED_VERSION') {
      return { progress: createEmptyProgress(), source: 'UNSUPPORTED_VERSION', writesBlocked: true }
    }
    return { progress: createEmptyProgress(), source: 'INVALID', writesBlocked: false, error: decoded.errors }
  }

  let legacyValue: string | null
  try {
    legacyValue = storage.getItem(LEGACY_TEMPLE_BUILT_KEY)
  } catch (error) {
    return { progress: createEmptyProgress(), source: 'STORAGE_UNAVAILABLE', writesBlocked: false, error }
  }
  const migrated = migrateLegacyTempleProgress(legacyValue)
  if (!migrated) return { progress: createEmptyProgress(), source: 'EMPTY', writesBlocked: false }
  return {
    progress: migrated,
    source: 'MIGRATED_LEGACY',
    writesBlocked: false,
    migrationSave: saveProgress(storage, migrated),
  }
}

export interface ProgressRepository {
  readonly source: ProgressLoadSource
  readonly writesBlocked: boolean
  get(): CraftTravelProgressV1
  getLastSaveResult(): ProgressSaveResult | null
  markLandmarkDiscovered(landmarkId: string): boolean
  markJourneyCompleted(journeyId: string): boolean
  markEncounterDiscovered(encounterId: string): boolean
}

export function createProgressRepository(storage: ProgressStorage): ProgressRepository {
  const loaded = loadProgress(storage)
  let current = loaded.progress
  let lastSaveResult: ProgressSaveResult | null = loaded.migrationSave ?? null

  function update(updater: (progress: CraftTravelProgressV1) => CraftTravelProgressV1): boolean {
    const next = updater(current)
    if (next === current) return false
    current = next
    if (!loaded.writesBlocked) lastSaveResult = saveProgress(storage, current)
    return true
  }

  return {
    source: loaded.source,
    writesBlocked: loaded.writesBlocked,
    get: () => current,
    getLastSaveResult: () => lastSaveResult,
    markLandmarkDiscovered(landmarkId) {
      const changed = update((progress) => markLandmarkDiscovered(progress, landmarkId))
      if (changed && landmarkId === TEMPLE_OF_HEAVEN_ID) writeLegacyTempleBuilt(storage)
      return changed
    },
    markJourneyCompleted: (journeyId) => update((progress) => markJourneyCompleted(progress, journeyId)),
    markEncounterDiscovered: (encounterId) => update((progress) => markEncounterDiscovered(progress, encounterId)),
  }
}
