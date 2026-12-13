import { isStableAsciiId } from '../shared/stableId'

export type ContentSourceType = 'OFFICIAL' | 'AUTHORITATIVE_INSTITUTION' | 'REFERENCE'

export interface ContentSourceRecord {
  readonly id: string
  readonly authority: string
  readonly title: string
  readonly sourceType: ContentSourceType
  readonly reference: string
  readonly publishedOrUpdatedAt?: string
  readonly accessedAt: string
}

const datePattern = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
export const isContentDate = (value: string): boolean => datePattern.test(value)

export function validateContentSource(source: ContentSourceRecord): readonly string[] {
  const errors: string[] = []
  if (!isStableAsciiId(source.id)) errors.push('source id must be a stable ASCII id')
  if (!source.authority.trim()) errors.push('source authority must be non-empty')
  if (!source.title.trim()) errors.push('source title must be non-empty')
  if (!source.reference.trim()) errors.push('source reference must be non-empty')
  if (!['OFFICIAL', 'AUTHORITATIVE_INSTITUTION', 'REFERENCE'].includes(source.sourceType)) errors.push('sourceType must be supported')
  if (!isContentDate(source.accessedAt)) errors.push('accessedAt must be YYYY-MM-DD')
  if (source.publishedOrUpdatedAt && !isContentDate(source.publishedOrUpdatedAt)) errors.push('publishedOrUpdatedAt must be YYYY-MM-DD')
  return errors
}

export function validateContentSources(sources: readonly ContentSourceRecord[]): readonly string[] {
  const ids = new Set<string>()
  const errors: string[] = []
  for (const source of sources) {
    errors.push(...validateContentSource(source))
    if (ids.has(source.id)) errors.push(`duplicate source id: ${source.id}`)
    ids.add(source.id)
  }
  return errors
}

const sources: readonly ContentSourceRecord[] = [
  { id: 'temple-beijing-parks', authority: '北京市公园管理中心', title: '祈年殿', sourceType: 'OFFICIAL', reference: 'https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048233.html', publishedOrUpdatedAt: '2019-12-11', accessedAt: '2026-12-12' },
  { id: 'temple-unesco', authority: '联合国教科文组织世界遗产中心', title: 'Temple of Heaven: an Imperial Sacrificial Altar in Beijing', sourceType: 'AUTHORITATIVE_INSTITUTION', reference: 'https://whc.unesco.org/en/list/881/', accessedAt: '2026-12-12' },
  { id: 'summer-beijing-parks', authority: '北京市公园管理中心', title: '颐和园', sourceType: 'OFFICIAL', reference: 'https://gygl.beijing.gov.cn/mlgy/mlgy_lsmy/201911/t20191129_732237.html', publishedOrUpdatedAt: '2019-11-29', accessedAt: '2026-12-12' },
  { id: 'canton-guangzhou-culture', authority: '广州市文化广电旅游局', title: '广州塔', sourceType: 'OFFICIAL', reference: 'https://wglj.gz.gov.cn/ztmb/gzhyn/ajjq/4a/content/post_8928935.html', publishedOrUpdatedAt: '2023-04-18', accessedAt: '2026-12-12' },
  { id: 'canton-arup-innovation', authority: '奥雅纳（Arup）', title: '奥雅纳持续创新之旅（广州塔章节）', sourceType: 'AUTHORITATIVE_INSTITUTION', reference: 'https://www.arup.com/globalassets/downloads/insights/a/arups-innovation-legacy/arup-innovation-legacy-chinese.pdf', accessedAt: '2026-12-13' },
  { id: 'canton-haizhu-lightning', authority: '广州市海珠区气象局', title: '海珠区气象局开展广州塔“小蛮腰”防雷科技服务', sourceType: 'OFFICIAL', reference: 'https://www.haizhu.gov.cn/gzhzqx/gkmlpt/content/6/6551/post_6551443.html', publishedOrUpdatedAt: '2020-09-22', accessedAt: '2026-12-13' },
]

const errors = validateContentSources(sources)
if (errors.length) throw new Error(`Invalid content sources: ${errors.join('; ')}`)
const sourceRegistry: Readonly<Record<string, ContentSourceRecord>> = Object.freeze(Object.fromEntries(sources.map((source) => [source.id, source])))

export function getContentSource(id: string): ContentSourceRecord | undefined { return sourceRegistry[id] }
export function listContentSources(): readonly ContentSourceRecord[] { return sources }
