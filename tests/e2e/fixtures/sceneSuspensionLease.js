// Test-only UI/observation. Real Host, loader and app binding perform all ownership operations.
import { SceneHost } from '/src/runtime/sceneHost.ts'
import { loadSceneModule } from '/src/runtime/sceneLoader.ts'
import { bindSceneSuspension } from '/src/app/sceneSuspensionAccess.ts'
import { createSyntheticJourneySession } from '/src/regional-journey/syntheticJourney.ts'

const host = new SceneHost(document.querySelector('#scene-root'))
const leases = new Map(), bindings = [], progressWrites = [], landmarkEvents = []
let covering = false, binding = null, observed = null, frames = 0, pending = null, resolvePending = null
let lastAcquire = null
const setItem = Storage.prototype.setItem
Storage.prototype.setItem = function (key, value) { if (key === 'crafttravel:progress') progressWrites.push(value); return setItem.call(this, key, value) }
window.addEventListener('crafttravel:landmark', (event) => landmarkEvents.push(event.detail.id))
function actualLoader(location) {
  const load = loadSceneModule(location, location.type === 'REGIONAL_JOURNEY' ? createSyntheticJourneySession() : undefined)
  return async () => {
    const module = await load()
    return { mount: async (context) => { const scene = await module.mount(context); observed = scene; return scene } }
  }
}
function bind() { binding = bindSceneSuspension(host, () => covering); bindings.push(binding) }
export async function mountCity(cityId) {
  covering = true
  const result = await host.mount(actualLoader({ type: 'CITY_LOCAL', cityId }))
  covering = false; bind(); return result
}
export async function mountSynthetic(mode) {
  covering = true
  const result = await host.mount(actualLoader(mode === 'world' ? { type: 'WORLD_MAP' } : { type: 'REGIONAL_JOURNEY', journeyId: 'synthetic-walk-demo' }))
  covering = false; bind(); return result
}
export function acquire(name) {
  const result = binding.acquire()
  if (result.ok) leases.set(name, result.lease)
  lastAcquire = result.ok ? { ok: true, instanceId: result.lease.instanceId } : result
  return lastAcquire
}
export function release(name) { return leases.get(name).release() }
export function staleAcquire() { return bindings[0].acquire() }
export function beginCovering() { covering = true }
export function desk() { host.dispose(); covering = false; bind() }
export function startPending(cityId) {
  covering = true
  const gate = new Promise((resolve) => { resolvePending = resolve })
  pending = host.mount(async () => { await gate; return actualLoader({ type: 'CITY_LOCAL', cityId })() })
}
export async function finishPending() { resolvePending(); return pending }
export function showModal() { if (![...leases.values()].some((lease) => lease.valid)) return false; document.querySelector('dialog').showModal(); return true }
export function closeModal() { document.querySelector('dialog').close() }
export function snapshot() {
  const p = window.__papercraft, s = window.__craftTravel
  return {
    wallTime: performance.now(), frames, activeInstanceId: host.activeInstanceId, instanceId: s?.sceneInstanceId,
    sceneMode: s?.sceneMode, cityId: s?.cityId, rawState: observed?.interaction?.state ?? null,
    hasAccess: host.getSuspensionAccess() !== undefined, covering, lastAcquire,
    leases: Object.fromEntries([...leases].map(([name, value]) => [name, { instanceId: value.instanceId, valid: value.valid }])),
    hero: p?.heroPos.toArray(), camera: p?.camera.position.toArray(), quaternion: p?.camera.quaternion.toArray(), target: p?.target.toArray(), time: p?.time,
    summer: s?.getLandmarkState?.('summer-palace'), summerTransforms: s?.summer?.handles.map((h) => ({ position: h.group.position.toArray(), quaternion: h.group.quaternion.toArray() })),
    construction: s?.construction, lifecycle: s?.landmarkState, destination: s?.destination,
    progress: localStorage.getItem('crafttravel:progress'), writes: [...progressWrites], landmarkEvents: [...landmarkEvents],
    canvasCount: document.querySelectorAll('#scene-root canvas').length,
  }
}
export function prepare(id) {
  const s = window.__craftTravel; s.goToLandmark(id)
  const target = s.destination; window.__papercraft.place(target.x, target.z) // Initial arrangement only.
}
export function point(kind) {
  const p = window.__papercraft, s = window.__craftTravel
  let position
  if (kind === 'ground') { position = p.heroPos.clone(); if (s.cityId === 'beijing') position.set(1, 0, -3); else position.x -= 10 }
  else { const group = s.cityId === 'beijing' ? s.temple.tierHandles[1].group : s.cantonTower.parts[1].group; position = group.getWorldPosition(group.position.clone()); position.y += s.cityId === 'beijing' ? 2 : 4 }
  position.project(p.camera)
  const r = document.querySelector('#scene-root canvas').getBoundingClientRect()
  return { x: r.left + (position.x + 1) * r.width / 2, y: r.top + (1 - position.y) * r.height / 2 }
}
document.querySelector('#acquire-a').onclick = () => acquire('A')
document.querySelector('#acquire-b').onclick = () => acquire('B')
function observe() { frames++; requestAnimationFrame(observe) }
await mountCity(new URLSearchParams(location.search).get('city') ?? 'beijing')
requestAnimationFrame(observe)
