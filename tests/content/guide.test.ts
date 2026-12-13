import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { listCityDefinitions } from '../../src/cities'
import { listContentSources, getContentSource } from '../../src/content/sources'
import { getLandmarkContent, listLandmarkContent } from '../../src/content/registry'
import { getLandmarkContentEvidence } from '../../src/content/evidence'
import { createLandmarkGuideRegistry, getLandmarkGuide, listLandmarkGuides, type LandmarkGuide } from '../../src/content/guide/registry'
import { isGuideDate, validateLandmarkGuide } from '../../src/content/guide/validation'
const sources=new Set(listContentSources().map((s)=>s.id))
const context={reviewedThrough:'2026-12-13',hasLandmark:(city:string,id:string)=>listCityDefinitions().some((c)=>c.id===city && c.landmarks.some((l)=>l.id===id)),hasSource:(id:string)=>sources.has(id)}
const clone=()=>JSON.parse(JSON.stringify(getLandmarkGuide('temple-of-heaven'))) as LandmarkGuide
const mutable=()=>JSON.parse(JSON.stringify(clone()))

describe('Cultural Guide data',()=>{
 it('covers exactly the three production landmarks with nine ordered, evidenced chapters and 15 observations',()=>{
  expect(listLandmarkGuides().map((g)=>g.landmarkId).sort()).toEqual(['canton-tower','summer-palace','temple-of-heaven'])
  expect(listLandmarkGuides().flatMap((g)=>g.chapters)).toHaveLength(9)
  expect(listLandmarkGuides().flatMap((g)=>g.chapters.flatMap((c)=>c.observations))).toHaveLength(15)
  for(const g of listLandmarkGuides()){
   expect(validateLandmarkGuide(g,context)).toEqual([])
   expect(g.chapters.map((c)=>c.kind)).toEqual(['architecture','history','details'])
   for(const c of g.chapters){c.evidence.sourceIds.forEach((id)=>expect(getContentSource(id)).toBeDefined());for(const o of c.observations)if(o.kind==='cultural')o.evidence!.sourceIds.forEach((id)=>expect(getContentSource(id)).toBeDefined())}
  }
 })
 it('queries without fallback and is safe for ordinary object prototype keys',()=>{
  for(const id of ['missing','constructor','toString','__proto__'])expect(getLandmarkGuide(id)).toBeUndefined()
  const partial=createLandmarkGuideRegistry([clone()],context)
  expect(partial.getLandmarkGuide('summer-palace')).toBeUndefined()
  expect(createLandmarkGuideRegistry([],context).listLandmarkGuides()).toEqual([])
  expect(getLandmarkGuide('canton-tower')?.cityId).toBe('guangzhou')
 })
 it('returns stable deeply frozen detached data',()=>{
  const input=mutable(),r=createLandmarkGuideRegistry([input],context)
  input.chapters[0].body='changed externally'
  expect(r.getLandmarkGuide(input.landmarkId)?.chapters[0].body).not.toBe('changed externally')
  expect(r.listLandmarkGuides()).toBe(r.listLandmarkGuides())
  expect(Object.isFrozen(r.listLandmarkGuides()[0].chapters[0].evidence.sourceIds)).toBe(true)
  expect(()=>Object.assign(r.listLandmarkGuides()[0],{title:'mutation'})).toThrow()
 })
 for(const [label,mutate] of [
  ['unknown city',(g:ReturnType<typeof mutable>)=>{g.cityId='missing'}],
  ['unknown landmark',(g:ReturnType<typeof mutable>)=>{g.landmarkId='missing'}],
  ['cross-city',(g:ReturnType<typeof mutable>)=>{g.cityId='guangzhou'}],
  ['bad id',(g:ReturnType<typeof mutable>)=>{g.chapters[0].id='中文 ID'}],
  ['duplicate chapters',(g:ReturnType<typeof mutable>)=>{g.chapters[1].id=g.chapters[0].id}],
  ['duplicate observations',(g:ReturnType<typeof mutable>)=>{g.chapters[1].observations[0].id=g.chapters[0].observations[0].id}],
  ['order',(g:ReturnType<typeof mutable>)=>{g.chapters.reverse()}],
  ['chapter count',(g:ReturnType<typeof mutable>)=>{g.chapters.pop()}],
  ['category',(g:ReturnType<typeof mutable>)=>{g.chapters[0].kind='invalid'}],
  ['empty title',(g:ReturnType<typeof mutable>)=>{g.title='  '}],
  ['long Unicode title',(g:ReturnType<typeof mutable>)=>{g.title='🙂'.repeat(41)}],
  ['long body',(g:ReturnType<typeof mutable>)=>{g.chapters[0].body='字'.repeat(351)}],
  ['empty observations',(g:ReturnType<typeof mutable>)=>{g.chapters[0].observations=[]}],
  ['too many observations',(g:ReturnType<typeof mutable>)=>{g.chapters[0].observations=Array(4).fill(g.chapters[0].observations[0])}],
  ['missing evidence',(g:ReturnType<typeof mutable>)=>{delete g.chapters[0].evidence}],
  ['unknown source',(g:ReturnType<typeof mutable>)=>{g.chapters[0].evidence.sourceIds=['missing']}],
  ['duplicate source',(g:ReturnType<typeof mutable>)=>{g.chapters[0].evidence.sourceIds=['temple-beijing-parks','temple-beijing-parks']}],
  ['empty source',(g:ReturnType<typeof mutable>)=>{g.chapters[0].evidence.sourceIds=[]}],
  ['missing cultural evidence',(g:ReturnType<typeof mutable>)=>{delete g.chapters[0].observations[0].evidence}],
  ['bad observation kind',(g:ReturnType<typeof mutable>)=>{g.chapters[0].observations[0].kind='invalid'}],
  ['long observation',(g:ReturnType<typeof mutable>)=>{g.chapters[0].observations[0].body='字'.repeat(181)}],
  ['long introduction',(g:ReturnType<typeof mutable>)=>{g.introduction='字'.repeat(121)}],
  ['future review',(g:ReturnType<typeof mutable>)=>{g.chapters[0].evidence.reviewedAt='2026-12-14'}],
  ['invalid calendar',(g:ReturnType<typeof mutable>)=>{g.chapters[0].evidence.reviewedAt='2026-02-30'}],
  ['non leap day',(g:ReturnType<typeof mutable>)=>{g.chapters[0].evidence.reviewedAt='2025-02-29'}],
  ['render callback',(g:ReturnType<typeof mutable>)=>{g.renderer=()=>null}],
 ] as const)it(`rejects ${label}`,()=>{const g=mutable();mutate(g);expect(validateLandmarkGuide(g,context).length).toBeGreaterThan(0);expect(()=>createLandmarkGuideRegistry([g],context)).toThrow('Invalid LandmarkGuide')})
 it('rejects duplicate guide identity',()=>{expect(()=>createLandmarkGuideRegistry([clone(),clone()],context)).toThrow('duplicate landmark')})
 it('validates real dates and inclusive Unicode boundaries with an injected reference date',()=>{
  expect(isGuideDate('2024-02-29')).toBe(true);expect(isGuideDate('2026-04-31')).toBe(false)
  const g=mutable();g.title='🙂'.repeat(40);g.chapters[0].evidence.reviewedAt='2024-02-29';g.chapters[0].body='字'.repeat(350);g.chapters[0].observations[0].body='字'.repeat(180)
  expect(validateLandmarkGuide(g,context)).toEqual([])
  expect(validateLandmarkGuide(g,{...context,reviewedThrough:'2024-02-28'}).length).toBeGreaterThan(0)
 })
 it('preserves old public data APIs and source IDs',()=>{
  expect(listLandmarkContent()).toHaveLength(3)
  expect(getLandmarkContent('temple-of-heaven')?.sections[0].id).toBe('architecture')
  expect(getLandmarkContentEvidence('canton-tower')?.sourceIds).toEqual(['canton-guangzhou-culture'])
  for(const id of ['temple-beijing-parks','temple-unesco','summer-beijing-parks','canton-guangzhou-culture'])expect(getContentSource(id)).toBeDefined()
 })
 it('is serializable and source modules import no UI, renderer, persistence or network runtime',()=>{
  expect(JSON.parse(JSON.stringify(listLandmarkGuides()))).toEqual(listLandmarkGuides())
  for(const file of readdirSync('src/content/guide').filter((f)=>f.endsWith('.ts'))){const source=readFileSync('src/content/guide/'+file,'utf8');expect(source).not.toMatch(/from ['"][^'"]*(?:react|three|papercraft|progress|journal|runtime|storage)/);expect(source).not.toMatch(/\b(?:window|document|fetch|localStorage|indexedDB)\b/)}
 })
})
