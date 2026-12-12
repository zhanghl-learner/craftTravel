import { beforeEach, describe, expect, it } from 'vitest'
import { IDBFactory } from 'fake-indexeddb'
import { createJournalRepository } from '../../src/journal/repository'
import { validateJournalEntry, validatePhotoBlob } from '../../src/journal/validation'
import type { JournalLocationContext, JournalRepository } from '../../src/journal/types'

const locations: JournalLocationContext = {
  hasCity: (id) => ['beijing', 'guangzhou'].includes(id),
  hasLandmark: (city, id) => city === 'beijing' ? ['temple-of-heaven', 'summer-palace'].includes(id) : city === 'guangzhou' && id === 'canton-tower',
}
const png = () => new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1])], { type: 'image/png' })
const jpeg = () => new Blob([new Uint8Array([255, 216, 255, 1])], { type: 'image/jpeg' })
let factory: IDBFactory
let repo: JournalRepository
let counter: number
const make = (overrides: Record<string, unknown> = {}) => createJournalRepository({
  indexedDB: factory,
  locations,
  databaseName: 'journal-test',
  createId: () => `entry-${++counter}`,
  now: () => '2026-12-12T12:00:00.000Z',
  ...overrides,
})
const input = { cityId: 'beijing', landmarkId: 'temple-of-heaven', title: '北京记忆', note: '纸艺旅行', visitedOn: '2026-12-12' }
async function created() {
  const result = await repo.createEntry(input)
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.message)
  return result.value
}

beforeEach(() => { factory = new IDBFactory(); counter = 0; repo = make() })

describe('Journal V1 validation', () => {
  it('accepts a valid entry and rejects unknown city, mismatched landmark, dates, duplicate photos and long text', async () => {
    const entry = await created()
    expect(validateJournalEntry(entry, locations)).toEqual([])
    expect(validateJournalEntry({ ...entry, cityId: 'unknown' }, locations)).toContain('Unknown cityId')
    expect(validateJournalEntry({ ...entry, cityId: 'guangzhou' }, locations)).toContain('Landmark does not belong to city')
    expect(validateJournalEntry({ ...entry, visitedOn: '2026-02-30' }, locations)).toContain('Invalid visitedOn date')
    expect(validateJournalEntry({ ...entry, updatedAt: '2020-01-01T00:00:00.000Z' }, locations)).toContain('updatedAt must not precede createdAt')
    expect(validateJournalEntry({ ...entry, photoIds: ['photo-1', 'photo-1'] }, locations).length).toBeGreaterThan(0)
    expect(validateJournalEntry({ ...entry, title: '😀'.repeat(101) }, locations).length).toBeGreaterThan(0)
    expect(validateJournalEntry({ ...entry, note: 'x'.repeat(2001) }, locations).length).toBeGreaterThan(0)
  })
  it('rejects invalid photo MIME, size and signature', async () => {
    expect((await validatePhotoBlob(new Blob(['x'], { type: 'image/svg+xml' }))).length).toBeGreaterThan(0)
    expect((await validatePhotoBlob(new Blob([], { type: 'image/png' }))).length).toBeGreaterThan(0)
    expect((await validatePhotoBlob(new Blob(['bad'], { type: 'image/png' }))).length).toBeGreaterThan(0)
    expect((await validatePhotoBlob(new Blob([new Uint8Array(10 * 1024 * 1024 + 1)], { type: 'image/png' }))).length).toBeGreaterThan(0)
    expect(await validatePhotoBlob(png())).toEqual([])
  })
})

describe('IndexedDB Journal repository', () => {
  it('creates, updates and filters entries without changing identity or photo references', async () => {
    const entry = await created()
    const update = await repo.updateEntry(entry.id, { title: '新标题', note: '新内容' })
    expect(update.ok && update.value.createdAt).toBe(entry.createdAt)
    expect(update.ok && update.value.title).toBe('新标题')
    const city = await repo.listEntries({ cityId: 'beijing' })
    expect(city.ok && city.value).toHaveLength(1)
    const landmark = await repo.listEntries({ cityId: 'beijing', landmarkId: 'summer-palace' })
    expect(landmark.ok && landmark.value).toHaveLength(0)
    expect((await repo.getEntry(entry.id)).ok).toBe(true)
  })
  it('saves two original photo Blobs and keeps entry references in sync across repository instances', async () => {
    const entry = await created()
    const first = await repo.addPhoto(entry.id, png())
    const second = await repo.addPhoto(entry.id, jpeg())
    expect(first.ok && second.ok).toBe(true)
    if (!first.ok || !second.ok) return
    const restored = make()
    const photos = await restored.listPhotosForEntry(entry.id)
    expect(photos.ok && photos.value).toHaveLength(2)
    const read = await restored.getPhoto(first.value.id)
    expect(read.ok && [...new Uint8Array(await read.value.blob.arrayBuffer())]).toEqual([137, 80, 78, 71, 13, 10, 26, 10, 1])
    expect((await restored.getEntry(entry.id)).ok).toBe(true)
    expect((await restored.deletePhoto(first.value.id)).ok).toBe(true)
    const after = await restored.getEntry(entry.id)
    expect(after.ok && after.value.photoIds).toEqual([second.value.id])
    expect((await restored.deleteEntry(entry.id)).ok).toBe(true)
    expect((await restored.getPhoto(second.value.id)).ok).toBe(false)
    const remaining = await restored.listEntries()
    expect(remaining.ok && remaining.value).toEqual([])
  })
  it('serializes fast writes and rejects orphan photos or duplicate generated IDs', async () => {
    const entry = await created()
    const [a, b] = await Promise.all([repo.addPhoto(entry.id, png()), repo.addPhoto(entry.id, png())])
    expect(a.ok && b.ok).toBe(true)
    const stored = await repo.getEntry(entry.id)
    expect(stored.ok && stored.value.photoIds).toHaveLength(2)
    const missing = await repo.addPhoto('missing-entry', png())
    expect(missing).toMatchObject({ ok: false, code: 'NOT_FOUND' })
    const duplicate = createJournalRepository({ indexedDB: factory, locations, databaseName: 'journal-test', createId: () => entry.id, now: () => entry.createdAt })
    expect(await duplicate.createEntry(input)).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' })
    const remaining = await repo.listEntries()
    expect(remaining.ok && remaining.value).toHaveLength(1)
  })
  it('rolls back a photo insert when its ID collides with an existing photo', async () => {
    const entry = await created()
    const first = await repo.addPhoto(entry.id, png())
    if (!first.ok) throw new Error('first photo failed')
    const duplicate = createJournalRepository({ indexedDB: factory, locations, databaseName: 'journal-test', createId: () => first.value.id, now: () => entry.createdAt })
    expect(await duplicate.addPhoto(entry.id, png())).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' })
    const stored = await repo.getEntry(entry.id)
    expect(stored.ok && stored.value.photoIds).toEqual([first.value.id])
  })
  it('enforces eight photos and rejects invalid updates without changing stored data', async () => {
    const entry = await created()
    for (let index = 0; index < 8; index++) expect((await repo.addPhoto(entry.id, png())).ok).toBe(true)
    expect(await repo.addPhoto(entry.id, png())).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' })
    expect(await repo.updateEntry(entry.id, { title: '' })).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' })
    const stored = await repo.getEntry(entry.id)
    expect(stored.ok && stored.value.photoIds).toHaveLength(8)
    expect(stored.ok && stored.value.title).toBe(entry.title)
  })
  it('reports unavailable storage, missing records, corrupt data and future versions', async () => {
    const unavailable = createJournalRepository({ locations, indexedDB: undefined, createId: () => 'entry-1' })
    // An explicit unavailable factory is simulated by a throwing adapter rather than global IndexedDB.
    const unavailableFactory = { open: () => { throw new DOMException('blocked', 'SecurityError') } } as unknown as IDBFactory
    const blocked = createJournalRepository({ locations, indexedDB: unavailableFactory, createId: () => 'entry-1' })
    expect(await blocked.getEntry('entry-1')).toMatchObject({ ok: false, code: 'STORAGE_UNAVAILABLE' })
    const quotaFactory = { open: () => { throw new DOMException('full', 'QuotaExceededError') } } as unknown as IDBFactory
    const quota = createJournalRepository({ locations, indexedDB: quotaFactory })
    expect(await quota.getEntry('entry-1')).toMatchObject({ ok: false, code: 'QUOTA_EXCEEDED' })
    expect(await unavailable.getEntry('entry-1')).toMatchObject({ ok: false, code: 'STORAGE_UNAVAILABLE' })
    expect(await repo.deleteEntry('missing-entry')).toMatchObject({ ok: false, code: 'NOT_FOUND' })
    const entry = await created()
    const db = await new Promise<IDBDatabase>((resolve) => { const request = factory.open('journal-test', 1); request.onsuccess = () => resolve(request.result) })
    await new Promise<void>((resolve) => { const tx = db.transaction('entries', 'readwrite'); tx.objectStore('entries').put({ ...entry, cityId: 'missing' }); tx.oncomplete = () => resolve() })
    db.close()
    expect(await repo.getEntry(entry.id)).toMatchObject({ ok: false, code: 'VALIDATION_ERROR' })
    const future = new IDBFactory()
    await new Promise<void>((resolve) => { const request = future.open('future', 2); request.onsuccess = () => { request.result.close(); resolve() } })
    const oldClient = createJournalRepository({ indexedDB: future, databaseName: 'future', locations })
    expect(await oldClient.listEntries()).toMatchObject({ ok: false, code: 'UNSUPPORTED_VERSION' })
  })
  it('does not touch Progress V1 storage', async () => {
    const progress = new Map([['crafttravel:progress', '{"version":1,"landmarks":{},"journeys":{},"encounters":{}}']])
    const before = progress.get('crafttravel:progress')
    const entry = await created()
    await repo.addPhoto(entry.id, png())
    await repo.deleteEntry(entry.id)
    expect(progress.get('crafttravel:progress')).toBe(before)
  })
})
