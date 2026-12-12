import { describe, expect, it } from 'vitest'
import { beijingCity, SUMMER_PALACE_ID, TEMPLE_OF_HEAVEN_ID } from '../src/cities/beijing/data'
import { canOpenLandmark, resolveLandmarkHitId } from '../src/cities/beijing/landmarkInteraction'
import { createLandmarkLifecycle, reduceLandmarkLifecycle } from '../src/landmarks/lifecycle'

const temple = beijingCity.landmarks[0]
const summer = beijingCity.landmarks[1]
const ids = new Set([TEMPLE_OF_HEAVEN_ID, SUMMER_PALACE_ID])
const node = (landmarkId?: string) => ({ parent: null, userData: { landmarkId } })

describe('Beijing multi-landmark interaction', () => {
  it('resolves each landmark through object ancestry without treating the background as a landmark', () => {
    expect(resolveLandmarkHitId({ parent: node(TEMPLE_OF_HEAVEN_ID), userData: {} }, ids)).toBe(TEMPLE_OF_HEAVEN_ID)
    expect(resolveLandmarkHitId({ parent: node(SUMMER_PALACE_ID), userData: {} }, ids)).toBe(SUMMER_PALACE_ID)
    expect(resolveLandmarkHitId(node(), ids)).toBeUndefined()
    expect(resolveLandmarkHitId(node('unregistered'), ids)).toBeUndefined()
  })

  it('uses the hit landmark own reveal state and interaction radius', () => {
    const restingTemple = createLandmarkLifecycle({ landmarkId: TEMPLE_OF_HEAVEN_ID, revealMechanism: temple.revealMechanism })
    const revealedTemple = createLandmarkLifecycle({ landmarkId: TEMPLE_OF_HEAVEN_ID, revealMechanism: temple.revealMechanism, discovered: true })
    const revealedSummer = createLandmarkLifecycle({ landmarkId: SUMMER_PALACE_ID, revealMechanism: summer.revealMechanism, discovered: true })
    expect(canOpenLandmark(temple, restingTemple, 2)).toBe(false)
    expect(canOpenLandmark(temple, revealedTemple, 12)).toBe(true)
    expect(canOpenLandmark(summer, revealedSummer, 12)).toBe(false)
    expect(canOpenLandmark(summer, revealedSummer, 8)).toBe(true)
    expect(canOpenLandmark(temple, revealedSummer, 2)).toBe(false)
  })

  it('keeps both reveal orders and the first completed landmark independent', () => {
    for (const first of [temple, summer]) {
      const second = first === temple ? summer : temple
      let a = createLandmarkLifecycle({ landmarkId: first.id, revealMechanism: first.revealMechanism })
      let b = createLandmarkLifecycle({ landmarkId: second.id, revealMechanism: second.revealMechanism })
      a = reduceLandmarkLifecycle(a, { type: 'DISCOVERY_TRIGGERED' })
      a = reduceLandmarkLifecycle(a, { type: 'REVEAL_COMPLETED' })
      expect(a.revealState).toBe('REVEALED')
      expect(b.revealState).toBe('RESTING')
      b = reduceLandmarkLifecycle(b, { type: 'DISCOVERY_TRIGGERED' })
      expect(a.revealState).toBe('REVEALED')
      expect(b.revealState).toBe('REVEALING')
      b = reduceLandmarkLifecycle(b, { type: 'REVEAL_COMPLETED' })
      expect(b.revealState).toBe('REVEALED')
    }
  })
})
