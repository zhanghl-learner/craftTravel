import { getCityDefinition } from '../../cities'
import { listContentSources } from '../sources'
import { templeGuide, summerGuide } from './beijing'
import { cantonGuide } from './guangzhou'
import { validateLandmarkGuide } from './validation'
import type { GuideValidationContext, LandmarkGuide } from './types'

function freeze<T>(value: T): T {
  if(value && typeof value==='object') { for(const child of Object.values(value))freeze(child);Object.freeze(value) }
  return value
}
export function createLandmarkGuideRegistry(guides: readonly LandmarkGuide[], context: GuideValidationContext) {
  const records=new Map<string,LandmarkGuide>()
  for(const guide of guides) {
    const errors=[...validateLandmarkGuide(guide,context)]
    if(errors.length)throw new Error(`Invalid LandmarkGuide: ${errors.join('; ')}`)
    if(records.has(guide.landmarkId))errors.push('duplicate landmark guide')
    if(errors.length)throw new Error(`Invalid LandmarkGuide: ${errors.join('; ')}`)
    // Detach external mutable references; shared source records are never mutated/frozen here.
    records.set(guide.landmarkId,freeze(JSON.parse(JSON.stringify(guide)) as LandmarkGuide))
  }
  const list=Object.freeze([...records.values()])
  return Object.freeze({ getLandmarkGuide:(id:string)=>records.get(id), listLandmarkGuides:()=>list })
}
const sourceIds=new Set(listContentSources().map((source)=>source.id))
const registry=createLandmarkGuideRegistry([templeGuide,summerGuide,cantonGuide],{
  reviewedThrough:'2026-12-13',
  hasLandmark:(cityId,landmarkId)=>getCityDefinition(cityId)?.landmarks.some((l)=>l.id===landmarkId)===true,
  hasSource:(id)=>sourceIds.has(id),
})
export const getLandmarkGuide=registry.getLandmarkGuide
export const listLandmarkGuides=registry.listLandmarkGuides
export type { LandmarkGuide, GuideChapter, GuideChapterKind, GuideObservation, GuideEvidence, GuideValidationContext } from './types'
