import { describe, expect, it } from 'vitest'
import {
  validateGeographyDatasetMetadata,
  type GeographyDatasetMetadata,
} from '../src/geography/metadata'
import type { AdministrativeRegion } from '../src/geography/types'
import { validateAdministrativeRegion } from '../src/geography/validation'

const fixtureMetadata: GeographyDatasetMetadata = {
  id: 'synthetic-projection-fixture',
  provider: 'test-fixture',
  sourceCrs: 'EPSG:4490',
  licenseOrTerms: 'Internal test fixture only',
  notes: 'NOT PRODUCTION GEOGRAPHY',
}

describe('geography dataset metadata', () => {
  it('accepts explicitly synthetic provenance metadata', () => {
    expect(validateGeographyDatasetMetadata(fixtureMetadata)).toEqual([])
    expect(fixtureMetadata.notes).toBe('NOT PRODUCTION GEOGRAPHY')
  })

  it('rejects missing provider and license terms', () => {
    expect(validateGeographyDatasetMetadata({
      ...fixtureMetadata,
      provider: '',
      licenseOrTerms: '',
    })).toEqual(expect.arrayContaining([
      'Dataset provider must be non-empty',
      'Dataset license or terms must be non-empty',
    ]))
  })

  it('rejects an unsupported source CRS', () => {
    expect(validateGeographyDatasetMetadata({
      ...fixtureMetadata,
      sourceCrs: 'UNKNOWN',
    } as unknown as GeographyDatasetMetadata)).toContain(
      'Dataset source CRS must be EPSG:4490 or EPSG:4326',
    )
  })
})

describe('administrative region vocabulary', () => {
  it('accepts a minimal province fixture without creating a production list', () => {
    const region: AdministrativeRegion = {
      id: 'fixture-province',
      name: 'Fixture Province',
      level: 'province',
      capitalCityId: 'fixture-capital',
    }
    expect(validateAdministrativeRegion(region)).toEqual([])
  })

  it('requires stable region and capital city ids', () => {
    const region = {
      id: 'Not Stable',
      name: 'Fixture Province',
      level: 'province',
      capitalCityId: 'also_not_stable',
    } as AdministrativeRegion
    expect(validateAdministrativeRegion(region)).toEqual(expect.arrayContaining([
      'Region id must be a non-empty stable ASCII id',
      'Capital city id must be a non-empty stable ASCII id',
    ]))
  })
})
