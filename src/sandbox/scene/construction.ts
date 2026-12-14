export const CONSTRUCTION_GROUP_NAMES = Object.freeze([
  'base',
  'hall',
  'roofLower',
  'roofMiddle',
  'roofUpper',
  'finial',
] as const)

export type ConstructionGroupName = (typeof CONSTRUCTION_GROUP_NAMES)[number]

interface StageTiming {
  readonly name: ConstructionGroupName
  readonly start: number
  readonly duration: number
}

export const CONSTRUCTION_DURATION = 3.4

const STAGES: readonly StageTiming[] = Object.freeze([
  Object.freeze({ name: 'base', start: 0, duration: 0.9 }),
  Object.freeze({ name: 'hall', start: 0.55, duration: 1 }),
  Object.freeze({ name: 'roofLower', start: 1.15, duration: 0.95 }),
  Object.freeze({ name: 'roofMiddle', start: 1.65, duration: 0.8 }),
  Object.freeze({ name: 'roofUpper', start: 2.05, duration: 0.8 }),
  Object.freeze({ name: 'finial', start: 2.55, duration: 0.85 }),
])

export interface GroupConstructionPose {
  readonly name: ConstructionGroupName
  readonly visible: boolean
  readonly progress: number
  readonly offsetY: number
  readonly scale: number
}

export interface ConstructionSnapshot {
  readonly elapsed: number
  readonly progress: number
  readonly stage: ConstructionGroupName
  readonly completed: boolean
  readonly groups: readonly GroupConstructionPose[]
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function constructionElapsedAt(progress: number): number {
  return clamp(progress, 0, 1) * CONSTRUCTION_DURATION
}

export function evaluateConstruction(
  elapsedSeconds: number,
  reducedMotion = false,
): ConstructionSnapshot {
  const elapsed = reducedMotion
    ? CONSTRUCTION_DURATION
    : clamp(Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0, 0, CONSTRUCTION_DURATION)
  let activeStage: ConstructionGroupName = 'base'
  const groups = STAGES.map((stage) => {
    if (elapsed >= stage.start) activeStage = stage.name
    const progress = smoothstep(stage.start, stage.start + stage.duration, elapsed)
    const visible = progress > 0
    return Object.freeze({
      name: stage.name,
      visible,
      progress,
      offsetY: (1 - progress) * 0.22,
      scale: 0.955 + progress * 0.045,
    })
  })
  return Object.freeze({
    elapsed,
    progress: elapsed / CONSTRUCTION_DURATION,
    stage: activeStage,
    completed: elapsed >= CONSTRUCTION_DURATION - 1e-6,
    groups: Object.freeze(groups),
  })
}

export function advanceConstruction(
  elapsedSeconds: number,
  dtSeconds: number,
  reducedMotion = false,
): number {
  if (reducedMotion) return CONSTRUCTION_DURATION
  const dt = clamp(Number.isFinite(dtSeconds) ? dtSeconds : 0, 0, 0.05)
  return clamp((Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0) + dt, 0, CONSTRUCTION_DURATION)
}
