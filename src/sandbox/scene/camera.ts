export interface Vec3 {
  readonly x: number
  readonly y: number
  readonly z: number
}

export interface OrbitView {
  readonly yawDeg: number
  readonly pitchDeg: number
  readonly viewSize: number
}

export interface CameraState {
  readonly yawDeg: number
  readonly pitchDeg: number
  readonly viewSize: number
  readonly aspect: number
  readonly halfWidth: number
  readonly halfHeight: number
  readonly target: Vec3
  readonly position: Vec3
  readonly forward: Vec3
  readonly right: Vec3
  readonly up: Vec3
}

export const SANDBOX_CAMERA = Object.freeze({
  defaultYawDeg: -32,
  defaultPitchDeg: 50,
  defaultViewSize: 42,
  minPitchDeg: 44,
  maxPitchDeg: 58,
  minViewSize: 22,
  maxViewSize: 50,
  orthoDistance: 68,
  followWeight: 0.25,
  homeTarget: Object.freeze({ x: 0, y: 1.85, z: 6 }),
})

export const DEFAULT_ORBIT_VIEW: OrbitView = Object.freeze({
  yawDeg: SANDBOX_CAMERA.defaultYawDeg,
  pitchDeg: SANDBOX_CAMERA.defaultPitchDeg,
  viewSize: SANDBOX_CAMERA.defaultViewSize,
})

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function normalizeYaw(value: number): number {
  let yaw = ((value + 180) % 360 + 360) % 360 - 180
  if (yaw === -180) yaw = 180
  return yaw
}

export function normalizeOrbitView(view: OrbitView): OrbitView {
  return Object.freeze({
    yawDeg: normalizeYaw(Number.isFinite(view.yawDeg) ? view.yawDeg : SANDBOX_CAMERA.defaultYawDeg),
    pitchDeg: clamp(
      Number.isFinite(view.pitchDeg) ? view.pitchDeg : SANDBOX_CAMERA.defaultPitchDeg,
      SANDBOX_CAMERA.minPitchDeg,
      SANDBOX_CAMERA.maxPitchDeg,
    ),
    viewSize: clamp(
      Number.isFinite(view.viewSize) ? view.viewSize : SANDBOX_CAMERA.defaultViewSize,
      SANDBOX_CAMERA.minViewSize,
      SANDBOX_CAMERA.maxViewSize,
    ),
  })
}

export function rotateOrbit(view: OrbitView, deltaX: number, deltaY: number): OrbitView {
  const safeX = Number.isFinite(deltaX) ? deltaX : 0
  const safeY = Number.isFinite(deltaY) ? deltaY : 0
  return normalizeOrbitView({
    yawDeg: view.yawDeg - safeX * 0.18,
    pitchDeg: view.pitchDeg + safeY * 0.12,
    viewSize: view.viewSize,
  })
}

export function zoomOrbit(view: OrbitView, wheelDelta: number): OrbitView {
  const safeDelta = Number.isFinite(wheelDelta) ? wheelDelta : 0
  return normalizeOrbitView({
    ...view,
    viewSize: view.viewSize + safeDelta * 0.012,
  })
}

export function followCameraTarget(player: Vec3, weight = SANDBOX_CAMERA.followWeight): Vec3 {
  const home = SANDBOX_CAMERA.homeTarget
  const safeWeight = clamp(Number.isFinite(weight) ? weight : SANDBOX_CAMERA.followWeight, 0, 0.5)
  return Object.freeze({
    x: home.x + (player.x - home.x) * safeWeight,
    y: home.y + clamp(player.y - 1.2, -0.5, 1.5) * 0.08,
    z: home.z + (player.z - home.z) * safeWeight,
  })
}

export function computeCameraState(view: OrbitView, aspect: number, target: Vec3): CameraState {
  const normalized = normalizeOrbitView(view)
  const safeAspect = Number.isFinite(aspect) && aspect > 0 ? aspect : 1
  const yaw = normalized.yawDeg * Math.PI / 180
  const pitch = normalized.pitchDeg * Math.PI / 180
  const sinYaw = Math.sin(yaw)
  const cosYaw = Math.cos(yaw)
  const sinPitch = Math.sin(pitch)
  const cosPitch = Math.cos(pitch)
  const distance = SANDBOX_CAMERA.orthoDistance
  const safeTarget = Object.freeze({ x: target.x, y: target.y, z: target.z })
  return Object.freeze({
    ...normalized,
    aspect: safeAspect,
    halfWidth: normalized.viewSize * safeAspect / 2,
    halfHeight: normalized.viewSize / 2,
    target: safeTarget,
    position: Object.freeze({
      x: safeTarget.x + sinYaw * cosPitch * distance,
      y: safeTarget.y + sinPitch * distance,
      z: safeTarget.z + cosYaw * cosPitch * distance,
    }),
    forward: Object.freeze({ x: -sinYaw * cosPitch, y: -sinPitch, z: -cosYaw * cosPitch }),
    right: Object.freeze({ x: cosYaw, y: 0, z: -sinYaw }),
    up: Object.freeze({ x: -sinYaw * sinPitch, y: cosPitch, z: -cosYaw * sinPitch }),
  })
}

function dot(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z
}

export function projectWorldToCss(
  point: Vec3,
  camera: CameraState,
  viewport: { readonly width: number; readonly height: number },
): { readonly x: number; readonly y: number; readonly inFront: boolean } {
  const relative = {
    x: point.x - camera.target.x,
    y: point.y - camera.target.y,
    z: point.z - camera.target.z,
  }
  const screenX = dot(relative, camera.right)
  const screenY = dot(relative, camera.up)
  const ndcX = screenX / Math.max(camera.halfWidth, 1e-6)
  const ndcY = screenY / Math.max(camera.halfHeight, 1e-6)
  const cameraRelative = {
    x: point.x - camera.position.x,
    y: point.y - camera.position.y,
    z: point.z - camera.position.z,
  }
  return Object.freeze({
    x: (ndcX + 1) * viewport.width / 2,
    y: (1 - ndcY) * viewport.height / 2,
    inFront: dot(cameraRelative, camera.forward) > 0,
  })
}
