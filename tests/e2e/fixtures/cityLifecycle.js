// Isolated fixture mounts the real existing loader; no production test event or debug mutation API.
import { loadSceneModule } from '/src/runtime/sceneLoader.ts'
import { parseProductLocation } from '/src/navigation/productLocation.ts'
import { pushProductLocation, listenToHistory } from '/src/navigation/browserHistory.ts'
let active = null, old = null, landmark = null, frames = 0, firstResume = null, pendingResume = false
const progressWrites = []
const landmarkEvents = []
const setItem = Storage.prototype.setItem
Storage.prototype.setItem = function (key, value) {
  if (key === 'crafttravel:progress') progressWrites.push(value)
  return setItem.call(this, key, value)
}
window.addEventListener('crafttravel:landmark', (event) => { landmark = event.detail.id; landmarkEvents.push(landmark) })
function observe() {
  frames++
  if (pendingResume) { firstResume = { time: window.__papercraft?.time, frames }; pendingResume = false }
  requestAnimationFrame(observe)
}
export async function mountCity(cityId) {
  old = active; active?.dispose(); active = null; landmark = null
  const module = await loadSceneModule({ type: 'CITY_LOCAL', cityId })()
  active = await module.mount({ container: document.querySelector('#scene-root') })
  document.querySelector('#fixture-status').textContent = `Lifecycle fixture: ${cityId}`
  return active.instanceId
}
export async function navigate(location) {
  pushProductLocation(location)
  if (location.type === 'TRAVEL_DESK') desk()
  else await mountCity(location.cityId)
}
listenToHistory(() => {
  const location = parseProductLocation(window.location.search)
  if (location.type === 'TRAVEL_DESK') desk()
  else void mountCity(location.cityId)
})
export function desk() { old = active; active?.dispose(); active = null }
export function oldResume() { return old?.interaction?.resume() ?? false }
export function suspend() { return active?.interaction?.suspend() ?? false }
export function resume() { pendingResume = true; return active?.interaction?.resume() ?? false }
export function snapshot() {
  const p = window.__papercraft, s = window.__craftTravel
  return {
    landmarkEvents: [...landmarkEvents], instanceId: active?.instanceId, state: active?.interaction?.state, landmark, frames, firstResume,
    hero: p?.heroPos.toArray(), camera: p?.camera.position.toArray(), quaternion: p?.camera.quaternion.toArray(), target: p?.target.toArray(),
    view: p ? { ...p.view } : null, time: p?.time, destination: s?.destination,
    construction: s?.construction, lifecycle: s?.landmarkState,
    summer: s?.getLandmarkState?.('summer-palace'), progress: localStorage.getItem('crafttravel:progress'), writes: [...progressWrites],
  }
}
export function prepare(id) {
  const s = window.__craftTravel
  s.goToLandmark(id)
  const d = s.destination
  window.__papercraft.place(d.x, d.z) // Initial arrangement only, never suspension/resume.
}
export function point(kind) {
  const p = window.__papercraft, s = window.__craftTravel
  let position
  if (kind === 'ground') {
    position = p.heroPos.clone()
    if (s.cityId === 'beijing') position.set(1, 0, -3)
    else position.x -= 10
  } else {
    const group = s.cityId === 'beijing' ? s.temple.tierHandles[1].group : s.cantonTower.parts[1].group
    position = group.getWorldPosition(group.position.clone()); position.y += s.cityId === 'beijing' ? 2 : 4
  }
  position.project(p.camera)
  const r = document.querySelector('#scene-root canvas').getBoundingClientRect()
  return { x: r.left + (position.x + 1) * r.width / 2, y: r.top + (1 - position.y) * r.height / 2 }
}
await mountCity(new URLSearchParams(location.search).get('city') ?? 'beijing')
requestAnimationFrame(observe)
