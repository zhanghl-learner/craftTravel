import { describe, expect, it } from 'vitest'
import {
  initialRegionInteractionState,
  reduceRegionInteraction,
  resolveRegionId,
} from '../src/world-map/interaction'

describe('world-map interaction state', () => {
  it('hovers and clears a region', () => {
    const hovered = reduceRegionInteraction(initialRegionInteractionState, {
      type: 'HOVER_REGION', regionId: 'fixture-north',
    })
    expect(hovered.hoveredRegionId).toBe('fixture-north')
    expect(reduceRegionInteraction(hovered, { type: 'CLEAR_HOVER' }).hoveredRegionId).toBeNull()
  })

  it('selecting another region replaces the previous selection', () => {
    const first = reduceRegionInteraction(initialRegionInteractionState, {
      type: 'SELECT_REGION', regionId: 'fixture-north',
    })
    const second = reduceRegionInteraction(first, {
      type: 'SELECT_REGION', regionId: 'fixture-south',
    })
    expect(second.selectedRegionId).toBe('fixture-south')
  })

  it('clears selection', () => {
    const selected = { ...initialRegionInteractionState, selectedRegionId: 'fixture-north' }
    expect(reduceRegionInteraction(selected, { type: 'CLEAR_SELECTION' }).selectedRegionId).toBeNull()
  })

  it('resolves a MultiPolygon child through its logical parent group', () => {
    const group = { userData: { regionId: 'fixture-south' }, parent: null }
    const polygonA = { userData: {}, parent: group }
    const polygonB = { userData: {}, parent: group }
    expect(resolveRegionId(polygonA)).toBe('fixture-south')
    expect(resolveRegionId(polygonB)).toBe('fixture-south')
  })

  it('prefers a child region ID when it is present', () => {
    const parent = { userData: { regionId: 'fixture-north' }, parent: null }
    const child = { userData: { regionId: 'fixture-south' }, parent }
    expect(resolveRegionId(child)).toBe('fixture-south')
  })

  it('returns null for non-region objects', () => {
    expect(resolveRegionId({ userData: {}, parent: null })).toBeNull()
  })
})
