import { isStableAsciiId } from '../shared/stableId'
import type { GeographicCrs } from './types'
import { isSupportedGeographicCrs } from './validation'

export interface GeographyDatasetMetadata {
  readonly id: string
  readonly provider: string
  readonly sourceCrs: GeographicCrs
  readonly version?: string
  readonly retrievedAt?: string
  readonly licenseOrTerms: string
  readonly reviewNumber?: string
  readonly notes?: string
}

export function validateGeographyDatasetMetadata(
  metadata: GeographyDatasetMetadata,
): readonly string[] {
  const errors: string[] = []
  if (!isStableAsciiId(metadata.id)) errors.push('Dataset id must be a non-empty stable ASCII id')
  if (!metadata.provider.trim()) errors.push('Dataset provider must be non-empty')
  if (!isSupportedGeographicCrs(metadata.sourceCrs)) {
    errors.push('Dataset source CRS must be EPSG:4490 or EPSG:4326')
  }
  if (!metadata.licenseOrTerms.trim()) errors.push('Dataset license or terms must be non-empty')
  return errors
}
