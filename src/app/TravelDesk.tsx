import type { LandmarkJournalIntent } from './journal/landmarkJournal'
import { useEffect, useRef, useState } from 'react'
import { listCityDefinitions } from '../cities'
import { progressRepository } from '../progress/runtime'
import { buildTravelDeskCities } from '../travel-desk/model'
import { JournalPanel } from './journal/JournalPanel'
import { BEIJING_CITY_ID } from '../cities/beijing/data'

export function TravelDesk({ transitioning, onEnterCity, onEnterSandbox, journalIntent, onIntentConsumed }: {
  readonly journalIntent?: LandmarkJournalIntent | null
  readonly onIntentConsumed?: () => void
  readonly transitioning: boolean
  readonly onEnterCity: (cityId: string) => void
  readonly onEnterSandbox: () => void
}) {
  const [prefill, setPrefill] = useState<LandmarkJournalIntent | undefined>()
  const [consumed, setConsumed] = useState<LandmarkJournalIntent | null>(null)
  const [journalOpen, setJournalOpen] = useState(false)
  const journalButton = useRef<HTMLButtonElement>(null)
  const cards = buildTravelDeskCities(listCityDefinitions(), progressRepository.get())

  if (journalIntent && !transitioning && consumed !== journalIntent) {
    setConsumed(journalIntent)
    setPrefill(journalIntent)
    setJournalOpen(true)
  }
  useEffect(() => {
    if (journalIntent && consumed === journalIntent) onIntentConsumed?.()
  }, [journalIntent, consumed, onIntentConsumed])

  if (journalOpen) return <JournalPanel initialIntent={prefill} onClose={() => {
    setJournalOpen(false)
    setPrefill(undefined)
    window.requestAnimationFrame(() => journalButton.current?.focus())
  }} />

  return (
    <main className="travel-desk-shell" aria-labelledby="travel-desk-title">
      <header className="travel-desk-header">
        <div className="desk-mark">CT</div>
        <div>
          <p className="eyebrow">CRAFTTRAVEL · TRAVEL DESK</p>
          <h1 id="travel-desk-title">选择下一座城市</h1>
          <p>翻开一张城市明信片，继续纸间旅行。</p>
        </div>
      </header>

      <section className="travel-desk-rack" aria-label="可探索城市">
        {cards.map((card, index) => (
          <article className={`city-ticket city-ticket-${index % 2 ? 'teal' : 'red'}`} key={card.cityId}>
            <span className="ticket-stamp">{card.name.slice(0, 1)}</span>
            <div className="ticket-copy">
              <p className="ticket-overline">DESTINATION {String(index + 1).padStart(2, '0')}</p>
              <h2>{card.name}</h2>
              <p>可探索地标 {card.totalLandmarks}</p>
              <strong>已发现 {card.discoveredLandmarks} / {card.totalLandmarks} 个地标</strong>
            </div>
            <button type="button" className="paper-button ticket-enter" disabled={transitioning} onClick={() => onEnterCity(card.cityId)}>
              进入城市
            </button>
            {card.cityId === BEIJING_CITY_ID && <button type="button" className="paper-button ticket-sandbox" disabled={transitioning} onClick={onEnterSandbox}>北京沙盘体验（试验）</button>}
          </article>
        ))}
      </section>
      <div className="travel-desk-journal-entry"><button ref={journalButton} type="button" className="paper-button primary" disabled={transitioning} onClick={() => setJournalOpen(true)}>我的旅行手帐</button></div>
      <p className="travel-desk-note">旅行册只展示已登记的城市与地标，不代表真实地理位置或城市间距离。</p>
    </main>
  )
}
