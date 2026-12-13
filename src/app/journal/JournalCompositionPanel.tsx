import { useEffect, useRef, useState } from 'react'
import { listCityDefinitions } from '../../cities'
import type { JournalRepository } from '../../journal/types'
import { renderComposition } from '../../journal/composition/renderer'
import { exportFilename } from '../../journal/composition/layout'

export function JournalCompositionPanel({ entryId, repository, onClose }: { entryId: string; repository: JournalRepository; onClose: () => void }) {
  const [result, setResult] = useState<{ blob: Blob; url: string; filename: string; count: number } | null>(null)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const close = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    let active = true
    let url: string | undefined
    close.current?.focus()
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') {
        const buttons = Array.from(close.current?.parentElement?.querySelectorAll('button') ?? []).filter((b) => !b.disabled)
        const index = buttons.indexOf(document.activeElement as HTMLButtonElement)
        e.preventDefault(); buttons[(index + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length]?.focus()
      }
    }
    window.addEventListener('keydown', key)
    void (async () => {
      const entry = await repository.getEntry(entryId)
      if (!entry.ok) throw new Error('无法读取这条纪念，请关闭后重试。')
      const photos = await repository.listPhotosForEntry(entryId)
      if (!photos.ok) throw new Error('无法读取照片，请关闭后重试。')
      const city = listCityDefinitions().find((c) => c.id === entry.value.cityId)
      if (!city) throw new Error('纪念关联的城市不存在。')
      const ordered = entry.value.photoIds.map((id) => photos.value.find((p) => p.id === id)).filter((p) => p !== undefined)
      const blob = await renderComposition(entry.value, city.name, city.landmarks.find((l) => l.id === entry.value.landmarkId)?.name, ordered)
      if (!active) return
      url = URL.createObjectURL(blob)
      setResult({ blob, url, filename: exportFilename(city.id, entryId), count: ordered.length })
    })().catch((e: unknown) => { if (active) setError(e instanceof Error ? e.message : '纪念页生成失败。') })
    return () => { active = false; if (url) URL.revokeObjectURL(url); window.removeEventListener('keydown', key) }
  }, [entryId, repository, onClose])
  function download() {
    if (!result) return
    try {
      const a = document.createElement('a'); a.href = result.url; a.download = result.filename; a.click()
      setFeedback('已请求浏览器下载 PNG，请查看下载列表。')
    } catch { setError('下载未能启动，请重试。') }
  }
  return <div className="composition-overlay"><section role="dialog" aria-modal="true" aria-label="纸艺纪念页" className="composition-panel">
    <button ref={close} type="button" className="paper-button" onClick={onClose}>关闭纪念页</button>
    <h2>纸艺纪念页</h2>
    {!result && !error && <p role="status">正在本地排版…</p>}
    {error && <p role="alert">{error}</p>}
    {result && <><p>使用 {Math.min(result.count, 4)} 张照片 · 1200 × 1600 PNG</p>{result.count > 4 && <p>当前纪念页最多展示前 4 张照片，其余照片仍保存在旅行手帐中。</p>}<img src={result.url} alt="纸艺纪念页预览" /><button className="paper-button primary" type="button" onClick={download}>下载 PNG</button></>}
    {feedback && <p role="status">{feedback}</p>}
    <p>照片仅在本地重绘。PNG 是纪念作品，不是完整数据备份；原始照片仍可能包含 EXIF/GPS 信息。</p>
  </section></div>
}
