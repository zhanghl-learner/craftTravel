import type { JourneyPlan } from '../travel/journey'
import type {
  JourneyPoint,
  JourneyRuntimeProgress,
  JourneySceneLayout,
  JourneySegmentLayout,
} from './types'

const EPSILON = 1e-9

export function measurePolyline(points: readonly JourneyPoint[]): number {
  let length = 0
  for (let index = 1; index < points.length; index += 1) {
    length += Math.hypot(points[index].x - points[index - 1].x, points[index].z - points[index - 1].z)
  }
  return length
}

export function validateJourneySceneLayout(
  plan: JourneyPlan,
  layout: JourneySceneLayout,
): readonly string[] {
  const errors: string[] = []
  if (!Number.isFinite(layout.corridorWidth) || layout.corridorWidth <= 0) {
    errors.push('Journey corridorWidth must be finite and greater than zero')
  }
  if (layout.segments.length !== plan.segments.length) {
    errors.push('Journey layout must contain exactly one layout for each plan segment')
  }

  const seen = new Set<number>()
  for (const segment of layout.segments) {
    const label = `Journey layout segment ${segment.segmentIndex}`
    if (!Number.isInteger(segment.segmentIndex) || segment.segmentIndex < 0 || segment.segmentIndex >= plan.segments.length) {
      errors.push(`${label} must reference a plan segment`)
      continue
    }
    if (seen.has(segment.segmentIndex)) errors.push(`${label} must be unique`)
    seen.add(segment.segmentIndex)
    if (segment.points.length < 2) errors.push(`${label} must contain at least two points`)
    if (segment.points.some(({ x, z }) => !Number.isFinite(x) || !Number.isFinite(z))) {
      errors.push(`${label} points must contain finite x and z values`)
      continue
    }
    const authoredLength = measurePolyline(segment.points)
    const paperLength = plan.segments[segment.segmentIndex].paperLength
    const ratio = authoredLength / paperLength
    if (!Number.isFinite(ratio) || ratio < 0.6 || ratio > 1.6) {
      errors.push(`${label} path length must remain comparable to segment paperLength`)
    }
  }
  for (let index = 0; index < plan.segments.length; index += 1) {
    if (!seen.has(index)) errors.push(`Journey layout is missing segment ${index}`)
  }
  return errors
}

export function assertValidJourneySceneLayout(plan: JourneyPlan, layout: JourneySceneLayout): JourneySceneLayout {
  const errors = validateJourneySceneLayout(plan, layout)
  if (errors.length) throw new Error(`Invalid JourneySceneLayout: ${errors.join('; ')}`)
  return layout
}

interface SegmentProjection {
  readonly segmentIndex: number
  readonly segmentProgress: number
  readonly distanceFromPath: number
  readonly pointOnPath: JourneyPoint
}

function projectOntoSegment(point: JourneyPoint, layout: JourneySegmentLayout): SegmentProjection {
  const totalLength = measurePolyline(layout.points)
  let traversed = 0
  let bestDistance = Number.POSITIVE_INFINITY
  let bestProgress = 0
  let bestPoint = layout.points[0]

  for (let index = 1; index < layout.points.length; index += 1) {
    const from = layout.points[index - 1]
    const to = layout.points[index]
    const dx = to.x - from.x
    const dz = to.z - from.z
    const edgeLengthSquared = dx * dx + dz * dz
    const edgeLength = Math.sqrt(edgeLengthSquared)
    const t = edgeLengthSquared <= EPSILON
      ? 0
      : Math.max(0, Math.min(1, ((point.x - from.x) * dx + (point.z - from.z) * dz) / edgeLengthSquared))
    const projected = { x: from.x + dx * t, z: from.z + dz * t }
    const distance = Math.hypot(point.x - projected.x, point.z - projected.z)
    if (distance < bestDistance - EPSILON) {
      bestDistance = distance
      bestPoint = projected
      bestProgress = totalLength <= EPSILON ? 0 : (traversed + edgeLength * t) / totalLength
    }
    traversed += edgeLength
  }

  return {
    segmentIndex: layout.segmentIndex,
    segmentProgress: Math.max(0, Math.min(1, bestProgress)),
    distanceFromPath: bestDistance,
    pointOnPath: bestPoint,
  }
}

export function resolveJourneyProgress(
  plan: JourneyPlan,
  layout: JourneySceneLayout,
  point: JourneyPoint,
): JourneyRuntimeProgress {
  const candidates = layout.segments.map((segment) => projectOntoSegment(point, segment))
  const nearest = candidates.reduce((best, candidate) => {
    if (candidate.distanceFromPath < best.distanceFromPath - EPSILON) return candidate
    if (Math.abs(candidate.distanceFromPath - best.distanceFromPath) <= EPSILON && candidate.segmentIndex < best.segmentIndex) return candidate
    return best
  })
  const completedPaperLength = plan.segments
    .slice(0, nearest.segmentIndex)
    .reduce((total, segment) => total + segment.paperLength, 0)
  const currentPaperLength = plan.segments[nearest.segmentIndex].paperLength
  const overallProgress = plan.totalPaperLength <= EPSILON
    ? 1
    : (completedPaperLength + currentPaperLength * nearest.segmentProgress) / plan.totalPaperLength
  return { ...nearest, overallProgress: Math.max(0, Math.min(1, overallProgress)) }
}

export function clampPointToJourneyCorridor(
  plan: JourneyPlan,
  layout: JourneySceneLayout,
  point: JourneyPoint,
): JourneyPoint {
  const progress = resolveJourneyProgress(plan, layout, point)
  const radius = layout.corridorWidth / 2
  if (progress.distanceFromPath <= radius) return { x: point.x, z: point.z }
  const dx = point.x - progress.pointOnPath.x
  const dz = point.z - progress.pointOnPath.z
  const distance = Math.hypot(dx, dz) || 1
  return {
    x: progress.pointOnPath.x + dx / distance * radius,
    z: progress.pointOnPath.z + dz / distance * radius,
  }
}

export function isJourneyComplete(progress: JourneyRuntimeProgress, threshold = 0.98): boolean {
  if (!Number.isFinite(threshold) || threshold < 0 || threshold > 1) {
    throw new Error('Journey completion threshold must be finite and between zero and one')
  }
  return progress.overallProgress >= threshold
}
