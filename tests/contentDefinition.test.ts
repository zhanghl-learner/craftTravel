import { describe, expect, it } from 'vitest'
import { SUMMER_PALACE_ID, TEMPLE_OF_HEAVEN_ID } from '../src/cities/beijing/data'
import { CANTON_TOWER_ID } from '../src/cities/guangzhou/data'
import { summerPalaceContent, templeOfHeavenContent } from '../src/content/beijing'
import { cantonTowerContent } from '../src/content/guangzhou'
import {
  createLandmarkContentRegistry,
  getLandmarkContent,
  listLandmarkContent,
  validateLandmarkContentRegistry,
} from '../src/content/registry'
import { validateLandmarkContent, type ContentValidationContext, type LandmarkContent } from '../src/content/types'

const fixtureContext: ContentValidationContext = {
  hasLandmark: (cityId, landmarkId) => cityId === 'fixture-city' && landmarkId === 'fixture-landmark',
}

const fixtureContent: LandmarkContent = {
  cityId: 'fixture-city',
  landmarkId: 'fixture-landmark',
  title: 'Fixture Landmark',
  summary: 'Synthetic content used only to verify the generic content foundation.',
  sections: [{ id: 'fixture-history', heading: 'Fixture History', body: 'Synthetic plain-string body.' }],
}

describe('landmark content definition', () => {
  it('registers valid Temple content under its stable landmark id', () => {
    expect(getLandmarkContent(TEMPLE_OF_HEAVEN_ID)).toBe(templeOfHeavenContent)
    expect(listLandmarkContent()).toEqual([templeOfHeavenContent, summerPalaceContent, cantonTowerContent])
    expect(getLandmarkContent(SUMMER_PALACE_ID)).toBe(summerPalaceContent)
    expect(templeOfHeavenContent.sections.map(({ id }) => id)).toEqual([
      'architecture', 'timber-symbolism', 'history',
    ])
  })

  it('registers Canton Tower content for the same generic card contract', () => {
    expect(getLandmarkContent(CANTON_TOWER_ID)).toBe(cantonTowerContent)
    expect(cantonTowerContent.sections.map(({ id }) => id)).toEqual([
      'architecture', 'waterfront', 'papercraft-mechanism',
    ])
  })

  it('supports a synthetic content definition through an injected resolver', () => {
    expect(validateLandmarkContent(fixtureContent, fixtureContext)).toEqual([])
    expect(createLandmarkContentRegistry([fixtureContent], fixtureContext)['fixture-landmark']).toBe(fixtureContent)
  })

  it('returns undefined deterministically for unknown landmark content', () => {
    expect(getLandmarkContent('unknown-landmark')).toBeUndefined()
    expect(getLandmarkContent('unknown-landmark')).toBeUndefined()
  })

  it('rejects unstable or unresolved definition ids', () => {
    const invalid = { ...fixtureContent, cityId: 'Bad City', landmarkId: 'Missing Landmark' }
    expect(validateLandmarkContent(invalid, fixtureContext)).toEqual(expect.arrayContaining([
      'Landmark content Missing Landmark cityId must be a stable ASCII id',
      'Landmark content Missing Landmark landmarkId must be a stable ASCII id',
      'Landmark content Missing Landmark must resolve to a known LandmarkDefinition',
    ]))
  })

  it('rejects empty title and summary', () => {
    expect(validateLandmarkContent({ ...fixtureContent, title: ' ', summary: '' }, fixtureContext)).toEqual([
      'Landmark content fixture-landmark title must be non-empty',
      'Landmark content fixture-landmark summary must be non-empty',
    ])
  })

  it('rejects invalid, duplicate, or empty sections', () => {
    const invalid: LandmarkContent = {
      ...fixtureContent,
      sections: [
        { id: 'Bad Section', heading: '', body: ' ' },
        { id: 'Bad Section', heading: 'Duplicate', body: 'Body' },
      ],
    }
    expect(validateLandmarkContent(invalid, fixtureContext)).toEqual(expect.arrayContaining([
      'Landmark content fixture-landmark section Bad Section id must be a stable ASCII id',
      'Landmark content fixture-landmark section Bad Section id must be unique within its content',
      'Landmark content fixture-landmark section Bad Section heading must be non-empty',
      'Landmark content fixture-landmark section Bad Section body must be non-empty',
    ]))
  })

  it('rejects duplicate landmark content rather than silently overwriting it', () => {
    expect(validateLandmarkContentRegistry([fixtureContent, fixtureContent], fixtureContext)).toContain(
      'Landmark content fixture-landmark landmarkId must be unique within the registry',
    )
    expect(() => createLandmarkContentRegistry([fixtureContent, fixtureContent], fixtureContext)).toThrow(
      /landmarkId must be unique within the registry/,
    )
  })

  it('validates optional card details without introducing UI objects', () => {
    const invalid: LandmarkContent = {
      ...fixtureContent,
      postmark: { overline: '', label: ' ' },
      details: [{ id: 'Bad Detail', term: '', description: ' ' }],
      tips: [''],
    }
    expect(validateLandmarkContent(invalid, fixtureContext)).toEqual(expect.arrayContaining([
      'Landmark content fixture-landmark postmark overline must be non-empty',
      'Landmark content fixture-landmark postmark label must be non-empty',
      'Landmark content fixture-landmark detail Bad Detail id must be a stable ASCII id',
      'Landmark content fixture-landmark detail Bad Detail term must be non-empty',
      'Landmark content fixture-landmark detail Bad Detail description must be non-empty',
      'Landmark content fixture-landmark tip 0 must be non-empty',
    ]))
  })
})
