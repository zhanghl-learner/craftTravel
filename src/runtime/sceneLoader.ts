import { BEIJING_CITY_ID } from '../cities/beijing/data'
import { getCityDefinition } from '../cities'
import type { SceneLocation } from './travelSceneState'
import type { SceneModuleLoader } from './sceneTypes'

export function loadSceneModule(location: SceneLocation): SceneModuleLoader {
  if (location.type === 'WORLD_MAP') return () => import('../world-map/scene.js')

  const city = getCityDefinition(location.cityId)
  if (!city || city.id !== BEIJING_CITY_ID) {
    throw new Error(`Unsupported CraftTravel city scene: ${location.cityId}`)
  }
  return () => import('../papercraft/scene.js')
}
