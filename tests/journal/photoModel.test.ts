import { describe, expect, it } from 'vitest'
import { photoInputError } from '../../src/app/journal/photoModel'

const file = (type: string, size: number) => ({ type, size })

describe('Journal photo input', () => {
  it('accepts supported files below the cap', () => {
    expect(photoInputError(file('image/png', 100), 0)).toBeNull()
  })
  it('rejects unsupported types and oversized or empty files', () => {
    expect(photoInputError(file('text/plain', 100), 0)).toContain('仅支持')
    expect(photoInputError(file('image/png', 10 * 1024 * 1024 + 1), 0)).toContain('10 MiB')
    expect(photoInputError(file('image/png', 0), 0)).toContain('10 MiB')
  })
  it('blocks a ninth photo', () => {
    expect(photoInputError(file('image/png', 100), 8)).toContain('最多')
  })
})
