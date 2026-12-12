import { getCityDefinition } from '../cities'
import { isStableAsciiId } from '../shared/stableId'
import type { TravelSceneMode } from '../travel/sceneMode'

export type TravelMode = 'FAST_TRAVEL' | 'WALK'

export type SceneLocation =
  | { readonly type: 'TRAVEL_DESK' }
  | { readonly type: 'WORLD_MAP' }
  | { readonly type: 'CITY_LOCAL'; readonly cityId: string }
  | { readonly type: 'REGIONAL_JOURNEY'; readonly journeyId: string }

export interface TravelIntent {
  readonly mode: TravelMode
  readonly destinationCityId: string
}

export type TravelSceneState =
  | { readonly status: 'ACTIVE'; readonly location: SceneLocation }
  | {
      readonly status: 'TRANSITIONING'
      readonly from: SceneLocation
      readonly to: SceneLocation
      readonly travelMode: TravelMode
    }

export function initialTravelSceneState(mode: TravelSceneMode): TravelSceneState {
  return { status: 'ACTIVE', location: mode }
}

export function canExecuteTravelIntent(intent: TravelIntent): boolean {
  return intent.mode === 'FAST_TRAVEL' && getCityDefinition(intent.destinationCityId) !== undefined
}

export function requestTravel(
  state: TravelSceneState,
  intent: TravelIntent,
): TravelSceneState {
  if (state.status === 'TRANSITIONING' || !['WORLD_MAP', 'TRAVEL_DESK'].includes(state.location.type) || !canExecuteTravelIntent(intent)) return state
  return {
    status: 'TRANSITIONING',
    from: state.location,
    to: { type: 'CITY_LOCAL', cityId: intent.destinationCityId },
    travelMode: 'FAST_TRAVEL',
  }
}

export function requestTravelDeskReturn(state: TravelSceneState): TravelSceneState {
  if (state.status === 'TRANSITIONING' || state.location.type !== 'CITY_LOCAL') return state
  return {
    status: 'TRANSITIONING',
    from: state.location,
    to: { type: 'TRAVEL_DESK' },
    travelMode: 'FAST_TRAVEL',
  }
}

export function requestWorldMapReturn(state: TravelSceneState): TravelSceneState {
  if (state.status === 'TRANSITIONING' || state.location.type !== 'CITY_LOCAL') return state
  return {
    status: 'TRANSITIONING',
    from: state.location,
    to: { type: 'WORLD_MAP' },
    travelMode: 'FAST_TRAVEL',
  }
}

export function requestSyntheticJourney(
  state: TravelSceneState,
  journeyId: string,
): TravelSceneState {
  if (
    state.status === 'TRANSITIONING'
    || state.location.type !== 'WORLD_MAP'
    || !isStableAsciiId(journeyId)
  ) return state
  return {
    status: 'TRANSITIONING',
    from: state.location,
    to: { type: 'REGIONAL_JOURNEY', journeyId },
    travelMode: 'WALK',
  }
}

export function requestJourneyReturn(state: TravelSceneState): TravelSceneState {
  if (state.status === 'TRANSITIONING' || state.location.type !== 'REGIONAL_JOURNEY') return state
  return {
    status: 'TRANSITIONING',
    from: state.location,
    to: { type: 'WORLD_MAP' },
    travelMode: 'WALK',
  }
}

export function completeSceneTransition(state: TravelSceneState): TravelSceneState {
  return state.status === 'TRANSITIONING' ? { status: 'ACTIVE', location: state.to } : state
}

export function cancelSceneTransition(state: TravelSceneState): TravelSceneState {
  return state.status === 'TRANSITIONING' ? { status: 'ACTIVE', location: state.from } : state
}
