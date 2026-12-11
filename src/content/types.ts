import { isStableAsciiId } from '../shared/stableId'

export interface LandmarkContentSection {
  readonly id: string
  readonly heading: string
  readonly body: string
}

export interface LandmarkContentDetail {
  readonly id: string
  readonly term: string
  readonly description: string
}

export interface LandmarkContentPostmark {
  readonly overline: string
  readonly label: string
}

export interface LandmarkContent {
  readonly cityId: string
  readonly landmarkId: string
  readonly title: string
  readonly summary: string
  readonly sections: readonly LandmarkContentSection[]
  readonly postmark?: LandmarkContentPostmark
  readonly details?: readonly LandmarkContentDetail[]
  readonly tips?: readonly string[]
}

export interface ContentValidationContext {
  hasLandmark(cityId: string, landmarkId: string): boolean
}

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0
}

function validateStableId(id: string, label: string, errors: string[]): void {
  if (!isStableAsciiId(id)) errors.push(`${label} must be a stable ASCII id`)
}

export function validateLandmarkContent(
  content: LandmarkContent,
  context: ContentValidationContext,
): readonly string[] {
  const errors: string[] = []
  const sectionIds = new Set<string>()
  const detailIds = new Set<string>()
  const label = `Landmark content ${content.landmarkId || '<empty>'}`

  validateStableId(content.cityId, `${label} cityId`, errors)
  validateStableId(content.landmarkId, `${label} landmarkId`, errors)
  if (!context.hasLandmark(content.cityId, content.landmarkId)) {
    errors.push(`${label} must resolve to a known LandmarkDefinition`)
  }
  if (!isNonEmpty(content.title)) errors.push(`${label} title must be non-empty`)
  if (!isNonEmpty(content.summary)) errors.push(`${label} summary must be non-empty`)

  for (const section of content.sections) {
    const sectionLabel = `${label} section ${section.id || '<empty>'}`
    validateStableId(section.id, `${sectionLabel} id`, errors)
    if (sectionIds.has(section.id)) errors.push(`${sectionLabel} id must be unique within its content`)
    sectionIds.add(section.id)
    if (!isNonEmpty(section.heading)) errors.push(`${sectionLabel} heading must be non-empty`)
    if (!isNonEmpty(section.body)) errors.push(`${sectionLabel} body must be non-empty`)
  }

  if (content.postmark) {
    if (!isNonEmpty(content.postmark.overline)) errors.push(`${label} postmark overline must be non-empty`)
    if (!isNonEmpty(content.postmark.label)) errors.push(`${label} postmark label must be non-empty`)
  }

  for (const detail of content.details ?? []) {
    const detailLabel = `${label} detail ${detail.id || '<empty>'}`
    validateStableId(detail.id, `${detailLabel} id`, errors)
    if (detailIds.has(detail.id)) errors.push(`${detailLabel} id must be unique within its content`)
    detailIds.add(detail.id)
    if (!isNonEmpty(detail.term)) errors.push(`${detailLabel} term must be non-empty`)
    if (!isNonEmpty(detail.description)) errors.push(`${detailLabel} description must be non-empty`)
  }

  for (const [index, tip] of (content.tips ?? []).entries()) {
    if (!isNonEmpty(tip)) errors.push(`${label} tip ${index} must be non-empty`)
  }

  return errors
}
