import type { CityInteractionLifecycle } from './cityInteractionLifecycle'

export type SuspensionFailure = 'NO_ACTIVE_SCENE' | 'STALE_INSTANCE' | 'UNSUPPORTED' | 'TRANSITIONING' | 'UNAVAILABLE' | 'SUSPEND_FAILED'
export type SuspensionReleaseResult =
  | { readonly ok: true; readonly outcome: 'STILL_SUSPENDED' | 'RESUMED' | 'ALREADY_RELEASED' | 'STALE' }
  | { readonly ok: false; readonly code: 'RESUME_FAILED' }
export interface SuspensionLease {
  readonly instanceId: string
  readonly valid: boolean
  release(): SuspensionReleaseResult
}
export type SuspensionAcquireResult = { readonly ok: true; readonly lease: SuspensionLease } | { readonly ok: false; readonly code: SuspensionFailure }
export interface SceneSuspensionAccess {
  readonly instanceId: string
  acquire(): SuspensionAcquireResult
}

/** One active record, no timers, renderer access, ownership strings or public tokens. */
export function createSceneSuspension(instanceId: string, initialControl: CityInteractionLifecycle | undefined, isCurrent: () => boolean) {
  let control = initialControl
  const tokens = new Set<symbol>()
  let status: 'LIVE' | 'FAULT' | 'INVALID' = 'LIVE'
  let busy = false
  const invalidate = () => { status = 'INVALID'; tokens.clear(); control = undefined }
  const fault = () => { if (status === 'LIVE') status = 'FAULT'; tokens.clear(); control = undefined }
  const current = () => status !== 'INVALID' && isCurrent()
  const live = () => status === 'LIVE' && current()
  const observe = () => {
    if (!control || !live()) return null
    const state = control.state
    if (!live()) return null
    const read = control.isSuspended
    if (!live()) return null
    const suspended = read.call(control)
    return live() ? { state, suspended } : null
  }
  const consistent = (value: ReturnType<typeof observe>, expected: 'ACTIVE' | 'SUSPENDED') =>
    value?.state === expected && value.suspended === (expected === 'SUSPENDED')
  const stale = (): SuspensionReleaseResult => ({ ok: true, outcome: 'STALE' })

  const acquire = (): SuspensionAcquireResult => {
    if (!current()) return { ok: false, code: 'STALE_INSTANCE' }
    if (status !== 'LIVE' || busy) return { ok: false, code: 'UNAVAILABLE' }
    if (!control) return { ok: false, code: 'UNSUPPORTED' }
    busy = true
    let attemptedSuspend = false
    try {
      const before = observe()
      if (!live()) return { ok: false, code: current() ? 'UNAVAILABLE' : 'STALE_INSTANCE' }
      if (tokens.size) {
        if (!consistent(before, 'SUSPENDED')) { fault(); return { ok: false, code: 'UNAVAILABLE' } }
      } else {
        if (consistent(before, 'SUSPENDED')) return { ok: false, code: 'UNAVAILABLE' } // Not ours.
        if (!consistent(before, 'ACTIVE')) { fault(); return { ok: false, code: 'UNAVAILABLE' } }
        const suspend = control.suspend
        if (!live()) return { ok: false, code: 'STALE_INSTANCE' }
        attemptedSuspend = true
        const accepted = suspend.call(control)
        if (!live()) return { ok: false, code: current() ? 'UNAVAILABLE' : 'STALE_INSTANCE' }
        const after = observe()
        if (!live()) return { ok: false, code: current() ? 'UNAVAILABLE' : 'STALE_INSTANCE' }
        if (accepted !== true || !consistent(after, 'SUSPENDED')) {
          if (accepted !== false || !consistent(after, 'ACTIVE')) fault()
          return { ok: false, code: 'SUSPEND_FAILED' }
        }
      }
      if (!live()) return { ok: false, code: 'STALE_INSTANCE' }
      const token = Symbol()
      tokens.add(token)
      let released = false
      const lease: SuspensionLease = Object.freeze({
        instanceId,
        get valid() {
          if (released || !tokens.has(token) || !live() || busy) return false
          busy = true
          try {
            if (!consistent(observe(), 'SUSPENDED')) fault()
            return live() && tokens.has(token)
          } catch { fault(); return false } finally { busy = false }
        },
        release(): SuspensionReleaseResult {
          // A completed release always wins over later record invalidation.
          if (released) return { ok: true, outcome: 'ALREADY_RELEASED' }
          if (!live() || !tokens.has(token)) return stale()
          if (busy) { fault(); return { ok: false, code: 'RESUME_FAILED' } }
          busy = true
          try {
            const observed = observe()
            if (!live()) return stale()
            if (!consistent(observed, 'SUSPENDED')) { fault(); return { ok: false, code: 'RESUME_FAILED' } }
            released = true
            tokens.delete(token)
            if (tokens.size) return { ok: true, outcome: 'STILL_SUSPENDED' }
            const resume = control?.resume
            if (!live()) return stale()
            if (!resume || !control) { fault(); return { ok: false, code: 'RESUME_FAILED' } }
            const accepted = resume.call(control)
            if (!live()) return stale()
            const after = observe()
            if (!live()) return stale()
            if (accepted !== true || !consistent(after, 'ACTIVE')) { fault(); return { ok: false, code: 'RESUME_FAILED' } }
            return { ok: true, outcome: 'RESUMED' }
          } catch { fault(); return { ok: false, code: 'RESUME_FAILED' } } finally { busy = false }
        },
      })
      return { ok: true, lease }
    } catch {
      fault()
      return { ok: false, code: current() ? attemptedSuspend ? 'SUSPEND_FAILED' : 'UNAVAILABLE' : 'STALE_INSTANCE' }
    } finally { busy = false }
  }
  return { access: Object.freeze({ instanceId, acquire }), invalidate }
}
