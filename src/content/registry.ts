import { cityDefinitions } from '../cities'
import { summerPalaceContent, templeOfHeavenContent } from './beijing'
import { cantonTowerContent } from './guangzhou'
import {
  validateLandmarkContent,
  type ContentValidationContext,
  type LandmarkContent,
} from './types'

export function validateLandmarkContentRegistry(
  contents: readonly LandmarkContent[],
  context: ContentValidationContext,
): readonly string[] {
  const errors: string[] = []
  const landmarkIds = new Set<string>()

  for (const content of contents) {
    errors.push(...validateLandmarkContent(content, context))
    if (landmarkIds.has(content.landmarkId)) {
      errors.push(`Landmark content ${content.landmarkId || '<empty>'} landmarkId must be unique within the registry`)
    }
    landmarkIds.add(content.landmarkId)
  }

  return errors
}

export function createLandmarkContentRegistry(
  contents: readonly LandmarkContent[],
  context: ContentValidationContext,
): Readonly<Record<string, LandmarkContent>> {
  const errors = validateLandmarkContentRegistry(contents, context)
  if (errors.length) throw new Error(`Invalid LandmarkContent registry: ${errors.join('; ')}`)
  return Object.freeze(Object.fromEntries(contents.map((content) => [content.landmarkId, content])))
}

const productionValidationContext: ContentValidationContext = {
  hasLandmark(cityId, landmarkId) {
    return cityDefinitions[cityId]?.landmarks.some((landmark) => landmark.id === landmarkId) === true
  },
}

const landmarkContentRegistry = createLandmarkContentRegistry(
  [templeOfHeavenContent, summerPalaceContent, cantonTowerContent],
  productionValidationContext,
)

export function getLandmarkContent(landmarkId: string): LandmarkContent | undefined {
  return landmarkContentRegistry[landmarkId]
}

export function listLandmarkContent(): readonly LandmarkContent[] {
  return Object.values(landmarkContentRegistry)
}

export type {
  ContentValidationContext,
  LandmarkContent,
  LandmarkContentDetail,
  LandmarkContentPostmark,
  LandmarkContentSection,
} from './types'
