import { afterEach, describe, expect, it, vi } from 'vitest'
import { BoxGeometry, Mesh, MeshBasicMaterial, PerspectiveCamera, Scene } from 'three'
import { publishHotspots } from '../src/hotspots/publisher.js'
afterEach(() => vi.unstubAllGlobals())
function setup(occluded = false, opacity = 1) {
  const win = new EventTarget(), scene = new Scene(), camera = new PerspectiveCamera(30, 4 / 3, .1, 100)
  camera.position.set(0, 0, 5); camera.lookAt(0, 0, 0)
  const mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial()); scene.add(mesh)
  if (occluded) { const foreground = new Mesh(new BoxGeometry(2, 2, .2), new MeshBasicMaterial({ transparent: opacity < 1, opacity })); foreground.position.z = 2; scene.add(foreground) }
  const queue = new Map<number, FrameRequestCallback>(); let count = 0, active = true, eligible = true
  vi.stubGlobal('window', win); vi.stubGlobal('document', { hidden: false })
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => { queue.set(++count, fn); return count })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => queue.delete(id))
  const events: { markers: unknown[] }[] = []; win.addEventListener('crafttravel:hotspots', (event) => events.push((event as CustomEvent).detail))
  const rect = vi.fn(() => ({ left: 50, top: 40, width: 800, height: 600 }))
  const dispose = publishHotspots({ scene, camera, canvas: { getBoundingClientRect: rect } as unknown as HTMLCanvasElement, instanceId: 'one', cityId: 'beijing', anchors: { 'temple-of-heaven': { 'tier-wall': { object: mesh, point: [0, 0, .5] } } }, eligible: () => eligible, active: () => active })
  const tick = (time: number) => { const jobs = [...queue.values()]; queue.clear(); jobs.forEach((fn) => fn(time)) }
  return { win, events, rect, dispose, tick, queue, detach: () => mesh.removeFromParent(), idle: () => { eligible = false }, pause: () => { active = false } }
}
describe('instance-scoped read-only hotspot publication', () => {
  it('projects real surface once, throttles and suppresses unchanged positions; request is finite', () => {
    const f = setup(); f.tick(0); expect(f.events[0].markers).toEqual([{ hotspotId: 'temple-tier-hotspot', x: 450, y: 340 }])
    expect(Object.isFrozen(f.events[0])).toBe(true); expect(Object.isFrozen(f.events[0].markers)).toBe(true)
    f.tick(10); expect(f.rect).toHaveBeenCalledTimes(1)
    f.tick(40); expect(f.events).toHaveLength(1)
    f.win.dispatchEvent(new CustomEvent('crafttravel:request-hotspots')); f.tick(80); expect(f.events).toHaveLength(2)
    f.tick(120); expect(f.events).toHaveLength(2); f.dispose()
  })
  it('hides a genuinely occluded surface, never ignoring its own scene geometry', () => {
    const f = setup(true); f.tick(0); expect(f.events[0].markers).toEqual([]); f.dispose()
    const transparent = setup(true, 0); transparent.tick(0); expect(transparent.events[0].markers).toHaveLength(1); transparent.dispose()
    const detached = setup(); detached.detach(); detached.tick(0); expect(detached.events[0].markers).toEqual([]); detached.dispose()
  })
  it('publishes one empty snapshot and does no projection work while suspended, hidden or gated', () => {
    const f = setup(); f.tick(0); f.pause(); f.tick(40); f.tick(80)
    expect(f.events).toHaveLength(2); expect(f.events[1].markers).toEqual([]); expect(f.rect).toHaveBeenCalledTimes(1); f.dispose()
    const g = setup(); g.win.dispatchEvent(new CustomEvent('crafttravel:hotspots-gate', { detail: { instanceId: 'one', suppressed: true } })); g.tick(0); expect(g.rect).not.toHaveBeenCalled()
    g.win.dispatchEvent(new CustomEvent('crafttravel:hotspots-gate', { detail: { instanceId: 'one', suppressed: false } })); g.tick(40); expect(g.events.at(-1)?.markers).toHaveLength(1); g.dispose()
    const idle = setup(); idle.idle(); idle.tick(0); idle.tick(40); expect(idle.rect).not.toHaveBeenCalled(); expect(idle.events).toHaveLength(1); idle.dispose()
  })
  it('cancels its only RAF and listener ownership idempotently without late updates', () => {
    const f = setup(); f.tick(0); f.dispose(); f.dispose(); expect(f.queue.size).toBe(0)
    f.win.dispatchEvent(new CustomEvent('crafttravel:request-hotspots')); f.tick(100); expect(f.events).toHaveLength(1)
  })
})
