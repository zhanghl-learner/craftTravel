import { describe, expect, it } from 'vitest'
import { listCityDefinitions } from '../../src/cities'
import { filterJournalEntries, journalCities, journalErrorMessage, journalLandmarks, JOURNAL_DELETE_WARNING, sortJournalEntries, validateJournalDraft } from '../../src/app/journal/model'
import type { JournalEntry } from '../../src/journal/types'

const cities = listCityDefinitions()
const draft = { cityId: 'beijing', landmarkId: 'temple-of-heaven', title: '北京回忆', note: '', visitedOn: '' }
const entry = (id: string, cityId: string, updatedAt: string, createdAt = updatedAt): JournalEntry => ({ id, cityId, title: id, note: '', createdAt, updatedAt, photoIds: [] })

describe('Journal UI model', () => {
  it('gets city filters and city-specific landmarks from definitions', () => {
    expect(journalCities(cities).map((city) => city.id)).toEqual(['all', 'beijing', 'guangzhou'])
    expect(journalLandmarks(cities, 'beijing').map((item) => item.id)).toEqual(['temple-of-heaven', 'summer-palace'])
    expect(journalLandmarks(cities, 'guangzhou').map((item) => item.id)).toEqual(['canton-tower'])
  })
  it('sorts by update, creation and stable ID and filters by city', () => {
    const rows = [entry('b', 'beijing', '2026-01-01T00:00:00.000Z'), entry('a', 'guangzhou', '2026-01-01T00:00:00.000Z'), entry('c', 'beijing', '2026-02-01T00:00:00.000Z'), entry('d', 'guangzhou', '2026-01-01T00:00:00.000Z', '2026-01-01T00:00:01.000Z')]
    expect(sortJournalEntries(rows).map((item) => item.id)).toEqual(['c', 'd', 'a', 'b'])
    expect(filterJournalEntries(rows, 'beijing').map((item) => item.id)).toEqual(['c', 'b'])
    expect(rows[0].id).toBe('b')
  })
  it('allows an empty date and note, rejects invalid title/date/city and stale landmark', () => {
    expect(validateJournalDraft(draft, cities)).toEqual({})
    expect(validateJournalDraft({ ...draft, title: ' ' }, cities).title).toBeTruthy()
    expect(validateJournalDraft({ ...draft, visitedOn: '2026-02-30' }, cities).visitedOn).toBeTruthy()
    expect(validateJournalDraft({ ...draft, cityId: 'guangzhou' }, cities).landmarkId).toBeTruthy()
    expect(validateJournalDraft({ ...draft, cityId: 'missing' }, cities).cityId).toBeTruthy()
    expect(validateJournalDraft({ ...draft, note: 'x'.repeat(2001) }, cities).note).toBeTruthy()
  })
  it('maps repository errors and gives explicit destructive deletion warning', () => {
    expect(journalErrorMessage('QUOTA_EXCEEDED')).toContain('空间不足')
    expect(journalErrorMessage('UNSUPPORTED_VERSION')).toContain('较新版本')
    expect(journalErrorMessage('STORAGE_UNAVAILABLE')).toContain('本地存储')
    expect(JOURNAL_DELETE_WARNING).toContain('照片')
    expect(JOURNAL_DELETE_WARNING).toContain('无法撤销')
  })
})
