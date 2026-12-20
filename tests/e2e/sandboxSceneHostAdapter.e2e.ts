import { expect, test, type Page } from '@playwright/test'

declare global {
  interface Window {
    __sandboxHost?: { host: import('../../src/runtime/sceneHost').SceneHost; container: HTMLElement }
    __oldSandboxScene?: import('../../src/sandbox/landscape/sceneModule').SandboxLandscapeMountedScene
  }
}

async function blank(page: Page) {
  await page.route('**/__sandbox_host_empty', (route) => route.fulfill({
    status: 200, contentType: 'text/html',
    body: '<!doctype html><html><head><style>html,body{margin:0}.landscape-canvas{width:100%;height:100%;display:block}</style></head><body></body></html>',
  }))
  await page.goto('/__sandbox_host_empty')
  await expect(page.locator('canvas')).toHaveCount(0)
}

async function mount(page: Page) {
  return page.evaluate(async () => {
    const hostPath = '/src/runtime/sceneHost.ts'
    const adapterPath = '/src/sandbox/landscape/sceneModule.ts'
    const { SceneHost } = await import(hostPath) as typeof import('../../src/runtime/sceneHost')
    const { createSandboxLandscapeLoader } = await import(adapterPath) as typeof import('../../src/sandbox/landscape/sceneModule')
    const container = document.createElement('div')
    container.style.cssText = 'position:fixed;inset:0'
    container.dataset.landscapeApp = ''
    document.body.append(container)
    const host = new SceneHost(container)
    window.__sandboxHost = { host, container }
    const mounted = await host.mount(createSandboxLandscapeLoader())
    return { mounted, id: host.activeInstanceId, access: !!host.getSuspensionAccess() }
  })
}

async function snapshot(page: Page) {
  return page.evaluate(() => JSON.parse(window.__sandboxHost!.container.getAttribute('data-landscape-state') ?? '{}'))
}

test('SceneHost mounts the real sandbox with a stable access and cleans repeat mounts', async ({ page }) => {
  await blank(page)
  const first = await mount(page)
  expect(first.mounted && first.id && first.access).toBeTruthy()
  await expect.poll(async () => (await snapshot(page)).status).toBe('mounted')
  await expect(page.locator('canvas')).toHaveCount(1)
  const second = await page.evaluate(async () => {
    const path = '/src/sandbox/landscape/sceneModule.ts'
    const { createSandboxLandscapeLoader } = await import(path) as typeof import('../../src/sandbox/landscape/sceneModule')
    const host = window.__sandboxHost!.host
    const old = host.getSuspensionAccess()!
    const acquired = old.acquire()
    if (!acquired.ok) throw Error(acquired.code)
    await host.mount(createSandboxLandscapeLoader())
    const result = { id: host.activeInstanceId, stale: acquired.lease.release(), valid: acquired.lease.valid }
    host.dispose(); host.dispose()
    return result
  })
  expect(second.id).not.toBe(first.id)
  expect(second.stale).toEqual({ ok: true, outcome: 'STALE' })
  expect(second.valid).toBe(false)
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('loading leases synchronize before the first simulated frame and release in owner order', async ({ page }) => {
  let release: () => void = () => {}
  const gate = new Promise<void>((resolve) => { release = resolve })
  let delayed = 0
  await page.route('**/*.glb*', async (route) => {
    if (route.request().resourceType() !== 'fetch') { await route.continue(); return }
    if (delayed++ === 0) await gate
    await route.continue()
  })
  await blank(page)
  const mounted = await mount(page)
  expect(mounted.mounted && mounted.access).toBe(true)
  await expect.poll(() => delayed).toBeGreaterThan(0)
  const leases = await page.evaluate(() => {
    const access = window.__sandboxHost!.host.getSuspensionAccess()!
    const a = access.acquire(), b = access.acquire()
    if (!a.ok || !b.ok) throw Error('loading lease unavailable')
    ;(window as Window & { __leases?: typeof a.lease[] }).__leases = [a.lease, b.lease]
    return { a: a.lease.valid, b: b.lease.valid, first: b.lease.release() }
  })
  expect(leases).toEqual({ a: true, b: true, first: { ok: true, outcome: 'STILL_SUSPENDED' } })
  release()
  await expect.poll(async () => (await snapshot(page)).status).toBe('mounted')
  const frozen = await snapshot(page)
  expect(frozen.interactionState).toBe('SUSPENDED')
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.waitForTimeout(850)
  const still = await snapshot(page)
  expect(still.frameCount).toBe(frozen.frameCount)
  expect(still.simulationTime).toBe(frozen.simulationTime)
  const resumed = await page.evaluate(() => {
    const leases = (window as Window & { __leases?: { release(): unknown }[] }).__leases!
    return leases[0].release()
  })
  expect(resumed).toEqual({ ok: true, outcome: 'RESUMED' })
  await expect.poll(async () => (await snapshot(page)).frameCount).toBeGreaterThan(frozen.frameCount)
  await page.evaluate(() => window.__sandboxHost!.host.dispose())
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('loading supersession rejects late GLB and leaves only the replacement canvas', async ({ page }) => {
  let release: () => void = () => {}
  const gate = new Promise<void>((resolve) => { release = resolve })
  let delayed = 0
  let delayedRequest: import('@playwright/test').Request | undefined
  await page.route('**/*.glb*', async (route) => {
    if (route.request().resourceType() !== 'fetch') { await route.continue(); return }
    if (delayed++ === 0) {
      delayedRequest = route.request()
      await gate
    }
    await route.continue()
  })
  await blank(page)
  await page.evaluate(async () => {
    const hostPath = '/src/runtime/sceneHost.ts'
    const adapterPath = '/src/sandbox/landscape/sceneModule.ts'
    const { SceneHost } = await import(hostPath) as typeof import('../../src/runtime/sceneHost')
    const { createSandboxLandscapeSceneModule } = await import(adapterPath) as typeof import('../../src/sandbox/landscape/sceneModule')
    const container = document.createElement('div')
    container.dataset.landscapeApp = ''
    container.style.cssText = 'position:fixed;inset:0'
    document.body.append(container)
    const host = new SceneHost(container)
    window.__sandboxHost = { host, container }
    const module = createSandboxLandscapeSceneModule()
    await host.mount(async () => ({ async mount(context) {
      const scene = await module.mount(context) as import('../../src/sandbox/landscape/sceneModule').SandboxLandscapeMountedScene
      window.__oldSandboxScene = scene
      return scene
    } }))
  })
  await expect.poll(() => delayedRequest?.url()).toMatch(/\.glb(?:\?|$)/)
  const stale = await page.evaluate(async () => {
    const access = window.__sandboxHost!.host.getSuspensionAccess()!
    const result = access.acquire()
    if (!result.ok) throw Error(result.code)
    const host = window.__sandboxHost!.host
    const path = '/src/sandbox/landscape/sceneModule.ts'
    const { createSandboxLandscapeLoader } = await import(path) as typeof import('../../src/sandbox/landscape/sceneModule')
    await host.mount(createSandboxLandscapeLoader())
    return { id: host.activeInstanceId, release: result.lease.release() }
  })
  expect(stale.id).toMatch(/^sandbox-landscape-\d+$/)
  expect(stale.release).toEqual({ ok: true, outcome: 'STALE' })
  const disposed = await page.evaluate(() => window.__oldSandboxScene!.getLandscapeSnapshot())
  expect(disposed).toMatchObject({ status: 'disposed', interactionState: 'DISPOSED', canvasCount: 0, rafActive: false, listenerCount: 0, observerCount: 0 })
  const finished = page.waitForEvent('requestfinished', { predicate: (request) => request === delayedRequest })
  release()
  const completed = await finished
  expect((await completed.response())?.ok()).toBe(true)
  await expect.poll(async () => (await snapshot(page)).status).toBe('mounted')
  const replacement = await snapshot(page)
  await expect(page.locator('canvas')).toHaveCount(1)
  const old = await page.evaluate(() => window.__oldSandboxScene!.getLandscapeSnapshot())
  expect(old).toMatchObject({ status: 'disposed', interactionState: 'DISPOSED', rafActive: false, listenerCount: 0, observerCount: 0, frameCount: disposed.frameCount })
  await expect.poll(async () => (await snapshot(page)).frameCount).toBeGreaterThan(replacement.frameCount)
  expect((await page.evaluate(() => window.__oldSandboxScene!.getLandscapeSnapshot())).frameCount).toBe(old.frameCount)
  expect((await snapshot(page)).status).toBe('mounted')
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.evaluate(() => window.__sandboxHost!.host.dispose())
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('failed GLB keeps Host access unavailable and a new mount succeeds', async ({ page }) => {
  let failed = false
  await page.route('**/*.glb*', async (route) => {
    if (!failed && route.request().resourceType() === 'fetch') {
      failed = true
      await route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: 'invalid GLB' })
    } else await route.continue()
  })
  await blank(page)
  await mount(page)
  await expect.poll(async () => (await snapshot(page)).status).toBe('error')
  const failure = await page.evaluate(() => ({
    snapshot: JSON.parse(window.__sandboxHost!.container.getAttribute('data-landscape-state')!),
    access: window.__sandboxHost!.host.getSuspensionAccess()!.acquire(),
  }))
  expect(failed).toBe(true)
  expect(failure.snapshot.loading.error).toBeTruthy()
  expect(failure.snapshot).toMatchObject({ canvasCount: 0, listenerCount: 0, observerCount: 0, interactionState: 'DISPOSED' })
  expect(failure.access).toEqual({ ok: false, code: 'UNAVAILABLE' })
  await expect(page.locator('canvas')).toHaveCount(0)
  const remounted = await page.evaluate(async () => {
    const path = '/src/sandbox/landscape/sceneModule.ts'
    const { createSandboxLandscapeLoader } = await import(path) as typeof import('../../src/sandbox/landscape/sceneModule')
    return window.__sandboxHost!.host.mount(createSandboxLandscapeLoader())
  })
  expect(remounted).toBe(true)
  await expect.poll(async () => (await snapshot(page)).status).toBe('mounted')
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.evaluate(() => window.__sandboxHost!.host.dispose())
})

test('active and suspended supersession invalidate old leases and clean all canvases', async ({ page }) => {
  await blank(page)
  await mount(page)
  await expect.poll(async () => (await snapshot(page)).status).toBe('mounted')
  const outcome = await page.evaluate(async () => {
    const path = '/src/sandbox/landscape/sceneModule.ts'
    const { createSandboxLandscapeLoader } = await import(path) as typeof import('../../src/sandbox/landscape/sceneModule')
    const host = window.__sandboxHost!.host
    const first = host.activeInstanceId
    await host.mount(createSandboxLandscapeLoader())
    const second = host.activeInstanceId
    const access = host.getSuspensionAccess()!
    const acquired = access.acquire()
    if (!acquired.ok) throw Error(acquired.code)
    await host.mount(async () => ({ mount: () => ({ instanceId: 'replacement', dispose() {} }) }))
    const stale = acquired.lease.release()
    const canvases = document.querySelectorAll('canvas').length
    host.dispose(); host.dispose()
    return { first, second, stale, canvases, final: document.querySelectorAll('canvas').length }
  })
  expect(outcome.second).not.toBe(outcome.first)
  expect(outcome.stale).toEqual({ ok: true, outcome: 'STALE' })
  expect(outcome.canvases).toBe(0)
  expect(outcome.final).toBe(0)
})

test('Host-owned preview construction freezes mid-build and continues after Lease release', async ({ page }) => {
  await blank(page)
  await page.evaluate(async () => {
    const hostPath = '/src/runtime/sceneHost.ts'
    const adapterPath = '/src/sandbox/landscape/sceneModule.ts'
    const { SceneHost } = await import(hostPath) as typeof import('../../src/runtime/sceneHost')
    const { createSandboxLandscapeSceneModule } = await import(adapterPath) as typeof import('../../src/sandbox/landscape/sceneModule')
    const container = document.createElement('div')
    container.dataset.landscapeApp = ''
    container.style.cssText = 'position:fixed;inset:0'
    document.body.append(container)
    const host = new SceneHost(container)
    window.__sandboxHost = { host, container }
    const module = createSandboxLandscapeSceneModule()
    await host.mount(async () => ({ mount(context) {
      const scene = module.mount(context)
      ;(window as Window & { __preview?: typeof scene }).__preview = scene
      return scene
    } }))
  })
  await expect.poll(async () => (await snapshot(page)).status).toBe('mounted')
  await page.evaluate(() => (window as Window & { __preview?: { previewConstruction(): void } }).__preview!.previewConstruction())
  await expect.poll(async () => (await snapshot(page)).construction.elapsed).toBeGreaterThan(0.5)
  const paused = await page.evaluate(() => {
    const result = window.__sandboxHost!.host.getSuspensionAccess()!.acquire()
    if (!result.ok) throw Error(result.code)
    ;(window as Window & { __buildLease?: typeof result.lease }).__buildLease = result.lease
    return JSON.parse(window.__sandboxHost!.container.getAttribute('data-landscape-state')!)
  })
  await page.waitForTimeout(850)
  expect((await snapshot(page)).construction.elapsed).toBe(paused.construction.elapsed)
  expect((await snapshot(page)).frameCount).toBe(paused.frameCount)
  expect(await page.evaluate(() => (window as Window & { __buildLease?: { release(): unknown } }).__buildLease!.release())).toEqual({ ok: true, outcome: 'RESUMED' })
  await expect.poll(async () => (await snapshot(page)).construction.elapsed).toBeGreaterThan(paused.construction.elapsed + 0.4)
  await page.evaluate(() => window.__sandboxHost!.host.dispose())
  await expect(page.locator('canvas')).toHaveCount(0)
})
