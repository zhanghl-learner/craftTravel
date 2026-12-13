import type { BackupSnapshot, RestorePlan } from './backup/model'
export const JOURNAL_DB_NAME = 'crafttravel-journal'
export const JOURNAL_DB_VERSION = 1
export const JOURNAL_MAX_TITLE = 100
export const JOURNAL_MAX_NOTE = 2000
export const JOURNAL_MAX_PHOTO_BYTES = 10 * 1024 * 1024
export const JOURNAL_MAX_PHOTOS_PER_ENTRY = 8
export const JOURNAL_PHOTO_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

export interface JournalEntry {
  readonly id: string
  readonly cityId: string
  readonly landmarkId?: string
  readonly title: string
  readonly note: string
  readonly visitedOn?: string
  readonly createdAt: string
  readonly updatedAt: string
  readonly photoIds: readonly string[]
}

export interface JournalPhoto {
  readonly id: string
  readonly entryId: string
  readonly mimeType: string
  readonly size: number
  readonly createdAt: string
  readonly blob: Blob
}

export interface JournalLocationContext {
  hasCity(cityId: string): boolean
  hasLandmark(cityId: string, landmarkId: string): boolean
}

export type JournalErrorCode =
  | 'VALIDATION_ERROR'
  | 'NOT_FOUND'
  | 'STORAGE_UNAVAILABLE'
  | 'QUOTA_EXCEEDED'
  | 'UNSUPPORTED_VERSION'
  | 'UNKNOWN_ERROR'

export type JournalResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly code: JournalErrorCode; readonly message: string }

export type JournalEntryInput = Pick<JournalEntry, 'cityId' | 'title' | 'note'> &
  Partial<Pick<JournalEntry, 'landmarkId' | 'visitedOn'>>

export type JournalEntryUpdate = Partial<Pick<JournalEntry, 'title' | 'note' | 'visitedOn'>>

export interface JournalDependencies {
  readonly indexedDB?: IDBFactory
  readonly locations: JournalLocationContext
  readonly createId?: () => string
  readonly now?: () => string
  readonly databaseName?: string
}

export interface JournalRepository {
  readBackupSnapshot(): Promise<JournalResult<BackupSnapshot>>
  restoreBackup(plan: RestorePlan): Promise<JournalResult<{ added: number; skipped: number }>>
  createEntry(input: JournalEntryInput): Promise<JournalResult<JournalEntry>>
  getEntry(id: string): Promise<JournalResult<JournalEntry>>
  listEntries(filter?: { readonly cityId?: string; readonly landmarkId?: string }): Promise<JournalResult<readonly JournalEntry[]>>
  updateEntry(id: string, update: JournalEntryUpdate): Promise<JournalResult<JournalEntry>>
  deleteEntry(id: string): Promise<JournalResult<void>>
  addPhoto(entryId: string, blob: Blob): Promise<JournalResult<JournalPhoto>>
  getPhoto(id: string): Promise<JournalResult<JournalPhoto>>
  listPhotosForEntry(entryId: string): Promise<JournalResult<readonly JournalPhoto[]>>
  deletePhoto(id: string): Promise<JournalResult<void>>
}
