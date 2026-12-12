// Renderer-local timing for the five Summer Palace paper layers.
export const SUMMER_STAGE_STARTS = [0, 0.85, 1.8, 2.8, 3.75] as const
export const SUMMER_STAGE_DURATIONS = [0.72, 0.75, 0.8, 0.72, 0.65] as const
export const SUMMER_REVEAL_COMPLETE_AT = 4.65

export function summerLayerProgress(elapsed: number, stage: number, delay = 0): number {
  const start = SUMMER_STAGE_STARTS[stage]
  const duration = SUMMER_STAGE_DURATIONS[stage]
  if (start === undefined || duration === undefined || !Number.isFinite(elapsed) || !Number.isFinite(delay)) return 0
  const t = Math.max(0, Math.min(1, (elapsed - start - delay) / duration))
  return t * t * (3 - 2 * t)
}
