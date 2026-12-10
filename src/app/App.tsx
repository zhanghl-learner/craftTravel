import { useEffect, useRef, useState } from 'react'
import { BEIJING_CITY_ID } from '../cities/beijing/data'
import { loadSceneModule } from '../runtime/sceneLoader'
import type { SceneHost } from '../runtime/sceneHost'
import {
  cancelSceneTransition,
  completeSceneTransition,
  initialTravelSceneState,
  requestTravel,
  requestWorldMapReturn,
  type SceneLocation,
  type TravelSceneState,
} from '../runtime/travelSceneState'
import type { TravelSceneMode } from '../travel/sceneMode'

const initialTempleBuilt = (() => {
  try { return localStorage.getItem('crafttravel:temple-built-v11') === 'built' } catch { return false }
})()

const initialStatus: CraftTravelStatusDetail = {
  mode: 'IDLE',
  distance: 21,
  proximity: 'FOLDED',
  hint: initialTempleBuilt ? '祈年殿已经建成，并会一直留在道路左侧' : '道路左侧是祈年殿地基圆环，抵达圆环前就会触发逐层搭建',
}

type TransitionPhase = 'IDLE' | 'COVERING' | 'COVERED' | 'REVEALING'

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function WorldMapPrototypeUi({ transitioning, onFastTravel }: { readonly transitioning: boolean; readonly onFastTravel: () => void }) {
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
        <p>该入口只验证 World Map 与北京局部场景的 mount / dispose 生命周期。</p>
        <button type="button" className="paper-button primary" disabled={transitioning} onClick={onFastTravel}>ENTER BEIJING TEST SCENE</button>
        <button type="button" className="paper-button" disabled title="徒步模式将在跨城路线系统完成后开放">WALK · 暂不可用</button>
        <small>徒步模式将在跨城路线系统完成后开放</small>
      </aside>

      <section className="map-status" aria-live="polite">
        <span className="map-status-mark">MAP</span>
        <div><small>HOVER TO LIFT · CLICK TO SELECT</small><strong>{selected.regionId ? `已选择 ${selected.name} · ${selected.regionId}` : '尚未选择合成区域'}</strong></div>
      </section>
    </main>
  )
}

function CityLocalApp({ transitionPrototype, transitioning, onReturnToWorldMap }: { readonly transitionPrototype: boolean; readonly transitioning: boolean; readonly onReturnToWorldMap: () => void }) {
  const [status, setStatus] = useState(initialStatus)
  const [landmarkOpen, setLandmarkOpen] = useState(false)
  const [aboutOpen, setAboutOpen] = useState(true)

  useEffect(() => {
    const onStatus = (event: CustomEvent<CraftTravelStatusDetail>) => setStatus(event.detail)
    const onLandmark = (event: CustomEvent<{ id: string }>) => {
      if (event.detail.id === 'temple-of-heaven') setLandmarkOpen(true)
    }
    window.addEventListener('crafttravel:status', onStatus)
    window.addEventListener('crafttravel:landmark', onLandmark)
    return () => {
      window.removeEventListener('crafttravel:status', onStatus)
      window.removeEventListener('crafttravel:landmark', onLandmark)
    }
  }, [])

  const closeLandmark = () => {
    setLandmarkOpen(false)
    window.dispatchEvent(new CustomEvent('crafttravel:close-card'))
  }

  return (
    <main className="ui-shell">
      <header className="brand-card" aria-label="CraftTravel 纸间旅行">
        <span className="brand-stamp">CT</span>
        <span><strong>CraftTravel</strong><small>纸间旅行 · 北京试验页</small></span>
      </header>

      <aside className={`guide-card ${aboutOpen ? '' : 'is-collapsed'}`}>
        <button className="fold-tab" type="button" onClick={() => setAboutOpen((value) => !value)}>{aboutOpen ? '收起' : '玩法'}</button>
        {aboutOpen && (
          <div>
            <p className="eyebrow">PHASE 0 · 纸艺核心验证</p>
            <h1>走近一座城，<br />翻开一页故事。</h1>
            <p>点击纸面移动旅行者，或使用 WASD / 方向键。祈年殿位于朱砂道路左侧；第一次进入外围营建范围时，三层纸构件会在抵达圆环前快速落下完成叠合，路标最后从空中插入地面。</p>
            <div className="legend"><span><i className="dot dot-red" /> 点击移动</span><span><i className="dot dot-teal" /> 靠近搭建</span></div>
          </div>
        )}
      </aside>

      {transitionPrototype && (
        <button className="return-map-button paper-button" type="button" disabled={transitioning} onClick={onReturnToWorldMap}>返回纸艺地图（测试）</button>
      )}

      <section className="status-ribbon" aria-live="polite">
        <span className="location-pin">京</span>
        <div><small>{status.mode === 'WALKING' ? '正在步行' : '北京 · 局部测试地形'}</small><strong>{status.hint}</strong></div>
        <div className="distance"><b>{Math.round(status.distance)}</b><span>纸尺单位</span></div>
        <div className="progress" aria-label={`接近进度 ${Math.round(Math.max(0, 100 - status.distance * 5))}%`}><i style={{ width: `${Math.max(4, Math.min(100, 100 - status.distance * 5))}%` }} /></div>
      </section>

      <div className="corner-note" aria-hidden="true"><span>拖动观察</span><span>滚轮缩放</span></div>

      {landmarkOpen && (
        <section className="landmark-card" role="dialog" aria-modal="false" aria-labelledby="landmark-title">
          <button className="close-card" type="button" onClick={closeLandmark} aria-label="关闭介绍">×</button>
          <p className="eyebrow">北京地标 · 已发现</p>
          <div className="postmark">BEIJING<br /><b>天坛</b></div>
          <h2 id="landmark-title">祈年殿</h2>
          <p className="landmark-lead">祈年殿是天坛最具代表性的建筑，也是明清皇帝举行孟春祈谷礼的核心场所。圆形殿身、蓝色琉璃瓦与三层汉白玉台基，共同表达了古代礼制中对天、时序与丰年的想象。</p>
          <div className="landmark-copy">
            <section><h3>建筑特点</h3><p>大殿采用圆形平面和三重檐攒尖顶，通高约三十八米。屋顶由深浅有别的蓝色琉璃瓦覆盖，以蓝色象征苍天；鎏金宝顶位于圆心上方，使层层收分的屋檐形成鲜明的向心秩序。</p></section>
            <section><h3>木构与象征</h3><p>殿内以二十八根主要木柱组织空间：中心四根“龙井柱”、中圈十二根金柱和外圈十二根檐柱，常被解读为四季、十二个月与十二时辰。构件通过中国传统木构方式层层承托，形成没有横向视线遮挡的宏大圆形空间。</p></section>
            <section><h3>历史沿革</h3><p>天坛始建于明永乐十八年（1420），明嘉靖时期经过扩建并形成分别祭天、祈谷的格局。祈年殿前身曾称“大祀殿”，清乾隆时期改建为今天所熟悉的形制。1889 年殿宇遭雷火焚毁，数年后依原有形制重建。1998 年，天坛被列入《世界遗产名录》。</p></section>
          </div>
          <dl>
            <div><dt>纸艺结构</dt><dd>印刷地基圆环 + 三层折叠棱柱 + 积木式下落搭建 + 地标路牌</dd></div>
            <div><dt>本页定位</dt><dd>艺术化技术验证，不代表真实比例</dd></div>
          </dl>
          <p className="source-note">开放时间、票务与预约规则可能变化，请以出行前官方信息为准。</p>
        </section>
      )}
    </main>
  )
}

function TransitionOverlay({ phase, destination }: { readonly phase: TransitionPhase; readonly destination: SceneLocation }) {
  if (phase === 'IDLE') return null
  const destinationLabel = destination.type === 'WORLD_MAP' ? '合成纸艺地图' : '北京纸艺场景'
  return (
    <div className={`paper-transition paper-transition-${phase.toLowerCase()}`} role="status" aria-live="polite">
      <div className="paper-transition-sheet">
        <i className="paper-transition-crease" aria-hidden="true" />
        <span>正在展开{destinationLabel}</span>
        <small>PAPER SCENE TRANSITION</small>
      </div>
    </div>
  )
}

export function App({ sceneMode, sceneHost }: { readonly sceneMode: TravelSceneMode; readonly sceneHost: SceneHost }) {
  const [sceneState, setSceneState] = useState<TravelSceneState>(() => initialTravelSceneState(sceneMode))
  const [displayLocation, setDisplayLocation] = useState<SceneLocation>(sceneMode)
  const [transitionPhase, setTransitionPhase] = useState<TransitionPhase>('IDLE')
  const [transitionError, setTransitionError] = useState<string | null>(null)
  const transitionLock = useRef(false)
  const transitionPrototype = sceneMode.type === 'WORLD_MAP'

  const runTransition = async (transition: Extract<TravelSceneState, { status: 'TRANSITIONING' }>) => {
    if (transitionLock.current) return
    transitionLock.current = true
    setTransitionError(null)
    setSceneState(transition)
    setTransitionPhase('COVERING')

    try {
      await delay(320)
      setTransitionPhase('COVERED')
      const mounted = await sceneHost.mount(loadSceneModule(transition.to))
      if (!mounted) throw new Error('Scene mount was superseded')
      setDisplayLocation(transition.to)
      setTransitionPhase('REVEALING')
      await delay(350)
      setSceneState(completeSceneTransition(transition))
      setTransitionPhase('IDLE')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown scene transition error'
      try {
        await sceneHost.mount(loadSceneModule(transition.from))
        setDisplayLocation(transition.from)
      } catch {
        // Keep the error visible if restoring the previous scene also fails.
      }
      setSceneState(cancelSceneTransition(transition))
      setTransitionError(`场景切换失败：${message}`)
      setTransitionPhase('REVEALING')
      await delay(350)
      setTransitionPhase('IDLE')
    } finally {
      transitionLock.current = false
    }
  }

  const enterBeijing = () => {
    const transition = requestTravel(sceneState, { mode: 'FAST_TRAVEL', destinationCityId: BEIJING_CITY_ID })
    if (transition.status === 'TRANSITIONING' && transition !== sceneState) void runTransition(transition)
  }

  const returnToWorldMap = () => {
    const transition = requestWorldMapReturn(sceneState)
    if (transition.status === 'TRANSITIONING' && transition !== sceneState) void runTransition(transition)
  }

  const transitioning = sceneState.status === 'TRANSITIONING'
  const transitionDestination = sceneState.status === 'TRANSITIONING' ? sceneState.to : displayLocation

  return (
    <div className="app-runtime" aria-busy={transitioning}>
      {displayLocation.type === 'WORLD_MAP'
        ? <WorldMapPrototypeUi transitioning={transitioning} onFastTravel={enterBeijing} />
        : <CityLocalApp transitionPrototype={transitionPrototype} transitioning={transitioning} onReturnToWorldMap={returnToWorldMap} />}
      <TransitionOverlay phase={transitionPhase} destination={transitionDestination} />
      {transitionError && <div className="transition-error" role="alert">{transitionError}</div>}
    </div>
  )
}
