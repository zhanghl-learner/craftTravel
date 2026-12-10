import type { TravelEdge, TravelGraph } from './graph'
import type { TravelRoute } from './routing'

export interface JourneySegment {
  readonly edgeId: string
  readonly fromNodeId: string
  readonly toNodeId: string
  readonly distanceKm: number
  readonly paperLength: number
}

export interface JourneyPlan {
  readonly originNodeId: string
  readonly destinationNodeId: string
  readonly segments: readonly JourneySegment[]
  readonly totalDistanceKm: number
  readonly totalPaperLength: number
}

export interface JourneyProgress {
  readonly segmentIndex: number
  readonly segmentProgress: number
}

function resolveTraversal(edge: TravelEdge, fromNodeId: string, toNodeId: string): JourneySegment {
  const forward = edge.from === fromNodeId && edge.to === toNodeId
  const reverse = edge.bidirectional && edge.to === fromNodeId && edge.from === toNodeId
  if (!forward && !reverse) {
    throw new Error(`Invalid TravelRoute: edge ${edge.id} cannot traverse ${fromNodeId} to ${toNodeId}`)
  }
  return { edgeId: edge.id, fromNodeId, toNodeId, distanceKm: edge.distanceKm, paperLength: edge.paperLength }
}

export function createJourneyPlan(graph: TravelGraph, route: TravelRoute): JourneyPlan {
  if (route.nodeIds.length !== route.edgeIds.length + 1 || route.nodeIds.length === 0) {
    throw new Error('Invalid TravelRoute: nodeIds length must equal edgeIds length plus one')
  }

  const nodeIds = new Set(graph.nodes.map((node) => node.id))
  const edgesById = new Map(graph.edges.map((edge) => [edge.id, edge]))
  for (const nodeId of route.nodeIds) {
    if (!nodeIds.has(nodeId)) throw new Error(`Invalid TravelRoute: unknown node ${nodeId}`)
  }

  const segments = route.edgeIds.map((edgeId, index) => {
    const edge = edgesById.get(edgeId)
    if (!edge) throw new Error(`Invalid TravelRoute: unknown edge ${edgeId}`)
    return resolveTraversal(edge, route.nodeIds[index], route.nodeIds[index + 1])
  })
  const totalDistanceKm = segments.reduce((total, segment) => total + segment.distanceKm, 0)
  const totalPaperLength = segments.reduce((total, segment) => total + segment.paperLength, 0)

  if (route.totalDistanceKm !== totalDistanceKm || route.totalPaperLength !== totalPaperLength) {
    throw new Error('Invalid TravelRoute: route totals do not match its graph edges')
  }

  return {
    originNodeId: route.nodeIds[0],
    destinationNodeId: route.nodeIds[route.nodeIds.length - 1],
    segments,
    totalDistanceKm,
    totalPaperLength,
  }
}

export function validateJourneyProgress(plan: JourneyPlan, progress: JourneyProgress): readonly string[] {
  const errors: string[] = []
  if (!Number.isInteger(progress.segmentIndex) || progress.segmentIndex < 0 || progress.segmentIndex >= plan.segments.length) {
    errors.push('Journey progress segmentIndex must reference a plan segment')
  }
  if (!Number.isFinite(progress.segmentProgress) || progress.segmentProgress < 0 || progress.segmentProgress > 1) {
    errors.push('Journey progress segmentProgress must be finite and between zero and one')
  }
  return errors
}
