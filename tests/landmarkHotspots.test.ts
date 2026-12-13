import { describe, expect, it } from 'vitest'
import { createHotspotRegistry, getHotspot, listHotspots, validateHotspots } from '../src/content/hotspots/registry'
import { getLandmarkGuide } from '../src/content/guide/registry'
import { listCityDefinitions } from '../src/cities'
const context = { guide: getLandmarkGuide, belongs: (city: string, landmark: string) => listCityDefinitions().some((definition) => definition.id === city && definition.landmarks.some((item) => item.id === landmark)) }
describe('approved hotspot associations', () => {
  it('has exactly six immutable associations, two per landmark, with safe Map lookup', () => {
    expect(listHotspots()).toHaveLength(6)
    expect(validateHotspots(listHotspots(), context)).toEqual([])
    for (const id of ['temple-of-heaven', 'summer-palace', 'canton-tower']) expect(listHotspots().filter((record) => record.landmarkId === id)).toHaveLength(2)
    for (const id of ['constructor', '__proto__', 'unknown']) expect(getHotspot(id)).toBeUndefined()
    expect(Object.isFrozen(listHotspots()[0])).toBe(true)
  })
  it('supports detached empty and partial registries', () => {
    expect(createHotspotRegistry([], context).list()).toEqual([])
    const input = { ...listHotspots()[0] }, registry = createHotspotRegistry([input], context)
    input.label = 'changed'; expect(registry.list()[0].label).not.toBe('changed')
  })
  for (const field of ['id', 'cityId', 'landmarkId', 'chapterId', 'observationId', 'label', 'anchorKey'] as const) it(`rejects invalid ${field}`, () => {
    expect(validateHotspots([{ ...listHotspots()[0], [field]: field === 'label' ? ' ' : field === 'id' || field === 'anchorKey' ? 'bad ID' : 'unknown' }], context).length).toBeGreaterThan(0)
  })
  it('rejects render/runtime fields and cross-city prototype identities without throwing', () => {
    expect(validateHotspots([Object.create(listHotspots()[0])], context)).not.toEqual([])
    const withRenderer = { ...listHotspots()[0], renderer: {} }
    expect(validateHotspots([withRenderer], context)).not.toEqual([])
    expect(validateHotspots([{ ...listHotspots()[0], cityId: 'constructor' }], context)).not.toEqual([])
    expect(validateHotspots([{ ...listHotspots()[0], cityId: 'guangzhou' }], context)).not.toEqual([])
  })
  it('rejects repeated IDs, observations and per-landmark anchors', () => {
    const a = listHotspots()[0], b = listHotspots()[1]
    for (const duplicate of [a, { ...b, anchorKey: a.anchorKey }, { ...a, id: 'another-hotspot', anchorKey: 'another-anchor' }]) expect(() => createHotspotRegistry([a, duplicate], context)).toThrow()
  })
})

describe('CSS projection and surface depth', () => {
  it('uses CSS rect coordinates independent of DPR and rejects clipped/behind/nonfinite points', async () => {
    const { clipToCss } = await import('../src/hotspots/math')
    const rect = { left: 40, top: 20, width: 800, height: 600 }
    expect(clipToCss([0, 0, .2], rect, -10)).toEqual({ x: 440, y: 320 })
    expect(clipToCss([-1, 1, -1], rect, -1)).toEqual({ x: 40, y: 20 })
    for (const point of [[2, 0, 0], [0, 0, 2], [NaN, 0, 0], [0, Infinity, 0]]) expect(clipToCss(point, rect, -1)).toBeUndefined()
    expect(clipToCss([0, 0, 0], rect, 1)).toBeUndefined()
    expect(clipToCss([0, 0, 0], { ...rect, width: 0 }, -1)).toBeUndefined()
  })
  it('accepts only a matching real surface hit, not a nearer same-landmark face or an absent ray hit', async () => {
    const { surfaceVisible } = await import('../src/hotspots/math')
    expect(surfaceVisible(10, 10.001)).toBe(true)
    expect(surfaceVisible(10, 9.9)).toBe(false)
    expect(surfaceVisible(10, undefined)).toBe(false)
    expect(surfaceVisible(10, Infinity)).toBe(false)
  })
})

describe('snapshot and Reader target guards', () => {
  it('accepts only matching finite unique registered city markers', async () => {
    const { validSnapshot } = await import('../src/hotspots/snapshot')
    const marker = { hotspotId: 'temple-tier-hotspot', x: 40, y: 80 }, value = { cityId: 'beijing', instanceId: 'instance', markers: [marker] }
    expect(validSnapshot(value, 'beijing', 'instance')).toBe(true)
    expect(validSnapshot(value, 'beijing', 'old')).toBe(false)
    for (const markers of [[marker, marker], [{ ...marker, x: NaN }], [{ ...marker, hotspotId: 'constructor' }], [{ ...marker, hotspotId: 'canton-waist-hotspot' }]]) expect(validSnapshot({ ...value, markers }, 'beijing', 'instance')).toBe(false)
  })
  it('resolves all six approved targets by chapter/observation and keeps ordinary entry at zero', async () => {
    const { resolveGuideTarget } = await import('../src/app/guide/target')
    for (const record of listHotspots()) {
      const guide = getLandmarkGuide(record.landmarkId)!
      const target = resolveGuideTarget(guide, record)!
      expect(guide.chapters[target.index].observations.some((item) => item.id === record.observationId)).toBe(true)
      expect(resolveGuideTarget(guide)?.index).toBe(0)
      expect(resolveGuideTarget(guide, { chapterId: guide.chapters[1].id, observationId: guide.chapters[0].observations[0].id })).toBeUndefined()
      expect(resolveGuideTarget(guide, { chapterId: record.chapterId, observationId: 'constructor' })).toBeUndefined()
    }
  })
})

describe('deterministic readable label placement', () => {
  it('avoids another label and permanent UI without changing the anchor', async () => {
    const { placeLabel } = await import('../src/hotspots/layout')
    const first = placeLabel(400, 300, 1024, 768, [])!
    const second = placeLabel(400, 300, 1024, 768, [first])!
    expect(first).toEqual(placeLabel(400, 300, 1024, 768, []))
    expect(second.right).toBeLessThan(first.left)
    expect(placeLabel(400, 300, 1024, 768, [{ left: 0, top: 0, right: 1024, bottom: 768 }])).toBeUndefined()
    expect(placeLabel(-200, 0, 375, 667, [])).toBeUndefined()
  })
})
