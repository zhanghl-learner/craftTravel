import type { CityDefinition } from '../../cities/types'
import type { LandmarkGuide, GuideChapterKind, GuideEvidence } from '../../content/guide/types'
import { getContentSource, type ContentSourceRecord } from '../../content/sources'

export const chapterLabels: Readonly<Record<GuideChapterKind, string>> = { architecture: '建筑之美', history: '历史故事', details: '细节探索' }
export const observationLabels = { cultural: '文化知识', papercraft: '纸艺观察' } as const
export const chapterIndex = (index: number, count: number) => Math.max(0, Math.min(count - 1, Math.trunc(index) || 0))
export function eligibleGuide(city: CityDefinition, id: string | null, discovered: boolean, guide: LandmarkGuide | undefined): guide is LandmarkGuide {
  return !!id && discovered && city.landmarks.some((landmark) => landmark.id === id) && guide?.cityId === city.id && guide.landmarkId === id
}
export function eligibleSandboxGuide(city: CityDefinition | undefined, id: string, landmark: { readonly enabled: boolean; readonly lifecycle: { readonly revealState: string }; readonly saveState: string } | undefined, persisted: boolean, guide: LandmarkGuide | undefined): guide is LandmarkGuide {
  return !!city && landmark?.enabled === true && landmark.lifecycle.revealState === 'REVEALED'
    && eligibleGuide(city, id, persisted || landmark.saveState === 'unsaved', guide)
}
export function referenceHref(reference: string): string | undefined {
  try { const url = new URL(reference); return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined } catch { return undefined }
}
export function evidenceSources(evidence: GuideEvidence, lookup: (id: string) => ContentSourceRecord | undefined = getContentSource) {
  return evidence.sourceIds.map((id) => {
    try { const source = lookup(id); return source?.id === id ? source : undefined } catch { return undefined }
  })
}
