export type InteractionState = 'ACTIVE' | 'SUSPENDED' | 'DISPOSED'

export interface CityInteractionLifecycle {
  readonly state: InteractionState
  suspend(): boolean
  resume(): boolean
  isSuspended(): boolean
}

interface HarnessLifecycle extends CityInteractionLifecycle { dispose(): void }

/** Single-instance control only. Scene ownership/leases remain outside this adapter. */
export function createCityInteractionLifecycle(
  value: unknown,
  cancelOwnedIntent: () => void,
): HarnessLifecycle | undefined {
  if (!value || typeof value !== 'object') return undefined
  const candidate = value as Partial<HarnessLifecycle>
  if (candidate.state !== 'ACTIVE' || !['suspend', 'resume', 'isSuspended', 'dispose'].every(
    (key) => typeof candidate[key as keyof HarnessLifecycle] === 'function',
  )) return undefined
  const control = candidate as HarnessLifecycle
  let disposed = false
  const dispose = () => {
    if (disposed) return
    disposed = true
    control.dispose()
  }
  return Object.freeze({
    get state() { return disposed ? 'DISPOSED' : control.state },
    isSuspended() { return !disposed && control.isSuspended() },
    suspend() {
      if (disposed || control.state === 'DISPOSED') return false
      if (control.isSuspended()) return true
      try {
        if (!control.suspend()) return false
        cancelOwnedIntent()
        return true
      } catch {
        // Never resume a partially cancelled route after an unexpected adapter failure.
        dispose()
        return false
      }
    },
    resume() {
      if (disposed || control.state === 'DISPOSED') return false
      try { return control.resume() } catch { dispose(); return false }
    },
    dispose,
  })
}
