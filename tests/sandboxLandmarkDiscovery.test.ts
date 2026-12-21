import { describe, expect, it } from 'vitest'
import { SandboxTempleDiscovery, SANDBOX_TEMPLE_DISCOVERY_RADIUS, type SandboxDiscoveryRepository } from '../src/sandbox/landscape/landmarkDiscovery'
import { CONSTRUCTION_DURATION } from '../src/sandbox/scene/construction'

function fixture(discovered = false, blocked = false, failed = false, changed = true) {
  let present = discovered
  let calls = 0
  const repository: SandboxDiscoveryRepository = {
    writesBlocked: blocked,
    get: () => ({ landmarks: Object.fromEntries(present ? [['temple-of-heaven', { discovered: true }]] : []) }),
    markLandmarkDiscovered: () => { calls++; if (present) return false; present = true; return changed },
    getLastSaveResult: () => failed ? { status: 'FAILED' } : { status: 'SAVED' },
  }
  return { discovery: new SandboxTempleDiscovery(repository), calls: () => calls }
}

describe('formal sandbox Temple discovery', () => {
  it('starts flat and cannot trigger before the Host accepts the instance', () => {
    const { discovery, calls } = fixture()
    expect(discovery.elapsed).toBe(0)
    expect(discovery.step(0, 5, false)).toBe(false)
    expect(discovery.lifecycle.revealState).toBe('RESTING')
    expect(calls()).toBe(0)
  })
  it('uses the plaza radius and writes only after the 3.4s completion', () => {
    const { discovery, calls } = fixture()
    discovery.activate()
    expect(discovery.step(SANDBOX_TEMPLE_DISCOVERY_RADIUS + .01, .05, false)).toBe(false)
    expect(discovery.step(SANDBOX_TEMPLE_DISCOVERY_RADIUS, .05, false)).toBe(true)
    expect(discovery.lifecycle.revealState).toBe('REVEALING')
    expect(calls()).toBe(0)
    for (let i = 0; i < 80; i++) discovery.step(100, .05, false)
    expect(discovery.elapsed).toBe(CONSTRUCTION_DURATION)
    expect(discovery.lifecycle.revealState).toBe('REVEALED')
    expect(discovery.saveState).toBe('saved')
    discovery.step(0, 10, false)
    expect(calls()).toBe(1)
  })
  it('restores an existing discovery without replay or writes', () => {
    const { discovery, calls } = fixture(true)
    discovery.activate()
    discovery.step(0, 10, false)
    expect(discovery.elapsed).toBe(CONSTRUCTION_DURATION)
    expect(discovery.lifecycle.revealState).toBe('REVEALED')
    expect(discovery.saveState).toBe('restored')
    expect(calls()).toBe(0)
  })
  it('disposes unfinished instances and blocks later callbacks', () => {
    const { discovery, calls } = fixture()
    discovery.activate()
    discovery.step(0, .1, false)
    discovery.dispose()
    discovery.step(0, 10, true)
    expect(discovery.lifecycle.revealState).toBe('REVEALING')
    expect(calls()).toBe(0)
  })
  it('does not advance while the scene is paused', () => {
    const { discovery, calls } = fixture()
    discovery.activate()
    discovery.step(0, .1, false)
    const elapsed = discovery.elapsed
    discovery.step(100, 0, false)
    expect(discovery.elapsed).toBe(elapsed)
    expect(calls()).toBe(0)
  })
  it('reduced motion still requires true proximity and activation', () => {
    const { discovery, calls } = fixture()
    discovery.activate()
    discovery.step(100, 1, true)
    expect(calls()).toBe(0)
    discovery.step(SANDBOX_TEMPLE_DISCOVERY_RADIUS, 0, true)
    expect(discovery.lifecycle.revealState).toBe('REVEALED')
    expect(calls()).toBe(1)
  })
  it.each([[false, true], [true, false]])('reports unsaved for blocked=%s, failed=%s', (blocked, failed) => {
    const { discovery, calls } = fixture(false, blocked, failed)
    discovery.activate()
    discovery.step(0, 0, true)
    expect(discovery.saveState).toBe('unsaved')
    expect(calls()).toBe(1)
  })
  it('treats changed=false with an already present fact as saved, without a second write', () => {
    const { discovery, calls } = fixture(false, false, false, false)
    discovery.activate()
    discovery.step(0, 0, true)
    expect(discovery.saveState).toBe('saved')
    discovery.step(0, 10, true)
    expect(calls()).toBe(1)
  })
})
