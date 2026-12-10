import type { MountedScene, SceneModuleLoader, SceneMountContext } from './sceneTypes'

export class SceneHost {
  readonly #context: SceneMountContext
  #activeScene: MountedScene | null = null
  #requestId = 0

  constructor(container: HTMLElement) {
    this.#context = { container }
  }

  get activeInstanceId(): string | null {
    return this.#activeScene?.instanceId ?? null
  }

  async mount(loader: SceneModuleLoader): Promise<boolean> {
    const requestId = ++this.#requestId
    const previous = this.#activeScene
    this.#activeScene = null
    previous?.dispose()

    const module = await loader()
    if (requestId !== this.#requestId) return false

    const scene = await module.mount(this.#context)
    if (requestId !== this.#requestId) {
      scene.dispose()
      return false
    }

    this.#activeScene = scene
    return true
  }

  dispose(): void {
    this.#requestId += 1
    const active = this.#activeScene
    this.#activeScene = null
    active?.dispose()
  }
}
