// Test-only entry: exercise the actual patched harness, never a copied simulation.
import { createHarness } from '/src/papercraft/harness.js'
import { EventListenerScope } from '/src/runtime/eventListenerScope.ts'

const H = createHarness({ play: true, autoOpen: false, size: [320, 240] })
const { THREE } = H
const group = new THREE.Group(), pivot = new THREE.Group()
pivot.add(new THREE.Group()); group.add(pivot); H.scene.add(group)
H.setHero({ group, pivot }, { steps: false })
const scope = new EventListenerScope()
const stats = { callbacks: 0, steps: 0, lastDt: null, time: 0, firstResume: null, blurEvents: [], visibilityEvents: [] }
scope.add(window, 'blur', (event) => stats.blurEvents.push({ trusted: event.isTrusted }))
scope.add(document, 'visibilitychange', (event) => stats.visibilityEvents.push({ trusted: event.isTrusted, hidden: document.hidden }))
let lastActiveNow = null, captureResume = false
if (new URLSearchParams(location.search).has('ride')) H.walk.add({ heightAt: () => stats.time * 0.1 })
H.onStep((time, dt) => { stats.steps++; stats.lastDt = dt; stats.time = time })
const setLoop = H.renderer.setAnimationLoop
H.renderer.setAnimationLoop = function (callback) {
  return setLoop.call(this, callback === null ? null : function (now, frame) {
    stats.callbacks++
    const steps = stats.steps
    callback.call(this, now, frame)
    if (captureResume && stats.steps > steps) {
      stats.firstResume = { rawGap: now - lastActiveNow, dt: stats.lastDt }
      captureResume = false
    }
    if (stats.steps > steps) lastActiveNow = now
  })
}
export const control = scope.capture([window, document, H.renderer.domElement], () => H.start())
export function suspend() { return control.suspend() }
export function resume() { captureResume = true; return control.resume() }
export function snapshot() {
  const paper = window.__papercraft
  return { state: control.state, hero: paper.heroPos.toArray(), camera: H.camera.position.toArray(), quaternion: H.camera.quaternion.toArray(), target: H.target.toArray(), view: { ...H.view }, time: paper.time, stats: structuredClone(stats) }
}
export function dispose() { control.dispose(); scope.dispose(); H.renderer.dispose(); H.renderer.domElement.remove() }
export function repeatedStart() { return H.start() === control }
