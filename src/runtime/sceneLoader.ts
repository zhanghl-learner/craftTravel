import { BEIJING_CITY_ID } from '../cities/beijing/data'
import { GUANGZHOU_CITY_ID } from '../cities/guangzhou/data'
import { getCityDefinition } from '../cities'
import { SYNTHETIC_JOURNEY_ID, type JourneySession } from '../regional-journey/types'
import type { SceneLocation } from './travelSceneState'
import type { SceneModuleLoader } from './sceneTypes'
import type { SandboxLandscapeMountedScene } from '../sandbox/landscape/sceneModule'

export function createRegionalJourneyLoader(session: JourneySession): SceneModuleLoader {
  if (session.journeyId !== SYNTHETIC_JOURNEY_ID) {
    throw new Error(`Unsupported CraftTravel regional journey: ${session.journeyId}`)
  }
  return async () => {
    const module = await import('../regional-journey/scene.js')
    return { mount: (context) => module.mount(context, session) }
  }
}

export function loadSceneModule(location: SceneLocation, journeySession?: JourneySession, onSandboxMounted?: (scene: SandboxLandscapeMountedScene) => void): SceneModuleLoader {
  if (location.type === 'WORLD_MAP') return () => import('../world-map/scene.js')

  if (location.type === 'REGIONAL_JOURNEY') {
    if (!journeySession || journeySession.journeyId !== location.journeyId) {
      throw new Error(`Regional journey session is unavailable for: ${location.journeyId}`)
    }
    return createRegionalJourneyLoader(journeySession)
  }

  if (location.type === 'TRAVEL_DESK') {
    throw new Error('Travel Desk is a React product surface, not a Three.js scene')
  }

  const city = getCityDefinition(location.cityId)
  if (!city) throw new Error(`Unsupported CraftTravel city scene: ${location.cityId}`)
  if (location.runtime === 'sandbox') {
    if (city.id !== BEIJING_CITY_ID) throw new Error(`Unsupported CraftTravel sandbox scene: ${location.cityId}`)
    return async () => {
      const module = await import('../sandbox/landscape/sceneModule')
      const { progressRepository } = await import('../progress/runtime')
      const sceneModule = module.createSandboxLandscapeSceneModule(progressRepository)
      return { mount(context) {
        const scene = sceneModule.mount(context) as SandboxLandscapeMountedScene
        onSandboxMounted?.(scene)
        return scene
      } }
    }
  }
  if (city.id === BEIJING_CITY_ID) return () => import('../papercraft/scene.js')
  if (city.id === GUANGZHOU_CITY_ID) return () => import('../cities/guangzhou/scene.js')
  throw new Error(`Unsupported CraftTravel city scene: ${location.cityId}`)
}
