import { lazy, Suspense } from 'react'
import { progressRepository } from '../../progress/runtime'
import { explorationStamps, landmarkJournalDraft, type LandmarkJournalIntent } from './landmarkJournal'
import { JournalCompositionPanel } from './JournalCompositionPanel'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { listCityDefinitions } from '../../cities'
import { createLocalJournalRepository } from '../../journal'
import type { JournalEntry } from '../../journal/types'
import { filterJournalEntries, journalCities, journalErrorMessage, journalLandmarks, JOURNAL_DELETE_WARNING, validateJournalDraft, type JournalDraft } from './model'
import { JournalPhotoGallery } from './JournalPhotoGallery'
import './journal.css'

const JournalBackupPanel = lazy(() => import('./JournalBackupPanel').then((m) => ({ default: m.JournalBackupPanel })))
const cities = listCityDefinitions()
const emptyDraft = (): JournalDraft => ({ cityId: cities[0]?.id ?? '', landmarkId: '', title: '', note: '', visitedOn: '' })

type FormState = { mode: 'new' | 'edit'; entryId?: string }

export function JournalPanel({ onClose, initialIntent }: { readonly onClose: () => void; readonly initialIntent?: LandmarkJournalIntent }) {
  const [backupOpen, setBackupOpen] = useState(false)
  const backupButton = useRef<HTMLButtonElement>(null)
  const [initialDraft] = useState(() => initialIntent ? landmarkJournalDraft(cities, initialIntent) : null)
  const stamps = explorationStamps(cities, progressRepository.get())
  const [compositionId, setCompositionId] = useState<string | null>(null)
  const compositionOpener = useRef<HTMLButtonElement | null>(null)
  const closeComposition = useMemo(() => () => { setCompositionId(null); requestAnimationFrame(() => compositionOpener.current?.focus()) }, [])
  const repository = useMemo(() => createLocalJournalRepository(), [])
  const [entries, setEntries] = useState<readonly JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [storageError, setStorageError] = useState('')
  const [feedback, setFeedback] = useState(initialIntent && !initialDraft ? '无法预填：城市与地标不匹配，请手动选择。' : '')
  const [filter, setFilter] = useState('all')
  const [form, setForm] = useState<FormState | null>(() => initialDraft ? { mode: 'new' } : null)
  const [draft, setDraft] = useState<JournalDraft>(() => initialDraft ?? emptyDraft())
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<'saving' | 'deleting' | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const busyRef = useRef(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const alive = useRef(true)

  useEffect(() => {
    alive.current = true
    headingRef.current?.focus()
    void repository.listEntries().then((result) => {
      if (!alive.current) return
      if (result.ok) setEntries(result.value)
      else setStorageError(journalErrorMessage(result.code))
      setLoading(false)
    }).catch(() => {
      if (!alive.current) return
      setStorageError('本地存储读取失败，请稍后重试。')
      setLoading(false)
    })
    return () => { alive.current = false }
  }, [repository])

  function startNew() {
    setDraft(emptyDraft())
    setFieldErrors({})
    setFeedback('')
    setConfirmId(null)
    setForm({ mode: 'new' })
  }

  function startEdit(entry: JournalEntry) {
    setDraft({ cityId: entry.cityId, landmarkId: entry.landmarkId ?? '', title: entry.title, note: entry.note, visitedOn: entry.visitedOn ?? '' })
    setFieldErrors({})
    setFeedback('')
    setConfirmId(null)
    setForm({ mode: 'edit', entryId: entry.id })
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!form || busyRef.current) return
    const errors = validateJournalDraft(draft, cities, form.mode === 'edit')
    setFieldErrors(errors)
    if (Object.keys(errors).length) return
    busyRef.current = true
    setBusy('saving')
    setFeedback('')
    try {
      const result = form.mode === 'new'
        ? await repository.createEntry({ cityId: draft.cityId, ...(draft.landmarkId ? { landmarkId: draft.landmarkId } : {}), title: draft.title, note: draft.note, ...(draft.visitedOn ? { visitedOn: draft.visitedOn } : {}) })
        : await repository.updateEntry(form.entryId!, { title: draft.title, note: draft.note, visitedOn: draft.visitedOn || undefined })
      if (!alive.current) return
      if (!result.ok) { setFeedback(journalErrorMessage(result.code)); return }
      setEntries((previous) => form.mode === 'new' ? [...previous, result.value] : previous.map((entry) => entry.id === result.value.id ? result.value : entry))
      setForm(null)
      setFeedback('纪念已保存在当前浏览器。')
    } catch {
      if (alive.current) setFeedback('本地存储失败，请稍后重试。')
    } finally {
      busyRef.current = false
      if (alive.current) setBusy(null)
    }
  }

  async function remove(id: string) {
    if (busyRef.current) return
    busyRef.current = true
    setBusy('deleting')
    setFeedback('')
    try {
      const result = await repository.deleteEntry(id)
      if (!alive.current) return
      if (!result.ok) { setFeedback(journalErrorMessage(result.code)); return }
      setEntries((previous) => previous.filter((entry) => entry.id !== id))
      setConfirmId(null)
      setFeedback('纪念已删除。')
    } catch {
      if (alive.current) setFeedback('删除失败，请稍后重试。')
    } finally {
      busyRef.current = false
      if (alive.current) setBusy(null)
    }
  }

  const visible = filterJournalEntries(entries, filter)
  const cityName = (id: string) => cities.find((city) => city.id === id)?.name ?? id
  const landmarkName = (entry: JournalEntry) => journalLandmarks(cities, entry.cityId).find((landmark) => landmark.id === entry.landmarkId)?.name

  return (
    <main className="journal-shell" aria-labelledby="journal-title">
      <header className="journal-header">
        <span className="journal-seal" aria-hidden="true">旅</span>
        <div><p className="eyebrow">CRAFTTRAVEL · PERSONAL JOURNAL</p><h1 id="journal-title" tabIndex={-1} ref={headingRef}>我的旅行手帐</h1><p>把纸间的旅途写成自己的故事。</p></div>
        <button type="button" className="paper-button journal-close" onClick={onClose} disabled={busy !== null}>返回旅行目的地</button>
      </header>
      <div className="journal-book">
        <aside className="journal-sidebar">
          <p className="eyebrow">旅行目录</p>
          <nav aria-label="按城市筛选手帐">
            {journalCities(cities).map((city) => <button type="button" key={city.id} aria-pressed={filter === city.id} onClick={() => setFilter(city.id)}>{city.name}</button>)}
          </nav>
          <button type="button" className="paper-button primary journal-new" onClick={startNew} disabled={busy !== null || loading || !!storageError}>＋ 新建纪念</button>
          <button ref={backupButton} className="paper-button journal-new" type="button" disabled={!!form || busy !== null || loading} onClick={() => {
            if (document.querySelector('.journal-photos[aria-busy="true"]')) { setFeedback('照片仍在处理，请稍后打开数据管理。'); return }
            setBackupOpen(true)
          }}>手帐数据管理</button>
          {form && <p className="journal-memory-note">请先保存或取消草稿，再打开数据管理。</p>}
          <section className="exploration-stamps" aria-label="虚拟探索印章">
            <h2>虚拟探索印章</h2><p>来自游戏中的地标发现，不代表实地到访或官方认证。</p>
            {stamps.map((city) => <div key={city.cityId}><h3>{city.name}</h3><ul>{city.stamps.map((stamp) => <li key={stamp.landmarkId} className={stamp.discovered ? 'stamp-discovered' : ''}>{stamp.name} · {stamp.discovered ? '已发现' : '未发现'}</li>)}</ul></div>)}
          </section>
          <p className="journal-privacy">旅行手帐与原始照片由 IndexedDB 保存在当前浏览器中，不会自动上传；目前没有账户或云同步。原始照片可能含有设备、拍摄时间或 GPS 元数据。清理浏览器数据、更换设备或存储空间不足可能导致内容丢失。支持 PNG 作品导出及本地 ZIP 完整备份恢复；请自行保管未加密备份，暂不支持云同步。</p>
        </aside>
        <section className="journal-main" aria-label="旅行纪念列表" aria-busy={loading || busy !== null}>
          {loading ? <p role="status">正在翻开手帐…</p> : storageError ? <p role="alert" className="journal-error">{storageError}</p> : <>
            <p className="journal-memory-note">个人旅行纪念由你自行记录，不验证实地到访，也不会改变虚拟探索印章。</p><div className="journal-list-head"><h2>{filter === 'all' ? '全部记录' : cityName(filter)}</h2><span>{visible.length} 条纪念</span></div>
            {feedback && <p role="status" className="journal-feedback">{feedback}</p>}
            {form && <form className="journal-form" onSubmit={save} noValidate aria-label={form.mode === 'new' ? '新建纪念' : '编辑纪念'}>
              <h3>{form.mode === 'new' ? '写一条新纪念' : '修改纪念'}</h3>
              {form.mode === 'new' ? <>
                <label htmlFor="journal-city">城市</label>
                <select id="journal-city" value={draft.cityId} aria-invalid={!!fieldErrors.cityId} aria-describedby={fieldErrors.cityId ? 'journal-city-error' : undefined} onChange={(event) => setDraft((previous) => ({ ...previous, cityId: event.target.value, landmarkId: '' }))}>{cities.map((city) => <option key={city.id} value={city.id}>{city.name}</option>)}</select>
                {fieldErrors.cityId && <span id="journal-city-error" className="journal-error">{fieldErrors.cityId}</span>}
                <label htmlFor="journal-landmark">关联地标（可选）</label>
                <select id="journal-landmark" value={draft.landmarkId} aria-invalid={!!fieldErrors.landmarkId} aria-describedby={fieldErrors.landmarkId ? 'journal-landmark-error' : undefined} onChange={(event) => setDraft((previous) => ({ ...previous, landmarkId: event.target.value }))}><option value="">不关联地标</option>{journalLandmarks(cities, draft.cityId).map((landmark) => <option key={landmark.id} value={landmark.id}>{landmark.name}</option>)}</select>
                {fieldErrors.landmarkId && <span id="journal-landmark-error" className="journal-error">{fieldErrors.landmarkId}</span>}
              </> : <p className="journal-fixed-location">{cityName(draft.cityId)}{draft.landmarkId ? ` · ${journalLandmarks(cities, draft.cityId).find((landmark) => landmark.id === draft.landmarkId)?.name ?? draft.landmarkId}` : ''} · 城市与地标不可修改</p>}
              <label htmlFor="journal-entry-title">纪念标题</label>
              <input id="journal-entry-title" value={draft.title} aria-invalid={!!fieldErrors.title} aria-describedby={fieldErrors.title ? 'journal-title-error' : undefined} onChange={(event) => setDraft((previous) => ({ ...previous, title: event.target.value }))} />
              {fieldErrors.title && <span id="journal-title-error" className="journal-error">{fieldErrors.title}</span>}
              <label htmlFor="journal-visited">旅行日期（可选，按实际经历填写）</label>
              <input id="journal-visited" type="date" value={draft.visitedOn} aria-invalid={!!fieldErrors.visitedOn} aria-describedby={fieldErrors.visitedOn ? 'journal-visited-error' : undefined} onChange={(event) => setDraft((previous) => ({ ...previous, visitedOn: event.target.value }))} />
              {fieldErrors.visitedOn && <span id="journal-visited-error" className="journal-error">{fieldErrors.visitedOn}</span>}
              <label htmlFor="journal-note">旅行笔记（可选）</label>
              <textarea id="journal-note" rows={4} value={draft.note} aria-invalid={!!fieldErrors.note} aria-describedby={fieldErrors.note ? 'journal-note-error' : undefined} onChange={(event) => setDraft((previous) => ({ ...previous, note: event.target.value }))} />
              {fieldErrors.note && <span id="journal-note-error" className="journal-error">{fieldErrors.note}</span>}
              <div className="journal-form-actions"><button type="submit" className="paper-button primary" disabled={busy !== null}>{busy === 'saving' ? '正在保存…' : '保存纪念'}</button><button type="button" className="paper-button" onClick={() => { setForm(null); setFieldErrors({}); setFeedback('') }} disabled={busy !== null}>取消</button></div>
            </form>}
            {!visible.length && !form ? <div className="journal-empty"><span aria-hidden="true">✧</span><h3>还没有旅行纪念</h3><p>从北京或广州开始，记录属于你的纸间故事。</p></div> : <div className="journal-list">{visible.map((entry) => <article className="journal-card" key={entry.id}><div className="journal-card-top"><span className="journal-postmark">{cityName(entry.cityId)}</span><small>{landmarkName(entry) ?? '城市纪念'}</small></div><h3>{entry.title}</h3>{entry.visitedOn && <time dateTime={entry.visitedOn}>旅行日期 · {entry.visitedOn}</time>}<p>{entry.note ? entry.note.slice(0, 120) : '尚未写下笔记'}</p><JournalPhotoGallery entryId={entry.id} repository={repository} /><button type="button" className="paper-button" onClick={(event) => { compositionOpener.current = event.currentTarget; setCompositionId(entry.id) }}>制作纸艺纪念页</button><div className="journal-card-actions"><button type="button" className="paper-button" disabled={busy !== null} onClick={() => startEdit(entry)}>编辑</button><button type="button" className="paper-button" disabled={busy !== null} onClick={() => setConfirmId(entry.id)}>删除</button></div>{confirmId === entry.id && <div className="journal-confirm" role="group" aria-label="确认删除纪念"><p>{JOURNAL_DELETE_WARNING}</p><button type="button" className="paper-button primary" disabled={busy !== null} onClick={() => void remove(entry.id)}>{busy === 'deleting' ? '正在删除…' : '确认删除'}</button><button type="button" className="paper-button" disabled={busy !== null} onClick={() => setConfirmId(null)}>取消</button></div>}</article>)}</div>}
          </>}
        </section>
      </div>
      {backupOpen && <Suspense fallback={<div className="composition-overlay" role="status">正在打开数据管理…</div>}><JournalBackupPanel repository={repository} onClose={() => { setBackupOpen(false); requestAnimationFrame(() => backupButton.current?.focus()) }} onRestored={async () => {
        try { const result = await repository.listEntries(); if (!alive.current || !result.ok) return false; setEntries(result.value); return true } catch { return false }
      }} /></Suspense>}
      {compositionId && <JournalCompositionPanel entryId={compositionId} repository={repository} onClose={closeComposition} />}
    </main>
  )
}
