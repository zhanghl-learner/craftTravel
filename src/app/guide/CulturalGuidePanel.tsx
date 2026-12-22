import { resolveGuideTarget, type GuideTarget } from './target'
import { listHotspots } from '../../content/hotspots/registry'
import { useLayoutEffect, useRef, useState } from 'react'
import type { GuideEvidence, LandmarkGuide } from '../../content/guide/types'
import { chapterIndex, chapterLabels, evidenceSources, observationLabels, referenceHref } from './presentation'
import './guide.css'

function Evidence({ evidence }: { readonly evidence: GuideEvidence }) {
  return <details className="cultural-guide-sources"><summary>资料来源 · 最后核对：{evidence.reviewedAt}</summary>
    <p>历史编辑核对记录，不代表来源网页目前可访问。</p>
    <ul>{evidenceSources(evidence).map((source, index) => <li key={evidence.sourceIds[index]}>
      {source ? <><strong>{source.authority}</strong><br />{referenceHref(source.reference)
        ? <a href={referenceHref(source.reference)} target="_blank" rel="noopener noreferrer">{source.title} ↗</a>
        : <span>{source.title}</span>}<small>{source.reference}</small></>
        : <span>资料来源暂不可用（{evidence.sourceIds[index]}）</span>}
    </li>)}</ul>
  </details>
}
export function CulturalGuidePanel({ guide, onClose, onDisplayFailure, initialTarget, origin = 'card', presentation = 'paper' }: {
  readonly initialTarget?: GuideTarget; readonly origin?: 'card' | 'hotspot'; readonly presentation?: 'paper' | 'sandbox'; readonly guide: LandmarkGuide; readonly onClose: () => void; readonly onDisplayFailure: () => void
}) {
  const target = resolveGuideTarget(guide, initialTarget)
  if (!target) throw new Error('Invalid cultural Guide target')
  const [index, setIndex] = useState(target.index)
  const [highlight, setHighlight] = useState(target.observationId)
  const dialog = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const chapter = guide.chapters[chapterIndex(index, guide.chapters.length)]
  useLayoutEffect(() => {
    const node = dialog.current!
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    try { node.showModal(); document.body.style.overflow = 'hidden'; close.current?.focus() }
    catch { onDisplayFailure() }
    return () => {
      // The consumer restores focus only on a normal close. Suppress the browser's
      // unconditional return-to-opener during navigation, restoring this flag immediately.
      const wasInert = previousFocus?.inert ?? false
      if (previousFocus) previousFocus.inert = true
      try { node.close() } finally {
        if (previousFocus) previousFocus.inert = wasInert
        document.body.style.overflow = previousOverflow
      }
    }
  }, [onDisplayFailure])
  useLayoutEffect(() => {
    if (!target.observationId) return
    const body = scroll.current!, node = body.querySelector<HTMLElement>(`[data-observation-id="${target.observationId}"]`)
    if (node) body.scrollTop = node.getBoundingClientRect().top - body.getBoundingClientRect().top + body.scrollTop - 16
  }, [target.observationId])
  const turn = (next: number) => { setHighlight(undefined); setIndex(chapterIndex(next, guide.chapters.length)); scroll.current?.scrollTo({ top: 0 }) }
  return <dialog ref={dialog} className="cultural-guide-dialog" aria-labelledby="cultural-guide-title"
    onKeyDown={(event) => {
      if (event.key !== 'Tab') return
      const items = [...event.currentTarget.querySelectorAll<HTMLElement>('button, a[href], summary, [tabindex]')]
        .filter((node) => node.tabIndex >= 0 && !node.hasAttribute('disabled') && node.getClientRects().length > 0)
      const first = items[0], last = items.at(-1)
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
    }}
    onCancel={(event) => { event.preventDefault(); event.stopPropagation(); onClose() }}>
    <header className="cultural-guide-header"><div><p className="cultural-guide-kicker">纸间旅行 · 文化手册</p><h2 id="cultural-guide-title">{guide.title}</h2></div>
      <button ref={close} type="button" className="paper-button" onClick={onClose}>{presentation === 'sandbox' ? '返回沙盘场景' : origin === 'card' ? '返回地标介绍' : '返回纸艺场景'}</button></header>
    <nav className="cultural-guide-nav" aria-label="文化手册章节">{guide.chapters.map((item, i) =>
      <button className="paper-button" type="button" key={item.id} aria-current={i === index ? 'page' : undefined} onClick={() => turn(i)}>{chapterLabels[item.kind]}</button>)}</nav>
    <div ref={scroll} className="cultural-guide-scroll" tabIndex={0} role="region" aria-label="文化手册正文">
      <p className="cultural-guide-introduction">{guide.introduction}</p>
      {presentation === 'sandbox' && <p className="cultural-guide-context-note">“纸艺观察”是项目既有内容表述；当前沙盘暂不提供对应三维热点入口。</p>}
      {highlight && <p className="cultural-guide-target-note" role="status">已定位到观察点：{chapter.observations.find((item) => item.id === highlight)?.title}</p>}
      <article key={chapter.id} className="cultural-guide-chapter"><p className="cultural-guide-kicker">{chapterLabels[chapter.kind]} · {index + 1} / {guide.chapters.length}</p>
        <h3>{chapter.title}</h3><p>{chapter.body}</p><Evidence evidence={chapter.evidence} />
        <div className="cultural-guide-observations">{chapter.observations.map((observation) => <section key={observation.id} data-observation-id={observation.id} data-target={highlight === observation.id} className={`cultural-guide-observation cultural-guide-${observation.kind}`}>
          <strong className="cultural-guide-kind">{observationLabels[observation.kind]}</strong><h4>{observation.title}</h4><p>{observation.body}</p>
          {observation.evidence ? <Evidence evidence={observation.evidence} /> : <small>项目纸艺表达，非真实建筑复原；{presentation === 'sandbox' ? '当前沙盘暂未提供三维观察入口。' : listHotspots().some((item) => item.observationId === observation.id && item.landmarkId === guide.landmarkId) ? '可在纸艺场景观察。' : '此观察点尚未关联三维热点。'}</small>}
        </section>)}</div>
      </article>
    </div>
    <footer className="cultural-guide-footer"><button className="paper-button" type="button" disabled={index === 0} onClick={() => turn(index - 1)}>上一章</button>
      <span role="status" aria-live="polite">{chapterLabels[chapter.kind]} · {index + 1} / {guide.chapters.length}</span>
      <button className="paper-button" type="button" disabled={index === guide.chapters.length - 1} onClick={() => turn(index + 1)}>下一章</button></footer>
  </dialog>
}
