import { isStableAsciiId } from '../shared/stableId'

export type TravelNodeType = 'CITY' | 'WAYPOINT' | 'SCENIC'

export interface TravelNode {
  readonly id: string
  readonly type: TravelNodeType
  readonly cityId?: string
}

export interface TravelEdge {
  readonly id: string
  readonly from: string
  readonly to: string
  readonly distanceKm: number
  readonly paperLength: number
  readonly bidirectional: boolean
}

export interface TravelGraph {
  readonly nodes: readonly TravelNode[]
  readonly edges: readonly TravelEdge[]
}

export interface TravelGraphValidationContext {
  readonly hasCity: (cityId: string) => boolean
}

const TRAVEL_NODE_TYPES: readonly TravelNodeType[] = ['CITY', 'WAYPOINT', 'SCENIC']

export function validateTravelGraph(
  graph: TravelGraph,
  context: TravelGraphValidationContext,
): readonly string[] {
  const errors: string[] = []
  const nodeIds = new Set<string>()
  const edgeIds = new Set<string>()

  for (const node of graph.nodes) {
    const label = `Travel node ${node.id || '<empty>'}`
    if (!isStableAsciiId(node.id)) errors.push(`${label} id must be a stable ASCII id`)
    if (nodeIds.has(node.id)) errors.push(`${label} id must be unique`)
    nodeIds.add(node.id)

    if (!TRAVEL_NODE_TYPES.includes(node.type)) {
      errors.push(`${label} type must be CITY, WAYPOINT, or SCENIC`)
      continue
    }

    if (node.type === 'CITY') {
      if (!node.cityId) errors.push(`${label} must reference a cityId`)
      else {
        if (!isStableAsciiId(node.cityId)) errors.push(`${label} cityId must be a stable ASCII id`)
        if (!context.hasCity(node.cityId)) errors.push(`${label} cityId ${node.cityId} must resolve to a CityDefinition`)
      }
    } else if (node.cityId !== undefined) {
      errors.push(`${label} must not define cityId unless its type is CITY`)
    }
  }

  for (const edge of graph.edges) {
    const label = `Travel edge ${edge.id || '<empty>'}`
    if (!isStableAsciiId(edge.id)) errors.push(`${label} id must be a stable ASCII id`)
    if (edgeIds.has(edge.id)) errors.push(`${label} id must be unique`)
    edgeIds.add(edge.id)

    if (!nodeIds.has(edge.from)) errors.push(`${label} from node ${edge.from} must exist`)
    if (!nodeIds.has(edge.to)) errors.push(`${label} to node ${edge.to} must exist`)
    if (edge.from === edge.to) errors.push(`${label} must connect two different nodes`)
    if (!Number.isFinite(edge.distanceKm) || edge.distanceKm <= 0) {
      errors.push(`${label} distanceKm must be finite and greater than zero`)
    }
    if (!Number.isFinite(edge.paperLength) || edge.paperLength <= 0) {
      errors.push(`${label} paperLength must be finite and greater than zero`)
    }
    if (typeof edge.bidirectional !== 'boolean') errors.push(`${label} bidirectional must be boolean`)
  }

  return errors
}

export function assertValidTravelGraph(
  graph: TravelGraph,
  context: TravelGraphValidationContext,
): TravelGraph {
  const errors = validateTravelGraph(graph, context)
  if (errors.length) throw new Error(`Invalid TravelGraph: ${errors.join('; ')}`)
  return graph
}
