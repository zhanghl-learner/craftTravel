import type { LandmarkDefinition } from '../types'
import type { LandmarkLifecycleState } from '../../landmarks/lifecycle'

interface HitNode {
  readonly parent: HitNode | null
  readonly userData: { readonly landmarkId?: unknown }
}

export function resolveLandmarkHitId(node: HitNode | null, knownIds: ReadonlySet<string>): string | undefined {
  for (let current = node; current; current = current.parent) {
    const id = current.userData.landmarkId
    if (typeof id === 'string' && knownIds.has(id)) return id
  }
  return undefined
}

export function canOpenLandmark(definition: LandmarkDefinition, lifecycle: LandmarkLifecycleState, distance: number): boolean {
  return lifecycle.landmarkId === definition.id
    && lifecycle.revealState === 'REVEALED'
    && Number.isFinite(distance)
    && distance < definition.interactionRadius
}
