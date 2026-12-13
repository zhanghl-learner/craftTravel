import { expect, it } from 'vitest'
import { listCityDefinitions } from '../../src/cities'
import { explorationStamps, landmarkJournalDraft } from '../../src/app/journal/landmarkJournal'
import { createEmptyProgress } from '../../src/progress/schema'
const cities = listCityDefinitions()
it('derives every registered stamp from Progress without mutating it', () => {
  const progress = { ...createEmptyProgress(), landmarks: { 'temple-of-heaven': { discovered: true } } }
  const before = JSON.stringify(progress)
  const rows = explorationStamps(cities, progress)
  expect(rows.flatMap((c) => c.stamps).filter((s) => s.discovered).map((s) => s.landmarkId)).toEqual(['temple-of-heaven'])
  expect(rows.flatMap((c) => c.stamps)).toHaveLength(cities.reduce((n, c) => n + c.landmarks.length, 0))
  expect(JSON.stringify(progress)).toBe(before)
})
it('prefills only valid stable city/landmark pairs with no authored text or date', () => {
  expect(landmarkJournalDraft(cities, { cityId: 'guangzhou', landmarkId: 'canton-tower' })).toEqual({ cityId: 'guangzhou', landmarkId: 'canton-tower', title: '', note: '', visitedOn: '' })
  for (const intent of [{ cityId: 'beijing', landmarkId: 'canton-tower' }, { cityId: 'missing', landmarkId: 'canton-tower' }, { cityId: 'beijing', landmarkId: 'missing' }]) expect(landmarkJournalDraft(cities, intent)).toBeNull()
})
