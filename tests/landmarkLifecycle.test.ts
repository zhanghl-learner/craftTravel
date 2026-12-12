import { describe, expect, it } from 'vitest'
import {
  createLandmarkLifecycle,
  reduceLandmarkLifecycle,
  type LandmarkLifecycleState,
} from '../src/landmarks/lifecycle'

const createTemple = (discovered = false) => createLandmarkLifecycle({
  landmarkId: 'temple-of-heaven',
  revealMechanism: 'historical-construction',
  discovered,
})

describe('landmark lifecycle', () => {
  it('starts a new landmark undiscovered and resting', () => {
    const state = createTemple()
    expect(state.discoveryState).toBe('UNDISCOVERED')
    expect(state.revealState).toBe('RESTING')
  })

  it('starts the first reveal when discovery is triggered', () => {
    const state = reduceLandmarkLifecycle(createTemple(), { type: 'DISCOVERY_TRIGGERED' })
    expect(state.discoveryState).toBe('UNDISCOVERED')
    expect(state.revealState).toBe('REVEALING')
  })

  it('marks discovery only after the reveal completes', () => {
    const revealing = reduceLandmarkLifecycle(createTemple(), { type: 'DISCOVERY_TRIGGERED' })
    const revealed = reduceLandmarkLifecycle(revealing, { type: 'REVEAL_COMPLETED' })
    expect(revealed.discoveryState).toBe('DISCOVERED')
    expect(revealed.revealState).toBe('REVEALED')
  })

  it('does not roll discovery back when presence changes', () => {
    const states = (['PRELOADED', 'UNLOADED', 'ACTIVE'] as const).reduce(
      (state, presenceState) => reduceLandmarkLifecycle(state, { type: 'PRESENCE_CHANGED', presenceState }),
      createTemple(true),
    )
    expect(states.discoveryState).toBe('DISCOVERED')
    expect(states.revealState).toBe('REVEALED')
  })

  it('restores persisted discovery directly to the revealed state', () => {
    const state = reduceLandmarkLifecycle(createTemple(), { type: 'RESTORE_DISCOVERED' })
    expect(state.discoveryState).toBe('DISCOVERED')
    expect(state.revealState).toBe('REVEALED')
  })

  it('ignores invalid and repeated completion events', () => {
    const resting = createTemple()
    expect(reduceLandmarkLifecycle(resting, { type: 'REVEAL_COMPLETED' })).toBe(resting)

    const revealed = reduceLandmarkLifecycle(
      reduceLandmarkLifecycle(
        reduceLandmarkLifecycle(resting, { type: 'DISCOVERY_TRIGGERED' }),
        { type: 'REVEAL_COMPLETED' },
      ),
      { type: 'REVEAL_COMPLETED' },
    )
    expect(revealed.discoveryState).toBe('DISCOVERED')
    expect(revealed.revealState).toBe('REVEALED')
  })

  it('preserves the Temple reveal mechanism identity', () => {
    const state: LandmarkLifecycleState = createTemple()
    expect(state.landmarkId).toBe('temple-of-heaven')
    expect(state.revealMechanism).toBe('historical-construction')
  })

  it('supports vertical assembly without adding mechanism-specific lifecycle states', () => {
    const resting = createLandmarkLifecycle({
      landmarkId: 'canton-tower',
      revealMechanism: 'vertical-assembly',
    })
    const revealing = reduceLandmarkLifecycle(resting, { type: 'DISCOVERY_TRIGGERED' })
    const revealed = reduceLandmarkLifecycle(revealing, { type: 'REVEAL_COMPLETED' })

    expect(revealing).toMatchObject({
      landmarkId: 'canton-tower',
      revealMechanism: 'vertical-assembly',
      discoveryState: 'UNDISCOVERED',
      revealState: 'REVEALING',
    })
    expect(revealed).toMatchObject({ discoveryState: 'DISCOVERED', revealState: 'REVEALED' })
  })
})
