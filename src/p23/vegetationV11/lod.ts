export type VegetationLod = 0 | 1 | 2
export type Bounds3 = { readonly min: readonly [number, number, number]; readonly max: readonly [number, number, number] }
export type Axis3 = readonly [number, number, number]

// CSS pixels at the fixed orthographic game camera. DPR is intentionally absent.
export const LOD_NEAR_PX = 160
export const LOD_FAR_PX = 70
export const LOD_HYSTERESIS_PX = 10

export function projectedBoundingSizeCssPx(
  bounds: Bounds3, cameraRight: Axis3, cameraUp: Axis3,
  viewHeightMetres: number, zoom: number, viewportCssHeight: number, scale = 1,
): number {
  if (![...bounds.min, ...bounds.max, ...cameraRight, ...cameraUp, viewHeightMetres,
    zoom, viewportCssHeight, scale].every(Number.isFinite) || viewHeightMetres <= 0 ||
    zoom <= 0 || viewportCssHeight <= 0 || scale <= 0) return 0
  const extents = bounds.max.map((value, index) => Math.max(0, value - bounds.min[index]))
  const span = (axis: Axis3) => axis.reduce((sum, value, index) =>
    sum + Math.abs(value) * extents[index], 0)
  return Math.max(span(cameraRight), span(cameraUp)) * zoom * viewportCssHeight * scale / viewHeightMetres
}

export function chooseProjectedVegetationLod(pixels: number, previous?: VegetationLod): VegetationLod {
  if (!Number.isFinite(pixels) || pixels <= 0) return 2
  const near = LOD_NEAR_PX, far = LOD_FAR_PX, margin = LOD_HYSTERESIS_PX
  if (previous === 0) return pixels < far - margin ? 2 : pixels < near - margin ? 1 : 0
  if (previous === 1) return pixels > near + margin ? 0 : pixels < far - margin ? 2 : 1
  if (previous === 2) return pixels > near + margin ? 0 : pixels > far + margin ? 1 : 2
  return pixels >= near ? 0 : pixels >= far ? 1 : 2
}
