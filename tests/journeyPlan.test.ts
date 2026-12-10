import { describe, expect, it } from 'vitest'
import { createJourneyPlan, validateJourneyProgress } from '../src/travel/journey'
import { findTravelRoute, type TravelRoute } from '../src/travel/routing'
import { syntheticTravelGraph, syntheticTravelGraphContext } from './fixtures/syntheticTravelGraph'

function route(from: string, to: string): TravelRoute {
  const result = findTravelRoute(syntheticTravelGraph, from, to, syntheticTravelGraphContext)
  if (result.status !== 'FOUND') throw new Error('Expected a synthetic route')
  return result.route
}

describe('journey planning', () => {
  it('converts a route into directed journey segments and recomputed totals', () => {
    const plan = createJourneyPlan(syntheticTravelGraph, route('fixture-city-a-node', 'fixture-city-b-node'))
    expect(plan.originNodeId).toBe('fixture-city-a-node')
    expect(plan.destinationNodeId).toBe('fixture-city-b-node')
    expect(plan.segments).toEqual([
      { edgeId: 'fixture-edge-a-waypoint', fromNodeId: 'fixture-city-a-node', toNodeId: 'fixture-waypoint-1', distanceKm: 140, paperLength: 14 },
      { edgeId: 'fixture-edge-waypoint-scenic', fromNodeId: 'fixture-waypoint-1', toNodeId: 'fixture-scenic-1', distanceKm: 120, paperLength: 18 },
      { edgeId: 'fixture-edge-scenic-b', fromNodeId: 'fixture-scenic-1', toNodeId: 'fixture-city-b-node', distanceKm: 140, paperLength: 16 },
    ])
    expect(plan.totalDistanceKm).toBe(400)
    expect(plan.totalPaperLength).toBe(48)
  })

  it('records actual reverse traversal for a bidirectional edge', () => {
    const plan = createJourneyPlan(syntheticTravelGraph, route('fixture-waypoint-1', 'fixture-city-a-node'))
    expect(plan.segments).toEqual([
      { edgeId: 'fixture-edge-a-waypoint', fromNodeId: 'fixture-waypoint-1', toNodeId: 'fixture-city-a-node', distanceKm: 140, paperLength: 14 },
    ])
  })

  it('creates an empty same-node journey', () => {
    expect(createJourneyPlan(syntheticTravelGraph, route('fixture-city-a-node', 'fixture-city-a-node'))).toEqual({
      originNodeId: 'fixture-city-a-node',
      destinationNodeId: 'fixture-city-a-node',
      segments: [],
      totalDistanceKm: 0,
      totalPaperLength: 0,
    })
  })

  it('keeps graph, route, and plan JSON serializable', () => {
    const travelRoute = route('fixture-city-a-node', 'fixture-city-b-node')
    const plan = createJourneyPlan(syntheticTravelGraph, travelRoute)
    expect(() => JSON.stringify({ graph: syntheticTravelGraph, route: travelRoute, plan })).not.toThrow()
  })

  it('does not mutate graph or route inputs', () => {
    const travelRoute = route('fixture-city-a-node', 'fixture-city-b-node')
    const graphBefore = structuredClone(syntheticTravelGraph)
    const routeBefore = structuredClone(travelRoute)
    createJourneyPlan(syntheticTravelGraph, travelRoute)
    expect(syntheticTravelGraph).toEqual(graphBefore)
    expect(travelRoute).toEqual(routeBefore)
  })

  it('rejects inconsistent node/edge relations and directed reverse traversal', () => {
    const wrongLength: TravelRoute = {
      nodeIds: ['fixture-city-a-node'], edgeIds: ['fixture-edge-a-waypoint'], totalDistanceKm: 140, totalPaperLength: 14,
    }
    expect(() => createJourneyPlan(syntheticTravelGraph, wrongLength)).toThrow(
      'nodeIds length must equal edgeIds length plus one',
    )

    const directedReverse: TravelRoute = {
      nodeIds: ['fixture-city-b-node', 'fixture-scenic-1'],
      edgeIds: ['fixture-edge-scenic-b'],
      totalDistanceKm: 140,
      totalPaperLength: 16,
    }
    expect(() => createJourneyPlan(syntheticTravelGraph, directedReverse)).toThrow(
      'edge fixture-edge-scenic-b cannot traverse fixture-city-b-node to fixture-scenic-1',
    )
  })

  it('rejects route totals that do not match graph segments', () => {
    const valid = route('fixture-waypoint-1', 'fixture-city-a-node')
    expect(() => createJourneyPlan(syntheticTravelGraph, { ...valid, totalDistanceKm: 999 })).toThrow(
      'route totals do not match its graph edges',
    )
  })

  it('validates JourneyProgress without implementing animation time', () => {
    const plan = createJourneyPlan(syntheticTravelGraph, route('fixture-city-a-node', 'fixture-city-b-node'))
    expect(validateJourneyProgress(plan, { segmentIndex: 1, segmentProgress: 0.5 })).toEqual([])
    expect(validateJourneyProgress(plan, { segmentIndex: 3, segmentProgress: Number.NaN })).toEqual([
      'Journey progress segmentIndex must reference a plan segment',
      'Journey progress segmentProgress must be finite and between zero and one',
    ])
    expect(validateJourneyProgress(plan, { segmentIndex: -1, segmentProgress: 1.1 })).toHaveLength(2)
  })
})
