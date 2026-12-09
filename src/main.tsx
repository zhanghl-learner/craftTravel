import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { resolveSceneMode } from './travel/sceneMode'
import './styles.css'

const sceneMode = resolveSceneMode(window.location.search)
if (sceneMode.type === 'WORLD_MAP') await import('./world-map/scene.js')
else await import('./papercraft/scene.js')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App sceneMode={sceneMode} />
  </StrictMode>,
)
