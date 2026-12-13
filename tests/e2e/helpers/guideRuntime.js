// Test-only read/initial arrangement helpers; actual App user actions own every Lease.
let frames = 0
const writes = [], closes = []
const original = Storage.prototype.setItem
Storage.prototype.setItem = function (key, value) { if (key === 'crafttravel:progress') writes.push(value); return original.call(this, key, value) }
window.addEventListener('crafttravel:close-card', () => closes.push(performance.now()))
let outgoing = null, outgoingFrames = []
function sampleOutgoing() {
  if (!outgoing) return
  outgoingFrames.push({ time: outgoing.paper.time, hero: outgoing.paper.heroPos.toArray(), target: outgoing.paper.target.toArray(), focusIsGuideEntry: document.activeElement?.textContent === '翻开文化手册', covering: !!document.querySelector('.paper-transition-covering'), connected: outgoing.canvas.isConnected, wallTime: performance.now() })
}
function observe() {
  frames++
  if (outgoing?.canvas.isConnected) sampleOutgoing()
  requestAnimationFrame(observe)
}
requestAnimationFrame(observe)
export function snapshot() {
  const p = window.__papercraft, s = window.__craftTravel
  return { wallTime: performance.now(), frames, instanceId: s?.sceneInstanceId, hero: p?.heroPos.toArray(), camera: p?.camera.position.toArray(), quaternion: p?.camera.quaternion.toArray(), target: p?.target.toArray(), time: p?.time, destination: s?.destination, construction: s?.construction, lifecycle: s?.landmarkState, summer: s?.getLandmarkState?.('summer-palace'), progress: localStorage.getItem('crafttravel:progress'), writes: [...writes], closes: [...closes], canvasCount: document.querySelectorAll('#scene-root canvas').length, url: location.href, historyLength: history.length }
}
export function prepare(id) {
  const s = window.__craftTravel; s.goToLandmark(id)
  const d = s.destination; window.__papercraft.place(d.x, d.z)
}
export function point(kind) {
  const p = window.__papercraft, s = window.__craftTravel
  let v
  if (kind === 'ground') { v = p.heroPos.clone(); if (s.cityId === 'beijing') v.set(1, 0, -3); else v.x -= 10 }
  else { const group = s.cityId === 'beijing' ? s.temple.tierHandles[1].group : s.cantonTower.parts[1].group; v = group.getWorldPosition(group.position.clone()); v.y += s.cityId === 'beijing' ? 2 : 4 }
  v.project(p.camera); const r = document.querySelector('#scene-root canvas').getBoundingClientRect()
  return { x: r.left + (v.x + 1) * r.width / 2, y: r.top + (1 - v.y) * r.height / 2 }
}
export function watchOutgoing() {
  outgoing = { paper: window.__papercraft, canvas: document.querySelector('#scene-root canvas') }; outgoingFrames = []
  const observer = new MutationObserver(() => { sampleOutgoing(); if (!outgoing.canvas.isConnected) observer.disconnect() })
  observer.observe(document.body, { attributes: true, childList: true, subtree: true })
  sampleOutgoing()
  return snapshot()
}
export function readOutgoing() { return outgoingFrames }
export async function journalSnapshot() {
  const exists = (await indexedDB.databases()).some((db) => db.name === 'crafttravel-journal')
  if (!exists) return null
  const db = await new Promise((resolve, reject) => { const request = indexedDB.open('crafttravel-journal'); request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error) })
  try {
    const names = [...db.objectStoreNames]
    return await Promise.all(names.map((name) => new Promise((resolve, reject) => { const request = db.transaction(name, 'readonly').objectStore(name).getAll(); request.onsuccess = () => resolve({ name, records: request.result }); request.onerror = () => reject(request.error) })))
  } finally { db.close() }
}
