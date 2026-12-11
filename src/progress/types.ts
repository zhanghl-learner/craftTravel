export const CRAFT_TRAVEL_PROGRESS_KEY = 'crafttravel:progress'
export const CURRENT_PROGRESS_VERSION = 1 as const

export interface LandmarkProgress {
  readonly discovered: boolean
}

export interface JourneyProgressRecord {
  readonly completed: boolean
}

export interface JourneyEncounterProgress {
  readonly discovered: boolean
}

export interface CraftTravelProgressV1 {
  readonly version: typeof CURRENT_PROGRESS_VERSION
  readonly landmarks: Readonly<Record<string, LandmarkProgress>>
  readonly journeys: Readonly<Record<string, JourneyProgressRecord>>
  readonly encounters: Readonly<Record<string, JourneyEncounterProgress>>
}

export interface ProgressStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem?(key: string): void
}

export type ProgressLoadSource =
  | 'CURRENT'
  | 'MIGRATED_LEGACY'
  | 'EMPTY'
  | 'CORRUPT'
  | 'INVALID'
  | 'UNSUPPORTED_VERSION'
  | 'STORAGE_UNAVAILABLE'

export type ProgressSaveResult =
  | { readonly status: 'SAVED' }
  | { readonly status: 'FAILED'; readonly error?: unknown }

export interface ProgressLoadResult {
  readonly progress: CraftTravelProgressV1
  readonly source: ProgressLoadSource
  readonly writesBlocked: boolean
  readonly migrationSave?: ProgressSaveResult
  readonly error?: unknown
}
