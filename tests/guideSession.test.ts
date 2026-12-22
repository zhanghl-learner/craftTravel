import { describe, expect, it, vi } from 'vitest'
import { GuideSessionOwner, suspensionMessages } from '../src/app/guide/guideSession'
import { chapterIndex, chapterLabels, eligibleGuide, eligibleSandboxGuide, evidenceSources, observationLabels, referenceHref } from '../src/app/guide/presentation'
import { getCityDefinition } from '../src/cities'
import { getLandmarkGuide } from '../src/content/guide/registry'
import type { SceneSuspensionAccess, SuspensionAcquireResult, SuspensionFailure, SuspensionReleaseResult } from '../src/runtime/sceneSuspension'

function fixture() {
  const generation: SceneSuspensionAccess = { instanceId: 'same', acquire: () => ({ ok: false, code: 'UNAVAILABLE' }) }
  let current: SceneSuspensionAccess | undefined = generation, transitioning = false
  const release = vi.fn<() => SuspensionReleaseResult>(() => ({ ok: true, outcome: 'RESUMED' }))
  const lease = { instanceId: 'same', valid: true, release }
  const acquire = vi.fn<() => SuspensionAcquireResult>(() => ({ ok: true, lease }))
  const report = vi.fn(), hide = vi.fn()
  const owner = new GuideSessionOwner(() => current, () => transitioning, report)
  const request = { identity: {}, generation, acquire, hide }
  return { owner, request, acquire, release, report, hide, lease, change: (g: SceneSuspensionAccess | undefined) => { current = g }, transition: (v: boolean) => { transitioning = v } }
}
describe('Guide consumer session ownership', () => {
  it('opens only once synchronously, ignores recursive acquire and closes once under reentry', () => {
    const f = fixture()
    f.acquire.mockImplementation(() => { expect(f.owner.open(f.request)).toBe(false); return { ok: true, lease: f.lease } })
    expect(f.owner.open(f.request)).toBe(true); expect(f.owner.open(f.request)).toBe(false)
    f.hide.mockImplementation(() => f.owner.close()); f.owner.close(); f.owner.close()
    expect(f.acquire).toHaveBeenCalledTimes(1); expect(f.release).toHaveBeenCalledTimes(1); expect(f.hide).toHaveBeenCalledWith(true)
  })
  for (const code of Object.keys(suspensionMessages) as SuspensionFailure[]) it(`reports acquire ${code} without an open reader or release`, () => {
    const f = fixture(); f.acquire.mockReturnValue({ ok: false, code })
    expect(f.owner.open(f.request)).toBe(false); expect(f.owner.visible).toBe(false)
    expect(f.report).toHaveBeenCalledWith(suspensionMessages[code]); expect(f.release).not.toHaveBeenCalled()
  })
  it('rejects empty/stale binding and synchronous transition without acquiring', () => {
    const f = fixture(); f.change(undefined); expect(f.owner.open(f.request)).toBe(false)
    expect(f.owner.open({ ...f.request, generation: undefined })).toBe(false)
    f.transition(true); expect(f.owner.open(f.request)).toBe(false); expect(f.acquire).not.toHaveBeenCalled()
  })
  it('releases an invalid successful lease and handles dialog display failure without hidden ownership', () => {
    const f = fixture(); f.lease.valid = false
    expect(f.owner.open(f.request)).toBe(false); expect(f.release).toHaveBeenCalledTimes(1)
    f.lease.valid = true; expect(f.owner.open(f.request)).toBe(true); f.owner.displayFailed()
    expect(f.owner.visible).toBe(false); expect(f.release).toHaveBeenCalledTimes(2); expect(f.report).toHaveBeenCalled()
  })
  for (const outcome of ['STILL_SUSPENDED', 'RESUMED', 'ALREADY_RELEASED', 'STALE'] as const) it(`accepts ${outcome} without another resume/release`, () => {
    const f = fixture(); f.release.mockReturnValue({ ok: true, outcome }); f.owner.open(f.request); f.owner.close(); f.owner.close()
    expect(f.release).toHaveBeenCalledTimes(1); expect(f.report).not.toHaveBeenCalled()
  })
  it('reports resume failure persistently and never retries', () => {
    const f = fixture(); f.release.mockReturnValue({ ok: false, code: 'RESUME_FAILED' }); f.owner.open(f.request); f.owner.close(); f.owner.close()
    expect(f.report).toHaveBeenCalledWith(expect.stringContaining('恢复失败')); expect(f.release).toHaveBeenCalledTimes(1)
  })
  it('hides in COVERING without release and discards only after actual generation invalidation', () => {
    const f = fixture(); f.owner.open(f.request); f.transition(true); f.owner.hideForNavigation(); f.owner.close(); f.owner.finishNavigation()
    expect(f.hide).toHaveBeenCalledTimes(1); expect(f.hide).toHaveBeenCalledWith(false); expect(f.release).not.toHaveBeenCalled()
    f.change({ ...f.request.generation }); f.transition(false); f.owner.finishNavigation(); expect(f.release).not.toHaveBeenCalled()
    expect(f.owner.open(f.request)).toBe(false) // same text id, old record binding
  })
  it('releases hidden ownership if navigation ends before replacing its original generation', () => {
    const f = fixture(); f.owner.open(f.request); f.transition(true); f.owner.hideForNavigation(); f.transition(false); f.owner.finishNavigation()
    expect(f.release).toHaveBeenCalledTimes(1); expect(f.report).toHaveBeenCalledWith(expect.stringContaining('切换未完成'))
  })
  it('rollback/remount accepts a fresh same-ID generation and stale cleanup cannot release it', () => {
    const f = fixture(); f.owner.open(f.request); f.transition(true); f.owner.hideForNavigation()
    const next = { ...f.request.generation }; f.change(next); f.transition(false); f.owner.finishNavigation()
    expect(f.release).not.toHaveBeenCalled(); expect(f.owner.open({ ...f.request, generation: next })).toBe(true)
    expect(f.owner.open(f.request)).toBe(false); f.owner.close(); expect(f.release).toHaveBeenCalledTimes(1)
  })
  it('distinguishes actual unmount from StrictMode cleanup/setup replay by attachment identity', async () => {
    const f = fixture(); const detach = f.owner.attach(); f.owner.open(f.request)
    detach(); const detachAgain = f.owner.attach(); await Promise.resolve()
    expect(f.owner.visible).toBe(true); expect(f.release).not.toHaveBeenCalled()
    detachAgain(); await Promise.resolve(); expect(f.owner.visible).toBe(false); expect(f.release).toHaveBeenCalledTimes(1)
  })
  it('ignores old dialog callbacks after reopening a newer reading session', () => {
    const f = fixture(); f.owner.open(f.request); f.owner.close(f.request.identity)
    const next = { ...f.request, identity: {} }; f.owner.open(next)
    f.owner.close(f.request.identity); f.owner.displayFailed(f.request.identity)
    expect(f.owner.visible).toBe(true); expect(f.release).toHaveBeenCalledTimes(1)
    f.owner.close(next.identity); expect(f.release).toHaveBeenCalledTimes(2)
  })
  it('does not early release during navigation even if the consumer really unmounts', async () => {
    const f = fixture(); const detach = f.owner.attach(); f.owner.open(f.request); f.transition(true); detach(); await Promise.resolve()
    expect(f.release).not.toHaveBeenCalled(); f.change(undefined); f.transition(false); f.owner.finishNavigation(); expect(f.release).not.toHaveBeenCalled()
  })
})
describe('Guide presentation boundaries', () => {
  it('clamps chapters and maps explicit text labels', () => {
    expect(chapterIndex(-1, 3)).toBe(0); expect(chapterIndex(20, 3)).toBe(2)
    expect(Object.values(chapterLabels)).toEqual(['建筑之美', '历史故事', '细节探索'])
    expect(Object.values(observationLabels)).toEqual(['文化知识', '纸艺观察'])
  })
  it('requires actual city membership, discovered progress and matching Guide identity', () => {
    const city = getCityDefinition('beijing')!, guide = getLandmarkGuide('temple-of-heaven')!
    expect(eligibleGuide(city, guide.landmarkId, true, guide)).toBe(true)
    for (const id of ['constructor', '__proto__', 'missing', 'canton-tower']) expect(eligibleGuide(city, id, true, guide)).toBe(false)
    expect(eligibleGuide(city, guide.landmarkId, false, guide)).toBe(false)
    expect(eligibleGuide(city, guide.landmarkId, true, undefined)).toBe(false)
    expect(eligibleGuide(getCityDefinition('guangzhou')!, guide.landmarkId, true, guide)).toBe(false)
  })
  it('opens the sandbox Guide only for a completed, enabled Temple with a real or session-only discovery', () => {
    const city = getCityDefinition('beijing')!, guide = getLandmarkGuide('temple-of-heaven')!
    const landmark = (revealState: string, saveState = 'resting', enabled = true) => ({ enabled, lifecycle: { revealState }, saveState })
    expect(eligibleSandboxGuide(city, guide.landmarkId, landmark('REVEALED', 'restored'), true, guide)).toBe(true)
    expect(eligibleSandboxGuide(city, guide.landmarkId, landmark('REVEALED', 'unsaved'), false, guide)).toBe(true)
    for (const state of ['RESTING', 'REVEALING']) expect(eligibleSandboxGuide(city, guide.landmarkId, landmark(state), true, guide)).toBe(false)
    expect(eligibleSandboxGuide(city, guide.landmarkId, landmark('REVEALED', 'saved', false), true, guide)).toBe(false)
    expect(eligibleSandboxGuide(city, guide.landmarkId, landmark('REVEALED', 'restored'), false, guide)).toBe(false)
    expect(eligibleSandboxGuide(city, guide.landmarkId, landmark('REVEALED', 'unsaved'), false, getLandmarkGuide('summer-palace'))).toBe(false)
    expect(eligibleSandboxGuide(getCityDefinition('guangzhou'), guide.landmarkId, landmark('REVEALED', 'unsaved'), false, guide)).toBe(false)
  })
  it('accepts only parsed absolute http(s) links and represents other references as text', () => {
    for (const value of ['javascript:alert(1)', 'data:text/html,x', 'file:///tmp/a', '//example.com', 'book page 9', 'not a URL']) expect(referenceHref(value)).toBeUndefined()
    expect(referenceHref('https://example.com/a')).toBe('https://example.com/a')
    expect(referenceHref('http://example.com')).toBe('http://example.com/')
  })
  it('rejects unknown/prototype/mismatched/throwing source lookup and keeps observation dates independent', () => {
    expect(evidenceSources({ sourceIds: ['constructor', '__proto__', 'missing'], reviewedAt: '2026-01-01' })).toEqual([undefined, undefined, undefined])
    const source = { id: 'wrong', authority: 'A', title: 'B', sourceType: 'OFFICIAL' as const, reference: 'book', accessedAt: '2026-01-01' }
    expect(evidenceSources({ sourceIds: ['requested'], reviewedAt: '2026-02-02' }, () => source)).toEqual([undefined])
    expect(evidenceSources({ sourceIds: ['requested'], reviewedAt: '2026-02-02' }, () => { throw Error('read') })).toEqual([undefined])
    const guide = getLandmarkGuide('temple-of-heaven')!
    const chapter = { ...guide.chapters[0], evidence: { ...guide.chapters[0].evidence, reviewedAt: '2026-01-01' } }
    expect(chapter.observations[0].evidence?.reviewedAt).toBe('2026-12-13')
  })
})
