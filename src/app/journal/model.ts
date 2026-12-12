import type { CityDefinition } from '../../cities'
import { JOURNAL_MAX_NOTE, JOURNAL_MAX_TITLE, type JournalEntry, type JournalErrorCode } from '../../journal/types'
import { validVisitDate } from '../../journal/validation'

export type JournalFilter = 'all' | string
export type JournalDraft = { cityId: string; landmarkId: string; title: string; note: string; visitedOn: string }

export function journalCities(cities: readonly CityDefinition[]) {
  return [{ id: 'all', name: '全部记录' }, ...cities.map((city) => ({ id: city.id, name: city.name }))]
}

export function journalLandmarks(cities: readonly CityDefinition[], cityId: string) {
  return cities.find((city) => city.id === cityId)?.landmarks ?? []
}

export function sortJournalEntries(entries: readonly JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) ||
    b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id))
}

export function filterJournalEntries(entries: readonly JournalEntry[], filter: JournalFilter): JournalEntry[] {
  return sortJournalEntries(filter === 'all' ? entries : entries.filter((entry) => entry.cityId === filter))
}

export function validateJournalDraft(draft: JournalDraft, cities: readonly CityDefinition[], editing = false): Record<string, string> {
  const errors: Record<string, string> = {}
  const city = cities.find((item) => item.id === draft.cityId)
  if (!editing && !city) errors.cityId = '请选择城市'
  if (!editing && draft.landmarkId && !city?.landmarks.some((landmark) => landmark.id === draft.landmarkId)) {
    errors.landmarkId = '请选择该城市的地标'
  }
  if (!draft.title.trim() || [...draft.title].length > JOURNAL_MAX_TITLE) errors.title = '标题需要 1–100 个字符'
  if ([...draft.note].length > JOURNAL_MAX_NOTE) errors.note = '笔记最多 2000 个字符'
  if (draft.visitedOn && !validVisitDate(draft.visitedOn)) errors.visitedOn = '请输入有效的旅行日期'
  return errors
}

export function journalErrorMessage(code: JournalErrorCode): string {
  switch (code) {
    case 'STORAGE_UNAVAILABLE': return '当前浏览器无法使用本地存储，请检查浏览器设置。'
    case 'QUOTA_EXCEEDED': return '浏览器存储空间不足，请释放空间后重试。'
    case 'UNSUPPORTED_VERSION': return '手帐数据由较新版本创建，当前版本无法修改。'
    case 'VALIDATION_ERROR': return '记录内容不符合要求，请检查后重试。'
    case 'NOT_FOUND': return '这条纪念已不存在，请刷新手帐。'
    default: return '本地存储失败，请稍后重试。'
  }
}

export const JOURNAL_DELETE_WARNING = '删除这条纪念将同时删除其中保存的照片，此操作暂时无法撤销。'
