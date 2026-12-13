export interface CanvasRect { readonly left: number; readonly top: number; readonly width: number; readonly height: number }
export function clipToCss(ndc: readonly number[], rect: CanvasRect, forward: number) {
  if (![...ndc, rect.left, rect.top, rect.width, rect.height, forward].every(Number.isFinite) || forward >= 0 || rect.width <= 0 || rect.height <= 0 || ndc.length !== 3 || ndc.some((v) => Math.abs(v) > 1)) return undefined
  return { x: rect.left + (ndc[0] + 1) * rect.width / 2, y: rect.top + (1 - ndc[1]) * rect.height / 2 }
}
export const surfaceVisible = (distance: number, hitDistance: number | undefined, epsilon = .002) => Number.isFinite(distance) && distance >= 0 && hitDistance !== undefined && Number.isFinite(hitDistance) && hitDistance >= 0 && Math.abs(distance - hitDistance) <= epsilon
