/// <reference types="vite/client" />

interface CraftTravelStatusDetail {
  mode: 'IDLE' | 'WALKING' | 'ARRIVING' | 'EXPLORING'
  distance: number
  proximity: string
  hint: string
}

interface CraftTravelRegionSelectDetail {
  regionId: string | null
  name: string | null
}

interface WindowEventMap {
  'crafttravel:status': CustomEvent<CraftTravelStatusDetail>
  'crafttravel:landmark': CustomEvent<{ id: string }>
  'crafttravel:close-card': CustomEvent<void>
  'crafttravel:region-select': CustomEvent<CraftTravelRegionSelectDetail>
}

interface CraftTravelSceneDebugSurface {
  readonly ready: boolean
  readonly sceneMode: 'WORLD_MAP' | 'CITY_LOCAL'
  readonly sceneInstanceId: string
  readonly cityId?: string
  readonly landmarkId?: string
  readonly regionIds?: readonly string[]
  readonly selectedRegionId?: string | null
  readonly construction?: 'UNBUILT' | 'BUILDING' | 'BUILT'
}

interface Window {
  __craftTravel?: CraftTravelSceneDebugSurface
  __papercraft?: unknown
}
