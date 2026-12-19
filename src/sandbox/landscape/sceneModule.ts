import type { CityInteractionLifecycle, InteractionState } from '../../runtime/cityInteractionLifecycle'
import type { MountedScene, SceneModule, SceneModuleLoader, SceneMountContext } from '../../runtime/sceneTypes'
import { mountLandscape, type LandscapeSnapshot } from './createLandscape'

let nextInstance = 0

/** Sandbox preview controls remain on the owned scene, never on SceneHost or a global. */
export interface SandboxLandscapeMountedScene extends MountedScene {
  previewConstruction(): void
  getLandscapeSnapshot(): LandscapeSnapshot
}

/** Dev-only adapter. SceneHost and the production loader do not import this module. */
export function createSandboxLandscapeSceneModule(): SceneModule & { mount(context: SceneMountContext): SandboxLandscapeMountedScene } {
  return {
    mount(context) {
      const instanceId = `sandbox-landscape-${++nextInstance}`
      let state: InteractionState = 'ACTIVE'
      let disposed = false
      let syncQueued = false

      const dispose = (): void => {
        if (disposed) return
        disposed = true
        state = 'DISPOSED'
        handle?.dispose()
      }

      const healthy = (): boolean => {
        if (disposed) return false
        const status = handle?.getSnapshot().status
        if (status === 'error' || status === 'disposed') { dispose(); return false }
        return true
      }

      const apply = (): boolean => {
        if (!healthy() || !handle || handle.getSnapshot().status !== 'mounted') return !disposed
        const real = handle.interaction
        if (!real) { dispose(); return false }
        try {
          const expected = state
          if (expected === 'SUSPENDED' && real.state === 'ACTIVE' && real.suspend() !== true) { dispose(); return false }
          if (expected === 'ACTIVE' && real.state === 'SUSPENDED' && real.resume() !== true) { dispose(); return false }
          if (real.state !== expected || real.isSuspended() !== (expected === 'SUSPENDED')) { dispose(); return false }
          return true
        } catch { dispose(); return false }
      }

      const scheduleSync = (): void => {
        if (syncQueued || disposed) return
        syncQueued = true
        queueMicrotask(() => { syncQueued = false; apply() })
      }

      const interaction: CityInteractionLifecycle = Object.freeze({
        get state() { healthy(); return state },
        isSuspended() { return healthy() && state === 'SUSPENDED' },
        suspend() {
          if (!healthy()) return false
          if (state === 'SUSPENDED') return true
          state = 'SUSPENDED'
          return apply()
        },
        resume() {
          if (!healthy()) return false
          if (state === 'ACTIVE') return true
          state = 'ACTIVE'
          return apply()
        },
      })

      const onState = (snapshot: LandscapeSnapshot): void => {
        // The initial callback runs before mountLandscape returns its handle.
        if (snapshot.status === 'error' || snapshot.status === 'disposed') {
          disposed = true
          state = 'DISPOSED'
          return
        }
        if (snapshot.status === 'mounted') scheduleSync()
      }
      const handle = mountLandscape(context.container, { onState })
      if (disposed) handle.dispose()
      else scheduleSync()
      return { instanceId, interaction, dispose,
        previewConstruction: () => { if (!disposed) handle.previewConstruction() },
        getLandscapeSnapshot: () => handle.getSnapshot(),
      }
    },
  }
}

export function createSandboxLandscapeLoader(): SceneModuleLoader {
  return async () => createSandboxLandscapeSceneModule()
}
