import { describe, expect, it } from 'vitest'
import type { TravelGraph, TravelGraphValidationContext } from '../src/travel/graph'
import { findTravelRoute, type TravelRoute } from '../src/travel/routing'
import { syntheticTravelGraph, syntheticTravelGraphContext } from './fixtures/syntheticTravelGraph'

const noCities: TravelGraphValidationContext = { hasCity: () => false }

function foundRoute(graph: TravelGraph, from: string, to: string, context = noCities): TravelRoute {
  const result = findTravelRoute(graph, from, to, context)
  expect(result.status).toBe('FOUND')
  if (result.status !== 'FOUND') throw new Error('Expected a route')
  return result.route
}

describe('travel route search', () => {
  it('finds a simple direct route', () => {
    const graph: TravelGraph = {
      nodes: [{ id: 'node-a', type: 'WAYPOINT' }, { id: 'node-b', type: 'SCENIC' }],
      edges: [{ id: 'edge-a-b', from: 'node-a', to: 'node-b', distanceKm: 12, paperLength: 3, bidirectional: false }],
    }
    expect(foundRoute(graph, 'node-a', 'node-b')).toEqual({
      nodeIds: ['node-a', 'node-b'], edgeIds: ['edge-a-b'], totalDistanceKm: 12, totalPaperLength: 3,
    })
  })

  it('uses Dijkstra to choose the shorter multi-edge route in a cyclic graph', () => {
    const route = foundRoute(
      syntheticTravelGraph,
      'fixture-city-a-node',
      'fixture-city-b-node',
      syntheticTravelGraphContext,
    )
    expect(route).toEqual({
      nodeIds: ['fixture-city-a-node', 'fixture-waypoint-1', 'fixture-scenic-1', 'fixture-city-b-node'],
      edgeIds: ['fixture-edge-a-waypoint', 'fixture-edge-waypoint-scenic', 'fixture-edge-scenic-b'],
      totalDistanceKm: 400,
      totalPaperLength: 48,
    })
  })

  it('returns NO_ROUTE for a valid disconnected destination without FAST_TRAVEL fallback', () => {
    expect(findTravelRoute(
      syntheticTravelGraph,
      'fixture-city-a-node',
      'fixture-isolated-node',
      syntheticTravelGraphContext,
    )).toEqual({ status: 'NO_ROUTE' })
  })

  it('supports reverse traversal of bidirectional edges using the original edge id', () => {
    const route = foundRoute(
      syntheticTravelGraph,
      'fixture-waypoint-1',
      'fixture-city-a-node',
      syntheticTravelGraphContext,
    )
    expect(route.nodeIds).toEqual(['fixture-waypoint-1', 'fixture-city-a-node'])
    expect(route.edgeIds).toEqual(['fixture-edge-a-waypoint'])
  })

  it('blocks reverse traversal of a directed edge', () => {
    const graph: TravelGraph = {
      nodes: [{ id: 'node-a', type: 'WAYPOINT' }, { id: 'node-b', type: 'SCENIC' }],
      edges: [{ id: 'edge-a-b', from: 'node-a', to: 'node-b', distanceKm: 10, paperLength: 2, bidirectional: false }],
    }
    expect(findTravelRoute(graph, 'node-b', 'node-a', noCities)).toEqual({ status: 'NO_ROUTE' })
  })

  it('chooses the lower-distance parallel edge', () => {
    const graph: TravelGraph = {
      nodes: [{ id: 'node-a', type: 'WAYPOINT' }, { id: 'node-b', type: 'SCENIC' }],
      edges: [
        { id: 'edge-long', from: 'node-a', to: 'node-b', distanceKm: 300, paperLength: 10, bidirectional: true },
        { id: 'edge-short', from: 'node-a', to: 'node-b', distanceKm: 220, paperLength: 30, bidirectional: true },
      ],
    }
    expect(foundRoute(graph, 'node-a', 'node-b').edgeIds).toEqual(['edge-short'])
  })

  it('returns a zero-length FOUND route when origin equals destination', () => {
    expect(foundRoute(syntheticTravelGraph, 'fixture-city-a-node', 'fixture-city-a-node', syntheticTravelGraphContext)).toEqual({
      nodeIds: ['fixture-city-a-node'], edgeIds: [], totalDistanceKm: 0, totalPaperLength: 0,
    })
  })

  it('uses lexical edge-path tie-breaking for deterministic equal-cost routes', () => {
    const graph: TravelGraph = {
      nodes: [
        { id: 'node-a', type: 'WAYPOINT' },
        { id: 'node-left', type: 'WAYPOINT' },
        { id: 'node-right', type: 'WAYPOINT' },
        { id: 'node-b', type: 'SCENIC' },
      ],
      edges: [
        { id: 'zeta-a-right', from: 'node-a', to: 'node-right', distanceKm: 5, paperLength: 1, bidirectional: false },
        { id: 'zeta-right-b', from: 'node-right', to: 'node-b', distanceKm: 5, paperLength: 1, bidirectional: false },
        { id: 'alpha-a-left', from: 'node-a', to: 'node-left', distanceKm: 5, paperLength: 4, bidirectional: false },
        { id: 'alpha-left-b', from: 'node-left', to: 'node-b', distanceKm: 5, paperLength: 4, bidirectional: false },
      ],
    }
    const first = foundRoute(graph, 'node-a', 'node-b')
    expect(first.edgeIds).toEqual(['alpha-a-left', 'alpha-left-b'])
    for (let index = 0; index < 10; index += 1) expect(foundRoute(graph, 'node-a', 'node-b')).toEqual(first)
  })

  it('uses distanceKm rather than paperLength as route cost', () => {
    const graph: TravelGraph = {
      nodes: [{ id: 'node-a', type: 'WAYPOINT' }, { id: 'node-mid', type: 'WAYPOINT' }, { id: 'node-b', type: 'SCENIC' }],
      edges: [
        { id: 'edge-short-real', from: 'node-a', to: 'node-b', distanceKm: 300, paperLength: 80, bidirectional: false },
        { id: 'edge-long-real-a', from: 'node-a', to: 'node-mid', distanceKm: 175, paperLength: 10, bidirectional: false },
        { id: 'edge-long-real-b', from: 'node-mid', to: 'node-b', distanceKm: 175, paperLength: 10, bidirectional: false },
      ],
    }
    const route = foundRoute(graph, 'node-a', 'node-b')
    expect(route.edgeIds).toEqual(['edge-short-real'])
    expect(route.totalPaperLength).toBe(80)
  })

  it('does not mutate the input graph', () => {
    const before = structuredClone(syntheticTravelGraph)
    findTravelRoute(syntheticTravelGraph, 'fixture-city-a-node', 'fixture-city-b-node', syntheticTravelGraphContext)
    expect(syntheticTravelGraph).toEqual(before)
  })

  it('throws for invalid graphs and unknown request nodes', () => {
    const invalid: TravelGraph = { nodes: [{ id: 'Bad Node', type: 'WAYPOINT' }], edges: [] }
    expect(() => findTravelRoute(invalid, 'Bad Node', 'Bad Node', noCities)).toThrow('Invalid TravelGraph')
    expect(() => findTravelRoute(syntheticTravelGraph, 'missing-node', 'fixture-city-b-node', syntheticTravelGraphContext)).toThrow(
      'Unknown TravelGraph origin node: missing-node',
    )
  })
})
