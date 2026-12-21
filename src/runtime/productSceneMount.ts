import type { JourneySession } from '../regional-journey/types'
import type { SceneHost } from './sceneHost'
import { loadSceneModule } from './sceneLoader'
import type { SceneLocation } from './travelSceneState'
import type { SandboxLandscapeMountedScene } from '../sandbox/landscape/sceneModule'

export const SANDBOX_READY_DEADLINE_MS = 30_000

export async function mountProductScene(host: SceneHost, location: SceneLocation, journey?: JourneySession, signal?: AbortSignal, onSandboxReady?: (scene: SandboxLandscapeMountedScene) => void): Promise<boolean> {
  if (location.type !== 'CITY_LOCAL' || location.runtime !== 'sandbox') return host.mount(loadSceneModule(location, journey))
  if (signal?.aborted) throw new Error('北京沙盘加载已取消')

  let scene: SandboxLandscapeMountedScene | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  let onAbort: (() => void) | undefined
  let settled = false
  const interrupted = new Promise<never>((_, reject) => {
    const stop = (error: Error) => {
      if (settled) return
      host.dispose() // invalidates a still-loading SceneHost request and its Lease
      reject(error)
    }
    timer = setTimeout(() => stop(new Error('北京沙盘加载超时')), SANDBOX_READY_DEADLINE_MS)
    onAbort = () => stop(new Error('北京沙盘加载已取消'))
    signal?.addEventListener('abort', onAbort, { once: true })
  })

  try {
    const mounted = await Promise.race([
      (async () => {
        const accepted = await host.mount(loadSceneModule(location, journey, (instance) => { scene = instance }))
        if (!accepted) return false
        if (!scene) throw new Error('北京沙盘实例未注册就绪状态')
        await scene.whenReady()
        if (host.activeInstanceId !== scene.instanceId || scene.interaction?.state !== 'ACTIVE') throw new Error('北京沙盘实例已失效')
        scene.activateDiscovery()
        onSandboxReady?.(scene)
        return true
      })(),
      interrupted,
    ])
    return mounted
  } finally {
    settled = true
    if (timer !== undefined) clearTimeout(timer)
    if (onAbort) signal?.removeEventListener('abort', onAbort)
  }
}
