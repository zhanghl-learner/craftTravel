import { getCityDefinition } from '../cities'
import { isStableAsciiId } from '../shared/stableId'
import { BEIJING_CITY_ID } from '../cities/beijing/data'

export type TravelMode = 'FAST_TRAVEL' | 'WALK'

export type CityLocalLocation =
  | { readonly type: 'CITY_LOCAL'; readonly cityId: string; readonly runtime?: 'papercraft' }
  | { readonly type: 'CITY_LOCAL'; readonly cityId: typeof BEIJING_CITY_ID; readonly runtime: 'sandbox' }

export type SceneLocation =
  | { readonly type: 'TRAVEL_DESK' }
  | { readonly type: 'WORLD_MAP' }
  | CityLocalLocation
  | { readonly type: 'REGIONAL_JOURNEY'; readonly journeyId: string }

export interface TravelIntent {
  readonly mode: TravelMode
  readonly destinationCityId: string
  readonly runtime?: 'sandbox'
}

export function sameSceneLocation(a: SceneLocation, b: SceneLocation): boolean {
  if (a.type !== b.type) return false
  if (a.type === 'CITY_LOCAL' && b.type === 'CITY_LOCAL') return a.cityId === b.cityId && (a.runtime ?? 'papercraft') === (b.runtime ?? 'papercraft')
  if (a.type === 'REGIONAL_JOURNEY' && b.type === 'REGIONAL_JOURNEY') return a.journeyId === b.journeyId
  return true
}

export type TravelSceneState =
  | { readonly status: 'ACTIVE'; readonly location: SceneLocation }
  | {
      readonly status: 'TRANSITIONING'
      readonly from: SceneLocation
      readonly to: SceneLocation
      readonly travelMode: TravelMode
    }

export function initialTravelSceneState(mode: SceneLocation): TravelSceneState {
  return { status: 'ACTIVE', location: mode }
}

export function canExecuteTravelIntent(intent: TravelIntent): boolean {
  return intent.mode === 'FAST_TRAVEL' && getCityDefinition(intent.destinationCityId) !== undefined
    && (intent.runtime === undefined || (intent.runtime === 'sandbox' && intent.destinationCityId === BEIJING_CITY_ID))
}

export function requestTravel(
  state: TravelSceneState,
  intent: TravelIntent,
): TravelSceneState {
  if (state.status === 'TRANSITIONING' || !['WORLD_MAP', 'TRAVEL_DESK'].includes(state.location.type) || !canExecuteTravelIntent(intent)) return state
  return {
    status: 'TRANSITIONING',
    from: state.location,
    to: intent.runtime === 'sandbox'
      ? { type: 'CITY_LOCAL', cityId: BEIJING_CITY_ID, runtime: 'sandbox' }
      : { type: 'CITY_LOCAL', cityId: intent.destinationCityId },
    travelMode: 'FAST_TRAVEL',
  }
}

export function requestBeijingRuntime(state: TravelSceneState, runtime: 'papercraft' | 'sandbox'): TravelSceneState {
  if (state.status !== 'ACTIVE' || state.location.type !== 'CITY_LOCAL' || state.location.cityId !== BEIJING_CITY_ID) return state
  const to: CityLocalLocation = runtime === 'sandbox'
    ? { type: 'CITY_LOCAL', cityId: BEIJING_CITY_ID, runtime: 'sandbox' }
    : { type: 'CITY_LOCAL', cityId: BEIJING_CITY_ID }
  if (sameSceneLocation(state.location, to)) return state
  return { status: 'TRANSITIONING', from: state.location, to, travelMode: 'FAST_TRAVEL' }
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
