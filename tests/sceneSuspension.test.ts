import { describe, expect, it, vi } from 'vitest'
import { SceneHost } from '../src/runtime/sceneHost'
import { bindSceneSuspension } from '../src/app/sceneSuspensionAccess'
import type { InteractionState } from '../src/runtime/cityInteractionLifecycle'
import type { MountedScene, SceneModule } from '../src/runtime/sceneTypes'
import type { SceneSuspensionAccess, SuspensionLease } from '../src/runtime/sceneSuspension'

function fixture(id = 'city') {
  let state: InteractionState = 'ACTIVE'
  const control = {
    get state() { return state },
    isSuspended: vi.fn(() => state === 'SUSPENDED'),
    suspend: vi.fn(() => { state = 'SUSPENDED'; return true }),
    resume: vi.fn(() => { state = 'ACTIVE'; return true }),
  }
  const scene: MountedScene = { instanceId: id, interaction: control, dispose: vi.fn(() => { state = 'DISPOSED' }) }
  return { scene, control, setState: (s: InteractionState) => { state = s } }
}
const loader = (scene: MountedScene) => async () => ({ mount: () => scene })
const host = () => new SceneHost({} as HTMLElement)
function lease(access: SceneSuspensionAccess): SuspensionLease {
  const result = access.acquire(); expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.code)
  return result.lease
}
function deferred<T>() {
  let resolve!: (v: T) => void, reject!: (e: Error) => void
  const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no })
  return { promise, resolve, reject }
}
async function mounted(id = 'city') {
  const h = host(), f = fixture(id); await h.mount(loader(f.scene))
  return { h, ...f, access: h.getSuspensionAccess()! }
}

describe('SceneHost suspension ownership', () => {
  it('has no access before a completed mount and explicitly rejects an absent app binding', async () => {
    const h = host(), pending = deferred<SceneModule>()
    const empty = bindSceneSuspension(h, () => false)
    expect(empty.acquire()).toEqual({ ok: false, code: 'NO_ACTIVE_SCENE' })
    const mounting = h.mount(() => pending.promise)
    expect(h.getSuspensionAccess()).toBeUndefined()
    pending.resolve({ mount: () => fixture().scene }); await mounting
    expect(empty.acquire()).toEqual({ ok: false, code: 'NO_ACTIVE_SCENE' })
  })
  it('rejects unsupported scenes without raw lifecycle calls', async () => {
    const h = host(); await h.mount(loader({ instanceId: 'world', dispose: vi.fn() }))
    expect(h.getSuspensionAccess()!.acquire()).toEqual({ ok: false, code: 'UNSUPPORTED' })
  })
  it('freezes independent unforgeable leases and resumes only at the last release', async () => {
    const { access, control } = await mounted()
    expect(Object.isFrozen(access)).toBe(true)
    const a = lease(access), b = lease(access), c = lease(access)
    expect(Object.isFrozen(a)).toBe(true); expect(a.valid && b.valid && c.valid).toBe(true)
    expect(control.suspend).toHaveBeenCalledTimes(1)
    expect(b.release()).toEqual({ ok: true, outcome: 'STILL_SUSPENDED' })
    expect(b.release()).toEqual({ ok: true, outcome: 'ALREADY_RELEASED' })
    expect(c.release()).toEqual({ ok: true, outcome: 'STILL_SUSPENDED' })
    expect(control.resume).not.toHaveBeenCalled()
    expect(a.release()).toEqual({ ok: true, outcome: 'RESUMED' })
    expect(a.valid || b.valid || c.valid).toBe(false)
    expect(control.resume).toHaveBeenCalledTimes(1)
    const next = lease(access); next.release()
    expect(control.suspend).toHaveBeenCalledTimes(2); expect(control.resume).toHaveBeenCalledTimes(2)
  })
  it('keeps separate hosts independent', async () => {
    const one = await mounted(), two = await mounted()
    const a = lease(one.access), b = lease(two.access)
    a.release(); expect(b.valid).toBe(true); expect(two.control.resume).not.toHaveBeenCalled()
  })
  it('does not claim a pre-existing external suspension', async () => {
    const { access, control, setState } = await mounted(); setState('SUSPENDED')
    expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' })
    expect(control.suspend).not.toHaveBeenCalled(); expect(control.resume).not.toHaveBeenCalled()
    setState('ACTIVE'); expect(lease(access).valid).toBe(true)
  })
  it('allows a retry only for a normal false suspend still confirmed ACTIVE', async () => {
    const { access, control } = await mounted()
    control.suspend.mockReturnValueOnce(false)
    expect(access.acquire()).toEqual({ ok: false, code: 'SUSPEND_FAILED' })
    const a = lease(access); a.release(); expect(control.suspend).toHaveBeenCalledTimes(2)
  })
  for (const failure of ['throw', 'true-active', 'false-suspended', 'disposed'] as const) {
    it(`faults permanently without blind resume on first suspend ${failure}`, async () => {
      const { access, control, setState } = await mounted()
      control.suspend.mockImplementation(() => {
        if (failure === 'throw') throw new Error('suspend')
        if (failure === 'false-suspended') { setState('SUSPENDED'); return false }
        if (failure === 'disposed') setState('DISPOSED')
        return true
      })
      expect(access.acquire()).toEqual({ ok: false, code: 'SUSPEND_FAILED' })
      expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' })
      expect(control.resume).not.toHaveBeenCalled(); expect(control.suspend).toHaveBeenCalledTimes(1)
    })
  }
  for (const failure of ['false', 'throw', 'wrong-state'] as const) {
    it(`invalidates all ownership after final resume ${failure}, without retry`, async () => {
      const { access, control } = await mounted(); const a = lease(access)
      control.resume.mockImplementation(() => { if (failure === 'throw') throw new Error('resume'); return failure !== 'false' })
      expect(a.release()).toEqual({ ok: false, code: 'RESUME_FAILED' })
      expect(a.valid).toBe(false); expect(a.release()).toEqual({ ok: true, outcome: 'ALREADY_RELEASED' })
      expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' })
      expect(control.resume).toHaveBeenCalledTimes(1)
    })
  }
  for (const state of ['ACTIVE', 'DISPOSED'] as const) {
    it(`invalidates existing leases on external ${state}, via the readonly valid check`, async () => {
      const { access, control, setState } = await mounted(); const a = lease(access), b = lease(access)
      setState(state); expect(a.valid).toBe(false); expect(b.valid).toBe(false)
      expect(a.release()).toEqual({ ok: true, outcome: 'STALE' })
      expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' }); expect(control.resume).not.toHaveBeenCalled()
    })
  }
  it('faults when state and isSuspended disagree during a nested acquire', async () => {
    const { access, control } = await mounted(); const a = lease(access)
    control.isSuspended.mockReturnValue(false)
    expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' }); expect(a.valid).toBe(false)
    expect(control.suspend).toHaveBeenCalledTimes(1); expect(control.resume).not.toHaveBeenCalled()
  })
  it('handles throwing state observers without propagating or mutating the renderer', async () => {
    const { access, control } = await mounted(); const a = lease(access)
    control.isSuspended.mockImplementation(() => { throw new Error('read') })
    expect(a.valid).toBe(false); expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' })
    expect(control.resume).not.toHaveBeenCalled()
  })
  it('reports initial observer failure as unavailable rather than pretending a suspend was attempted', async () => {
    const { access, control } = await mounted()
    control.isSuspended.mockImplementation(() => { throw new Error('read') })
    expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' })
    expect(control.suspend).not.toHaveBeenCalled(); expect(control.resume).not.toHaveBeenCalled()
  })
  it('reports a newly observed release inconsistency once, without calling resume', async () => {
    const { access, control, setState } = await mounted(); const a = lease(access)
    setState('ACTIVE')
    expect(a.release()).toEqual({ ok: false, code: 'RESUME_FAILED' })
    expect(a.release()).toEqual({ ok: true, outcome: 'STALE' })
    expect(control.resume).not.toHaveBeenCalled()
  })
  it('does not read or invoke a control after its state getter synchronously invalidates the Host', async () => {
    const { h, access, control } = await mounted()
    Object.defineProperty(control, 'state', { get() { h.dispose(); return 'ACTIVE' } })
    expect(access.acquire()).toEqual({ ok: false, code: 'STALE_INSTANCE' })
    expect(control.isSuspended).not.toHaveBeenCalled(); expect(control.suspend).not.toHaveBeenCalled()
  })
  it('invalidates before scene disposal and never resumes outgoing leases, even with repeated IDs', async () => {
    const { h, access, scene, control } = await mounted('same'); const a = lease(access), b = lease(access)
    vi.mocked(scene.dispose).mockImplementation(() => { expect(a.valid || b.valid).toBe(false); expect(h.getSuspensionAccess()).toBeUndefined() })
    const next = fixture('same'); await h.mount(loader(next.scene))
    const current = lease(h.getSuspensionAccess()!)
    expect(access.acquire()).toEqual({ ok: false, code: 'STALE_INSTANCE' })
    expect(a.release()).toEqual({ ok: true, outcome: 'STALE' }); expect(b.release()).toEqual({ ok: true, outcome: 'STALE' })
    expect(current.valid).toBe(true); expect(control.resume).not.toHaveBeenCalled(); expect(next.control.resume).not.toHaveBeenCalled()
  })
  it('preserves already-released precedence and supports reusable Host disposal', async () => {
    const { h, access, scene, control } = await mounted(); const a = lease(access); a.release(); const b = lease(access)
    h.dispose(); h.dispose()
    expect(scene.dispose).toHaveBeenCalledTimes(1); expect(control.resume).toHaveBeenCalledTimes(1)
    expect(a.release()).toEqual({ ok: true, outcome: 'ALREADY_RELEASED' }); expect(b.release()).toEqual({ ok: true, outcome: 'STALE' })
    const next = fixture(); await h.mount(loader(next.scene)); expect(lease(h.getSuspensionAccess()!).valid).toBe(true)
  })
  it('guards synchronous acquire reentry during first suspend', async () => {
    const { access, control, setState } = await mounted()
    control.suspend.mockImplementation(() => { expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' }); setState('SUSPENDED'); return true })
    const a = lease(access); expect(a.valid).toBe(true); expect(control.suspend).toHaveBeenCalledTimes(1)
  })
  it('does not grant a token if suspend synchronously invalidates its record', async () => {
    const { h, access, control, setState } = await mounted()
    control.suspend.mockImplementation(() => { setState('SUSPENDED'); h.dispose(); return true })
    expect(access.acquire()).toEqual({ ok: false, code: 'STALE_INSTANCE' }); expect(control.resume).not.toHaveBeenCalled()
  })
  it('prevents recursive final release from resuming twice', async () => {
    const { access, control, setState } = await mounted(); const a = lease(access)
    control.resume.mockImplementation(() => { expect(a.release()).toEqual({ ok: true, outcome: 'ALREADY_RELEASED' }); expect(access.acquire().ok).toBe(false); setState('ACTIVE'); return true })
    expect(a.release()).toEqual({ ok: true, outcome: 'RESUMED' }); expect(control.resume).toHaveBeenCalledTimes(1)
  })
  it('fails closed on release reentry from an observer while another operation is busy', async () => {
    const { access, control } = await mounted(); const a = lease(access)
    control.isSuspended.mockImplementationOnce(() => { expect(a.release()).toEqual({ ok: false, code: 'RESUME_FAILED' }); return true })
    expect(access.acquire()).toEqual({ ok: false, code: 'UNAVAILABLE' }); expect(a.valid).toBe(false); expect(control.resume).not.toHaveBeenCalled()
  })
  it('does not report resume success when that method synchronously replaces its record', async () => {
    const { h, access, control } = await mounted(); const a = lease(access)
    control.resume.mockImplementation(() => { h.dispose(); return true })
    expect(a.release()).toEqual({ ok: true, outcome: 'STALE' }); expect(h.activeInstanceId).toBeNull()
  })
})

describe('Host asynchronous generation and app gate', () => {
  it('rejects access throughout pending candidate mount and disposes a superseded candidate once', async () => {
    const h = host(), slow = deferred<MountedScene>(), candidate = fixture('slow')
    const pending = h.mount(async () => ({ mount: () => slow.promise }))
    await Promise.resolve(); expect(h.getSuspensionAccess()).toBeUndefined()
    const next = fixture('fast'); await h.mount(loader(next.scene)); const access = h.getSuspensionAccess()
    slow.resolve(candidate.scene); expect(await pending).toBe(false)
    expect(candidate.scene.dispose).toHaveBeenCalledTimes(1); expect(h.getSuspensionAccess()).toBe(access)
  })
  for (const stage of ['loader', 'mount'] as const) {
    it(`invalidates and stays empty when disposed during deferred ${stage}`, async () => {
      const h = host(), deferredModule = deferred<SceneModule>(), deferredScene = deferred<MountedScene>(), f = fixture()
      const pending = h.mount(stage === 'loader' ? () => deferredModule.promise : async () => ({ mount: () => deferredScene.promise }))
      await Promise.resolve(); h.dispose()
      if (stage === 'loader') deferredModule.resolve({ mount: () => f.scene }); else deferredScene.resolve(f.scene)
      expect(await pending).toBe(false); expect(h.getSuspensionAccess()).toBeUndefined()
      expect(f.scene.dispose).toHaveBeenCalledTimes(stage === 'loader' ? 0 : 1)
    })
    it(`propagates ${stage} rejection, leaves old leases stale, and permits rollback remount`, async () => {
      const { h, access, control } = await mounted('same'); const old = lease(access)
      const failure = new Error(stage)
      await expect(h.mount(stage === 'loader' ? async () => { throw failure } : async () => ({ mount: async () => { throw failure } }))).rejects.toBe(failure)
      expect(h.getSuspensionAccess()).toBeUndefined(); expect(old.valid).toBe(false); expect(control.resume).not.toHaveBeenCalled()
      await h.mount(loader(fixture('same').scene))
      expect(access.acquire()).toEqual({ ok: false, code: 'STALE_INSTANCE' }); expect(lease(h.getSuspensionAccess()!).valid).toBe(true)
    })
  }
  it('preserves the deferred-loader request gate without mounting a stale module', async () => {
    const h = host(), slow = deferred<SceneModule>(), mount = vi.fn(() => fixture().scene)
    const pending = h.mount(() => slow.promise); await h.mount(loader(fixture('new').scene))
    slow.resolve({ mount }); expect(await pending).toBe(false); expect(mount).not.toHaveBeenCalled()
  })
  for (const field of ['instanceId', 'interaction'] as const) {
    it(`does not publish a candidate when its ${field} getter invalidates the mount request`, async () => {
      const h = host(), f = fixture('candidate')
      Object.defineProperty(f.scene, field, { get() { h.dispose(); return field === 'instanceId' ? 'candidate' : f.control } })
      expect(await h.mount(loader(f.scene))).toBe(false)
      expect(h.getSuspensionAccess()).toBeUndefined(); expect(h.activeInstanceId).toBeNull()
      expect(f.scene.dispose).toHaveBeenCalledTimes(1)
    })
  }
  it('disposes an unpublished candidate exactly once when capability metadata throws', async () => {
    const h = host(), f = fixture(), error = new Error('metadata')
    Object.defineProperty(f.scene, 'interaction', { get() { throw error } })
    await expect(h.mount(loader(f.scene))).rejects.toBe(error)
    expect(f.scene.dispose).toHaveBeenCalledTimes(1); expect(h.getSuspensionAccess()).toBeUndefined()
  })
  it('rejects COVERING synchronously and permanently binds old UI closures through rollback/same-ID remount', async () => {
    const { h, control } = await mounted('same'); let covering = false
    const binding = bindSceneSuspension(h, () => covering); const result = binding.acquire()
    expect(result.ok).toBe(true); covering = true
    expect(binding.acquire()).toEqual({ ok: false, code: 'TRANSITIONING' }); expect(control.resume).not.toHaveBeenCalled()
    await h.mount(loader(fixture('same').scene)); covering = false
    expect(binding.acquire()).toEqual({ ok: false, code: 'STALE_INSTANCE' })
    expect(bindSceneSuspension(h, () => covering).acquire().ok).toBe(true)
  })
})
