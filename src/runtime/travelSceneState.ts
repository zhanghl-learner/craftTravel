import { getCityDefinition } from '../cities'
import type { TravelSceneMode } from '../travel/sceneMode'

export type TravelMode = 'FAST_TRAVEL' | 'WALK'

export type SceneLocation =
  | { readonly type: 'WORLD_MAP' }
  | { readonly type: 'CITY_LOCAL'; readonly cityId: string }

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
      readonly travelMode: 'FAST_TRAVEL'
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
  if (state.status === 'TRANSITIONING' || state.location.type !== 'WORLD_MAP' || !canExecuteTravelIntent(intent)) return state
  return {
    status: 'TRANSITIONING',
    from: state.location,
    to: { type: 'CITY_LOCAL', cityId: intent.destinationCityId },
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

export function completeSceneTransition(state: TravelSceneState): TravelSceneState {
  return state.status === 'TRANSITIONING' ? { status: 'ACTIVE', location: state.to } : state
}

export function cancelSceneTransition(state: TravelSceneState): TravelSceneState {
  return state.status === 'TRANSITIONING' ? { status: 'ACTIVE', location: state.from } : state
}
