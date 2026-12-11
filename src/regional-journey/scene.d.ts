import type { JourneySession } from './types'
import type { MountedScene, SceneMountContext } from '../runtime/sceneTypes'

export function mount(context: SceneMountContext, session: JourneySession): MountedScene
