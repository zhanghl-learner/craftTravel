import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { JOURNAL_MAX_PHOTOS_PER_ENTRY, type JournalPhoto, type JournalRepository } from '../../journal/types'
import { validatePhotoBlob } from '../../journal/validation'
import { journalErrorMessage } from './model'
import { photoInputError } from './photoModel'

type DisplayPhoto = { photo: JournalPhoto; url: string }

export function JournalPhotoGallery({ entryId, repository }: { entryId: string; repository: JournalRepository }) {
  const [items, setItems] = useState<DisplayPhoto[]>([])
  const [loading, setLoading] = useState(true)
  const urls = useRef<DisplayPhoto[]>([])
  const alive = useRef(true)
  const busyRef = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const previewOpener = useRef<HTMLButtonElement | null>(null)
  const closeButton = useRef<HTMLButtonElement | null>(null)
  const fileInput = useRef<HTMLInputElement | null>(null)

  function replacePhotos(photos: readonly JournalPhoto[]) {
    const next = photos.map((photo) => ({ photo, url: URL.createObjectURL(photo.blob) }))
    const previous = urls.current
    urls.current = next
    setItems(next)
    previous.forEach((item) => URL.revokeObjectURL(item.url))
  }

  async function reload() {
    const result = await repository.listPhotosForEntry(entryId)
    if (!alive.current) return false
    setLoading(false)
    if (!result.ok) { setError(journalErrorMessage(result.code)); return false }
    replacePhotos(result.value)
    return true
  }

  useEffect(() => {
    alive.current = true
    void reload().catch(() => { if (alive.current) { setLoading(false); setError('照片读取失败，请稍后重试。') } })
    return () => {
      alive.current = false
      urls.current.forEach((item) => URL.revokeObjectURL(item.url))
      urls.current = []
    }
    // Each entry owns its own gallery instance and object URLs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entryId, repository])

  useEffect(() => {
    if (!previewId) return
    closeButton.current?.focus()
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { event.preventDefault(); closePreview() } }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [previewId])

  function closePreview() {
    setPreviewId(null)
    requestAnimationFrame(() => previewOpener.current?.focus())
  }

  async function add(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || busyRef.current) return
    setError(''); setMessage('')
    const inputError = photoInputError(file, items.length)
    if (inputError) { setError(inputError); return }
    busyRef.current = true; setBusy(true)
    try {
      const validation = await validatePhotoBlob(file)
      if (!alive.current) return
      if (validation.length) { setError('照片格式或文件内容无效，请选择完整的 JPEG、PNG 或 WebP 图片。'); return }
      try {
        const decoded = await createImageBitmap(file)
        decoded.close()
      } catch {
        if (alive.current) setError('照片无法正常显示，请选择未损坏的图片。')
        return
      }
      if (!alive.current) return
      const result = await repository.addPhoto(entryId, file)
      if (!alive.current) return
      if (!result.ok) { setError(journalErrorMessage(result.code)); return }
      if (await reload()) setMessage('照片已保存在当前浏览器。')
    } catch {
      if (alive.current) setError('照片保存失败，请稍后重试。')
    } finally {
      busyRef.current = false
      if (alive.current) setBusy(false)
    }
  }

  async function remove(photoId: string) {
    if (busyRef.current) return
    busyRef.current = true; setBusy(true); setError(''); setMessage('')
    try {
      const result = await repository.deletePhoto(photoId)
      if (!alive.current) return
      if (!result.ok) { setError(journalErrorMessage(result.code)); return }
      setPreviewId(null); setDeleteId(null)
      if (await reload()) setMessage('照片已从当前浏览器删除。')
    } catch {
      if (alive.current) setError('照片删除失败，请稍后重试。')
    } finally {
      busyRef.current = false
      if (alive.current) setBusy(false)
    }
  }

  const preview = items.find((item) => item.photo.id === previewId)
  return <section className="journal-photos" aria-label="已保存照片" aria-busy={busy || loading}>
    {items.length > 0 && <div className="journal-photo-grid">{items.map((item, index) => <div className="journal-photo" key={item.photo.id}>
      <button type="button" className="journal-photo-open" aria-label={`查看照片 ${index + 1}`} onClick={(event) => { previewOpener.current = event.currentTarget; setPreviewId(item.photo.id) }}><img src={item.url} alt={`纪念照片 ${index + 1}`} /></button>
      <button type="button" className="paper-button" disabled={busy} onClick={() => setDeleteId(item.photo.id)}>删除照片 {index + 1}</button>
    </div>)}</div>}
    {deleteId && items.find((item) => item.photo.id === deleteId) && <div className="journal-photo-confirm" role="group" aria-label={`确认删除照片 ${items.findIndex((item) => item.photo.id === deleteId) + 1}`}><p>删除后，该照片将从当前浏览器的旅行手帐中移除。目前无法恢复。</p><button type="button" className="paper-button primary" disabled={busy} onClick={() => void remove(deleteId)}>确认删除照片</button><button type="button" className="paper-button" disabled={busy} onClick={() => setDeleteId(null)}>取消</button></div>}
    <label className="journal-photo-picker">添加照片<input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" disabled={loading || busy || items.length >= JOURNAL_MAX_PHOTOS_PER_ENTRY} onChange={(event) => void add(event)} /></label>
    <small>{items.length} / {JOURNAL_MAX_PHOTOS_PER_ENTRY} 张 · 单张不超过 10 MiB</small>
    {error && <p role="alert" className="journal-error">{error}</p>}{message && <p role="status" className="journal-feedback">{message}</p>}
    {preview && <div className="journal-photo-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closePreview() }}><div className="journal-photo-dialog" role="dialog" aria-modal="true" aria-label="照片预览"><button ref={closeButton} type="button" className="paper-button" onClick={closePreview}>关闭照片预览</button><img src={preview.url} alt="放大的纪念照片" /></div></div>}
  </section>
}
