import type { TravelGraph, TravelGraphValidationContext } from '../../src/travel/graph'

// SYNTHETIC TRAVEL GRAPH — NOT REAL CHINA ROUTING DATA OR REAL TRAVEL DISTANCE.
export const syntheticTravelGraph: TravelGraph = {
  nodes: [
    { id: 'fixture-city-a-node', type: 'CITY', cityId: 'fixture-city-a' },
    { id: 'fixture-waypoint-1', type: 'WAYPOINT' },
    { id: 'fixture-scenic-1', type: 'SCENIC' },
    { id: 'fixture-city-b-node', type: 'CITY', cityId: 'fixture-city-b' },
    { id: 'fixture-isolated-node', type: 'CITY', cityId: 'fixture-isolated' },
  ],
  edges: [
    {
      id: 'fixture-edge-a-waypoint', from: 'fixture-city-a-node', to: 'fixture-waypoint-1',
      distanceKm: 140, paperLength: 14, bidirectional: true,
    },
    {
      id: 'fixture-edge-waypoint-scenic', from: 'fixture-waypoint-1', to: 'fixture-scenic-1',
      distanceKm: 120, paperLength: 18, bidirectional: true,
    },
    {
      id: 'fixture-edge-scenic-b', from: 'fixture-scenic-1', to: 'fixture-city-b-node',
      distanceKm: 140, paperLength: 16, bidirectional: false,
    },
    {
      id: 'fixture-edge-a-b-direct', from: 'fixture-city-a-node', to: 'fixture-city-b-node',
      distanceKm: 500, paperLength: 10, bidirectional: true,
    },
    {
      id: 'fixture-edge-scenic-a-cycle', from: 'fixture-scenic-1', to: 'fixture-city-a-node',
      distanceKm: 300, paperLength: 22, bidirectional: true,
    },
  ],
}

const fixtureCityIds = new Set(['fixture-city-a', 'fixture-city-b', 'fixture-isolated'])

export const syntheticTravelGraphContext: TravelGraphValidationContext = {
  hasCity: (cityId) => fixtureCityIds.has(cityId),
}
