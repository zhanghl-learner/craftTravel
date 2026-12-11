import type { TravelGraph } from '../travel/graph'
import { createJourneyPlan } from '../travel/journey'
import { findTravelRoute } from '../travel/routing'
import { assertValidJourneyEncounters } from './encounters'
import { assertValidJourneySceneLayout } from './progression'
import {
  SYNTHETIC_JOURNEY_ID,
  type JourneyEncounter,
  type JourneySceneLayout,
  type JourneySession,
} from './types'

// SYNTHETIC JOURNEY — NOT REAL CHINA ROUTING DATA OR REAL TRAVEL DISTANCE.
const graph: TravelGraph = {
  nodes: [
    { id: 'fixture-city-a-node', type: 'CITY', cityId: 'fixture-city-a' },
    { id: 'fixture-waypoint-1', type: 'WAYPOINT' },
    { id: 'fixture-scenic-1', type: 'SCENIC' },
    { id: 'fixture-city-b-node', type: 'CITY', cityId: 'fixture-city-b' },
  ],
  edges: [
    { id: 'fixture-edge-field', from: 'fixture-city-a-node', to: 'fixture-waypoint-1', distanceKm: 120, paperLength: 14, bidirectional: true },
    { id: 'fixture-edge-hills', from: 'fixture-waypoint-1', to: 'fixture-scenic-1', distanceKm: 160, paperLength: 18, bidirectional: true },
    { id: 'fixture-edge-folds', from: 'fixture-scenic-1', to: 'fixture-city-b-node', distanceKm: 140, paperLength: 16, bidirectional: true },
    { id: 'fixture-edge-direct', from: 'fixture-city-a-node', to: 'fixture-city-b-node', distanceKm: 560, paperLength: 24, bidirectional: true },
  ],
}

export const SYNTHETIC_JOURNEY_LAYOUT: JourneySceneLayout = {
  corridorWidth: 4.4,
  segments: [
    { segmentIndex: 0, points: [{ x: 0, z: 22 }, { x: 0.8, z: 17 }, { x: -0.6, z: 12 }, { x: 0, z: 8 }] },
    { segmentIndex: 1, points: [{ x: 0, z: 8 }, { x: 1, z: 2 }, { x: -1, z: -4 }, { x: 0, z: -10 }] },
    { segmentIndex: 2, points: [{ x: 0, z: -10 }, { x: -0.8, z: -15 }, { x: 0.7, z: -21 }, { x: 0, z: -26 }] },
  ],
}

export const SYNTHETIC_JOURNEY_ENCOUNTERS: readonly JourneyEncounter[] = [
  { id: 'fixture-scenic-reveal', nodeId: 'fixture-scenic-1', kind: 'SCENIC', segmentIndex: 1, triggerProgress: 0.55 },
]

export function createSyntheticJourneySession(): JourneySession {
  const context = { hasCity: (cityId: string) => cityId === 'fixture-city-a' || cityId === 'fixture-city-b' }
  const result = findTravelRoute(graph, 'fixture-city-a-node', 'fixture-city-b-node', context)
  if (result.status !== 'FOUND') throw new Error('Synthetic journey route must be reachable')
  const plan = createJourneyPlan(graph, result.route)
  assertValidJourneySceneLayout(plan, SYNTHETIC_JOURNEY_LAYOUT)
  assertValidJourneyEncounters(plan, SYNTHETIC_JOURNEY_ENCOUNTERS)
  return { journeyId: SYNTHETIC_JOURNEY_ID, plan }
}
