export type GuideChapterKind = 'architecture' | 'history' | 'details'
export interface GuideEvidence { readonly sourceIds: readonly string[]; readonly reviewedAt: string }
export interface GuideObservation { readonly id: string; readonly title: string; readonly body: string; readonly kind: 'cultural' | 'papercraft'; readonly evidence?: GuideEvidence }
export interface GuideChapter { readonly id: string; readonly kind: GuideChapterKind; readonly title: string; readonly body: string; readonly evidence: GuideEvidence; readonly observations: readonly GuideObservation[] }
export interface LandmarkGuide { readonly cityId: string; readonly landmarkId: string; readonly title: string; readonly introduction: string; readonly chapters: readonly GuideChapter[] }
export interface GuideValidationContext {
  readonly reviewedThrough: string
  hasLandmark(cityId: string, landmarkId: string): boolean
  hasSource(sourceId: string): boolean
}
