import { describe, expect, it } from 'vitest'
import { TEMPLE_OF_HEAVEN_ID } from '../src/cities/beijing/data'
import {
  LEGACY_TEMPLE_BUILT_VALUE,
  migrateLegacyTempleProgress,
  writeLegacyTempleBuilt,
} from '../src/progress/migration'

describe('legacy Temple of Heaven progress migration', () => {
  it('maps only the historical built marker to a discovered landmark', () => {
    expect(migrateLegacyTempleProgress(null)).toBeNull()
    expect(migrateLegacyTempleProgress('unknown')).toBeNull()
    expect(migrateLegacyTempleProgress(LEGACY_TEMPLE_BUILT_VALUE)?.landmarks[TEMPLE_OF_HEAVEN_ID]).toEqual({
      discovered: true,
    })
  })

  it('writes the compatibility marker without throwing on storage failure', () => {
    const values = new Map<string, string>()
    expect(writeLegacyTempleBuilt({
      getItem: (key) => values.get(key) ?? null,
      setItem: (key, value) => { values.set(key, value) },
    })).toEqual({ status: 'SAVED' })
    expect([...values.values()]).toContain(LEGACY_TEMPLE_BUILT_VALUE)

    expect(writeLegacyTempleBuilt({
      getItem: () => null,
      setItem: () => { throw new Error('denied') },
    }).status).toBe('FAILED')
  })
})
