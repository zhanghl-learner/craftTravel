import { getHotspot } from '../content/hotspots/registry'
export interface HotspotMarker { readonly hotspotId: string; readonly x: number; readonly y: number }
export interface HotspotSnapshot { readonly instanceId: string; readonly cityId: string; readonly markers: readonly HotspotMarker[] }
export function validSnapshot(value: unknown, cityId: string, instanceId: string): value is HotspotSnapshot {
  if (!value || typeof value !== 'object') return false
  const item = value as HotspotSnapshot
  if (item.cityId !== cityId || item.instanceId !== instanceId || !Array.isArray(item.markers) || item.markers.length > 6) return false
  const seen = new Set<string>()
  for (const marker of item.markers) {
    if (!marker || !Number.isFinite(marker.x) || !Number.isFinite(marker.y) || typeof marker.hotspotId !== 'string' || getHotspot(marker.hotspotId)?.cityId !== cityId || seen.has(marker.hotspotId)) return false
    seen.add(marker.hotspotId)
  }
  return true
}
