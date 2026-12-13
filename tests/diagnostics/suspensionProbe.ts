// Test-only feasibility probe. No production module imports this at delivery.
import type { WebGLRenderer } from 'three'

interface HarnessProbeTarget { renderer: WebGLRenderer }
type Loop = Parameters<WebGLRenderer['setAnimationLoop']>[0]

export const probes = new Map<string, ReturnType<typeof attachSuspensionProbe>>()

export function attachSuspensionProbe(harness: HarnessProbeTarget, cancelOwnedIntent: () => void) {
  const renderer = harness.renderer
  const original = renderer.setAnimationLoop
  let paused = false
  let wall = performance.now()
  let virtual = wall
  let callbacks = 0
  let forwarded = 0
  let firstResumeDelta: number | null = null
  let awaitingResume = false
  const api = {
    publicKeys: Object.keys(harness).sort(),
    pause() { cancelOwnedIntent(); paused = true },
    resume() { wall = performance.now(); paused = false; awaitingResume = true },
    state() { return { paused, virtual, callbacks, forwarded, firstResumeDelta } },
  }
  renderer.setAnimationLoop = function (callback: Loop) {
    return original.call(this, callback === null ? null : function (this: unknown, now, frame) {
      callbacks++
      const delta = Math.max(0, now - wall)
      wall = Math.max(wall, now)
      if (paused) return
      virtual += delta
      if (awaitingResume) { firstResumeDelta = delta; awaitingResume = false }
      forwarded++
      callback.call(this, virtual, frame)
    })
  }
  return api
}
