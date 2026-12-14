import type { Point2, WalkBounds } from '../scene/terrain'

export interface CircleObstacle {
  readonly x: number
  readonly z: number
  readonly radius: number
}

export interface PlayerMovementState extends Point2 {
  readonly vx: number
  readonly vz: number
  readonly destination: Point2 | null
}

export interface StepContext {
  readonly bounds: WalkBounds
  readonly obstacle: CircleObstacle
  readonly maxSpeed: number
  readonly reducedMotion?: boolean
}

export interface StepResult {
  readonly state: PlayerMovementState
  readonly blockedByTemple: boolean
  readonly atBoundary: boolean
}

const FORWARD_KEYS = new Set(['KeyW', 'ArrowUp'])
const BACK_KEYS = new Set(['KeyS', 'ArrowDown'])
const LEFT_KEYS = new Set(['KeyA', 'ArrowLeft'])
const RIGHT_KEYS = new Set(['KeyD', 'ArrowRight'])
export const MOVEMENT_KEY_CODES = Object.freeze([
  'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
])

export interface KeyboardAxes {
  readonly forward: number
  readonly right: number
  readonly active: boolean
}

export function keyboardAxes(pressed: Iterable<string>): KeyboardAxes {
  const keys = new Set(pressed)
  let forward = 0
  let right = 0
  if ([...FORWARD_KEYS].some((key) => keys.has(key))) forward += 1
  if ([...BACK_KEYS].some((key) => keys.has(key))) forward -= 1
  if ([...RIGHT_KEYS].some((key) => keys.has(key))) right += 1
  if ([...LEFT_KEYS].some((key) => keys.has(key))) right -= 1
  return Object.freeze({ forward, right, active: forward !== 0 || right !== 0 })
}

export function keyboardMoveVector(pressed: Iterable<string>, yawDegrees: number): Point2 {
  const axes = keyboardAxes(pressed)
  if (!axes.active) return Object.freeze({ x: 0, z: 0 })
  const yaw = yawDegrees * Math.PI / 180
  const forwardX = -Math.sin(yaw)
  const forwardZ = -Math.cos(yaw)
  const rightX = Math.cos(yaw)
  const rightZ = -Math.sin(yaw)
  const x = axes.forward * forwardX + axes.right * rightX
  const z = axes.forward * forwardZ + axes.right * rightZ
  const length = Math.hypot(x, z)
  if (!Number.isFinite(length) || length < 1e-8) return Object.freeze({ x: 0, z: 0 })
  const normalizedX = x / length
  const normalizedZ = z / length
  return Object.freeze({
    x: Math.abs(normalizedX) < 1e-12 ? 0 : normalizedX,
    z: Math.abs(normalizedZ) < 1e-12 ? 0 : normalizedZ,
  })
}

export function clampToWalkArea(point: Point2, bounds: WalkBounds): { point: Point2; clamped: boolean } {
  const x = Math.max(bounds.minX, Math.min(bounds.maxX, point.x))
  const z = Math.max(bounds.minZ, Math.min(bounds.maxZ, point.z))
  return {
    point: Object.freeze({ x, z }),
    clamped: x !== point.x || z !== point.z,
  }
}

export function resolveCircleObstacle(
  point: Point2,
  obstacle: CircleObstacle,
): { point: Point2; blocked: boolean; normalX: number; normalZ: number } {
  const dx = point.x - obstacle.x
  const dz = point.z - obstacle.z
  const distance = Math.hypot(dx, dz)
  if (distance >= obstacle.radius) {
    return {
      point: Object.freeze({ x: point.x, z: point.z }),
      blocked: false,
      normalX: distance > 1e-8 ? dx / distance : 0,
      normalZ: distance > 1e-8 ? dz / distance : 0,
    }
  }
  const normalX = distance > 1e-8 ? dx / distance : 1
  const normalZ = distance > 1e-8 ? dz / distance : 0
  return {
    point: Object.freeze({
      x: obstacle.x + normalX * obstacle.radius,
      z: obstacle.z + normalZ * obstacle.radius,
    }),
    blocked: true,
    normalX,
    normalZ,
  }
}

export function createMovementState(point: Point2): PlayerMovementState {
  return Object.freeze({
    x: point.x,
    z: point.z,
    vx: 0,
    vz: 0,
    destination: null,
  })
}

export function setClickDestination(
  state: PlayerMovementState,
  destination: Point2,
  bounds: WalkBounds,
): PlayerMovementState {
  const clamped = clampToWalkArea(destination, bounds).point
  return Object.freeze({ ...state, destination: clamped })
}

export function stepPlayer(
  state: PlayerMovementState,
  pressed: Iterable<string>,
  yawDegrees: number,
  dt: number,
  context: StepContext,
): StepResult {
  const duration = Math.max(0, Math.min(0.05, dt))
  const keys = keyboardMoveVector(pressed, yawDegrees)
  const hasKeyboard = Math.hypot(keys.x, keys.z) > 0.001
  let destination = hasKeyboard ? null : state.destination
  let desiredX = 0
  let desiredZ = 0

  if (hasKeyboard) {
    desiredX = keys.x * context.maxSpeed
    desiredZ = keys.z * context.maxSpeed
  } else if (destination) {
    const dx = destination.x - state.x
    const dz = destination.z - state.z
    const distance = Math.hypot(dx, dz)
    if (distance <= 0.1) {
      destination = null
    } else {
      const speed = Math.min(context.maxSpeed, distance / Math.max(duration, 1e-4))
      desiredX = dx / distance * speed
      desiredZ = dz / distance * speed
    }
  }

  const response = context.reducedMotion ? 1 : (duration > 0 ? 1 - Math.exp(-duration * 12) : 1)
  let vx = state.vx + (desiredX - state.vx) * response
  let vz = state.vz + (desiredZ - state.vz) * response
  if (duration === 0) {
    vx = state.vx
    vz = state.vz
  }

  const raw = { x: state.x + vx * duration, z: state.z + vz * duration }
  const clamped = clampToWalkArea(raw, context.bounds)
  if (clamped.point.x !== raw.x) vx = 0
  if (clamped.point.z !== raw.z) vz = 0
  const resolved = resolveCircleObstacle(clamped.point, context.obstacle)
  if (resolved.blocked) {
    const inward = vx * resolved.normalX + vz * resolved.normalZ
    if (inward < 0) {
      vx -= resolved.normalX * inward
      vz -= resolved.normalZ * inward
    }
  }

  if (destination && Math.hypot(destination.x - resolved.point.x, destination.z - resolved.point.z) <= 0.12) {
    destination = null
  }

  return {
    state: Object.freeze({
      x: resolved.point.x,
      z: resolved.point.z,
      vx,
      vz,
      destination,
    }),
    blockedByTemple: resolved.blocked,
    atBoundary: clamped.clamped,
  }
}
