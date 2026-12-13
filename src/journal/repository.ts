import { LIMITS, mergePlan, snapshotEvidence, validateSnapshot, validatePhotoBytes, type BackupSnapshot, type RestorePlan } from './backup/model'
import {
  JOURNAL_DB_NAME,
  JOURNAL_DB_VERSION,
  JOURNAL_MAX_PHOTOS_PER_ENTRY,
  type JournalDependencies,
  type JournalEntry,
  type JournalEntryInput,
  type JournalEntryUpdate,
  type JournalErrorCode,
  type JournalPhoto,
  type JournalRepository,
  type JournalResult,
} from './types'
import {
  asJournalEntry,
  asJournalPhoto,
  validIsoTimestamp,
  validJournalId,
  validateJournalEntry,
  validateJournalPhoto,
  validatePhotoBlob,
} from './validation'

const ENTRIES = 'entries'
const PHOTOS = 'photos'

type Failure = Extract<JournalResult<never>, { ok: false }>
const failure = (code: JournalErrorCode, message: string): Failure => ({ ok: false, code, message })
const success = <T>(value: T): JournalResult<T> => ({ ok: true, value })

function fromException(error: unknown): Failure {
  const name = error instanceof DOMException ? error.name : error instanceof Error ? error.name : ''
  if (name === 'VersionError') return failure('UNSUPPORTED_VERSION', 'Journal database is newer than this client')
  if (name === 'QuotaExceededError') return failure('QUOTA_EXCEEDED', 'Local journal storage quota exceeded')
  if (name === 'ConstraintError') return failure('VALIDATION_ERROR', 'Journal ID already exists')
  if (name === 'InvalidStateError' || name === 'NotAllowedError' || name === 'SecurityError') {
    return failure('STORAGE_UNAVAILABLE', 'Local journal storage is unavailable')
  }
  return failure('UNKNOWN_ERROR', error instanceof Error ? error.message : 'Journal storage failed')
}

function openDatabase(factory: IDBFactory | undefined, name: string): Promise<JournalResult<IDBDatabase>> {
  if (!factory) return Promise.resolve(failure('STORAGE_UNAVAILABLE', 'IndexedDB is not supported'))
  return new Promise((resolve) => {
    let request: IDBOpenDBRequest
    try { request = factory.open(name, JOURNAL_DB_VERSION) }
    catch (error) { resolve(fromException(error)); return }
    let settled = false
    const finish = (result: JournalResult<IDBDatabase>) => {
      if (settled) {
        if (result.ok) result.value.close()
        return
      }
      settled = true
      resolve(result)
    }
    request.onupgradeneeded = () => {
      const db = request.result
      const transaction = request.transaction!
      const entries = db.objectStoreNames.contains(ENTRIES)
        ? transaction.objectStore(ENTRIES)
        : db.createObjectStore(ENTRIES, { keyPath: 'id' })
      if (!entries.indexNames.contains('byCityId')) entries.createIndex('byCityId', 'cityId')
      if (!entries.indexNames.contains('byLandmarkId')) entries.createIndex('byLandmarkId', 'landmarkId')
      const photos = db.objectStoreNames.contains(PHOTOS)
        ? transaction.objectStore(PHOTOS)
        : db.createObjectStore(PHOTOS, { keyPath: 'id' })
      if (!photos.indexNames.contains('byEntryId')) photos.createIndex('byEntryId', 'entryId')
    }
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close()
      finish(success(request.result))
    }
    request.onerror = () => finish(fromException(request.error))
    request.onblocked = () => finish(failure('STORAGE_UNAVAILABLE', 'Journal database upgrade is blocked'))
  })
}

type TransactionTools<T> = {
  set(value: T): void
  abort(code: JournalErrorCode, message: string): void
}

function transact<T>(
  db: IDBDatabase,
  stores: readonly string[],
  mode: IDBTransactionMode,
  schedule: (tx: IDBTransaction, tools: TransactionTools<T>) => void,
): Promise<JournalResult<T>> {
  return new Promise((resolve) => {
    let tx: IDBTransaction
    try { tx = db.transaction([...stores], mode) }
    catch (error) { db.close(); resolve(fromException(error)); return }
    let output: T | undefined
    let explicitError: Failure | undefined
    let settled = false
    const finish = (result: JournalResult<T>) => {
      if (settled) return
      settled = true
      db.close()
      resolve(result)
    }
    tx.oncomplete = () => finish(explicitError ?? success(output as T))
    tx.onabort = () => finish(explicitError ?? fromException(tx.error))
    tx.onerror = () => { /* An uncancelled request error aborts the transaction. */ }
    try {
      schedule(tx, {
        set(value) { output = value },
        abort(code, message) {
          explicitError = failure(code, message)
          try { tx.abort() } catch { finish(explicitError) }
        },
      })
    } catch (error) {
      explicitError = fromException(error)
      try { tx.abort() } catch { finish(explicitError) }
    }
  })
}

export function createJournalRepository(dependencies: JournalDependencies): JournalRepository {
  const name = dependencies.databaseName ?? JOURNAL_DB_NAME
  const now = dependencies.now ?? (() => new Date().toISOString())
  const createId = dependencies.createId ?? (() => globalThis.crypto.randomUUID())
  const locations = dependencies.locations

  async function run<T>(
    stores: readonly string[],
    mode: IDBTransactionMode,
    schedule: (tx: IDBTransaction, tools: TransactionTools<T>) => void,
  ): Promise<JournalResult<T>> {
    const opened = await openDatabase(dependencies.indexedDB ?? globalThis.indexedDB, name)
    if (!opened.ok) return opened
    return transact(opened.value, stores, mode, schedule)
  }

  function identity(): JournalResult<{ id: string; timestamp: string }> {
    try {
      const id = createId()
      const timestamp = now()
      if (!validJournalId(id) || !validIsoTimestamp(timestamp)) {
        return failure('VALIDATION_ERROR', 'Invalid generated journal ID or timestamp')
      }
      return success({ id, timestamp })
    } catch (error) { return fromException(error) }
  }

  function nextTimestamp(previous: string): JournalResult<string> {
    try {
      const timestamp = now()
      if (!validIsoTimestamp(timestamp)) return failure('VALIDATION_ERROR', 'Invalid clock timestamp')
      return success(timestamp < previous ? previous : timestamp)
    } catch (error) { return fromException(error) }
  }

  return {
    async readBackupSnapshot() {
      return run<BackupSnapshot>([ENTRIES, PHOTOS], 'readonly', (tx, tools) => {
        const er = tx.objectStore(ENTRIES).getAll(), pr = tx.objectStore(PHOTOS).getAll()
        pr.onsuccess = () => {
          try {
            const snapshot = { entries: er.result, photos: pr.result } as BackupSnapshot
            validateSnapshot(snapshot, locations)
            tools.set(snapshot)
          } catch { tools.abort('VALIDATION_ERROR', '手帐数据无效，未生成部分备份。') }
        }
      })
    },
    async restoreBackup(plan: RestorePlan) {
      // Detach caller-owned arrays before validation or acquiring a transaction lock.
      let incoming: BackupSnapshot
      try { incoming = structuredClone(plan.incoming); validateSnapshot(incoming, locations); await validatePhotoBytes(incoming) }
      catch { return failure('VALIDATION_ERROR', '备份数据无效，未写入任何记录。') }
      return run<{ added: number; skipped: number }>([ENTRIES, PHOTOS], 'readwrite', (tx, tools) => {
        const entries = tx.objectStore(ENTRIES), photos = tx.objectStore(PHOTOS)
        const er = entries.getAll(), pr = photos.getAll()
        let done = false, ready = false, error = false, requests = 0
        let merged: RestorePlan | undefined
        let local: BackupSnapshot
        const timer = setTimeout(() => { if (!done) tools.abort('VALIDATION_ERROR', '恢复核对超时，请重新预检。') }, LIMITS.transactionMs)
        const finish = () => { done = true; clearTimeout(timer) }
        tx.addEventListener('abort', finish); tx.addEventListener('complete', finish)
        pr.onsuccess = () => {
          local = { entries: er.result, photos: pr.result } as BackupSnapshot
          try { validateSnapshot(local, locations) } catch { tools.abort('VALIDATION_ERROR', '本地数据引用无效，恢复已取消。'); return }
          // Bounded IDB request chain keeps this transaction active while Blob hashes run.
          // Writes are scheduled only from a live IDB request callback, never a Promise callback.
          const pump = () => {
            if (done) return
            if (++requests > LIMITS.requests) { tools.abort('VALIDATION_ERROR', '恢复核对超时，请重试。'); return }
            entries.count().onsuccess = () => {
              if (done) return
              if (error) { tools.abort('VALIDATION_ERROR', '本地数据已变化或存在冲突，请重新预检。'); return }
              if (!ready) { pump(); return }
              try {
                const existingEntries = new Set(local.entries.map((e) => e.id)), existingPhotos = new Set(local.photos.map((p) => p.id))
                for (const e of incoming.entries) if (!existingEntries.has(e.id)) entries.add(e)
                for (const p of incoming.photos) if (!existingPhotos.has(p.id)) photos.add(p)
                tools.set({ added: merged!.added, skipped: merged!.skipped })
              } catch (error) { const failed = fromException(error); tools.abort(failed.code, '恢复写入失败，整次操作已回滚。') }
            }
          }
          void (async () => {
            if (await snapshotEvidence(local) !== plan.baseline) throw new Error('stale')
            merged = await mergePlan(local, incoming)
            ready = true
          })().catch(() => { error = true })
          pump()
        }
      })
    },
    async createEntry(input: JournalEntryInput) {
      const generated = identity()
      if (!generated.ok) return generated
      const entry: JournalEntry = {
        id: generated.value.id,
        cityId: input?.cityId,
        ...(input?.landmarkId === undefined ? {} : { landmarkId: input.landmarkId }),
        title: input?.title,
        note: input?.note,
        ...(input?.visitedOn === undefined ? {} : { visitedOn: input.visitedOn }),
        createdAt: generated.value.timestamp,
        updatedAt: generated.value.timestamp,
        photoIds: [],
      }
      const errors = validateJournalEntry(entry, locations)
      if (errors.length) return failure('VALIDATION_ERROR', errors.join('; '))
      return run([ENTRIES], 'readwrite', (tx, tools) => {
        tx.objectStore(ENTRIES).add(entry)
        tools.set(entry)
      })
    },

    async getEntry(id: string) {
      if (!validJournalId(id)) return failure('VALIDATION_ERROR', 'Invalid entry ID')
      return run([ENTRIES], 'readonly', (tx, tools) => {
        tx.objectStore(ENTRIES).get(id).onsuccess = (event) => {
          const value = (event.target as IDBRequest).result
          if (value === undefined) return tools.abort('NOT_FOUND', 'Journal entry not found')
          const entry = asJournalEntry(value, locations)
          if (!entry) return tools.abort('VALIDATION_ERROR', 'Stored journal entry is invalid')
          tools.set(entry)
        }
      })
    },

    async listEntries(filter = {}) {
      if (filter.cityId !== undefined && (!validJournalId(filter.cityId) || !locations.hasCity(filter.cityId))) {
        return failure('VALIDATION_ERROR', 'Unknown city filter')
      }
      if (filter.landmarkId !== undefined && (!validJournalId(filter.landmarkId) ||
        !filter.cityId || !locations.hasLandmark(filter.cityId, filter.landmarkId))) {
        return failure('VALIDATION_ERROR', 'Landmark filter requires its registered city')
      }
      return run([ENTRIES], 'readonly', (tx, tools) => {
        const store = tx.objectStore(ENTRIES)
        const request = filter.cityId ? store.index('byCityId').getAll(filter.cityId) : store.getAll()
        request.onsuccess = () => {
          const entries = (request.result as unknown[]).map((value) => asJournalEntry(value, locations))
          if (entries.some((entry) => !entry)) return tools.abort('VALIDATION_ERROR', 'Stored journal entry is invalid')
          tools.set((entries as JournalEntry[]).filter((entry) => !filter.landmarkId || entry.landmarkId === filter.landmarkId))
        }
      })
    },

    async updateEntry(id: string, update: JournalEntryUpdate) {
      if (!validJournalId(id) || !update || typeof update !== 'object' || Array.isArray(update)) {
        return failure('VALIDATION_ERROR', 'Invalid entry update')
      }
      return run([ENTRIES], 'readwrite', (tx, tools) => {
        const store = tx.objectStore(ENTRIES)
        store.get(id).onsuccess = (event) => {
          const current = asJournalEntry((event.target as IDBRequest).result, locations)
          if (!current) return tools.abort('NOT_FOUND', 'Journal entry not found or invalid')
          const stamp = nextTimestamp(current.updatedAt)
          if (!stamp.ok) return tools.abort(stamp.code, stamp.message)
          const next: JournalEntry = {
            ...current,
            title: update.title === undefined ? current.title : update.title,
            note: update.note === undefined ? current.note : update.note,
            ...(Object.hasOwn(update, 'visitedOn')
              ? update.visitedOn === undefined ? { visitedOn: undefined } : { visitedOn: update.visitedOn }
              : {}),
            updatedAt: stamp.value,
          }
          const errors = validateJournalEntry(next, locations)
          if (errors.length) return tools.abort('VALIDATION_ERROR', errors.join('; '))
          store.put(next)
          tools.set(next)
        }
      })
    },

    async deleteEntry(id: string) {
      if (!validJournalId(id)) return failure('VALIDATION_ERROR', 'Invalid entry ID')
      return run([ENTRIES, PHOTOS], 'readwrite', (tx, tools) => {
        const entries = tx.objectStore(ENTRIES)
        const photos = tx.objectStore(PHOTOS)
        entries.get(id).onsuccess = (event) => {
          if ((event.target as IDBRequest).result === undefined) return tools.abort('NOT_FOUND', 'Journal entry not found')
          photos.index('byEntryId').getAllKeys(id).onsuccess = (photoEvent) => {
            for (const key of (photoEvent.target as IDBRequest<IDBValidKey[]>).result) photos.delete(key)
            entries.delete(id)
            tools.set(undefined)
          }
        }
      })
    },

    async addPhoto(entryId: string, blob: Blob) {
      if (!validJournalId(entryId)) return failure('VALIDATION_ERROR', 'Invalid entry ID')
      const blobErrors = await validatePhotoBlob(blob)
      if (blobErrors.length) return failure('VALIDATION_ERROR', blobErrors.join('; '))
      const generated = identity()
      if (!generated.ok) return generated
      const photo: JournalPhoto = {
        id: generated.value.id, entryId, mimeType: blob.type, size: blob.size,
        createdAt: generated.value.timestamp, blob,
      }
      const photoErrors = validateJournalPhoto(photo)
      if (photoErrors.length) return failure('VALIDATION_ERROR', photoErrors.join('; '))
      return run([ENTRIES, PHOTOS], 'readwrite', (tx, tools) => {
        const entries = tx.objectStore(ENTRIES)
        entries.get(entryId).onsuccess = (event) => {
          const entry = asJournalEntry((event.target as IDBRequest).result, locations)
          if (!entry) return tools.abort('NOT_FOUND', 'Journal entry not found or invalid')
          if (entry.photoIds.length >= JOURNAL_MAX_PHOTOS_PER_ENTRY) {
            return tools.abort('VALIDATION_ERROR', 'Journal entry already has eight photos')
          }
          const stamp = nextTimestamp(entry.updatedAt)
          if (!stamp.ok) return tools.abort(stamp.code, stamp.message)
          tx.objectStore(PHOTOS).add(photo)
          entries.put({ ...entry, photoIds: [...entry.photoIds, photo.id], updatedAt: stamp.value })
          tools.set(photo)
        }
      })
    },

    async getPhoto(id: string) {
      if (!validJournalId(id)) return failure('VALIDATION_ERROR', 'Invalid photo ID')
      return run([ENTRIES, PHOTOS], 'readonly', (tx, tools) => {
        tx.objectStore(PHOTOS).get(id).onsuccess = (event) => {
          const photo = asJournalPhoto((event.target as IDBRequest).result)
          if (!photo) return tools.abort('NOT_FOUND', 'Photo not found or invalid')
          tx.objectStore(ENTRIES).get(photo.entryId).onsuccess = (entryEvent) => {
            const entry = asJournalEntry((entryEvent.target as IDBRequest).result, locations)
            if (!entry || !entry.photoIds.includes(id)) return tools.abort('VALIDATION_ERROR', 'Photo reference is inconsistent')
            tools.set(photo)
          }
        }
      })
    },

    async listPhotosForEntry(entryId: string) {
      if (!validJournalId(entryId)) return failure('VALIDATION_ERROR', 'Invalid entry ID')
      return run([ENTRIES, PHOTOS], 'readonly', (tx, tools) => {
        tx.objectStore(ENTRIES).get(entryId).onsuccess = (event) => {
          const entry = asJournalEntry((event.target as IDBRequest).result, locations)
          if (!entry) return tools.abort('NOT_FOUND', 'Journal entry not found or invalid')
          tx.objectStore(PHOTOS).index('byEntryId').getAll(entryId).onsuccess = (photoEvent) => {
            const photos = ((photoEvent.target as IDBRequest).result as unknown[]).map(asJournalPhoto)
            if (photos.some((photo) => !photo) || photos.length !== entry.photoIds.length ||
              photos.some((photo) => photo && !entry.photoIds.includes(photo.id))) {
              return tools.abort('VALIDATION_ERROR', 'Photo references are inconsistent')
            }
            tools.set(photos as JournalPhoto[])
          }
        }
      })
    },

    async deletePhoto(id: string) {
      if (!validJournalId(id)) return failure('VALIDATION_ERROR', 'Invalid photo ID')
      return run([ENTRIES, PHOTOS], 'readwrite', (tx, tools) => {
        const photos = tx.objectStore(PHOTOS)
        photos.get(id).onsuccess = (event) => {
          const photo = asJournalPhoto((event.target as IDBRequest).result)
          if (!photo) return tools.abort('NOT_FOUND', 'Photo not found or invalid')
          const entries = tx.objectStore(ENTRIES)
          entries.get(photo.entryId).onsuccess = (entryEvent) => {
            const entry = asJournalEntry((entryEvent.target as IDBRequest).result, locations)
            if (!entry || !entry.photoIds.includes(id)) return tools.abort('VALIDATION_ERROR', 'Photo reference is inconsistent')
            const stamp = nextTimestamp(entry.updatedAt)
            if (!stamp.ok) return tools.abort(stamp.code, stamp.message)
            photos.delete(id)
            entries.put({ ...entry, photoIds: entry.photoIds.filter((photoId) => photoId !== id), updatedAt: stamp.value })
            tools.set(undefined)
          }
        }
      })
    },
  }
}
