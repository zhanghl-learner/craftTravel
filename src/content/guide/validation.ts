import { isStableAsciiId } from '../../shared/stableId'
import type { GuideValidationContext } from './types'

export const GUIDE_LIMITS = { title: 40, introduction: 120, body: 350, observationBody: 180, observations: 3 } as const
export function isGuideDate(value: unknown): value is string {
  if(typeof value!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const parsed=new Date(value+'T00:00:00.000Z')
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0,10)===value
}
const record=(value:unknown):value is Record<string,unknown> => !!value && typeof value==='object' && !Array.isArray(value)
function jsonLike(value: unknown, ancestors=new Set<object>()): boolean {
  if(value===null || typeof value==='string' || typeof value==='boolean')return true
  if(typeof value==='number')return Number.isFinite(value)
  if(typeof value!=='object' || ancestors.has(value))return false
  if(!Array.isArray(value) && Object.getPrototypeOf(value)!==Object.prototype && Object.getPrototypeOf(value)!==null)return false
  if(Reflect.ownKeys(value).some((key)=>typeof key!=='string' || !('value' in Object.getOwnPropertyDescriptor(value,key)!)))return false
  if(Array.isArray(value) && Object.keys(value).some((key)=>!/^\d+$/.test(key)))return false
  ancestors.add(value)
  const valid=Array.isArray(value) ? Array.from(value).every((v)=>jsonLike(v,ancestors)) : Object.values(value).every((v)=>jsonLike(v,ancestors))
  ancestors.delete(value)
  return valid
}
export function validateLandmarkGuide(value: unknown, context: GuideValidationContext): readonly string[] {
  if(!jsonLike(value))return ['guide must be static JSON-like data without callbacks, accessors or cycles']
  const errors:string[]=[]
  const text=(v:unknown,limit:number,label:string)=>{if(typeof v!=='string' || !v.trim() || [...v].length>limit)errors.push(`${label}: non-empty text within ${limit} code points required`)}
  const id=(v:unknown,label:string):v is string=>{const valid=typeof v==='string' && isStableAsciiId(v);if(!valid)errors.push(`${label}: stable ASCII id required`);return valid}
  const evidence=(v:unknown,label:string)=>{
    if(!record(v)){errors.push(`${label}: evidence required`);return}
    if(!isGuideDate(v.reviewedAt) || !isGuideDate(context.reviewedThrough) || v.reviewedAt>context.reviewedThrough)errors.push(`${label}: invalid or future review date`)
    if(!Array.isArray(v.sourceIds) || !v.sourceIds.length){errors.push(`${label}: sources required`);return}
    const seen=new Set<string>()
    for(const source of v.sourceIds)if(id(source,label)){
      if(seen.has(source))errors.push(`${label}: duplicate source`)
      if(!context.hasSource(source))errors.push(`${label}: unknown source`)
      seen.add(source)
    }
  }
  if(!record(value))return ['guide must be an object']
  const cityValid=id(value.cityId,'cityId'), landmarkValid=id(value.landmarkId,'landmarkId')
  if(cityValid && landmarkValid && !context.hasLandmark(value.cityId as string,value.landmarkId as string))errors.push('city/landmark ownership must resolve')
  text(value.title,GUIDE_LIMITS.title,'guide title');text(value.introduction,GUIDE_LIMITS.introduction,'introduction')
  if(!Array.isArray(value.chapters))return [...errors,'chapters required']
  const kinds=['architecture','history','details'], chapters=new Set<string>(), observations=new Set<string>()
  if(value.chapters.length!==3)errors.push('exactly three chapters required')
  value.chapters.forEach((chapter:unknown,index:number)=>{
    if(!record(chapter)){errors.push('chapter must be an object');return}
    if(id(chapter.id,'chapter id')){if(chapters.has(chapter.id))errors.push('duplicate chapter id');chapters.add(chapter.id)}
    if(chapter.kind!==kinds[index])errors.push('chapter kind/order must be architecture, history, details')
    text(chapter.title,GUIDE_LIMITS.title,'chapter title');text(chapter.body,GUIDE_LIMITS.body,'chapter body');evidence(chapter.evidence,'chapter')
    if(!Array.isArray(chapter.observations) || chapter.observations.length<1 || chapter.observations.length>GUIDE_LIMITS.observations){errors.push('one to three observations required');return}
    for(const observation of chapter.observations){
      if(!record(observation)){errors.push('observation must be an object');continue}
      if(id(observation.id,'observation id')){if(observations.has(observation.id))errors.push('duplicate observation id within landmark');observations.add(observation.id)}
      text(observation.title,GUIDE_LIMITS.title,'observation title');text(observation.body,GUIDE_LIMITS.observationBody,'observation body')
      if(!['cultural','papercraft'].includes(observation.kind as string))errors.push('invalid observation kind')
      if(observation.kind==='cultural' || observation.evidence!==undefined)evidence(observation.evidence,'observation')
    }
  })
  // Static content must be JSON-like; reject unexpected keys/functions/handles rather than retaining them.
  const keys=(v:unknown,allowed:readonly string[],label:string)=>{if(record(v) && Object.keys(v).some((key)=>!allowed.includes(key)))errors.push(`${label}: unknown field`)}
  keys(value,['cityId','landmarkId','title','introduction','chapters'],'guide')
  for(const chapter of value.chapters)if(record(chapter)){
    keys(chapter,['id','kind','title','body','evidence','observations'],'chapter');keys(chapter.evidence,['sourceIds','reviewedAt'],'evidence')
    if(Array.isArray(chapter.observations))for(const o of chapter.observations)if(record(o)){keys(o,['id','title','body','kind','evidence'],'observation');keys(o.evidence,['sourceIds','reviewedAt'],'evidence')}
  }
  return errors
}
