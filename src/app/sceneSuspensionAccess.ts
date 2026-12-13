import type { SceneHost } from '../runtime/sceneHost'
import type { SuspensionAcquireResult } from '../runtime/sceneSuspension'

/** Capture this generation once. Future user actions use this binding, never rebind an old closure. */
export function bindSceneSuspension(host: SceneHost, isTransitioning: () => boolean) {
  const access = host.getSuspensionAccess()
  return Object.freeze({
    instanceId: access?.instanceId ?? null,
    acquire(): SuspensionAcquireResult {
      if (isTransitioning()) return { ok: false, code: 'TRANSITIONING' }
      return access?.acquire() ?? { ok: false, code: 'NO_ACTIVE_SCENE' }
    },
  })
}
