import { describe, expect, it } from 'vitest'
import { getLandmarkContentEvidence, listLandmarkContentEvidence, validateLandmarkContentEvidence, validateLandmarkEvidenceRegistry } from '../src/content/evidence'
import { getContentSource, listContentSources, validateContentSource, validateContentSources, type ContentSourceRecord } from '../src/content/sources'
import { listLandmarkContent } from '../src/content/registry'

const fixture: ContentSourceRecord = { id: 'fixture-source', authority: 'Institution', title: 'Title', sourceType: 'OFFICIAL', reference: 'Publication', accessedAt: '2026-12-12' }
const hasLandmark = (id: string) => id === 'fixture-landmark'
const hasSource = (id: string) => id === 'fixture-source'

describe('content provenance', () => {
  it('registers sources and evidence for every production content record', () => {
    expect(listContentSources()).toHaveLength(6)
    expect(listContentSources().map((s) => s.id)).toEqual(expect.arrayContaining(['temple-beijing-parks', 'temple-unesco', 'summer-beijing-parks', 'canton-guangzhou-culture']))
    expect(getContentSource('temple-unesco')?.authority).toContain('联合国教科文组织')
    expect(listLandmarkContentEvidence()).toHaveLength(3)
    expect(getLandmarkContentEvidence('summer-palace')?.sourceIds).toEqual(['summer-beijing-parks'])
    for (const content of listLandmarkContent()) {
      const evidence = getLandmarkContentEvidence(content.landmarkId)
      expect(evidence?.sourceIds.length).toBeGreaterThan(0)
      evidence?.sourceIds.forEach((id) => expect(getContentSource(id)).toBeDefined())
      expect('sourceIds' in content).toBe(false)
    }
    expect(getLandmarkContentEvidence('missing')).toBeUndefined()
  })

  it('rejects malformed and duplicate source records', () => {
    expect(validateContentSource(fixture)).toEqual([])
    expect(validateContentSource({ ...fixture, id: 'Bad ID', authority: ' ', sourceType: 'INVALID' as 'OFFICIAL', accessedAt: '12/12/2026' })).toEqual(expect.arrayContaining([
      'source id must be a stable ASCII id', 'source authority must be non-empty', 'sourceType must be supported', 'accessedAt must be YYYY-MM-DD',
    ]))
    expect(validateContentSources([fixture, fixture])).toContain('duplicate source id: fixture-source')
  })

  it('rejects missing landmarks, sources, dates, and duplicate or empty links', () => {
    const valid = { landmarkId: 'fixture-landmark', sourceIds: ['fixture-source'], reviewedAt: '2026-12-12' }
    expect(validateLandmarkContentEvidence(valid, hasLandmark, hasSource)).toEqual([])
    expect(validateLandmarkContentEvidence({ ...valid, landmarkId: 'missing', reviewedAt: 'bad', sourceIds: ['fixture-source', 'fixture-source', 'unknown'] }, hasLandmark, hasSource)).toEqual(expect.arrayContaining([
      'landmarkId must resolve to a registered landmark', 'reviewedAt must be YYYY-MM-DD', 'duplicate evidence source: fixture-source', 'unknown source: unknown',
    ]))
    expect(validateLandmarkContentEvidence({ ...valid, sourceIds: [] }, hasLandmark, hasSource)).toContain('sourceIds must not be empty')
    expect(validateLandmarkEvidenceRegistry([valid, valid], hasLandmark, hasSource)).toContain('duplicate landmark evidence: fixture-landmark')
  })
})
