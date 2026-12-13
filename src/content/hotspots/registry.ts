import { getLandmarkGuide } from '../guide/registry'
import type { LandmarkGuide } from '../guide/types'
import { listCityDefinitions } from '../../cities'
import { isStableAsciiId } from '../../shared/stableId'

export interface HotspotDefinition {
  readonly id: string
  readonly cityId: string
  readonly landmarkId: string
  readonly chapterId: string
  readonly observationId: string
  readonly label: string
  readonly anchorKey: string
}
export interface HotspotContext {
  guide(id: string): LandmarkGuide | undefined
  belongs(cityId: string, landmarkId: string): boolean
}
export function validateHotspots(records: readonly HotspotDefinition[], context: HotspotContext): readonly string[] {
  const errors: string[] = [], ids = new Set<string>(), targets = new Set<string>(), anchors = new Set<string>()
  for (const record of records) {
    const fields = ['id', 'cityId', 'landmarkId', 'chapterId', 'observationId', 'label', 'anchorKey']
    if (!record || fields.some((key) => !Object.hasOwn(record, key) || typeof record[key as keyof HotspotDefinition] !== 'string') || Object.keys(record).some((key) => !fields.includes(key))) { errors.push('invalid data-only hotspot shape'); continue }
    if (!isStableAsciiId(record.id) || ids.has(record.id)) errors.push('invalid or duplicate hotspot id')
    ids.add(record.id)
    const guide = context.guide(record.landmarkId)
    if (!context.belongs(record.cityId, record.landmarkId) || guide?.cityId !== record.cityId || guide?.landmarkId !== record.landmarkId) errors.push('invalid landmark ownership')
    const chapter = guide?.chapters.find((item) => item.id === record.chapterId)
    if (!chapter?.observations.some((item) => item.id === record.observationId)) errors.push('invalid chapter observation')
    const target = record.landmarkId + ':' + record.observationId, anchor = record.landmarkId + ':' + record.anchorKey
    if (targets.has(target)) errors.push('duplicate observation target')
    if (!isStableAsciiId(record.anchorKey) || anchors.has(anchor)) errors.push('invalid or duplicate anchor key')
    if (!record.label.trim()) errors.push('empty label')
    targets.add(target); anchors.add(anchor)
  }
  return errors
}
export function createHotspotRegistry(records: readonly HotspotDefinition[], context: HotspotContext) {
  const errors = validateHotspots(records, context)
  if (errors.length) throw new Error(errors.join('; '))
  const list = Object.freeze(records.map((record) => Object.freeze({ ...record })))
  const map = new Map(list.map((record) => [record.id, record]))
  return Object.freeze({ list: () => list, get: (id: string) => map.get(id) })
}
const records: readonly HotspotDefinition[] = [
  { id: 'temple-tier-hotspot', cityId: 'beijing', landmarkId: 'temple-of-heaven', chapterId: 'temple-form', observationId: 'temple-paper-tiers', label: '层叠棱柱', anchorKey: 'tier-wall' },
  { id: 'temple-roof-hotspot', cityId: 'beijing', landmarkId: 'temple-of-heaven', chapterId: 'temple-colour', observationId: 'temple-blue-roof', label: '蓝色屋面', anchorKey: 'upper-roof' },
  { id: 'summer-landscape-hotspot', cityId: 'beijing', landmarkId: 'summer-palace', chapterId: 'summer-landscape', observationId: 'summer-paper-landscape', label: '纸艺湖山', anchorKey: 'lake-surface' },
  { id: 'summer-pavilion-hotspot', cityId: 'beijing', landmarkId: 'summer-palace', chapterId: 'summer-built-layers', observationId: 'summer-paper-pavilions', label: '折叠亭台', anchorKey: 'pavilion-wall' },
  { id: 'canton-waist-hotspot', cityId: 'guangzhou', landmarkId: 'canton-tower', chapterId: 'canton-waist', observationId: 'canton-paper-waist', label: '收腰轮廓', anchorKey: 'waist-surface' },
  { id: 'canton-assembly-hotspot', cityId: 'guangzhou', landmarkId: 'canton-tower', chapterId: 'canton-care', observationId: 'canton-paper-assembly', label: '装配构件', anchorKey: 'base-surface' },
]
const registry = createHotspotRegistry(records, { guide: getLandmarkGuide, belongs: (city, landmark) => listCityDefinitions().some((definition) => definition.id === city && definition.landmarks.some((item) => item.id === landmark)) })
export const listHotspots = registry.list
export const getHotspot = registry.get
