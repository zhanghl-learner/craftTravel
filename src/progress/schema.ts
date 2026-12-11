import { isStableAsciiId } from '../shared/stableId'
import {
  CURRENT_PROGRESS_VERSION,
  type CraftTravelProgressV1,
  type JourneyEncounterProgress,
  type JourneyProgressRecord,
  type LandmarkProgress,
} from './types'

export type ProgressDecodeResult =
  | { readonly status: 'VALID'; readonly progress: CraftTravelProgressV1 }
  | { readonly status: 'INVALID'; readonly errors: readonly string[] }
  | { readonly status: 'UNSUPPORTED_VERSION'; readonly version: unknown }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function decodeMap<T>(
  value: unknown,
  domain: string,
  field: string,
): { readonly value?: Readonly<Record<string, T>>; readonly errors: readonly string[] } {
  if (!isRecord(value)) return { errors: [`Progress ${domain} must be an object map`] }
  const entries: [string, T][] = []
  const errors: string[] = []
  for (const [id, record] of Object.entries(value)) {
    const label = `Progress ${domain} ${id || '<empty>'}`
    if (!isStableAsciiId(id)) errors.push(`${label} key must be a stable ASCII id`)
    if (!isRecord(record)) {
      errors.push(`${label} must be an object`)
      continue
    }
    if (typeof record[field] !== 'boolean') {
      errors.push(`${label} ${field} must be boolean`)
      continue
    }
    entries.push([id, { [field]: record[field] } as T])
  }
  return errors.length ? { errors } : { value: Object.fromEntries(entries), errors: [] }
}

export function createEmptyProgress(): CraftTravelProgressV1 {
  return { version: CURRENT_PROGRESS_VERSION, landmarks: {}, journeys: {}, encounters: {} }
}

export function decodeProgress(value: unknown): ProgressDecodeResult {
  if (!isRecord(value)) return { status: 'INVALID', errors: ['Progress root must be an object'] }
  if (value.version !== CURRENT_PROGRESS_VERSION) {
    return value.version === undefined
      ? { status: 'INVALID', errors: ['Progress version is required'] }
      : { status: 'UNSUPPORTED_VERSION', version: value.version }
  }

  const landmarks = decodeMap<LandmarkProgress>(value.landmarks, 'landmarks', 'discovered')
  const journeys = decodeMap<JourneyProgressRecord>(value.journeys, 'journeys', 'completed')
  const encounters = decodeMap<JourneyEncounterProgress>(value.encounters, 'encounters', 'discovered')
  const errors = [...landmarks.errors, ...journeys.errors, ...encounters.errors]
  if (errors.length || !landmarks.value || !journeys.value || !encounters.value) {
    return { status: 'INVALID', errors }
  }
  return {
    status: 'VALID',
    progress: {
      version: CURRENT_PROGRESS_VERSION,
      landmarks: landmarks.value,
      journeys: journeys.value,
      encounters: encounters.value,
    },
  }
}

function assertStableProgressId(id: string, domain: string): void {
  if (!isStableAsciiId(id)) throw new Error(`${domain} progress id must be a stable ASCII id: ${id}`)
}

export function markLandmarkDiscovered(progress: CraftTravelProgressV1, landmarkId: string): CraftTravelProgressV1 {
  assertStableProgressId(landmarkId, 'Landmark')
  if (progress.landmarks[landmarkId]?.discovered) return progress
  return {
    ...progress,
    landmarks: { ...progress.landmarks, [landmarkId]: { discovered: true } },
  }
}

export function markJourneyCompleted(progress: CraftTravelProgressV1, journeyId: string): CraftTravelProgressV1 {
  assertStableProgressId(journeyId, 'Journey')
  if (progress.journeys[journeyId]?.completed) return progress
  return {
    ...progress,
    journeys: { ...progress.journeys, [journeyId]: { completed: true } },
  }
}

export function markEncounterDiscovered(progress: CraftTravelProgressV1, encounterId: string): CraftTravelProgressV1 {
  assertStableProgressId(encounterId, 'Encounter')
  if (progress.encounters[encounterId]?.discovered) return progress
  return {
    ...progress,
    encounters: { ...progress.encounters, [encounterId]: { discovered: true } },
  }
}

export function getDiscoveredEncounterIds(
  progress: CraftTravelProgressV1,
  encounterIds: readonly string[],
): readonly string[] {
  return encounterIds.filter((id) => progress.encounters[id]?.discovered === true)
}
