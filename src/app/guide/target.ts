import type { LandmarkGuide } from '../../content/guide/types'
export interface GuideTarget { readonly chapterId: string; readonly observationId: string }
export function resolveGuideTarget(guide: LandmarkGuide, target?: GuideTarget) {
  if (!target) return { index: 0, observationId: undefined }
  const index = guide.chapters.findIndex((chapter) => chapter.id === target.chapterId && chapter.observations.some((observation) => observation.id === target.observationId))
  return index < 0 ? undefined : { index, observationId: target.observationId }
}
