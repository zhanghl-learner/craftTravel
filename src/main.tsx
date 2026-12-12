import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { needsProductNormalization, parseProductLocation, resolveInitialLocation } from './navigation/productLocation'
import { replaceProductLocation } from './navigation/browserHistory'
import { loadSceneModule } from './runtime/sceneLoader'
import { SceneHost } from './runtime/sceneHost'
import './styles.css'

const sceneMode = resolveInitialLocation(window.location.search)
if (sceneMode.type !== 'WORLD_MAP' && needsProductNormalization(window.location.search)) {
  replaceProductLocation(parseProductLocation(window.location.search))
}
const sceneContainer = document.createElement('div')
sceneContainer.id = 'scene-root'
document.body.prepend(sceneContainer)
const sceneHost = new SceneHost(sceneContainer)

try {
  if (sceneMode.type !== 'TRAVEL_DESK') await sceneHost.mount(loadSceneModule(sceneMode))
} catch (error) {
  sceneContainer.textContent = `CraftTravel scene failed to mount: ${error instanceof Error ? error.message : 'unknown error'}`
  throw error
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App sceneMode={sceneMode} sceneHost={sceneHost} />
  </StrictMode>,
)
