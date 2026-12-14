import { placeLabel } from '../../hotspots/layout'
import { Fragment, useEffect, useRef, useState } from 'react'
import { getHotspot, type HotspotDefinition } from '../../content/hotspots/registry'
import { getCityDefinition } from '../../cities'
import type { SceneSuspensionAccess } from '../../runtime/sceneSuspension'
import { validSnapshot, type HotspotMarker } from '../../hotspots/snapshot'

function focusSafeFallback() {
  document.querySelector<HTMLButtonElement>('.landmark-card .cultural-guide-entry button, .travel-desk-button')?.focus()
}

export function LandmarkHotspots({ cityId, generation, current, modal, epoch, returning, onReturned, onActivate }: {
  readonly cityId: string; readonly generation: SceneSuspensionAccess | undefined; readonly current: () => boolean; readonly modal: boolean; readonly epoch: number
  readonly returning: string | null; readonly onReturned: () => void
  readonly onActivate: (definition: HotspotDefinition, opener: HTMLButtonElement) => void
}) {
  const [cache, setCache] = useState<{ generation: SceneSuspensionAccess | undefined; epoch: number; markers: readonly HotspotMarker[] }>({ generation: undefined, epoch: -1, markers: [] })
  const markers = cache.generation === generation ? cache.markers : []
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!generation) return
    const receive = (event: CustomEvent<unknown>) => {
      if (!current() || !validSnapshot(event.detail, cityId, generation.instanceId)) return
      if (event.detail.markers.some((marker) => marker.x < 0 || marker.y < 0 || marker.x > innerWidth || marker.y > innerHeight)) return
      if (modal) return // Keep keyed DOM while native modal is inert; require a fresh post-resume request.
      setCache({ generation, epoch, markers: event.detail.markers })
    }
    window.addEventListener('crafttravel:hotspots', receive)
    window.dispatchEvent(new CustomEvent('crafttravel:request-hotspots'))
    const restoreLostFocus = (event: FocusEvent) => {
      const target = event.target
      if (!current() || !(target instanceof HTMLButtonElement) || !target.matches('.landmark-hotspot-button')) return
      queueMicrotask(() => {
        const active = document.activeElement
        if (!current() || target.isConnected || (active && active !== document.body)) return
        focusSafeFallback()
      })
    }
    document.addEventListener('focusout', restoreLostFocus)
    return () => {
      window.removeEventListener('crafttravel:hotspots', receive)
      document.removeEventListener('focusout', restoreLostFocus)
    }
  }, [cityId, generation, current, modal, epoch])
  useEffect(() => {
    if (!returning || modal || cache.generation !== generation || cache.epoch !== epoch || !current()) return
    const node = root.current?.querySelector<HTMLButtonElement>(`[data-hotspot-id="${returning}"]`)
    if (node && cache.markers.some((marker) => marker.hotspotId === returning)) node.focus()
    else focusSafeFallback()
    onReturned()
  }, [cache, current, epoch, generation, modal, onReturned, returning])
  const occupied: { left: number; top: number; right: number; bottom: number }[] = []
  return <div ref={root} className="landmark-hotspots" style={{ visibility: modal || cache.epoch !== epoch || !current() ? 'hidden' : 'visible' }}>
    {markers.map((marker) => {
      const definition = getHotspot(marker.hotspotId)!
      const city = getCityDefinition(cityId)!, landmark = city.landmarks.find((item) => item.id === definition.landmarkId)!
      const rectangles = [...document.querySelectorAll('.brand-card, .guide-card, .status-ribbon, .landmark-card, .travel-desk-button')].map((node) => node.getBoundingClientRect())
      const position = placeLabel(marker.x, marker.y, innerWidth, innerHeight, [...occupied, ...rectangles])
      if (position) occupied.push(position)
      if (!position) return null
      return <Fragment key={marker.hotspotId}><i aria-hidden="true" data-hotspot-anchor={marker.hotspotId} className="landmark-hotspot-anchor" style={{ left: marker.x, top: marker.y }} /><button type="button" data-hotspot-id={marker.hotspotId} data-anchor-x={marker.x} data-anchor-y={marker.y}
        className="landmark-hotspot-button" style={{ left: position.left, top: position.top }} aria-label={`${landmark.name} · ${definition.label}`}
        onClick={(event) => { if (current() && !modal && markers.some((item) => item.hotspotId === marker.hotspotId)) onActivate(definition, event.currentTarget) }}>
        <span aria-hidden="true">◇</span> {definition.label}
      </button></Fragment>
    })}
  </div>
}
