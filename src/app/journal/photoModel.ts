import { JOURNAL_MAX_PHOTOS_PER_ENTRY, JOURNAL_MAX_PHOTO_BYTES, JOURNAL_PHOTO_MIME_TYPES } from '../../journal/types'

export function photoInputError(file: Pick<File, 'type' | 'size'>, count: number): string | null {
  if (count >= JOURNAL_MAX_PHOTOS_PER_ENTRY) return '每条纪念最多保存 8 张照片。'
  if (!JOURNAL_PHOTO_MIME_TYPES.includes(file.type as typeof JOURNAL_PHOTO_MIME_TYPES[number])) return '仅支持 JPEG、PNG 或 WebP 照片。'
  if (!file.size || file.size > JOURNAL_MAX_PHOTO_BYTES) return '单张照片大小须在 1 字节至 10 MiB 之间。'
  return null
}
