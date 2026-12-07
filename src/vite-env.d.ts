/// <reference types="vite/client" />

interface CraftTravelStatusDetail {
  mode: 'IDLE' | 'WALKING' | 'ARRIVING' | 'EXPLORING'
  distance: number
  proximity: string
  hint: string
}

interface WindowEventMap {
  'crafttravel:status': CustomEvent<CraftTravelStatusDetail>
  'crafttravel:landmark': CustomEvent<{ id: string }>
  'crafttravel:close-card': CustomEvent<void>
}
