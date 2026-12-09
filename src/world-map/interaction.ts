export interface RegionInteractionState {
  readonly hoveredRegionId: string | null
  readonly selectedRegionId: string | null
}

export type RegionInteractionAction =
  | { readonly type: 'HOVER_REGION'; readonly regionId: string }
  | { readonly type: 'CLEAR_HOVER' }
  | { readonly type: 'SELECT_REGION'; readonly regionId: string }
  | { readonly type: 'CLEAR_SELECTION' }

export const initialRegionInteractionState: RegionInteractionState = {
  hoveredRegionId: null,
  selectedRegionId: null,
}

export function reduceRegionInteraction(
  state: RegionInteractionState,
  action: RegionInteractionAction,
): RegionInteractionState {
  switch (action.type) {
    case 'HOVER_REGION':
      return state.hoveredRegionId === action.regionId ? state : { ...state, hoveredRegionId: action.regionId }
    case 'CLEAR_HOVER':
      return state.hoveredRegionId === null ? state : { ...state, hoveredRegionId: null }
    case 'SELECT_REGION':
      return state.selectedRegionId === action.regionId ? state : { ...state, selectedRegionId: action.regionId }
    case 'CLEAR_SELECTION':
      return state.selectedRegionId === null ? state : { ...state, selectedRegionId: null }
  }
}

interface RegionObjectLike {
  readonly userData?: { readonly regionId?: unknown }
  readonly parent?: RegionObjectLike | null
}

export function resolveRegionId(object: RegionObjectLike | null): string | null {
  for (let current = object; current; current = current.parent ?? null) {
    if (typeof current.userData?.regionId === 'string') return current.userData.regionId
  }
  return null
}
