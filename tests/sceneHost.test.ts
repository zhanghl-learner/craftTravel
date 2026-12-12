import { describe, expect, it, vi } from 'vitest'
import { SceneHost } from '../src/runtime/sceneHost'
import type { MountedScene, SceneModule } from '../src/runtime/sceneTypes'

function fakeScene(instanceId: string): MountedScene {
  return { instanceId, dispose: vi.fn() }
}

function loader(scene: MountedScene): () => Promise<SceneModule> {
  return async () => ({ mount: () => scene })
}

describe('SceneHost', () => {
  it('mounts a scene and disposes it before mounting the next scene', async () => {
    const host = new SceneHost({} as HTMLElement)
    const sceneA = fakeScene('A')
    const sceneB = fakeScene('B')

    expect(await host.mount(loader(sceneA))).toBe(true)
    expect(host.activeInstanceId).toBe('A')
    expect(await host.mount(loader(sceneB))).toBe(true)
    expect(sceneA.dispose).toHaveBeenCalledTimes(1)
    expect(host.activeInstanceId).toBe('B')
  })

  it('disposes the active scene exactly once across repeated host disposal', async () => {
    const host = new SceneHost({} as HTMLElement)
    const scene = fakeScene('active')
    await host.mount(loader(scene))

    host.dispose()
    host.dispose()

    expect(scene.dispose).toHaveBeenCalledTimes(1)
    expect(host.activeInstanceId).toBeNull()
  })

  it('clears the active scene before a React-only Travel Desk mount', async () => {
    const host = new SceneHost({} as HTMLElement)
    const scene = fakeScene('city')
    await host.mount(loader(scene))
    host.dispose()
    expect(scene.dispose).toHaveBeenCalledTimes(1)
    expect(host.activeInstanceId).toBeNull()
  })

  it('does not allow a stale async module load to replace a newer scene', async () => {
    const host = new SceneHost({} as HTMLElement)
    const staleScene = fakeScene('stale')
    const currentScene = fakeScene('current')
    let resolveStale!: (module: SceneModule) => void
    const staleLoader = () => new Promise<SceneModule>((resolve) => { resolveStale = resolve })

    const staleMount = host.mount(staleLoader)
    expect(await host.mount(loader(currentScene))).toBe(true)
    resolveStale({ mount: () => staleScene })

    expect(await staleMount).toBe(false)
    expect(host.activeInstanceId).toBe('current')
    expect(staleScene.dispose).not.toHaveBeenCalled()
  })
})
