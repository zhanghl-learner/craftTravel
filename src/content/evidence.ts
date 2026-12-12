import { cityDefinitions } from '../cities'
import { isStableAsciiId } from '../shared/stableId'
import { getContentSource, isContentDate } from './sources'

export interface LandmarkContentEvidence {
  readonly landmarkId: string
  readonly sourceIds: readonly string[]
  readonly reviewedAt: string
}

export function validateLandmarkContentEvidence(evidence: LandmarkContentEvidence, hasLandmark: (id: string) => boolean, hasSource: (id: string) => boolean): readonly string[] {
  const errors: string[] = []
  if (!isStableAsciiId(evidence.landmarkId) || !hasLandmark(evidence.landmarkId)) errors.push('landmarkId must resolve to a registered landmark')
  if (!isContentDate(evidence.reviewedAt)) errors.push('reviewedAt must be YYYY-MM-DD')
  if (!evidence.sourceIds.length) errors.push('sourceIds must not be empty')
  const ids = new Set<string>()
  for (const id of evidence.sourceIds) {
    if (!isStableAsciiId(id) || !hasSource(id)) errors.push(`unknown source: ${id}`)
    if (ids.has(id)) errors.push(`duplicate evidence source: ${id}`)
    ids.add(id)
  }
  return errors
}

export function validateLandmarkEvidenceRegistry(records: readonly LandmarkContentEvidence[], hasLandmark: (id: string) => boolean, hasSource: (id: string) => boolean): readonly string[] {
  const errors: string[] = []
  const ids = new Set<string>()
  for (const record of records) {
    errors.push(...validateLandmarkContentEvidence(record, hasLandmark, hasSource))
    if (ids.has(record.landmarkId)) errors.push(`duplicate landmark evidence: ${record.landmarkId}`)
    ids.add(record.landmarkId)
  }
  return errors
}

const evidenceRecords: readonly LandmarkContentEvidence[] = [
  { landmarkId: 'temple-of-heaven', sourceIds: ['temple-beijing-parks', 'temple-unesco'], reviewedAt: '2026-12-12' },
  { landmarkId: 'summer-palace', sourceIds: ['summer-beijing-parks'], reviewedAt: '2026-12-12' },
  { landmarkId: 'canton-tower', sourceIds: ['canton-guangzhou-culture'], reviewedAt: '2026-12-12' },
]

const hasLandmark = (id: string) => Object.values(cityDefinitions).some((city) => city.landmarks.some((landmark) => landmark.id === id))
const errors = validateLandmarkEvidenceRegistry(evidenceRecords, hasLandmark, (id) => getContentSource(id) !== undefined)
if (errors.length) throw new Error(`Invalid landmark evidence: ${errors.join('; ')}`)
const evidenceRegistry: Readonly<Record<string, LandmarkContentEvidence>> = Object.freeze(Object.fromEntries(evidenceRecords.map((record) => [record.landmarkId, record])))

export function getLandmarkContentEvidence(landmarkId: string): LandmarkContentEvidence | undefined { return evidenceRegistry[landmarkId] }
export function listLandmarkContentEvidence(): readonly LandmarkContentEvidence[] { return evidenceRecords }
