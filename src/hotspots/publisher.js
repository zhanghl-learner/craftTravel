import { Vector3, Raycaster } from 'three'
import { listHotspots } from '../content/hotspots/registry.ts'
import { clipToCss, surfaceVisible } from './math.ts'

/** Read-only RAF registered after H.start's renderer loop; never advances or modifies the scene. */
export function publishHotspots({ scene, camera, canvas, instanceId, cityId, anchors, eligible, active }) {
  const definitions = listHotspots().filter((item) => item.cityId === cityId)
  const meshes = []
  scene.traverse((object) => { if (object.isMesh) meshes.push(object) })
  const ray = new Raycaster(), point = new Vector3(), localCamera = new Vector3()
  let suppressed = false
  let disposed = false, frame = 0, lastSample = -Infinity, previous = '', requested = true
  const visible = (object) => {
    let owned = false
    for (let parent = object; parent; parent = parent.parent) {
      if (!parent.visible || parent.type?.endsWith('Helper')) return false
      if (parent === scene) owned = true
    }
    return owned
  }
  function send(markers) {
    const signature = JSON.stringify(markers)
    if (!requested && signature === previous) return
    requested = false; previous = signature
    const detail = Object.freeze({ instanceId, cityId, markers: Object.freeze(markers.map((marker) => Object.freeze(marker))) })
    window.dispatchEvent(new CustomEvent('crafttravel:hotspots', { detail }))
  }
  function tick(now) {
    if (disposed) return
    frame = requestAnimationFrame(tick)
    if (suppressed || !active() || document.hidden) { if (previous !== '[]' || requested) send([]); return }
    if (now - lastSample < 1000 / 30) return
    lastSample = now
    const candidates = definitions.filter((definition) => eligible(definition.landmarkId) && Object.hasOwn(anchors, definition.landmarkId) && Object.hasOwn(anchors[definition.landmarkId], definition.anchorKey))
    if (!candidates.length) { send([]); return }
    const started = performance.now()
    scene.updateMatrixWorld(true); camera.updateMatrixWorld(true)
    ray.layers.mask = camera.layers.mask
    const rect = canvas.getBoundingClientRect(), markers = []
    for (const definition of candidates) {
      const anchor = anchors[definition.landmarkId][definition.anchorKey]
      if (!anchor?.object?.isObject3D || !Array.isArray(anchor.point) || anchor.point.length !== 3 || !anchor.point.every(Number.isFinite)) continue
      if (!visible(anchor.object) || !anchor.object.layers.test(camera.layers)) continue
      point.fromArray(anchor.point); anchor.object.localToWorld(point)
      localCamera.copy(point).applyMatrix4(camera.matrixWorldInverse)
      const projected = point.clone().project(camera)
      const css = clipToCss(projected.toArray(), rect, localCamera.z)
      if (!css || css.x < 0 || css.y < 0 || css.x > window.innerWidth || css.y > window.innerHeight) continue
      const distance = point.distanceTo(camera.position)
      ray.set(camera.position, point.clone().sub(camera.position).normalize())
      const hit = ray.intersectObjects(meshes, false).find((entry) => {
        const material = Array.isArray(entry.object.material) ? entry.object.material[entry.face?.materialIndex ?? 0] : entry.object.material
        return visible(entry.object) && material && material.visible !== false && material.opacity > 0
      })
      if (!surfaceVisible(distance, hit?.distance)) continue
      markers.push({ hotspotId: definition.id, x: Math.round(css.x * 2) / 2, y: Math.round(css.y * 2) / 2 })
    }
    performance.measure('crafttravel:hotspots:projection', { start: started, duration: performance.now() - started, detail: { instanceId, candidates: candidates.length, visible: markers.length } })
    performance.clearMeasures('crafttravel:hotspots:projection')
    send(markers)
  }
  const request = () => { requested = true }
  const gate = (event) => { if (event.detail?.instanceId === instanceId) suppressed = event.detail.suppressed === true }
  window.addEventListener('crafttravel:hotspots-gate', gate)
  window.addEventListener('resize', request)
  window.addEventListener('crafttravel:request-hotspots', request)
  frame = requestAnimationFrame(tick)
  return () => { if (disposed) return; disposed = true; cancelAnimationFrame(frame); window.removeEventListener('resize', request); window.removeEventListener('crafttravel:hotspots-gate', gate); window.removeEventListener('crafttravel:request-hotspots', request); meshes.length = 0 }
}
