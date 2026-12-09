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
