import { TEMPLE_OF_HEAVEN_ID } from '../../cities/beijing/data'
import { createLandmarkLifecycle, reduceLandmarkLifecycle, type LandmarkLifecycleState } from '../../landmarks/lifecycle'
import { CONSTRUCTION_DURATION, advanceConstruction } from '../scene/construction'
import { LANDSCAPE_TEMPLE } from './plan'

export const SANDBOX_TEMPLE_DISCOVERY_RADIUS = LANDSCAPE_TEMPLE.plazaRadius

export interface SandboxDiscoveryRepository {
  readonly writesBlocked: boolean
  get(): { readonly landmarks: Readonly<Record<string, { readonly discovered: boolean }>> }
  markLandmarkDiscovered(id: string): boolean
  getLastSaveResult(): { readonly status: 'SAVED' | 'FAILED' } | null
}

export type DiscoverySaveState = 'resting' | 'building' | 'restored' | 'saved' | 'unsaved'

export class SandboxTempleDiscovery {
  #lifecycle: LandmarkLifecycleState
  #elapsed: number
  #enabled = false
  #disposed = false
  #saveState: DiscoverySaveState

  constructor(private readonly repository: SandboxDiscoveryRepository) {
    const discovered = repository.get().landmarks[TEMPLE_OF_HEAVEN_ID]?.discovered === true
    this.#lifecycle = createLandmarkLifecycle({ landmarkId: TEMPLE_OF_HEAVEN_ID, revealMechanism: 'historical-construction', discovered })
    this.#elapsed = discovered ? CONSTRUCTION_DURATION : 0
    this.#saveState = discovered ? 'restored' : 'resting'
  }

  get lifecycle() { return this.#lifecycle }
  get elapsed() { return this.#elapsed }
  get saveState() { return this.#saveState }
  get enabled() { return this.#enabled && !this.#disposed }
  activate(): void { if (!this.#disposed) this.#enabled = true }
  dispose(): void { this.#disposed = true; this.#enabled = false }

  step(distance: number, dt: number, reducedMotion: boolean): boolean {
    if (!this.enabled) return false
    let changed = false
    if (this.#lifecycle.revealState === 'RESTING' && Number.isFinite(distance) && distance <= SANDBOX_TEMPLE_DISCOVERY_RADIUS) {
      this.#lifecycle = reduceLandmarkLifecycle(this.#lifecycle, { type: 'DISCOVERY_TRIGGERED' })
      this.#saveState = 'building'
      changed = true
    }
    if (this.#lifecycle.revealState !== 'REVEALING') return changed
    this.#elapsed = advanceConstruction(this.#elapsed, dt, reducedMotion)
    if (this.#elapsed < CONSTRUCTION_DURATION) return changed
    this.#lifecycle = reduceLandmarkLifecycle(this.#lifecycle, { type: 'REVEAL_COMPLETED' })
    const wrote = this.repository.markLandmarkDiscovered(TEMPLE_OF_HEAVEN_ID)
    this.#saveState = !this.repository.writesBlocked && this.repository.getLastSaveResult()?.status === 'SAVED' && (wrote || this.repository.get().landmarks[TEMPLE_OF_HEAVEN_ID]?.discovered)
      ? 'saved' : 'unsaved'
    return true
  }
}
