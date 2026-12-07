export type ProximityState =
  | 'UNLOADED'
  | 'PRELOADED'
  | 'FOLDED'
  | 'UNFOLDING'
  | 'OPEN'
  | 'FOLDING'

export interface ProximityThresholds {
  preload: number
  unfold: number
  open: number
  fold: number
  unload: number
}

export const defaultThresholds: ProximityThresholds = {
  preload: 17,
  unfold: 12,
  open: 8,
  fold: 14,
  unload: 20,
}

export function nextProximityState(
  current: ProximityState,
  distance: number,
  thresholds: ProximityThresholds = defaultThresholds,
): ProximityState {
  if (!Number.isFinite(distance) || distance < 0) return current

  switch (current) {
    case 'UNLOADED':
      return distance <= thresholds.preload ? 'PRELOADED' : current
    case 'PRELOADED':
      if (distance > thresholds.unload) return 'UNLOADED'
      return distance <= thresholds.unfold ? 'FOLDED' : current
    case 'FOLDED':
      if (distance > thresholds.unload) return 'UNLOADED'
      return distance <= thresholds.unfold ? 'UNFOLDING' : current
    case 'UNFOLDING':
      if (distance >= thresholds.fold) return 'FOLDING'
      return distance <= thresholds.open ? 'OPEN' : current
    case 'OPEN':
      return distance >= thresholds.fold ? 'FOLDING' : current
    case 'FOLDING':
      if (distance <= thresholds.unfold) return 'UNFOLDING'
      return distance >= thresholds.unload ? 'UNLOADED' : 'FOLDED'
  }
}

export function proximityProgress(distance: number, near = 8, far = 17): number {
  if (far <= near) return distance <= near ? 1 : 0
  return Math.max(0, Math.min(1, (far - distance) / (far - near)))
}
