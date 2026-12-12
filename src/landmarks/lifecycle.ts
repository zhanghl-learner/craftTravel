export type LandmarkDiscoveryState = 'UNDISCOVERED' | 'DISCOVERED'

export type LandmarkPresenceState = 'UNLOADED' | 'PRELOADED' | 'ACTIVE'

export type LandmarkRevealState = 'RESTING' | 'REVEALING' | 'REVEALED'

export type LandmarkRevealMechanism =
  | 'historical-construction'
  | 'vertical-assembly'
  | 'popup-fold'
  | 'layered-unfold'

export interface LandmarkLifecycleState {
  readonly landmarkId: string
  readonly discoveryState: LandmarkDiscoveryState
  readonly presenceState: LandmarkPresenceState
  readonly revealState: LandmarkRevealState
  readonly revealMechanism: LandmarkRevealMechanism
}

export interface LandmarkLifecycleConfig {
  landmarkId: string
  revealMechanism: LandmarkRevealMechanism
  presenceState?: LandmarkPresenceState
  discovered?: boolean
}

export type LandmarkLifecycleEvent =
  | { type: 'PRESENCE_CHANGED'; presenceState: LandmarkPresenceState }
  | { type: 'DISCOVERY_TRIGGERED' }
  | { type: 'REVEAL_COMPLETED' }
  | { type: 'RESTORE_DISCOVERED' }

export function createLandmarkLifecycle({
  landmarkId,
  revealMechanism,
  presenceState = 'ACTIVE',
  discovered = false,
}: LandmarkLifecycleConfig): LandmarkLifecycleState {
  if (!landmarkId.trim()) throw new Error('Landmark lifecycle requires a stable landmarkId')

  return {
    landmarkId,
    discoveryState: discovered ? 'DISCOVERED' : 'UNDISCOVERED',
    presenceState,
    revealState: discovered ? 'REVEALED' : 'RESTING',
    revealMechanism,
  }
}

export function reduceLandmarkLifecycle(
  state: LandmarkLifecycleState,
  event: LandmarkLifecycleEvent,
): LandmarkLifecycleState {
  switch (event.type) {
    case 'PRESENCE_CHANGED':
      return event.presenceState === state.presenceState
        ? state
        : { ...state, presenceState: event.presenceState }

    case 'DISCOVERY_TRIGGERED':
      return state.discoveryState === 'UNDISCOVERED' && state.revealState === 'RESTING'
        ? { ...state, revealState: 'REVEALING' }
        : state

    case 'REVEAL_COMPLETED':
      return state.revealState === 'REVEALING'
        ? { ...state, discoveryState: 'DISCOVERED', revealState: 'REVEALED' }
        : state

    case 'RESTORE_DISCOVERED':
      return state.discoveryState === 'DISCOVERED' && state.revealState === 'REVEALED'
        ? state
        : { ...state, discoveryState: 'DISCOVERED', revealState: 'REVEALED' }
  }
}
