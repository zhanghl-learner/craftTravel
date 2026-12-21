import type { CityInteractionLifecycle, InteractionState } from '../../runtime/cityInteractionLifecycle'
import type { MountedScene, SceneModule, SceneModuleLoader, SceneMountContext } from '../../runtime/sceneTypes'
import { mountLandscape, type LandscapeSnapshot } from './createLandscape'
import { SandboxTempleDiscovery, type SandboxDiscoveryRepository } from './landmarkDiscovery'

let nextInstance = 0

/** Sandbox controls remain on the owned scene, never on SceneHost or a global. */
export interface SandboxLandscapeMountedScene extends MountedScene {
  previewConstruction(): void
  getLandscapeSnapshot(): LandscapeSnapshot
  whenReady(): Promise<void>
  setQuality(quality: 'standard' | 'high'): void
  activateDiscovery(): void
  subscribeDiscovery(listener: (state: NonNullable<LandscapeSnapshot['landmark']>) => void): () => void
}

/** The product imports this adapter only for the explicit Beijing sandbox variant. */
export function createSandboxLandscapeSceneModule(repository?: SandboxDiscoveryRepository): SceneModule & { mount(context: SceneMountContext): SandboxLandscapeMountedScene } {
  return {
    mount(context) {
      const instanceId = `sandbox-landscape-${++nextInstance}`
      let state: InteractionState = 'ACTIVE'
      let disposed = false
      let syncQueued = false
      let readySettled = false
      const discovery = repository ? new SandboxTempleDiscovery(repository) : undefined
      const discoveryListeners = new Set<(state: NonNullable<LandscapeSnapshot['landmark']>) => void>()
      let lastDiscovery = ''
      let resolveReady!: () => void
      let rejectReady!: (reason: Error) => void
      const ready = new Promise<void>((resolve, reject) => { resolveReady = resolve; rejectReady = reject })
      // B1 consumers do not observe readiness; disposal must not create an unhandled rejection.
      void ready.catch(() => {})
      const failReady = (reason: Error): void => {
        if (readySettled) return
        readySettled = true
        rejectReady(reason)
      }
      const completeReady = (): void => {
        if (readySettled) return
        readySettled = true
        resolveReady()
      }

      const dispose = (): void => {
        if (disposed) return
        disposed = true
        state = 'DISPOSED'
        failReady(new Error('Beijing sandbox scene was disposed before readiness'))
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
          completeReady()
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
        if (snapshot.landmark && !disposed) {
          const signature = `${snapshot.landmark.lifecycle.revealState}:${snapshot.landmark.saveState}:${snapshot.landmark.enabled}`
          if (signature !== lastDiscovery) {
            lastDiscovery = signature
            for (const listener of discoveryListeners) listener(snapshot.landmark)
          }
        }
        // The initial callback runs before mountLandscape returns its handle.
        if (snapshot.status === 'error' || snapshot.status === 'disposed') {
          failReady(new Error(snapshot.loading.error ?? `Beijing sandbox scene ${snapshot.status} before readiness`))
          disposed = true
          state = 'DISPOSED'
          return
        }
        if (snapshot.status === 'mounted') scheduleSync()
      }
      const handle = mountLandscape(context.container, { onState, discovery })
      if (disposed) handle.dispose()
      else scheduleSync()
      return { instanceId, interaction, dispose,
        previewConstruction: () => { if (!disposed) handle.previewConstruction() },
        getLandscapeSnapshot: () => handle.getSnapshot(),
        whenReady: () => ready,
        setQuality: (quality) => { if (!disposed) handle.setQuality(quality) },
        activateDiscovery: () => { if (!disposed && readySettled) { discovery?.activate(); for (const listener of discoveryListeners) listener(handle.getSnapshot().landmark!) } },
        subscribeDiscovery: (listener) => {
          if (disposed || !discovery) return () => {}
          discoveryListeners.add(listener)
          const current = handle.getSnapshot().landmark
          if (current) listener(current)
          return () => { discoveryListeners.delete(listener) }
        },
      }
    },
  }
}

export function createSandboxLandscapeLoader(): SceneModuleLoader {
  return async () => createSandboxLandscapeSceneModule()
}
