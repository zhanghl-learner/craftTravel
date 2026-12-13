import { createSceneSuspension, type SceneSuspensionAccess } from './sceneSuspension'
import type { MountedScene, SceneModuleLoader, SceneMountContext } from './sceneTypes'

interface ActiveRecord {
  readonly scene: MountedScene
  readonly identity: object
  readonly suspension: ReturnType<typeof createSceneSuspension>
}

export class SceneHost {
  readonly #context: SceneMountContext
  #activeScene: ActiveRecord | null = null
  #requestId = 0

  constructor(container: HTMLElement) {
    this.#context = { container }
  }

  get activeInstanceId(): string | null {
    return this.#activeScene?.suspension.access.instanceId ?? null
  }

  getSuspensionAccess(): SceneSuspensionAccess | undefined {
    return this.#activeScene?.suspension.access
  }

  async mount(loader: SceneModuleLoader): Promise<boolean> {
    const requestId = ++this.#requestId
    const previous = this.#activeScene
    this.#activeScene = null
    previous?.suspension.invalidate()
    previous?.scene.dispose()

    const module = await loader()
    if (requestId !== this.#requestId) return false

    const scene = await module.mount(this.#context)
    if (requestId !== this.#requestId) {
      scene.dispose()
      return false
    }

    let instanceId: string
    let interaction: MountedScene['interaction']
    try {
      instanceId = scene.instanceId
      if (requestId === this.#requestId) interaction = scene.interaction
    } catch (error) {
      try { scene.dispose() } catch { /* Preserve the original metadata failure. */ }
      throw error
    }
    if (requestId !== this.#requestId) {
      scene.dispose()
      return false
    }

    const identity = {}
    const suspension = createSceneSuspension(instanceId, interaction, () => this.#activeScene?.identity === identity)
    this.#activeScene = { scene, identity, suspension }
    return true
  }

  dispose(): void {
    this.#requestId += 1
    const active = this.#activeScene
    this.#activeScene = null
    active?.suspension.invalidate()
    active?.scene.dispose()
  }
}
