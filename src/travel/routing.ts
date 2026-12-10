import {
  assertValidTravelGraph,
  type TravelEdge,
  type TravelGraph,
  type TravelGraphValidationContext,
} from './graph'

export interface TravelRoute {
  readonly nodeIds: readonly string[]
  readonly edgeIds: readonly string[]
  readonly totalDistanceKm: number
  readonly totalPaperLength: number
}

export type TravelRouteResult =
  | { readonly status: 'FOUND'; readonly route: TravelRoute }
  | { readonly status: 'NO_ROUTE' }

interface Traversal {
  readonly edge: TravelEdge
  readonly fromNodeId: string
  readonly toNodeId: string
}

interface RouteCandidate {
  readonly distanceKm: number
  readonly paperLength: number
  readonly nodeIds: readonly string[]
  readonly edgeIds: readonly string[]
  readonly signature: string
}

function compareCandidates(a: RouteCandidate, b: RouteCandidate): number {
  if (a.distanceKm !== b.distanceKm) return a.distanceKm - b.distanceKm
  return a.signature < b.signature ? -1 : a.signature > b.signature ? 1 : 0
}

function compareStableIds(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

function buildAdjacency(graph: TravelGraph): ReadonlyMap<string, readonly Traversal[]> {
  const adjacency = new Map<string, Traversal[]>()
  for (const node of graph.nodes) adjacency.set(node.id, [])

  for (const edge of graph.edges) {
    adjacency.get(edge.from)?.push({ edge, fromNodeId: edge.from, toNodeId: edge.to })
    if (edge.bidirectional) {
      adjacency.get(edge.to)?.push({ edge, fromNodeId: edge.to, toNodeId: edge.from })
    }
  }

  for (const traversals of adjacency.values()) {
    traversals.sort((a, b) => compareStableIds(a.edge.id, b.edge.id) || compareStableIds(a.toNodeId, b.toNodeId))
  }
  return adjacency
}

/** P6 routing cost is distanceKm only. paperLength is journey representation metadata. */
export function findTravelRoute(
  graph: TravelGraph,
  fromNodeId: string,
  toNodeId: string,
  context: TravelGraphValidationContext,
): TravelRouteResult {
  assertValidTravelGraph(graph, context)
  const nodeIds = new Set(graph.nodes.map((node) => node.id))
  if (!nodeIds.has(fromNodeId)) throw new Error(`Unknown TravelGraph origin node: ${fromNodeId}`)
  if (!nodeIds.has(toNodeId)) throw new Error(`Unknown TravelGraph destination node: ${toNodeId}`)

  if (fromNodeId === toNodeId) {
    return {
      status: 'FOUND',
      route: { nodeIds: [fromNodeId], edgeIds: [], totalDistanceKm: 0, totalPaperLength: 0 },
    }
  }

  const adjacency = buildAdjacency(graph)
  const candidates = new Map<string, RouteCandidate>()
  const visited = new Set<string>()
  candidates.set(fromNodeId, {
    distanceKm: 0,
    paperLength: 0,
    nodeIds: [fromNodeId],
    edgeIds: [],
    signature: '',
  })

  while (visited.size < graph.nodes.length) {
    const current = [...candidates.entries()]
      .filter(([nodeId]) => !visited.has(nodeId))
      .sort(([nodeA, candidateA], [nodeB, candidateB]) => (
        compareCandidates(candidateA, candidateB) || compareStableIds(nodeA, nodeB)
      ))[0]

    if (!current) break
    const [currentNodeId, currentCandidate] = current
    if (currentNodeId === toNodeId) break
    visited.add(currentNodeId)

    for (const traversal of adjacency.get(currentNodeId) ?? []) {
      if (visited.has(traversal.toNodeId)) continue
      const edgeIds = [...currentCandidate.edgeIds, traversal.edge.id]
      const nextCandidate: RouteCandidate = {
        distanceKm: currentCandidate.distanceKm + traversal.edge.distanceKm,
        paperLength: currentCandidate.paperLength + traversal.edge.paperLength,
        nodeIds: [...currentCandidate.nodeIds, traversal.toNodeId],
        edgeIds,
        signature: edgeIds.join('\u0000'),
      }
      const existing = candidates.get(traversal.toNodeId)
      if (!existing || compareCandidates(nextCandidate, existing) < 0) {
        candidates.set(traversal.toNodeId, nextCandidate)
      }
    }
  }

  const route = candidates.get(toNodeId)
  if (!route) return { status: 'NO_ROUTE' }
  return {
    status: 'FOUND',
    route: {
      nodeIds: route.nodeIds,
      edgeIds: route.edgeIds,
      totalDistanceKm: route.distanceKm,
      totalPaperLength: route.paperLength,
    },
  }
}
