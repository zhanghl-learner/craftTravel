export interface LabelBox { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number }
export const HOTSPOT_LABEL_SIZE = { width: 136, height: 44 } as const
export function placeLabel(x: number, y: number, width: number, height: number, occupied: readonly LabelBox[]) {
  for (const [dx, dy] of [[14, -22], [-150, -22], [14, -71], [-150, 28]]) {
    const box = { left: x + dx, top: y + dy, right: x + dx + HOTSPOT_LABEL_SIZE.width, bottom: y + dy + HOTSPOT_LABEL_SIZE.height }
    if (![x, y, width, height].every(Number.isFinite) || box.left < 12 || box.top < 12 || box.right > width - 12 || box.bottom > height - 12) continue
    if (occupied.some((r) => box.left < r.right + 5 && box.right > r.left - 5 && box.top < r.bottom + 5 && box.bottom > r.top - 5)) continue
    return box
  }
  return undefined
}
