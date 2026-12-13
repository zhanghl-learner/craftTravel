import type { Camera, Object3D, Scene } from 'three'
export interface HotspotAnchor { readonly object: Object3D; readonly point: readonly number[] }
export function publishHotspots(options: {
  readonly scene: Scene; readonly camera: Camera; readonly canvas: HTMLCanvasElement
  readonly instanceId: string; readonly cityId: string
  readonly anchors: Readonly<Record<string, Readonly<Record<string, HotspotAnchor>>>>
  readonly eligible: (landmarkId: string) => boolean; readonly active: () => boolean
}): () => void
