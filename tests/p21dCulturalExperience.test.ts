import { describe, expect, it } from 'vitest'
import { HOTSPOT_LABEL_SIZE, placeLabel, type LabelBox } from '../src/hotspots/layout'

describe('P21-D hotspot label geometry', () => {
  it('keeps the pure placement contract identical to the 44px App target', () => {
    expect(HOTSPOT_LABEL_SIZE).toEqual({ width: 136, height: 44 })
    const occupied: LabelBox[] = []
    const first = placeLabel(400, 300, 1024, 768, occupied)!
    expect(first).toEqual({ left: 414, top: 278, right: 550, bottom: 322 })
    expect(first.bottom - first.top).toBe(44)
    expect(occupied).toEqual([])
    const second = placeLabel(400, 300, 1024, 768, [first])!
    expect(second).toEqual({ left: 250, top: 278, right: 386, bottom: 322 })
    expect(second.right).toBeLessThan(first.left)
    expect(placeLabel(400, 300, 1024, 768, [first, second])).toEqual({ left: 414, top: 229, right: 550, bottom: 273 })
  })

  it('remains deterministic, finite and bounded by the viewport margin', () => {
    for (const [x, y, width, height] of [[400, 300, 1024, 768], [360, 300, 375, 667], [130, 120, 800, 600], [790, 740, 800, 600]]) {
      const before: LabelBox[] = []
      const first = placeLabel(x, y, width, height, before)
      expect(placeLabel(x, y, width, height, before)).toEqual(first)
      if (first) {
        expect([first.left, first.top, first.right, first.bottom].every(Number.isFinite)).toBe(true)
        expect(first.left).toBeGreaterThanOrEqual(12)
        expect(first.top).toBeGreaterThanOrEqual(12)
        expect(first.right).toBeLessThanOrEqual(width - 12)
        expect(first.bottom).toBeLessThanOrEqual(height - 12)
      }
    }
    for (const value of [[-200, 0], [0, NaN], [Infinity, 20]] as const) {
      expect(placeLabel(value[0], value[1], 375, 667, [])).toBeUndefined()
    }
  })
})
