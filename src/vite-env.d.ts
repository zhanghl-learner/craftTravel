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

interface CraftTravelJourneyProgressDetail {
  journeyId: string
  segmentIndex: number
  segmentProgress: number
  overallProgress: number
}

interface CraftTravelJourneyEncounterDetail {
  journeyId: string
  encounterId: string
  kind: 'SCENIC'
}

interface WindowEventMap {
  'crafttravel:status': CustomEvent<CraftTravelStatusDetail>
  'crafttravel:request-status': CustomEvent<void>
  'crafttravel:landmark': CustomEvent<{ id: string }>
  'crafttravel:close-card': CustomEvent<void>
  'crafttravel:region-select': CustomEvent<CraftTravelRegionSelectDetail>
  'crafttravel:journey-progress': CustomEvent<CraftTravelJourneyProgressDetail>
  'crafttravel:journey-encounter': CustomEvent<CraftTravelJourneyEncounterDetail>
  'crafttravel:journey-complete': CustomEvent<{ journeyId: string }>
}

interface CraftTravelSceneDebugSurface {
  readonly ready: boolean
  readonly sceneMode: 'WORLD_MAP' | 'CITY_LOCAL' | 'REGIONAL_JOURNEY'
  readonly sceneInstanceId: string
  readonly cityId?: string
  readonly landmarkId?: string
  readonly regionIds?: readonly string[]
  readonly selectedRegionId?: string | null
  readonly construction?: 'UNBUILT' | 'BUILDING' | 'BUILT'
  readonly assembly?: number
  readonly journeyId?: string
  readonly segmentIndex?: number
  readonly segmentProgress?: number
  readonly overallProgress?: number
  readonly revealedEncounterIds?: readonly string[]
}

interface Window {
  __craftTravel?: CraftTravelSceneDebugSurface
  __papercraft?: unknown
}

interface WindowEventMap {
  "crafttravel:hotspots": CustomEvent<import('./hotspots/snapshot').HotspotSnapshot>
  "crafttravel:request-hotspots": CustomEvent<void>
  "crafttravel:hotspots-gate": CustomEvent<{ readonly instanceId: string; readonly suppressed: boolean }>
}
