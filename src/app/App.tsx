import { LandmarkHotspots } from './guide/LandmarkHotspots'
import { getHotspot, type HotspotDefinition } from '../content/hotspots/registry'
import { resolveGuideTarget, type GuideTarget } from './guide/target'
import { progressRepository } from '../progress/runtime'
import { landmarkJournalDraft, type LandmarkJournalIntent } from './journal/landmarkJournal'
import { listCityDefinitions } from '../cities'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getLandmarkGuide, type LandmarkGuide } from '../content/guide/registry'
import type { SceneSuspensionAccess } from '../runtime/sceneSuspension'
import { bindSceneSuspension } from './sceneSuspensionAccess'
import { GuideSessionOwner } from './guide/guideSession'
import { eligibleGuide, eligibleSandboxGuide } from './guide/presentation'
import { CulturalGuidePanel } from './guide/CulturalGuidePanel'
import { getCityDefinition } from '../cities'
import { BEIJING_CITY_ID, TEMPLE_OF_HEAVEN_ID } from '../cities/beijing/data'
import { GUANGZHOU_CITY_ID } from '../cities/guangzhou/data'
import { getLandmarkContent } from '../content/registry'
import { getLandmarkContentEvidence } from '../content/evidence'
import { getContentSource } from '../content/sources'
import { TravelDesk } from './TravelDesk'
import { listenToHistory, pushProductLocation, replaceProductLocation } from '../navigation/browserHistory'
import { needsProductNormalization, parseProductLocation, resolveInitialLocation, type ProductLocation } from '../navigation/productLocation'
import type { JourneySession } from '../regional-journey/types'
import { mountProductScene } from '../runtime/productSceneMount'
import type { SceneHost } from '../runtime/sceneHost'
import type { SandboxLandscapeMountedScene } from '../sandbox/landscape/sceneModule'
import type { LandscapeSnapshot } from '../sandbox/landscape/createLandscape'
import {
  cancelSceneTransition,
  completeSceneTransition,
  initialTravelSceneState,
  requestTravel,
  requestJourneyReturn,
  requestSyntheticJourney,
  requestTravelDeskReturn,
  requestWorldMapReturn,
  requestBeijingRuntime,
  sameSceneLocation,
  type SceneLocation,
  type TravelSceneState,
} from '../runtime/travelSceneState'

function createInitialStatus(): CraftTravelStatusDetail {
  return {
    mode: 'IDLE',
    distance: 24,
    proximity: 'FOLDED',
    hint: '点击纸面开始旅行，靠近城市地标观察纸艺展开',
  }
}

type TransitionPhase = 'IDLE' | 'COVERING' | 'COVERED' | 'REVEALING'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function WorldMapPrototypeUi({ transitioning, onEnterBeijing, onEnterGuangzhou, onSyntheticJourney }: {
  readonly transitioning: boolean
  readonly onEnterBeijing: () => void
  readonly onEnterGuangzhou: () => void
  readonly onSyntheticJourney: () => void
}) {
  const [selected, setSelected] = useState<CraftTravelRegionSelectDetail>({ regionId: null, name: null })

  useEffect(() => {
    const onRegionSelect = (event: CustomEvent<CraftTravelRegionSelectDetail>) => setSelected(event.detail)
    window.addEventListener('crafttravel:region-select', onRegionSelect)
    return () => window.removeEventListener('crafttravel:region-select', onRegionSelect)
  }, [])

  return (
    <main className="ui-shell world-map-shell">
      <header className="brand-card world-map-brand" aria-label="CraftTravel World Map Renderer Prototype">
        <span className="brand-stamp">CT</span>
        <span><strong>CraftTravel</strong><small>World Map Renderer Prototype</small></span>
      </header>

      <aside className="prototype-card" aria-label="Synthetic geography warning">
        <p className="eyebrow">P5 · SCENE LIFECYCLE TEST</p>
        <h1>合成纸艺地图</h1>
        <strong>SYNTHETIC GEOGRAPHY</strong>
        <strong>NOT PRODUCTION CHINA MAP</strong>
        <p>仅用于验证厚卡纸区域、真实孔洞、MultiPolygon 分组和场景生命周期。没有真实省界、城市映射或正式旅行入口。</p>
        <div className="prototype-key">
          <span><i className="swatch swatch-north" /> Fixture North</span>
          <span><i className="swatch swatch-south" /> Fixture South</span>
        </div>
      </aside>

      <aside className="travel-debug-card" aria-label="Debug scene transition controls">
        <p className="eyebrow">DEBUG TRANSITION</p>
        <strong>NOT GEOGRAPHICALLY LINKED TO FIXTURE REGION</strong>
        <p>这些入口只验证 World Map 与独立城市场景的 mount / dispose 生命周期。</p>
        <button type="button" className="paper-button primary" disabled={transitioning} onClick={onEnterBeijing}>ENTER BEIJING TEST SCENE</button>
        <button type="button" className="paper-button" disabled={transitioning} onClick={onEnterGuangzhou}>ENTER GUANGZHOU TEST SCENE</button>
        <div className="journey-debug-divider" aria-hidden="true" />
        <p className="eyebrow">DEBUG JOURNEY</p>
        <strong>NOT LINKED TO FIXTURE REGION SELECTION · NOT REAL GEOGRAPHY</strong>
        <button type="button" className="paper-button journey-button" disabled={transitioning} onClick={onSyntheticJourney}>START SYNTHETIC WALK</button>
        <button type="button" className="paper-button" disabled title="徒步模式将在跨城路线系统完成后开放">WALK · 暂不可用</button>
        <small>上方是独立 synthetic debug 入口；正式跨城 WALK 仍未开放。</small>
      </aside>

      <section className="map-status" aria-live="polite">
        <span className="map-status-mark">MAP</span>
        <div><small>HOVER TO LIFT · CLICK TO SELECT</small><strong>{selected.regionId ? `已选择 ${selected.name} · ${selected.regionId}` : '尚未选择合成区域'}</strong></div>
      </section>
    </main>
  )
}

function RegionalJourneyApp({ onComplete }: { readonly onComplete: () => void }) {
  const [progress, setProgress] = useState<CraftTravelJourneyProgressDetail>({
    journeyId: 'synthetic-walk-demo', segmentIndex: 0, segmentProgress: 0, overallProgress: 0,
  })
  const [scenicRevealed, setScenicRevealed] = useState(false)
  const [complete, setComplete] = useState(false)

  useEffect(() => {
    let completionTimer: number | null = null
    const onProgress = (event: CustomEvent<CraftTravelJourneyProgressDetail>) => setProgress(event.detail)
    const onEncounter = (event: CustomEvent<CraftTravelJourneyEncounterDetail>) => {
      if (event.detail.kind === 'SCENIC') setScenicRevealed(true)
    }
    const onJourneyComplete = (event: CustomEvent<{ journeyId: string }>) => {
      if (event.detail.journeyId !== 'synthetic-walk-demo') return
      setComplete(true)
      completionTimer = window.setTimeout(onComplete, 750)
    }
    window.addEventListener('crafttravel:journey-progress', onProgress)
    window.addEventListener('crafttravel:journey-encounter', onEncounter)
    window.addEventListener('crafttravel:journey-complete', onJourneyComplete)
    return () => {
      window.removeEventListener('crafttravel:journey-progress', onProgress)
      window.removeEventListener('crafttravel:journey-encounter', onEncounter)
      window.removeEventListener('crafttravel:journey-complete', onJourneyComplete)
      if (completionTimer !== null) window.clearTimeout(completionTimer)
    }
  }, [onComplete])

  const percent = Math.round(progress.overallProgress * 100)
  return (
    <main className="ui-shell journey-shell">
      <header className="brand-card journey-brand" aria-label="CraftTravel Synthetic Regional Journey">
        <span className="brand-stamp">CT</span>
        <span><strong>CraftTravel</strong><small>Regional Journey Prototype</small></span>
      </header>
      <aside className="journey-warning-card">
        <p className="eyebrow">P6-B · PLAYER-CONTROLLED WALK</p>
        <h1>合成长卷旅途</h1>
        <strong>SYNTHETIC JOURNEY</strong>
        <strong>NOT REAL CHINA ROUTE</strong>
        <p>使用 WASD / 方向键，或点击纸面沿长卷前进。路线、距离与风景均为交互原型。</p>
        {scenicRevealed && <small className="journey-discovery">SCENIC PAPER VIEW · 已展开</small>}
      </aside>
      <section className={`journey-progress-card ${complete ? 'is-complete' : ''}`} aria-live="polite">
        <span className="journey-seal">行</span>
        <div>
          <small>{complete ? 'JOURNEY COMPLETE' : `SEGMENT ${progress.segmentIndex + 1} / 3`}</small>
          <strong>{complete ? '长卷旅途完成，正在返回纸艺地图' : '沿纸路继续前行'}</strong>
        </div>
        <b>{percent}%</b>
        <div className="journey-progress-track" aria-label={`旅途进度 ${percent}%`}><i style={{ width: `${percent}%` }} /></div>
      </section>
    </main>
  )
}

function CityLocalApp({ cityId, generation, guideBinding, guideOwner, isTransitioning, generationCurrent, transitionPrototype, transitioning, onOpenTravelDesk, onOpenSandbox, onRecordMemory, onReturnToWorldMap }: { readonly generation: SceneSuspensionAccess | undefined; readonly guideBinding: ReturnType<typeof bindSceneSuspension>; readonly guideOwner: GuideSessionOwner; readonly generationCurrent: () => boolean; readonly isTransitioning: () => boolean; readonly cityId: string; readonly transitionPrototype: boolean; readonly transitioning: boolean; readonly onOpenTravelDesk: () => void; readonly onOpenSandbox: () => void; readonly onRecordMemory: (intent: LandmarkJournalIntent) => void; readonly onReturnToWorldMap: () => void }) {
  const city = getCityDefinition(cityId)
  if (!city) throw new Error(`Unknown CraftTravel city UI: ${cityId}`)
  const [status, setStatus] = useState(createInitialStatus)
  const [activeLandmarkId, setActiveLandmarkId] = useState<string | null>(null)
  const [aboutOpen, setAboutOpen] = useState(true)
  const [openedGuide, setOpenedGuide] = useState<{ guide: LandmarkGuide; identity: object; sequence: number; origin: 'card' | 'hotspot'; target?: GuideTarget } | null>(null)
  const bookSequence = useRef(0)
  const [bookEpoch, setBookEpoch] = useState(0)
  const [returningHotspot, setReturningHotspot] = useState<{ id: string; generation: SceneSuspensionAccess | undefined } | null>(null)
  const onHotspotReturned = useCallback(() => setReturningHotspot(null), [])
  const closeGuide = useCallback(() => { if (openedGuide) guideOwner.close(openedGuide.identity) }, [guideOwner, openedGuide])
  const failGuide = useCallback(() => { if (openedGuide) guideOwner.displayFailed(openedGuide.identity) }, [guideOwner, openedGuide])

  useEffect(() => {
    const onStatus = (event: CustomEvent<CraftTravelStatusDetail>) => setStatus(event.detail)
    const onLandmark = (event: CustomEvent<{ id: string }>) => {
      if (guideOwner.visible || isTransitioning()) return
      const id = event.detail?.id
      if (typeof id === 'string' && city.landmarks.some((landmark) => landmark.id === id) && getLandmarkContent(id)?.cityId === cityId) setActiveLandmarkId(id)
    }
    window.addEventListener('crafttravel:status', onStatus)
    window.addEventListener('crafttravel:landmark', onLandmark)
    window.dispatchEvent(new CustomEvent('crafttravel:request-status'))
    return () => {
      window.removeEventListener('crafttravel:status', onStatus)
      window.removeEventListener('crafttravel:landmark', onLandmark)
    }
  }, [cityId, city, guideOwner, isTransitioning])

  const closeLandmark = () => {
    if (guideOwner.visible) return
    setActiveLandmarkId(null)
    window.dispatchEvent(new CustomEvent('crafttravel:close-card'))
  }
  const activeLandmarkContent = activeLandmarkId && city.landmarks.some((landmark) => landmark.id === activeLandmarkId)
    ? getLandmarkContent(activeLandmarkId)
    : undefined
  const discovered = !!activeLandmarkContent && activeLandmarkContent.cityId === cityId && progressRepository.get().landmarks[activeLandmarkContent.landmarkId]?.discovered === true
  const activeEvidence = activeLandmarkId ? getLandmarkContentEvidence(activeLandmarkId) : undefined
  const guide = activeLandmarkId ? getLandmarkGuide(activeLandmarkId) : undefined
  const canRead = eligibleGuide(city, activeLandmarkId, discovered, guide)
  const openBook = (book: LandmarkGuide, opener: HTMLButtonElement, origin: 'card' | 'hotspot', target?: GuideTarget, hotspotId?: string) => {
    if (!generationCurrent() || !eligibleGuide(city, book.landmarkId, progressRepository.get().landmarks[book.landmarkId]?.discovered === true, book) || !resolveGuideTarget(book, target)) return
    const identity = {}
    const opened = guideOwner.open({ identity, generation, acquire: guideBinding.acquire, hide: (restoreFocus) => {
      setOpenedGuide(null)
      if (!restoreFocus) return
      if (origin === 'hotspot') setReturningHotspot(hotspotId ? { id: hotspotId, generation } : null)
      else queueMicrotask(() => { if (opener.isConnected && generationCurrent()) opener.focus() })
    } })
    if (opened) { const sequence = ++bookSequence.current; setBookEpoch(sequence); setOpenedGuide({ guide: book, identity, sequence, origin, target }) }
  }
  const openGuide = (opener: HTMLButtonElement) => {
    if (guide && canRead) openBook(guide, opener, 'card')
  }
  const openHotspot = (definition: HotspotDefinition, opener: HTMLButtonElement) => {
    if (getHotspot(definition.id) !== definition || definition.cityId !== cityId) return
    const book = getLandmarkGuide(definition.landmarkId)
    if (book) openBook(book, opener, 'hotspot', definition, definition.id)
  }

  return (
    <main className="ui-shell">
      <header className="brand-card" aria-label="CraftTravel 纸间旅行">
        <span className="brand-stamp">CT</span>
        <span><strong>CraftTravel</strong><small>{`纸间旅行 · ${city.name}试验页`}</small></span>
      </header>

      <aside className={`guide-card ${aboutOpen ? '' : 'is-collapsed'}`}>
        <button className="fold-tab" type="button" onClick={() => setAboutOpen((value) => !value)}>{aboutOpen ? '收起' : '玩法'}</button>
        {aboutOpen && (
          <div>
            <p className="eyebrow">PHASE 0 · 纸艺核心验证</p>
            <h1>走近一座城，<br />翻开一页故事。</h1>
            <p>点击纸面移动旅行者，或使用 WASD / 方向键。靠近城市地标，观察纸艺展开；完成发现后可点击建筑阅读介绍，纸艺标签会指向可阅读的细节，只作阅读入口，不影响自由探索。</p>
            <div className="legend"><span><i className="dot dot-red" /> 点击移动</span><span><i className="dot dot-teal" /> 靠近发现</span></div>
          </div>
        )}
      </aside>

      {transitionPrototype && (
        <button className="return-map-button paper-button" type="button" disabled={transitioning} onClick={onReturnToWorldMap}>返回纸艺地图（测试）</button>
      )}
      <button className={`travel-desk-button paper-button ${transitionPrototype ? 'travel-desk-button-with-debug' : ''}`} type="button" disabled={transitioning} onClick={onOpenTravelDesk}>旅行目的地</button>
      {cityId === BEIJING_CITY_ID && <button className="sandbox-entry-button paper-button" type="button" disabled={transitioning} onClick={onOpenSandbox}>北京沙盘体验（试验）</button>}

      <section className="status-ribbon" aria-live="polite">
        <span className="location-pin">{city.name.slice(0, 1)}</span>
        <div><small>{status.mode === 'WALKING' ? `正在${city.name}步行` : `${city.name} · 局部测试地形`}</small><strong>{status.hint}</strong></div>
        <div className="distance"><b>{Math.round(status.distance)}</b><span>纸尺单位</span></div>
        <div className="progress" aria-label={`接近进度 ${Math.round(Math.max(0, 100 - status.distance * 5))}%`}><i style={{ width: `${Math.max(4, Math.min(100, 100 - status.distance * 5))}%` }} /></div>
      </section>

      <div className="corner-note" aria-hidden="true"><span>拖动观察</span><span>滚轮缩放</span></div>

      {activeLandmarkContent && (
        <section className="landmark-card" role="dialog" aria-modal="false" aria-labelledby="landmark-title">
          <button className="close-card" type="button" onClick={closeLandmark} aria-label="关闭介绍">×</button>
          <p className="eyebrow">城市地标</p>
          {discovered && <div className="landmark-journal-entry"><strong>虚拟探索印章 · 已发现</strong><p>虚拟发现与个人旅行纪念相互独立，不代表已实地到访。</p><button type="button" className="paper-button primary" disabled={transitioning} onClick={() => onRecordMemory({ cityId, landmarkId: activeLandmarkContent.landmarkId })}>记录旅行纪念</button></div>}
          {canRead && <div className="cultural-guide-entry"><button type="button" className="paper-button" disabled={transitioning} onClick={(event) => openGuide(event.currentTarget)}>翻开文化手册</button></div>}
          {activeLandmarkContent.postmark && (
            <div className="postmark">{activeLandmarkContent.postmark.overline}<br /><b>{activeLandmarkContent.postmark.label}</b></div>
          )}
          <h2 id="landmark-title">{activeLandmarkContent.title}</h2>
          <p className="landmark-lead">{activeLandmarkContent.summary}</p>
          <div className="landmark-copy">
            {activeLandmarkContent.sections.map((section) => (
              <section key={section.id}><h3>{section.heading}</h3><p>{section.body}</p></section>
            ))}
          </div>
          {activeLandmarkContent.details?.length ? (
            <dl>
              {activeLandmarkContent.details.map((detail) => (
                <div key={detail.id}><dt>{detail.term}</dt><dd>{detail.description}</dd></div>
              ))}
            </dl>
          ) : null}
          {activeLandmarkContent.tips?.map((tip) => <p className="source-note" key={tip}>{tip}</p>)}
          {activeEvidence && (
            <div className="content-provenance">
              <strong>资料来源 · {activeEvidence.sourceIds.length}</strong>
              <ul>{activeEvidence.sourceIds.map((sourceId) => {
                const source = getContentSource(sourceId)
                if (!source) return null
                const label = `${source.authority} · ${source.title}`
                return <li key={sourceId}>{/^https?:\/\//.test(source.reference) ? <a href={source.reference} target="_blank" rel="noreferrer">{label} ↗</a> : <span>{label} · {source.reference}</span>}</li>
              })}</ul>
              <small>最后核对：{activeEvidence.reviewedAt}</small>
            </div>
          )}
        </section>
      )}
      <LandmarkHotspots cityId={cityId} generation={generation} current={generationCurrent} modal={!!openedGuide} epoch={bookEpoch} returning={returningHotspot?.generation === generation ? returningHotspot?.id ?? null : null} onReturned={onHotspotReturned} onActivate={openHotspot} />
      {openedGuide && <CulturalGuidePanel key={openedGuide.sequence} guide={openedGuide.guide} origin={openedGuide.origin} initialTarget={openedGuide.target} onClose={closeGuide} onDisplayFailure={failGuide} />}
    </main>
  )
}

function BeijingSandboxApp({ transitioning, quality, landmark, canRead, guideOpen, onOpenGuide, onToggleQuality, onReturnToPaper, onOpenTravelDesk }: { readonly transitioning: boolean; readonly quality: 'standard' | 'high'; readonly landmark?: LandscapeSnapshot['landmark']; readonly canRead: boolean; readonly guideOpen: boolean; readonly onOpenGuide: (opener: HTMLButtonElement) => void; readonly onToggleQuality: () => void; readonly onReturnToPaper: () => void; readonly onOpenTravelDesk: () => void }) {
  const discoveryText = landmark?.lifecycle.revealState === 'RESTING' ? '祈年殿尚未营建；走近广场可开始。'
    : landmark?.lifecycle.revealState === 'REVEALING' ? '祈年殿正在营建。'
    : landmark?.saveState === 'unsaved' ? '祈年殿已建成，本次探索已完成；存档未能永久保存。'
    : landmark?.saveState === 'saved' ? '祈年殿已建成，虚拟探索印章已保存。'
    : '祈年殿已建成，已从旅行进度恢复。'
  return <main className="sandbox-product-shell" aria-label="北京沙盘体验（试验）">
    <header className="sandbox-product-card">
      <p className="eyebrow">北京 · 局部探索预览</p>
      <h1>北京沙盘体验（试验）</h1>
      <p>游走祈年殿周边的立体沙盘。使用 WASD 或方向键移动，点击地面前往目标；可沿道路与桥梁探索。</p>
      <small>这是局部场景试验，不包含颐和园、三维文化热点或实地打卡，也不代表完整北京地图。</small>
      <p className="sandbox-discovery-status" role="status" aria-live="polite">{discoveryText}</p>
      {canRead && <button type="button" className="paper-button sandbox-guide-entry" aria-haspopup="dialog" aria-expanded={guideOpen} disabled={transitioning} onClick={(event) => onOpenGuide(event.currentTarget)}>翻开文化手册</button>}
    </header>
    <nav className="sandbox-product-actions" aria-label="北京沙盘导航">
      <button type="button" className="paper-button" aria-pressed={quality === 'high'} disabled={transitioning} onClick={onToggleQuality}>画质：{quality === 'high' ? '高' : '标准'}</button>
      <button type="button" className="paper-button primary" disabled={transitioning} onClick={onReturnToPaper}>返回纸艺北京</button>
      <button type="button" className="paper-button" disabled={transitioning} onClick={onOpenTravelDesk}>旅行目的地</button>
    </nav>
  </main>
}

function RecoveryPanel({ message, transitioning, onRetry, onReturn }: { readonly message: string; readonly transitioning: boolean; readonly onRetry: () => void; readonly onReturn: () => void }) {
  return <main className="sandbox-recovery" role="alert">
    <h1>场景暂时无法打开</h1><p>{message}</p>
    <button type="button" className="paper-button primary" disabled={transitioning} onClick={onRetry}>重试返回原场景</button>
    <button type="button" className="paper-button" disabled={transitioning} onClick={onReturn}>返回旅行目的地</button>
  </main>
}

function TransitionOverlay({ phase, destination }: { readonly phase: TransitionPhase; readonly destination: SceneLocation }) {
  if (phase === 'IDLE') return null
  const destinationLabel = destination.type === 'WORLD_MAP'
    ? '合成纸艺地图'
    : destination.type === 'TRAVEL_DESK'
      ? '旅行目的地'
      : destination.type === 'REGIONAL_JOURNEY'
      ? '折页旅行长卷'
      : destination.runtime === 'sandbox'
        ? '北京沙盘体验（试验）'
        : `${getCityDefinition(destination.cityId)?.name ?? destination.cityId}纸艺场景`
  return (
    <div className={`paper-transition paper-transition-${phase.toLowerCase()}`} role="status" aria-live="polite">
      <div className="paper-transition-sheet">
        <i className="paper-transition-crease" aria-hidden="true" />
        <span>正在展开{destinationLabel}</span>
        <small>{destination.type === 'CITY_LOCAL' && destination.runtime === 'sandbox' ? 'SANDBOX SCENE LOADING' : 'PAPER SCENE TRANSITION'}</small>
      </div>
    </div>
  )
}

export function App({ sceneMode, sceneHost, initialError = null, initialRecoveryFailed = false, initialSandboxScene }: { readonly sceneMode: SceneLocation; readonly sceneHost: SceneHost; readonly initialError?: string | null; readonly initialRecoveryFailed?: boolean; readonly initialSandboxScene?: SandboxLandscapeMountedScene }) {
  const [journalIntent, setJournalIntent] = useState<LandmarkJournalIntent | null>(null)
  const intentGeneration = useRef(0)
  const [sceneState, setSceneState] = useState<TravelSceneState>(() => initialTravelSceneState(sceneMode))
  const [displayLocation, setDisplayLocation] = useState<SceneLocation>(sceneMode)
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('IDLE')
  const [transitionError, setTransitionError] = useState<string | null>(initialError)
  const [recoveryFailed, setRecoveryFailed] = useState(initialRecoveryFailed)
  const [recoveryTarget, setRecoveryTarget] = useState<SceneLocation>({ type: 'CITY_LOCAL', cityId: BEIJING_CITY_ID })
  const sandboxSceneRef = useRef<SandboxLandscapeMountedScene | undefined>(initialSandboxScene)
  const [sandboxScene, setSandboxScene] = useState<SandboxLandscapeMountedScene | undefined>(initialSandboxScene)
  const [sandboxLandmark, setSandboxLandmark] = useState<LandscapeSnapshot['landmark']>(initialSandboxScene?.getLandscapeSnapshot().landmark)
  const [sandboxQuality, setSandboxQuality] = useState<'standard' | 'high'>(initialSandboxScene?.getLandscapeSnapshot().quality ?? 'standard')
  useEffect(() => sandboxScene?.subscribeDiscovery(setSandboxLandmark), [sandboxScene])
  const [debugPrototypeActive, setDebugPrototypeActive] = useState(sceneMode.type === 'WORLD_MAP')
  const sceneStateRef = useRef(sceneState)
  sceneStateRef.current = sceneState
  const transitionLock = useRef(false)
  const transitionAbort = useRef<AbortController | null>(null)
  const [guideError, setGuideError] = useState<string | null>(null)
  const [guideOwner] = useState(() => new GuideSessionOwner(() => sceneHost.getSuspensionAccess(), () => transitionLock.current, setGuideError))
  const [openedSandboxGuide, setOpenedSandboxGuide] = useState<{ readonly identity: object; readonly sequence: number; readonly guide: LandmarkGuide } | null>(null)
  const sandboxGuideSequence = useRef(0)
  useEffect(() => guideOwner.attach(), [guideOwner])
  const generation = sceneHost.getSuspensionAccess()
  const guideBinding = useMemo(() => {
    // The facade identity participates even for a same-city rollback/remount.
    if (generation !== sceneHost.getSuspensionAccess()) return bindSceneSuspension(sceneHost, () => true)
    return bindSceneSuspension(sceneHost, () => transitionLock.current)
  }, [sceneHost, generation])
  const generationCurrent = useCallback(() => generation !== undefined && generation === sceneHost.getSuspensionAccess() && !transitionLock.current, [generation, sceneHost])
  const isTransitioning = useCallback(() => transitionLock.current, [])
  const closeSandboxGuide = useCallback(() => { if (openedSandboxGuide) guideOwner.close(openedSandboxGuide.identity) }, [guideOwner, openedSandboxGuide])
  const failSandboxGuide = useCallback(() => { if (openedSandboxGuide) guideOwner.displayFailed(openedSandboxGuide.identity) }, [guideOwner, openedSandboxGuide])
  const pendingHistoryLocation = useRef<SceneLocation | null>(null)
  const navigateHistoryRef = useRef<(target: SceneLocation) => void>(() => {})
  const journeyStartLock = useRef(false)
  const journeySession = useRef<JourneySession | null>(null)
  const transitionPrototype = sceneMode.type === 'WORLD_MAP'

  const runTransition = async (transition: Extract<TravelSceneState, { status: 'TRANSITIONING' }>, source: 'USER' | 'HISTORY' | 'DEBUG' = 'DEBUG') => {
    if (transitionLock.current) return
    transitionLock.current = true
    const controller = new AbortController()
    transitionAbort.current = controller
    if (generation) window.dispatchEvent(new CustomEvent('crafttravel:hotspots-gate', { detail: { instanceId: generation.instanceId, suppressed: true } }))
    guideOwner.hideForNavigation()
    setTransitionError(null)
    setSceneState(transition)
    setTransitionPhase('COVERING')

    try {
      await delay(320)
      setTransitionPhase('COVERED')
      if (transition.to.type === 'TRAVEL_DESK') {
        sceneHost.dispose()
        sandboxSceneRef.current = undefined
        setSandboxScene(undefined)
      } else {
        const mounted = await mountProductScene(sceneHost, transition.to, journeySession.current ?? undefined, controller.signal, (scene) => {
          sandboxSceneRef.current = scene
          setSandboxScene(scene)
          setSandboxQuality(scene.getLandscapeSnapshot().quality)
        })
        if (!mounted) throw new Error('Scene mount was superseded')
        if (transition.to.type !== 'CITY_LOCAL' || transition.to.runtime !== 'sandbox') { sandboxSceneRef.current = undefined; setSandboxScene(undefined) }
      }
      setDisplayLocation(transition.to)
      setRecoveryFailed(false)
      setTransitionPhase('REVEALING')
      await delay(350)
      sceneStateRef.current = completeSceneTransition(transition)
      setSceneState(sceneStateRef.current)
      if (source === 'USER') pushProductLocation(transition.to as ProductLocation)
      setTransitionPhase('IDLE')
      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown scene transition error'
      let restored = false
      try {
        if (transition.from.type === 'TRAVEL_DESK') {
          sceneHost.dispose()
          sandboxSceneRef.current = undefined
          setSandboxScene(undefined)
        } else {
          if (!await mountProductScene(sceneHost, transition.from, journeySession.current ?? undefined, undefined, (scene) => {
            sandboxSceneRef.current = scene
            setSandboxScene(scene)
            setSandboxQuality(scene.getLandscapeSnapshot().quality)
          })) throw new Error('Scene recovery was superseded')
          if (transition.from.type !== 'CITY_LOCAL' || transition.from.runtime !== 'sandbox') { sandboxSceneRef.current = undefined; setSandboxScene(undefined) }
        }
        setDisplayLocation(transition.from)
        restored = true
      } catch {
        sceneHost.dispose()
        sandboxSceneRef.current = undefined
        setSandboxScene(undefined)
        setRecoveryTarget(transition.from)
        setRecoveryFailed(true)
        setDisplayLocation({ type: 'TRAVEL_DESK' })
      }
      sceneStateRef.current = restored ? cancelSceneTransition(transition) : initialTravelSceneState({ type: 'TRAVEL_DESK' })
      setSceneState(sceneStateRef.current)
      if (source === 'HISTORY' && !pendingHistoryLocation.current) {
        if (restored && transition.from.type === 'WORLD_MAP') window.history.replaceState(null, '', `${window.location.pathname}?scene=world-map-test${window.location.hash}`)
        else replaceProductLocation((restored ? transition.from : { type: 'TRAVEL_DESK' }) as ProductLocation)
      }
      else if (!restored && !pendingHistoryLocation.current) replaceProductLocation({ type: 'TRAVEL_DESK' })
      if (!controller.signal.aborted || !restored) setTransitionError(`场景切换失败：${message}${restored ? '' : '；原场景也无法恢复'}`)
      setTransitionPhase('REVEALING')
      await delay(350)
      setTransitionPhase('IDLE')
      return false
    } finally {
      transitionLock.current = false
      if (transitionAbort.current === controller) transitionAbort.current = null
      if (generation) window.dispatchEvent(new CustomEvent('crafttravel:hotspots-gate', { detail: { instanceId: generation.instanceId, suppressed: false } }))
      guideOwner.finishNavigation()
      const pending = pendingHistoryLocation.current
      pendingHistoryLocation.current = null
      if (pending) queueMicrotask(() => navigateHistory(pending))
    }
  }

  const navigateHistory = (target: SceneLocation) => {
    intentGeneration.current += 1
    setJournalIntent(null)
    if (transitionLock.current) { pendingHistoryLocation.current = target; transitionAbort.current?.abort(); return }
    const current = sceneStateRef.current
    if (current.status !== 'ACTIVE') { pendingHistoryLocation.current = target; return }
    if (sameSceneLocation(current.location, target)) return
    if (target.type === 'WORLD_MAP') setDebugPrototypeActive(true)
    const transition: Extract<TravelSceneState, { status: 'TRANSITIONING' }> = { status: 'TRANSITIONING', from: current.location, to: target, travelMode: 'FAST_TRAVEL' }
    void runTransition(transition, 'HISTORY')
  }
  navigateHistoryRef.current = navigateHistory

  useEffect(() => listenToHistory(() => {
    const target = resolveInitialLocation(window.location.search)
    if (target.type !== 'WORLD_MAP' && needsProductNormalization(window.location.search)) replaceProductLocation(parseProductLocation(window.location.search))
    navigateHistoryRef.current(target)
  }), [])

  const enterBeijing = () => {
    const currentState = sceneStateRef.current
    const transition = requestTravel(currentState, { mode: 'FAST_TRAVEL', destinationCityId: BEIJING_CITY_ID })
    if (transition.status === 'TRANSITIONING' && transition !== currentState) void runTransition(transition)
  }

  const enterGuangzhou = () => {
    const currentState = sceneStateRef.current
    const transition = requestTravel(currentState, { mode: 'FAST_TRAVEL', destinationCityId: GUANGZHOU_CITY_ID })
    if (transition.status === 'TRANSITIONING' && transition !== currentState) void runTransition(transition)
  }

  const enterBeijingSandbox = () => {
    const current = sceneStateRef.current
    const transition = requestBeijingRuntime(current, 'sandbox')
    if (transition.status === 'TRANSITIONING' && transition !== current) void runTransition(transition, 'USER')
  }

  const returnToPaperBeijing = () => {
    const current = sceneStateRef.current
    const transition = requestBeijingRuntime(current, 'papercraft')
    if (transition.status === 'TRANSITIONING' && transition !== current) void runTransition(transition, 'USER')
  }

  const toggleSandboxQuality = () => {
    const scene = sandboxSceneRef.current
    if (transitionLock.current || !scene || sceneHost.activeInstanceId !== scene.instanceId || scene.interaction?.state !== 'ACTIVE') return
    scene.setQuality(scene.getLandscapeSnapshot().quality === 'standard' ? 'high' : 'standard')
    setSandboxQuality(scene.getLandscapeSnapshot().quality)
  }

  const openTravelDesk = (intent?: LandmarkJournalIntent) => {
    if (transitionLock.current) return
    const generation = ++intentGeneration.current
    setJournalIntent(null)
    if (intent && (!landmarkJournalDraft(listCityDefinitions(), intent) || !progressRepository.get().landmarks[intent.landmarkId]?.discovered)) {
      setTransitionError('无法记录：地标归属无效或尚未获得虚拟探索印章。你仍可在手帐中手动新建个人纪念。')
      return
    }
    const currentState = sceneStateRef.current
    const transition = requestTravelDeskReturn(currentState)
    if (transition.status === 'TRANSITIONING' && transition !== currentState) {
      setDebugPrototypeActive(false)
      void runTransition(transition, 'USER').then((success) => {
        if (success && intent && generation === intentGeneration.current && sceneStateRef.current.status === 'ACTIVE' && sceneStateRef.current.location.type === 'TRAVEL_DESK') setJournalIntent(intent)
      })
    }
  }

  const enterCityFromDesk = (cityId: string) => {
    intentGeneration.current += 1
    setJournalIntent(null)
    const currentState = sceneStateRef.current
    const transition = requestTravel(currentState, { mode: 'FAST_TRAVEL', destinationCityId: cityId })
    if (transition.status === 'TRANSITIONING' && transition !== currentState) void runTransition(transition, 'USER')
  }

  const enterSandboxFromDesk = () => {
    intentGeneration.current += 1
    setJournalIntent(null)
    const current = sceneStateRef.current
    const transition = requestTravel(current, { mode: 'FAST_TRAVEL', destinationCityId: BEIJING_CITY_ID, runtime: 'sandbox' })
    if (transition.status === 'TRANSITIONING' && transition !== current) void runTransition(transition, 'USER')
  }

  const retryRecovery = () => {
    const current = sceneStateRef.current
    if (!recoveryFailed || current.status !== 'ACTIVE' || current.location.type !== 'TRAVEL_DESK') return
    void runTransition({ status: 'TRANSITIONING', from: current.location, to: recoveryTarget, travelMode: 'FAST_TRAVEL' }, 'USER')
  }

  const leaveRecovery = () => {
    if (transitionLock.current) return
    sceneHost.dispose()
    setRecoveryFailed(false)
    setTransitionError(null)
    setDisplayLocation({ type: 'TRAVEL_DESK' })
    sceneStateRef.current = initialTravelSceneState({ type: 'TRAVEL_DESK' })
    setSceneState(sceneStateRef.current)
    replaceProductLocation({ type: 'TRAVEL_DESK' })
  }

  const returnToWorldMap = () => {
    const currentState = sceneStateRef.current
    const transition = requestWorldMapReturn(currentState)
    if (transition.status === 'TRANSITIONING' && transition !== currentState) void runTransition(transition)
  }

  const enterSyntheticJourney = () => {
    if (journeyStartLock.current || transitionLock.current) return
    journeyStartLock.current = true
    void (async () => {
      try {
        const { createSyntheticJourneySession } = await import('../regional-journey/syntheticJourney')
        const session = createSyntheticJourneySession()
        const transition = requestSyntheticJourney(sceneState, session.journeyId)
        if (transition.status !== 'TRANSITIONING' || transition === sceneState) return
        journeySession.current = session
        await runTransition(transition)
      } finally {
        journeyStartLock.current = false
      }
    })()
  }

  const completeSyntheticJourney = () => {
    const transition = requestJourneyReturn(sceneState)
    if (transition.status !== 'TRANSITIONING' || transition === sceneState) return
    void runTransition(transition)
  }

  const sandboxCity = getCityDefinition(BEIJING_CITY_ID)
  const sandboxGuide = getLandmarkGuide(TEMPLE_OF_HEAVEN_ID)
  const sandboxGuideEligible = sandboxSceneRef.current === sandboxScene && !!sandboxScene
    && sceneHost.activeInstanceId === sandboxScene.instanceId && generationCurrent()
    && eligibleSandboxGuide(sandboxCity, TEMPLE_OF_HEAVEN_ID, sandboxLandmark,
      progressRepository.get().landmarks[TEMPLE_OF_HEAVEN_ID]?.discovered === true, sandboxGuide)
  const openSandboxGuide = (opener: HTMLButtonElement) => {
    const scene = sandboxSceneRef.current
    if (!scene || scene !== sandboxScene || !generationCurrent()
      || sceneHost.activeInstanceId !== scene.instanceId || scene.interaction?.state !== 'ACTIVE') return
    const snapshot = scene.getLandscapeSnapshot()
    if (snapshot.status !== 'mounted' || !eligibleSandboxGuide(sandboxCity, TEMPLE_OF_HEAVEN_ID,
      snapshot.landmark, progressRepository.get().landmarks[TEMPLE_OF_HEAVEN_ID]?.discovered === true, sandboxGuide)) return
    const identity = {}
    const opened = guideOwner.open({ identity, generation, acquire: guideBinding.acquire, hide: (restoreFocus) => {
      setOpenedSandboxGuide(null)
      if (restoreFocus) queueMicrotask(() => {
        if (opener.isConnected && sandboxSceneRef.current === scene && generationCurrent()) opener.focus()
      })
    } })
    if (opened) setOpenedSandboxGuide({ identity, sequence: ++sandboxGuideSequence.current, guide: sandboxGuide })
  }

  const transitioning = sceneState.status === 'TRANSITIONING'
  const transitionDestination = sceneState.status === 'TRANSITIONING' ? sceneState.to : displayLocation

  return (
    <div className="app-runtime" aria-busy={transitioning}>
      {recoveryFailed
        ? <RecoveryPanel message={transitionError ?? '原场景未能恢复，当前没有活动画布。'} transitioning={transitioning} onRetry={retryRecovery} onReturn={leaveRecovery} />
        : displayLocation.type === 'TRAVEL_DESK'
        ? <TravelDesk transitioning={transitioning} onEnterCity={enterCityFromDesk} onEnterSandbox={enterSandboxFromDesk} journalIntent={journalIntent} onIntentConsumed={() => setJournalIntent(null)} />
        : displayLocation.type === 'WORLD_MAP'
        ? <WorldMapPrototypeUi transitioning={transitioning} onEnterBeijing={enterBeijing} onEnterGuangzhou={enterGuangzhou} onSyntheticJourney={enterSyntheticJourney} />
        : displayLocation.type === 'REGIONAL_JOURNEY'
          ? <RegionalJourneyApp onComplete={completeSyntheticJourney} />
          : displayLocation.runtime === 'sandbox'
            ? <BeijingSandboxApp transitioning={transitioning} quality={sandboxQuality} landmark={sandboxLandmark} canRead={sandboxGuideEligible} guideOpen={!!openedSandboxGuide} onOpenGuide={openSandboxGuide} onToggleQuality={toggleSandboxQuality} onReturnToPaper={returnToPaperBeijing} onOpenTravelDesk={() => openTravelDesk()} />
            : <CityLocalApp key={displayLocation.cityId} cityId={displayLocation.cityId} generation={generation} guideBinding={guideBinding} guideOwner={guideOwner} isTransitioning={isTransitioning} generationCurrent={generationCurrent} transitionPrototype={transitionPrototype && debugPrototypeActive} transitioning={transitioning} onOpenTravelDesk={() => openTravelDesk()} onOpenSandbox={enterBeijingSandbox} onRecordMemory={openTravelDesk} onReturnToWorldMap={returnToWorldMap} />}
      {openedSandboxGuide && <CulturalGuidePanel key={openedSandboxGuide.sequence} guide={openedSandboxGuide.guide} presentation="sandbox" onClose={closeSandboxGuide} onDisplayFailure={failSandboxGuide} />}
      <TransitionOverlay phase={transitionPhase} destination={transitionDestination} />
      {guideError && <div className="cultural-guide-feedback" role="alert">{guideError}<button type="button" className="paper-button" onClick={() => setGuideError(null)}>知道了</button></div>}
      {transitionError && <div className="transition-error" role="alert">{transitionError}</div>}
    </div>
  )
}
