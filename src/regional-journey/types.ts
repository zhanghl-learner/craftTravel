import type { JourneyPlan } from '../travel/journey'

export const SYNTHETIC_JOURNEY_ID = 'synthetic-walk-demo'

export interface JourneySession {
  readonly journeyId: string
  readonly plan: JourneyPlan
}

export interface JourneyPoint {
  readonly x: number
  readonly z: number
}

export interface JourneySegmentLayout {
  readonly segmentIndex: number
  readonly points: readonly JourneyPoint[]
}

export interface JourneySceneLayout {
  readonly corridorWidth: number
  readonly segments: readonly JourneySegmentLayout[]
}

export type JourneyEncounterKind = 'SCENIC'

export interface JourneyEncounter {
  readonly id: string
  readonly nodeId: string
  readonly kind: JourneyEncounterKind
  readonly segmentIndex: number
  readonly triggerProgress: number
}

export interface JourneyRuntimeProgress {
  readonly segmentIndex: number
  readonly segmentProgress: number
  readonly overallProgress: number
  readonly distanceFromPath: number
  readonly pointOnPath: JourneyPoint
}
