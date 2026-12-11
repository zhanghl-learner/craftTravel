import { isStableAsciiId } from '../shared/stableId'
import type { JourneyPlan } from '../travel/journey'
import type { JourneyEncounter, JourneyRuntimeProgress } from './types'

export function validateJourneyEncounters(
  plan: JourneyPlan,
  encounters: readonly JourneyEncounter[],
): readonly string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const encounter of encounters) {
    const label = `Journey encounter ${encounter.id || '<empty>'}`
    if (!isStableAsciiId(encounter.id)) errors.push(`${label} id must be a stable ASCII id`)
    if (ids.has(encounter.id)) errors.push(`${label} id must be unique`)
    ids.add(encounter.id)
    if (!isStableAsciiId(encounter.nodeId)) errors.push(`${label} nodeId must be a stable ASCII id`)
    if (encounter.kind !== 'SCENIC') errors.push(`${label} kind must be SCENIC`)
    if (!Number.isInteger(encounter.segmentIndex) || encounter.segmentIndex < 0 || encounter.segmentIndex >= plan.segments.length) {
      errors.push(`${label} segmentIndex must reference a plan segment`)
    }
    if (!Number.isFinite(encounter.triggerProgress) || encounter.triggerProgress < 0 || encounter.triggerProgress > 1) {
      errors.push(`${label} triggerProgress must be finite and between zero and one`)
    }
  }
  return errors
}

export function assertValidJourneyEncounters(
  plan: JourneyPlan,
  encounters: readonly JourneyEncounter[],
): readonly JourneyEncounter[] {
  const errors = validateJourneyEncounters(plan, encounters)
  if (errors.length) throw new Error(`Invalid JourneyEncounter: ${errors.join('; ')}`)
  return encounters
}

export function revealJourneyEncounters(
  encounters: readonly JourneyEncounter[],
  progress: JourneyRuntimeProgress,
  revealedEncounterIds: readonly string[],
): readonly string[] {
  const revealed = new Set(revealedEncounterIds)
  for (const encounter of encounters) {
    const passed = progress.segmentIndex > encounter.segmentIndex
      || (progress.segmentIndex === encounter.segmentIndex && progress.segmentProgress >= encounter.triggerProgress)
    if (passed) revealed.add(encounter.id)
  }
  return encounters.filter(({ id }) => revealed.has(id)).map(({ id }) => id)
}
