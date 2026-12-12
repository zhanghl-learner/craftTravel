import { describe, expect, it } from 'vitest'
import { TEMPLE_OF_HEAVEN_ID } from '../src/cities/beijing/data'
import { CANTON_TOWER_ID } from '../src/cities/guangzhou/data'
import { LEGACY_TEMPLE_BUILT_KEY } from '../src/progress/migration'
import { createEmptyProgress } from '../src/progress/schema'
import { createProgressRepository, loadProgress, saveProgress } from '../src/progress/store'
import { CRAFT_TRAVEL_PROGRESS_KEY, type ProgressStorage } from '../src/progress/types'

class MemoryStorage implements ProgressStorage {
  readonly values = new Map<string, string>()
  readonly writes: Array<[string, string]> = []

  constructor(initial: Record<string, string> = {}) {
    for (const [key, value] of Object.entries(initial)) this.values.set(key, value)
  }

  getItem(key: string) { return this.values.get(key) ?? null }
  setItem(key: string, value: string) {
    this.writes.push([key, value])
    this.values.set(key, value)
  }
}

describe('player progress storage', () => {
  it('loads empty and valid current documents', () => {
    expect(loadProgress(new MemoryStorage())).toMatchObject({ source: 'EMPTY', writesBlocked: false, progress: createEmptyProgress() })
    const storage = new MemoryStorage({ [CRAFT_TRAVEL_PROGRESS_KEY]: JSON.stringify(createEmptyProgress()) })
    expect(loadProgress(storage)).toMatchObject({ source: 'CURRENT', writesBlocked: false, progress: createEmptyProgress() })
  })

  it('falls back safely for corrupt or invalid V1 documents and allows later repair', () => {
    for (const value of ['{broken', JSON.stringify({ version: 1, landmarks: {}, journeys: {} })]) {
      const storage = new MemoryStorage({ [CRAFT_TRAVEL_PROGRESS_KEY]: value })
      const repository = createProgressRepository(storage)
      expect(repository.get()).toEqual(createEmptyProgress())
      expect(repository.writesBlocked).toBe(false)
      repository.markJourneyCompleted('synthetic-walk-demo')
      expect(JSON.parse(storage.values.get(CRAFT_TRAVEL_PROGRESS_KEY)!)).toMatchObject({
        version: 1,
        journeys: { 'synthetic-walk-demo': { completed: true } },
      })
    }
  })

  it('never overwrites an unknown future version', () => {
    const raw = JSON.stringify({ version: 9, future: { ownedByNewerApp: true } })
    const storage = new MemoryStorage({ [CRAFT_TRAVEL_PROGRESS_KEY]: raw })
    const repository = createProgressRepository(storage)
    expect(repository.source).toBe('UNSUPPORTED_VERSION')
    expect(repository.writesBlocked).toBe(true)
    repository.markJourneyCompleted('synthetic-walk-demo')
    expect(repository.get().journeys['synthetic-walk-demo']).toEqual({ completed: true })
    expect(storage.values.get(CRAFT_TRAVEL_PROGRESS_KEY)).toBe(raw)
    expect(storage.writes).toEqual([])
  })

  it('migrates legacy Temple progress only when no current document exists', () => {
    const legacy = new MemoryStorage({ [LEGACY_TEMPLE_BUILT_KEY]: 'built' })
    const migrated = loadProgress(legacy)
    expect(migrated.source).toBe('MIGRATED_LEGACY')
    expect(migrated.progress.landmarks[TEMPLE_OF_HEAVEN_ID]).toEqual({ discovered: true })
    expect(legacy.values.get(LEGACY_TEMPLE_BUILT_KEY)).toBe('built')
    expect(JSON.parse(legacy.values.get(CRAFT_TRAVEL_PROGRESS_KEY)!)).toEqual(migrated.progress)

    const current = createEmptyProgress()
    const currentWins = new MemoryStorage({
      [CRAFT_TRAVEL_PROGRESS_KEY]: JSON.stringify(current),
      [LEGACY_TEMPLE_BUILT_KEY]: 'built',
    })
    expect(loadProgress(currentWins)).toMatchObject({ source: 'CURRENT', progress: current })
  })

  it('keeps migrated progress in memory when its migration save fails', () => {
    const result = loadProgress({
      getItem: (key) => key === CRAFT_TRAVEL_PROGRESS_KEY ? null : 'built',
      setItem: () => { throw new Error('quota') },
    })
    expect(result.source).toBe('MIGRATED_LEGACY')
    expect(result.progress.landmarks[TEMPLE_OF_HEAVEN_ID]?.discovered).toBe(true)
    expect(result.migrationSave?.status).toBe('FAILED')
  })

  it('survives storage reads and writes throwing', () => {
    expect(loadProgress({
      getItem: () => { throw new Error('privacy mode') },
      setItem: () => {},
    }).source).toBe('STORAGE_UNAVAILABLE')
    expect(saveProgress({
      getItem: () => null,
      setItem: () => { throw new Error('quota') },
    }, createEmptyProgress()).status).toBe('FAILED')
  })

  it('serializes sequential domain mutations through one repository without lost updates', () => {
    const storage = new MemoryStorage()
    const repository = createProgressRepository(storage)
    expect(repository.markLandmarkDiscovered(TEMPLE_OF_HEAVEN_ID)).toBe(true)
    expect(repository.markEncounterDiscovered('fixture-scenic-reveal')).toBe(true)
    expect(repository.markJourneyCompleted('synthetic-walk-demo')).toBe(true)
    expect(repository.markJourneyCompleted('synthetic-walk-demo')).toBe(false)

    expect(loadProgress(storage).progress).toEqual(repository.get())
    expect(repository.get()).toMatchObject({
      landmarks: { [TEMPLE_OF_HEAVEN_ID]: { discovered: true } },
      encounters: { 'fixture-scenic-reveal': { discovered: true } },
      journeys: { 'synthetic-walk-demo': { completed: true } },
    })
    expect(storage.values.get(LEGACY_TEMPLE_BUILT_KEY)).toBe('built')
  })

  it('persists Temple and Canton Tower independently without a Guangzhou legacy key', () => {
    const storage = new MemoryStorage()
    const repository = createProgressRepository(storage)
    repository.markLandmarkDiscovered(TEMPLE_OF_HEAVEN_ID)
    repository.markLandmarkDiscovered(CANTON_TOWER_ID)

    expect(loadProgress(storage).progress.landmarks).toEqual({
      [TEMPLE_OF_HEAVEN_ID]: { discovered: true },
      [CANTON_TOWER_ID]: { discovered: true },
    })
    expect([...storage.values.keys()].sort()).toEqual([
      CRAFT_TRAVEL_PROGRESS_KEY,
      LEGACY_TEMPLE_BUILT_KEY,
    ].sort())
  })
})
