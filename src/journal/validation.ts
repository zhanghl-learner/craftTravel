import { isStableAsciiId } from '../shared/stableId'
import {
  JOURNAL_MAX_NOTE,
  JOURNAL_MAX_PHOTO_BYTES,
  JOURNAL_MAX_PHOTOS_PER_ENTRY,
  JOURNAL_MAX_TITLE,
  JOURNAL_PHOTO_MIME_TYPES,
  type JournalEntry,
  type JournalLocationContext,
  type JournalPhoto,
} from './types'

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function validJournalId(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 80 && isStableAsciiId(value)
}

export function validIsoTimestamp(value: unknown): value is string {
  return typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString() === (value.includes('.') ? value : value.replace('Z', '.000Z'))
}

export function validVisitDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function validateJournalEntry(value: unknown, locations: JournalLocationContext): readonly string[] {
  if (!record(value)) return ['Entry must be an object']
  const errors: string[] = []
  if (!validJournalId(value.id)) errors.push('Invalid entry id')
  if (typeof value.cityId !== 'string' || !validJournalId(value.cityId) || !locations.hasCity(value.cityId)) {
    errors.push('Unknown cityId')
  }
  if (value.landmarkId !== undefined && (
    typeof value.landmarkId !== 'string' || !validJournalId(value.landmarkId) ||
    !locations.hasLandmark(String(value.cityId), value.landmarkId)
  )) errors.push('Landmark does not belong to city')
  if (typeof value.title !== 'string' || value.title.trim().length === 0 || [...value.title].length > JOURNAL_MAX_TITLE) {
    errors.push('Title must contain 1–100 Unicode code points')
  }
  if (typeof value.note !== 'string' || [...value.note].length > JOURNAL_MAX_NOTE) {
    errors.push('Note must contain at most 2000 Unicode code points')
  }
  if (value.visitedOn !== undefined && !validVisitDate(value.visitedOn)) errors.push('Invalid visitedOn date')
  if (!validIsoTimestamp(value.createdAt)) errors.push('Invalid createdAt timestamp')
  if (!validIsoTimestamp(value.updatedAt)) errors.push('Invalid updatedAt timestamp')
  if (validIsoTimestamp(value.createdAt) && validIsoTimestamp(value.updatedAt) && value.updatedAt < value.createdAt) {
    errors.push('updatedAt must not precede createdAt')
  }
  if (!Array.isArray(value.photoIds) || value.photoIds.length > JOURNAL_MAX_PHOTOS_PER_ENTRY ||
    value.photoIds.some((id: unknown) => !validJournalId(id)) || new Set(value.photoIds).size !== value.photoIds.length) {
    errors.push('photoIds must contain unique valid IDs, at most eight')
  }
  return errors
}

export function validateJournalPhoto(value: unknown): readonly string[] {
  if (!record(value)) return ['Photo must be an object']
  const errors: string[] = []
  if (!validJournalId(value.id)) errors.push('Invalid photo id')
  if (!validJournalId(value.entryId)) errors.push('Invalid photo entryId')
  if (typeof value.mimeType !== 'string' || !JOURNAL_PHOTO_MIME_TYPES.includes(value.mimeType as typeof JOURNAL_PHOTO_MIME_TYPES[number])) {
    errors.push('Unsupported photo MIME type')
  }
  if (!Number.isInteger(value.size) || Number(value.size) <= 0 || Number(value.size) > JOURNAL_MAX_PHOTO_BYTES) {
    errors.push('Photo size must be 1–10 MiB')
  }
  if (!(value.blob instanceof Blob) || value.blob.size !== value.size || value.blob.type !== value.mimeType) {
    errors.push('Photo Blob metadata mismatch')
  }
  if (!validIsoTimestamp(value.createdAt)) errors.push('Invalid photo createdAt')
  return errors
}

export async function validatePhotoBlob(blob: unknown): Promise<readonly string[]> {
  if (!(blob instanceof Blob)) return ['Photo must be a Blob']
  const errors: string[] = []
  if (!JOURNAL_PHOTO_MIME_TYPES.includes(blob.type as typeof JOURNAL_PHOTO_MIME_TYPES[number])) {
    errors.push('Unsupported photo MIME type')
  }
  if (blob.size === 0 || blob.size > JOURNAL_MAX_PHOTO_BYTES) errors.push('Photo size must be 1–10 MiB')
  if (errors.length) return errors
  try {
    const bytes = new Uint8Array(await blob.slice(0, 12).arrayBuffer())
    const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    const png = bytes.length >= 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((part, index) => bytes[index] === part)
    const webp = bytes.length >= 12 && [82, 73, 70, 70].every((part, index) => bytes[index] === part) &&
      [87, 69, 66, 80].every((part, index) => bytes[index + 8] === part)
    if (!(blob.type === 'image/jpeg' && jpeg || blob.type === 'image/png' && png || blob.type === 'image/webp' && webp)) {
      errors.push('Photo signature does not match MIME type')
    }
  } catch {
    errors.push('Photo bytes could not be read')
  }
  return errors
}

export function asJournalEntry(value: unknown, locations: JournalLocationContext): JournalEntry | null {
  return validateJournalEntry(value, locations).length ? null : value as JournalEntry
}

export function asJournalPhoto(value: unknown): JournalPhoto | null {
  return validateJournalPhoto(value).length ? null : value as JournalPhoto
}
