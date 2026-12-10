import { describe, expect, it } from 'vitest'
import { validateTravelGraph, type TravelGraph } from '../src/travel/graph'
import { syntheticTravelGraph, syntheticTravelGraphContext } from './fixtures/syntheticTravelGraph'

function withGraph(changes: Partial<TravelGraph>): TravelGraph {
  return { ...syntheticTravelGraph, ...changes }
}

describe('travel graph validation', () => {
  it('accepts the explicitly synthetic graph and injected fixture city resolver', () => {
    expect(validateTravelGraph(syntheticTravelGraph, syntheticTravelGraphContext)).toEqual([])
  })

  it('rejects duplicate and malformed node ids', () => {
    const graph = withGraph({
      nodes: [
        ...syntheticTravelGraph.nodes,
        { id: 'fixture-waypoint-1', type: 'WAYPOINT' },
        { id: 'Bad Node', type: 'SCENIC' },
      ],
    })
    expect(validateTravelGraph(graph, syntheticTravelGraphContext)).toEqual(expect.arrayContaining([
      'Travel node fixture-waypoint-1 id must be unique',
      'Travel node Bad Node id must be a stable ASCII id',
    ]))
  })

  it('rejects unknown node types at runtime', () => {
    const graph = withGraph({ nodes: [{ id: 'fixture-node', type: 'HOTEL' as 'CITY' }] })
    expect(validateTravelGraph(graph, syntheticTravelGraphContext)).toContain(
      'Travel node fixture-node type must be CITY, WAYPOINT, or SCENIC',
    )
  })

  it('requires CITY nodes to reference resolvable stable city ids', () => {
    const graph = withGraph({
      nodes: [
        { id: 'fixture-city-missing', type: 'CITY' },
        { id: 'fixture-city-invalid', type: 'CITY', cityId: 'Missing City' },
      ],
      edges: [],
    })
    expect(validateTravelGraph(graph, syntheticTravelGraphContext)).toEqual(expect.arrayContaining([
      'Travel node fixture-city-missing must reference a cityId',
      'Travel node fixture-city-invalid cityId must be a stable ASCII id',
      'Travel node fixture-city-invalid cityId Missing City must resolve to a CityDefinition',
    ]))
  })

  it('does not require city ids from WAYPOINT or SCENIC nodes and rejects misleading city refs', () => {
    const valid = withGraph({ nodes: [{ id: 'fixture-waypoint', type: 'WAYPOINT' }, { id: 'fixture-scenic', type: 'SCENIC' }], edges: [] })
    expect(validateTravelGraph(valid, syntheticTravelGraphContext)).toEqual([])

    const invalid = withGraph({ nodes: [{ id: 'fixture-waypoint', type: 'WAYPOINT', cityId: 'fixture-city-a' }], edges: [] })
    expect(validateTravelGraph(invalid, syntheticTravelGraphContext)).toContain(
      'Travel node fixture-waypoint must not define cityId unless its type is CITY',
    )
  })

  it('rejects duplicate and malformed edge ids', () => {
    const first = syntheticTravelGraph.edges[0]
    const graph = withGraph({ edges: [...syntheticTravelGraph.edges, { ...first }, { ...first, id: 'Bad Edge' }] })
    expect(validateTravelGraph(graph, syntheticTravelGraphContext)).toEqual(expect.arrayContaining([
      'Travel edge fixture-edge-a-waypoint id must be unique',
      'Travel edge Bad Edge id must be a stable ASCII id',
    ]))
  })

  it('rejects edges whose endpoints do not exist', () => {
    const edge = syntheticTravelGraph.edges[0]
    const graph = withGraph({ edges: [{ ...edge, from: 'missing-from', to: 'missing-to' }] })
    expect(validateTravelGraph(graph, syntheticTravelGraphContext)).toEqual(expect.arrayContaining([
      `Travel edge ${edge.id} from node missing-from must exist`,
      `Travel edge ${edge.id} to node missing-to must exist`,
    ]))
  })

  it('rejects self edges', () => {
    const edge = syntheticTravelGraph.edges[0]
    const graph = withGraph({ edges: [{ ...edge, to: edge.from }] })
    expect(validateTravelGraph(graph, syntheticTravelGraphContext)).toContain(
      `Travel edge ${edge.id} must connect two different nodes`,
    )
  })

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid distanceKm %s', (distanceKm) => {
    const edge = syntheticTravelGraph.edges[0]
    expect(validateTravelGraph(withGraph({ edges: [{ ...edge, distanceKm }] }), syntheticTravelGraphContext)).toContain(
      `Travel edge ${edge.id} distanceKm must be finite and greater than zero`,
    )
  })

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects invalid paperLength %s', (paperLength) => {
    const edge = syntheticTravelGraph.edges[0]
    expect(validateTravelGraph(withGraph({ edges: [{ ...edge, paperLength }] }), syntheticTravelGraphContext)).toContain(
      `Travel edge ${edge.id} paperLength must be finite and greater than zero`,
    )
  })

  it('requires bidirectional to be boolean', () => {
    const edge = syntheticTravelGraph.edges[0]
    const invalid = { ...edge, bidirectional: 'yes' as unknown as boolean }
    expect(validateTravelGraph(withGraph({ edges: [invalid] }), syntheticTravelGraphContext)).toContain(
      `Travel edge ${edge.id} bidirectional must be boolean`,
    )
  })
})
