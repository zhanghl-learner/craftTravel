import * as THREE from 'three'
import type { NationalMapPolygon } from '../geography/geometry'
import type { ProcessedProvinceDataset } from '../geography/processing'

export interface RenderablePolygonDescriptor {
  readonly outer: readonly (readonly [number, number])[]
  readonly holes: readonly (readonly (readonly [number, number])[])[]
}

export interface RenderableRegionDescriptor {
  readonly regionId: string
  readonly name: string
  readonly polygons: readonly RenderablePolygonDescriptor[]
}

function toTupleRing(
  ring: NationalMapPolygon['outer'],
  label: string,
): readonly (readonly [number, number])[] {
  if (ring.length < 4) throw new Error(`${label} must contain at least four closed points`)
  const tuples = ring.map(({ x, y }) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error(`${label} coordinates must be finite`)
    return [x, y] as const
  })
  const first = tuples[0]
  const last = tuples[tuples.length - 1]
  if (first[0] !== last[0] || first[1] !== last[1]) throw new Error(`${label} must be explicitly closed`)
  return tuples
}

export function createWorldMapDescriptors(
  dataset: ProcessedProvinceDataset,
): readonly RenderableRegionDescriptor[] {
  const regions = new Map(dataset.regions.map((region) => [region.id, region]))
  if (regions.size !== dataset.regions.length) throw new Error('Processed regions must have unique IDs')
  const seen = new Set<string>()
  const descriptors = dataset.geometries.map((entry) => {
    const region = regions.get(entry.regionId)
    if (!region) throw new Error(`Geometry ${entry.regionId} has no administrative region`)
    if (seen.has(entry.regionId)) throw new Error(`Geometry ${entry.regionId} must be unique`)
    seen.add(entry.regionId)
    if (entry.polygons.length === 0) throw new Error(`Region ${entry.regionId} must contain at least one polygon`)
    return {
      regionId: entry.regionId,
      name: region.name,
      polygons: entry.polygons.map((polygon, polygonIndex) => ({
        outer: toTupleRing(polygon.outer, `${entry.regionId} polygon ${polygonIndex} outer`),
        holes: polygon.holes.map((hole, holeIndex) => (
          toTupleRing(hole, `${entry.regionId} polygon ${polygonIndex} hole ${holeIndex}`)
        )),
      })),
    }
  })
  for (const regionId of regions.keys()) {
    if (!seen.has(regionId)) throw new Error(`Region ${regionId} has no geometry`)
  }
  return descriptors
}

function appendRing(path: THREE.Path, ring: readonly (readonly [number, number])[]) {
  const [first, ...rest] = ring.slice(0, -1)
  path.moveTo(first[0], first[1])
  rest.forEach(([x, y]) => path.lineTo(x, y))
  path.closePath()
}

export function createThreeShape(polygon: RenderablePolygonDescriptor): THREE.Shape {
  const shape = new THREE.Shape()
  appendRing(shape, polygon.outer)
  shape.holes = polygon.holes.map((hole) => {
    const path = new THREE.Path()
    appendRing(path, hole)
    return path
  })
  return shape
}
