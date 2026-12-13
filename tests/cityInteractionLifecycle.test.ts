import { describe, expect, it, vi } from 'vitest'
import { createCityInteractionLifecycle, type InteractionState } from '../src/runtime/cityInteractionLifecycle'

function harness() {
  let state: InteractionState = 'ACTIVE'
  return {
    get state() { return state },
    isSuspended: () => state === 'SUSPENDED',
    suspend: vi.fn(() => { if (state === 'DISPOSED') return false; state = 'SUSPENDED'; return true }),
    resume: vi.fn(() => { if (state === 'DISPOSED') return false; state = 'ACTIVE'; return true }),
    dispose: vi.fn(() => { state = 'DISPOSED' }),
  }
}
describe('single-city interaction adapter', () => {
  it('rejects uninitialized, unsupported and disposed controls without touching owned intent', () => {
    const clear = vi.fn()
    for (const value of [undefined, null, {}, { state: 'ACTIVE' }]) expect(createCityInteractionLifecycle(value, clear)).toBeUndefined()
    const raw = harness(); raw.dispose()
    expect(createCityInteractionLifecycle(raw, clear)).toBeUndefined()
    expect(clear).not.toHaveBeenCalled()
  })
  it('synchronously cancels owned intent once, resumes and disposes idempotently', () => {
    const raw = harness(); const clear = vi.fn()
    const control = createCityInteractionLifecycle(raw, clear)!
    expect(control.suspend()).toBe(true); expect(control.state).toBe('SUSPENDED')
    expect(control.suspend()).toBe(true); expect(clear).toHaveBeenCalledTimes(1)
    expect(control.resume()).toBe(true); expect(control.state).toBe('ACTIVE')
    control.dispose(); control.dispose()
    expect(raw.dispose).toHaveBeenCalledTimes(1)
    expect(control.resume()).toBe(false); expect(control.suspend()).toBe(false)
    expect(control.state).toBe('DISPOSED')
  })
  it('does not clear intent when the underlying acquisition refuses', () => {
    const raw = harness(); raw.suspend.mockReturnValue(false)
    const clear = vi.fn(); const control = createCityInteractionLifecycle(raw, clear)!
    expect(control.suspend()).toBe(false); expect(clear).not.toHaveBeenCalled()
    expect(control.state).toBe('ACTIVE')
  })
  it('fails closed on cancellation or resume exceptions', () => {
    const raw = harness()
    const control = createCityInteractionLifecycle(raw, () => { throw new Error('cancel failed') })!
    expect(control.suspend()).toBe(false); expect(control.state).toBe('DISPOSED'); expect(control.resume()).toBe(false)
    const second = harness(); second.resume.mockImplementation(() => { throw new Error('resume failed') })
    const other = createCityInteractionLifecycle(second, () => {})!
    expect(other.resume()).toBe(false); expect(other.state).toBe('DISPOSED')
  })
  it('old handles cannot alter a new instance', () => {
    const old = createCityInteractionLifecycle(harness(), () => {})!
    const next = createCityInteractionLifecycle(harness(), () => {})!
    old.suspend(); old.dispose(); next.suspend()
    expect(old.resume()).toBe(false); expect(next.isSuspended()).toBe(true)
    next.resume(); expect(next.state).toBe('ACTIVE')
  })
})
