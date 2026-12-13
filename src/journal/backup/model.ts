import type { JournalEntry, JournalPhoto, JournalLocationContext } from '../types'
import { validateJournalEntry, validateJournalPhoto, validatePhotoBlob } from '../validation'

export const LIMITS = { archive: 64 * 1024 * 1024, total: 64 * 1024 * 1024, json: 8 * 1024 * 1024, entries: 2000, photos: 4000, files: 4003, pixels: 16_000_000, edge: 8192, transactionMs: 10_000, requests: 100_000 } as const
export interface BackupSnapshot { readonly entries: readonly JournalEntry[]; readonly photos: readonly JournalPhoto[] }
export interface RestorePlan { readonly incoming: BackupSnapshot; readonly baseline: string; readonly added: number; readonly skipped: number }
export function requireBackup(condition: unknown, message = '备份内容无效或不一致。'): asserts condition { if (!condition) throw new Error(message) }
export function exact(value: unknown, keys: readonly string[]): asserts value is Record<string, unknown> {
  requireBackup(!!value && typeof value === 'object' && !Array.isArray(value))
  requireBackup(Object.keys(value).every((key) => keys.includes(key)), '备份包含未知字段。')
}
export const entryKeys = ['id', 'cityId', 'landmarkId', 'title', 'note', 'visitedOn', 'createdAt', 'updatedAt', 'photoIds']
export const photoKeys = ['id', 'entryId', 'mimeType', 'size', 'createdAt', 'blob']
export function entryValue(e: JournalEntry) { return [e.id, e.cityId, e.landmarkId ?? null, e.title, e.note, e.visitedOn ?? null, e.createdAt, e.updatedAt, e.photoIds] }
export function photoValue(p: JournalPhoto) { return [p.id, p.entryId, p.mimeType, p.size, p.createdAt] }
export async function sha256(bytes: Uint8Array<ArrayBuffer>) { return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), (b) => b.toString(16).padStart(2, '0')).join('') }
export async function snapshotEvidence(s: BackupSnapshot) {
  const photos: unknown[] = []
  for (const p of [...s.photos].sort((a,b) => a.id.localeCompare(b.id))) photos.push([photoValue(p), await sha256(new Uint8Array(await p.blob.arrayBuffer()))])
  return JSON.stringify([[...s.entries].sort((a,b) => a.id.localeCompare(b.id)).map(entryValue), photos])
}
export function validateSnapshot(s: BackupSnapshot, locations: JournalLocationContext) {
  requireBackup(Array.isArray(s.entries) && Array.isArray(s.photos))
  requireBackup(s.entries.length <= LIMITS.entries && s.photos.length <= LIMITS.photos, '记录或照片数量超出备份上限。')
  const entries = new Map<string, JournalEntry>(), photos = new Map<string, JournalPhoto>()
  let size = 0
  for (const raw of s.entries) {
    exact(raw, entryKeys); const e = raw as unknown as JournalEntry; requireBackup(!validateJournalEntry(e, locations).length && !entries.has(e.id), '记录无效、归属错误或 ID 重复。'); entries.set(e.id, e)
  }
  for (const raw of s.photos) {
    exact(raw, photoKeys); const p = raw as unknown as JournalPhoto; requireBackup(!validateJournalPhoto(p).length && !photos.has(p.id), '照片无效或 ID 重复。'); photos.set(p.id, p); size += p.size
    requireBackup(entries.get(p.entryId)?.photoIds.includes(p.id), '照片引用不一致。')
  }
  for (const e of s.entries) for (const id of e.photoIds) requireBackup(photos.get(id)?.entryId === e.id, '照片缺失或跨记录关联。')
  requireBackup(size <= LIMITS.total, '照片总量超出 64 MiB 备份预算。')
}
export async function validatePhotoBytes(s: BackupSnapshot) { for (const p of s.photos) requireBackup(!(await validatePhotoBlob(p.blob)).length, '照片签名或类型无效。') }
export async function mergePlan(local: BackupSnapshot, incoming: BackupSnapshot): Promise<RestorePlan> {
  const le = new Map(local.entries.map((e) => [e.id,e])), lp = new Map(local.photos.map((p) => [p.id,p]))
  let skipped = 0
  for (const e of incoming.entries) {
    const existing = le.get(e.id)
    if (existing) { requireBackup(JSON.stringify(entryValue(existing)) === JSON.stringify(entryValue(e)), '同 ID 记录存在差异，已拒绝整次恢复。'); skipped++ }
  }
  for (const p of incoming.photos) {
    const existing = lp.get(p.id)
    if (existing) requireBackup(JSON.stringify(photoValue(existing)) === JSON.stringify(photoValue(p)) && await sha256(new Uint8Array(await existing.blob.arrayBuffer())) === await sha256(new Uint8Array(await p.blob.arrayBuffer())), '同 ID 照片存在差异，已拒绝整次恢复。')
  }
  return { incoming, baseline: await snapshotEvidence(local), added: incoming.entries.length - skipped, skipped }
}
