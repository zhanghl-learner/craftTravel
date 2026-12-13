import type { CityInteractionLifecycle } from './cityInteractionLifecycle'

export interface SceneMountContext {
  readonly container: HTMLElement
}

export interface MountedScene {
  readonly instanceId: string
  readonly interaction?: CityInteractionLifecycle
  dispose(): void
}

export interface SceneModule {
  mount(context: SceneMountContext): MountedScene | Promise<MountedScene>
}

export type SceneModuleLoader = () => Promise<SceneModule>
