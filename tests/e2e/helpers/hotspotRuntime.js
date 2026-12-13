export { snapshot, prepare, point, journalSnapshot, watchOutgoing, readOutgoing } from './guideRuntime.js'
const records = []
function expected(id) {
  const s = window.__craftTravel, p = window.__papercraft
  const specs = {
    'temple-tier-hotspot': [s.temple?.tierHandles[0].group, 0, [.44907387097676593,.7383999824523926,.03750000149011612]],
    'temple-roof-hotspot': [s.temple?.tierHandles[2].group, 1, [.48265039920806885,.6392179330190022,.03750000149011612]],
    'summer-landscape-hotspot': [s.summer?.handles[0].group, 0, [-3.2666666507720947,1.5666666825612385,.03999999910593033]],
    'summer-pavilion-hotspot': [s.summer?.handles[5].group, 0, [.20570820569992065,.9499999682108561,.03750000149011612]],
    'canton-waist-hotspot': [s.cantonTower?.parts[2].group, 0, [.8799999952316284,9.250000317891438,.03999999910593033]],
    'canton-assembly-hotspot': [s.cantonTower?.parts[0].group, 0, [-.4933333396911621,1.1166666348775227,.03999999910593033]],
  }
  const spec = specs[id]; if (!spec?.[0]) return null
  const meshes = []; spec[0].traverse((object) => { if (object.isMesh) meshes.push(object) })
  const point = p.heroPos.clone().fromArray(spec[2]); meshes[spec[1]].localToWorld(point)
  const world = point.toArray(); point.project(p.camera); const r = document.querySelector('canvas').getBoundingClientRect()
  return { world, rect: { left: r.left, top: r.top, width: r.width, height: r.height }, x: r.left + (point.x + 1) * r.width / 2, y: r.top + (1 - point.y) * r.height / 2 }
}
window.addEventListener('crafttravel:hotspots', (event) => {
  records.push({ at: performance.now(), instanceId: event.detail.instanceId, cityId: event.detail.cityId, markers: event.detail.markers.map((marker) => ({ ...marker, expected: expected(marker.hotspotId) })) })
})
export function projections() { return records }

const timings = []
new PerformanceObserver((list) => { for (const item of list.getEntries()) if (item.name === 'crafttravel:hotspots:projection') timings.push({ at: item.startTime, duration: item.duration, detail: item.detail }) }).observe({ entryTypes: ['measure'] })
export function performanceSamples() { return timings }

const focusEvents = []
window.addEventListener('focusin', (event) => { focusEvents.push({ at: performance.now(), hotspotId: event.target instanceof Element ? event.target.closest('[data-hotspot-id]')?.getAttribute('data-hotspot-id') ?? null : null }) })
export function readFocusEvents() { return focusEvents }
