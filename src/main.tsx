import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { needsProductNormalization, parseProductLocation, resolveInitialLocation } from './navigation/productLocation'
import { replaceProductLocation } from './navigation/browserHistory'
import { SceneHost } from './runtime/sceneHost'
import { mountProductScene } from './runtime/productSceneMount'
import type { SceneLocation } from './runtime/travelSceneState'
import type { SandboxLandscapeMountedScene } from './sandbox/landscape/sceneModule'
import './styles.css'

let sceneMode: SceneLocation = resolveInitialLocation(window.location.search)
let initialError: string | null = null
let initialRecoveryFailed = false
let initialSandboxScene: SandboxLandscapeMountedScene | undefined
if (sceneMode.type !== 'WORLD_MAP' && needsProductNormalization(window.location.search)) {
  replaceProductLocation(parseProductLocation(window.location.search))
}
const sceneContainer = document.createElement('div')
sceneContainer.id = 'scene-root'
sceneContainer.dataset.landscapeApp = '' // Existing sandbox telemetry is observational, never navigation authority.
document.body.prepend(sceneContainer)
const sceneHost = new SceneHost(sceneContainer)
const bootStatus = sceneMode.type === 'CITY_LOCAL' && sceneMode.runtime === 'sandbox' ? document.createElement('p') : null
if (bootStatus) {
  bootStatus.className = 'sandbox-boot-status'
  bootStatus.setAttribute('role', 'status')
  bootStatus.textContent = '正在加载北京沙盘体验（试验）…'
  document.body.append(bootStatus)
}

try {
  if (sceneMode.type !== 'TRAVEL_DESK' && !await mountProductScene(sceneHost, sceneMode, undefined, undefined, (scene) => { initialSandboxScene = scene })) throw new Error('Initial scene mount was superseded')
} catch (error) {
  if (sceneMode.type !== 'CITY_LOCAL' || sceneMode.runtime !== 'sandbox') {
    sceneContainer.textContent = `CraftTravel scene failed to mount: ${error instanceof Error ? error.message : 'unknown error'}`
    throw error
  }
  initialError = `北京沙盘加载失败：${error instanceof Error ? error.message : '未知错误'}`
  initialSandboxScene = undefined
  sceneHost.dispose()
  try {
    const paper: SceneLocation = { type: 'CITY_LOCAL', cityId: 'beijing' }
    if (!await mountProductScene(sceneHost, paper)) throw new Error('Papercraft recovery was superseded')
    sceneMode = paper
  } catch {
    sceneHost.dispose()
    sceneMode = { type: 'TRAVEL_DESK' }
    initialRecoveryFailed = true
  }
  replaceProductLocation(sceneMode)
} finally {
  bootStatus?.remove()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App sceneMode={sceneMode} sceneHost={sceneHost} initialError={initialError} initialRecoveryFailed={initialRecoveryFailed} initialSandboxScene={initialSandboxScene} />
  </StrictMode>,
)
