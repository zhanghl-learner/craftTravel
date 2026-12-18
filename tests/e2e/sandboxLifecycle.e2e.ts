import { test, expect, type Page } from '@playwright/test'
import type { LandscapeHandle, LandscapeSnapshot } from '../../src/sandbox/landscape/createLandscape'

type Harness = { handle: LandscapeHandle; host: HTMLElement }
declare global {
  interface Window { __sandboxLifecycleHarness?: Harness }
}

async function state(page: Page): Promise<LandscapeSnapshot> {
  return page.evaluate(() => window.__sandboxLifecycleHarness!.handle.getSnapshot())
}

async function mount(page: Page) {
  await page.goto('/sandbox-landscape-preview.html?ui=0')
  const host = await page.evaluate(async () => {
    const modulePath = '/src/sandbox/landscape/createLandscape.ts'
    const module = await import(modulePath)
    const host = document.createElement('div')
    host.style.cssText = 'position:fixed;inset:0;width:50vw;height:50vh;z-index:99999'
    document.body.append(host)
    const handle = module.mountLandscape(host)
    window.__sandboxLifecycleHarness = { handle, host }
    return host.tagName
  })
  expect(host).toBe('DIV')
  await expect.poll(async () => (await state(page)).status).toBe('mounted')
  await expect.poll(async () => (await state(page)).frameCount).toBeGreaterThan(2)
}

test('landscape lifecycle freezes all advancement and resumes without catch-up or camera residual', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 1200, height: 800 })
  await mount(page)
  expect((await state(page)).interactionState).toBe('ACTIVE')
  const controlHandle = await page.evaluateHandle(() => window.__sandboxLifecycleHarness!.handle.interaction!)
  expect(await controlHandle.evaluate((control: { suspend(): boolean; suspend2?: boolean }) => control.suspend())).toBe(true)
  expect((await state(page)).interactionState).toBe('SUSPENDED')
  expect((await state(page)).rafActive).toBe(false)
  expect(await controlHandle.evaluate((control: { suspend(): boolean }) => control.suspend())).toBe(true)
  expect(await controlHandle.evaluate((control: { resume(): boolean }) => control.resume())).toBe(true)
  expect(await controlHandle.evaluate((control: { resume(): boolean }) => control.resume())).toBe(true)
  await expect.poll(async () => (await state(page)).frameCount).toBeGreaterThan(3)
  const routePoint = await page.evaluate(async () => {
    const modulePath = '/src/sandbox/landscape/plan.ts'
    const { createLandscapeGrid, createLandscapePlan, landscapeSurfaceAt } = await import(modulePath) as typeof import('../../src/sandbox/landscape/plan')
    const grid = createLandscapeGrid()
    const sample = window.__sandboxLifecycleHarness!.handle.getSnapshot()
    const { camera, render } = sample
    const x = 6.5, z = 19.2
    const y = landscapeSurfaceAt(grid, createLandscapePlan(grid), x, z, 0).y
    const dx = x - camera.target.x, dy = y - camera.target.y, dz = z - camera.target.z
    const yaw = camera.yawDeg * Math.PI / 180, pitch = camera.pitchDeg * Math.PI / 180
    const right = dx * Math.cos(yaw) - dz * Math.sin(yaw)
    const up = dy * Math.cos(pitch) - (dx * Math.sin(yaw) + dz * Math.cos(yaw)) * Math.sin(pitch)
    return {
      x: render.canvasCssWidth / 2 + right * render.canvasCssHeight / camera.viewSize,
      y: render.canvasCssHeight / 2 - up * render.canvasCssHeight / camera.viewSize,
    }
  })
  await page.mouse.click(routePoint.x, routePoint.y)
  await expect.poll(async () => (await state(page)).player.speed).toBeGreaterThan(0.2)
  expect((await state(page)).destination).not.toBeNull()

  await controlHandle.evaluate((control: { suspend(): boolean }) => control.suspend())
  const frozen = await state(page)
  await page.waitForTimeout(900)
  const still = await state(page)
  expect(still.frameCount).toBe(frozen.frameCount)
  expect(still.simulationTime).toBe(frozen.simulationTime)
  expect(still.player).toMatchObject({ x: frozen.player.x, y: frozen.player.y, z: frozen.player.z, yaw: frozen.player.yaw, speed: 0 })
  expect(still.destination).toBeNull()
  expect(still.camera).toEqual(frozen.camera)
  expect(still.construction.groups).toEqual(frozen.construction.groups)
  expect(still.rafActive).toBe(false)

  await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.resetView())
  await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.previewConstruction())
  await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.setQuality('high'))
  await page.keyboard.press('KeyD')
  await page.mouse.move(100, 100); await page.mouse.down(); await page.mouse.move(160, 130); await page.mouse.up()
  await page.mouse.wheel(0, -500)
  expect(await state(page)).toMatchObject({ interactionState: 'SUSPENDED', quality: frozen.quality, destination: null })
  expect((await state(page)).camera).toEqual(frozen.camera)

  await page.setViewportSize({ width: 1000, height: 700 })
  await page.waitForTimeout(500)
  expect((await state(page)).render.canvasCssWidth).toBe(frozen.render.canvasCssWidth)
  await controlHandle.evaluate((control: { resume(): boolean }) => control.resume())
  await expect.poll(async () => (await state(page)).render.canvasCssWidth).toBe(500)

  const resumed = await state(page)
  await page.waitForTimeout(900)
  const idle = await state(page)
  expect(idle.frameCount).toBeGreaterThan(resumed.frameCount)
  expect(idle.simulationTime).toBeGreaterThan(resumed.simulationTime)
  expect(idle.player).toMatchObject({ x: resumed.player.x, z: resumed.player.z, yaw: resumed.player.yaw })
  expect(idle.camera.target).toEqual(resumed.camera.target)
  expect(idle.camera.position).toEqual(resumed.camera.position)

  await page.keyboard.down('KeyD')
  await expect.poll(async () => Math.hypot((await state(page)).player.x - resumed.player.x, (await state(page)).player.z - resumed.player.z)).toBeGreaterThan(0.25)
  await page.keyboard.up('KeyD')
  await expect.poll(async () => (await state(page)).camera.target.x).not.toBe(resumed.camera.target.x)
})

test('construction pauses without replay, rapid toggles stay single-loop and old controls dispose', async ({ page }) => {
  test.setTimeout(150_000)
  await page.setViewportSize({ width: 1000, height: 700 })
  await mount(page)
  await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.previewConstruction())
  await expect.poll(async () => (await state(page)).construction.elapsed).toBeGreaterThan(0.45)
  const control = await page.evaluateHandle(() => window.__sandboxLifecycleHarness!.handle.interaction!)
  await control.evaluate((item: { suspend(): boolean }) => item.suspend())
  const mid = await state(page)
  await page.waitForTimeout(900)
  const paused = await state(page)
  expect(paused.construction.elapsed).toBe(mid.construction.elapsed)
  expect(paused.construction.groups).toEqual(mid.construction.groups)
  expect(paused.simulationTime).toBe(mid.simulationTime)
  await control.evaluate((item: { resume(): boolean }) => item.resume())
  await expect.poll(async () => (await state(page)).construction.completed, { timeout: 10000 }).toBe(true)
  const complete = await state(page)
  expect(complete.construction.elapsed).toBe(3.4)
  expect(complete.construction.groups.every((group) => group.progress === 1 && group.offsetY === 0 && group.scale === 1)).toBe(true)

  for (let index = 0; index < 10; index++) {
    expect(await control.evaluate((item: { suspend(): boolean }) => item.suspend())).toBe(true)
    expect(await control.evaluate((item: { resume(): boolean }) => item.resume())).toBe(true)
  }
  await expect.poll(async () => (await state(page)).frameCount).toBeGreaterThan(complete.frameCount + 1)
  const stable = await state(page)
  expect(stable).toMatchObject({ interactionState: 'ACTIVE', canvasCount: 1, observerCount: 1, rafActive: true })

  for (let cycle = 0; cycle < 5; cycle++) {
    await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.dispose())
    await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.dispose())
    expect(await control.evaluate((item: { state: string }) => item.state)).toBe('DISPOSED')
    expect(await control.evaluate((item: { resume(): boolean }) => item.resume())).toBe(false)
    expect((await state(page)).interactionState).toBe('DISPOSED')
    await page.evaluate(async () => {
      const modulePath = '/src/sandbox/landscape/createLandscape.ts'
      const module = await import(modulePath)
      const old = window.__sandboxLifecycleHarness!
      old.host.remove()
      const host = document.createElement('div')
      host.style.cssText = 'position:fixed;inset:0;width:50vw;height:50vh;z-index:99999'
      document.body.append(host)
      old.host = host
      old.handle = module.mountLandscape(host)
    })
    await expect.poll(async () => (await state(page)).status).toBe('mounted')
    await expect.poll(async () => (await state(page)).frameCount).toBeGreaterThan(1)
    await expect.poll(async () => (await state(page)).rafActive).toBe(true)
  }
})

test('loading exposes no capability and cancelled loads retain no canvas', async ({ page }) => {
  await page.goto('/sandbox-landscape-preview.html?ui=0')
  const loading = await page.evaluate(async () => {
    const modulePath = '/src/sandbox/landscape/createLandscape.ts'
    const module = await import(modulePath)
    const host = document.createElement('div')
    host.style.cssText = 'position:fixed;inset:0;width:500px;height:300px;z-index:99999'
    document.body.append(host)
    const handle = module.mountLandscape(host)
    window.__sandboxLifecycleHarness = { handle, host }
    const loadingState = handle.getSnapshot().status
    const capability = handle.interaction
    handle.dispose()
    handle.dispose()
    return { loadingState, capability: capability === undefined, after: handle.getSnapshot().interactionState }
  })
  expect(loading).toEqual({ loadingState: 'loading', capability: true, after: 'DISPOSED' })
  await page.waitForTimeout(500)
  expect(await page.locator('div[style*="z-index: 99999"] canvas').count()).toBe(0)

})

test('reentrant resume keeps the new frame cancellable by disposal', async ({ page }) => {
  await page.goto('/sandbox-landscape-preview.html?ui=0')
  const result = await page.evaluate(async () => {
    const modulePath = '/src/sandbox/landscape/createLandscape.ts'
    const { mountLandscape } = await import(modulePath) as typeof import('../../src/sandbox/landscape/createLandscape')
    const host = document.createElement('div')
    host.style.cssText = 'width:500px;height:300px'
    document.body.append(host)

    const request = window.requestAnimationFrame.bind(window)
    const cancel = window.cancelAnimationFrame.bind(window)
    const pending = new Set<number>()
    let track = false
    window.requestAnimationFrame = (callback) => {
      if (!track) return request(callback)
      const id = request((time) => { pending.delete(id); callback(time) })
      pending.add(id)
      return id
    }
    window.cancelAnimationFrame = (id) => { pending.delete(id); cancel(id) }

    return new Promise<{ beforeDispose: number; afterDispose: number; state: string }>((resolve) => {
      let checked = false
      const handle = mountLandscape(host, {
        onState(snapshot) {
          if (checked || snapshot.status !== 'mounted' || snapshot.frameCount < 3) return
          checked = true
          track = true
          handle.interaction!.suspend()
          handle.interaction!.resume()
          track = false
          // Observe ownership after the old frame has returned.
          queueMicrotask(() => {
            const beforeDispose = pending.size
            handle.dispose()
            const afterDispose = pending.size
            window.requestAnimationFrame = request
            window.cancelAnimationFrame = cancel
            host.remove()
            resolve({ beforeDispose, afterDispose, state: handle.getSnapshot().interactionState })
          })
        },
      })
    })
  })
  expect(result).toEqual({ beforeDispose: 1, afterDispose: 0, state: 'DISPOSED' })
})

test('held input, visibility and reduced motion respect the suspension gate', async ({ page }) => {
  test.setTimeout(120_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await mount(page)
  const canvas = page.locator('div[style*="z-index: 99999"] canvas')
  const rect = (await canvas.boundingBox())!
  const x = rect.x + rect.width * 0.7, y = rect.y + rect.height * 0.6
  await canvas.evaluate((node) => {
    node.addEventListener('pointerdown', (event) => {
      node.dataset.testPointer = String((event as PointerEvent).pointerId)
    }, { once: true })
  })
  await page.keyboard.down('KeyW')
  await expect.poll(async () => (await state(page)).player.speed).toBeGreaterThan(0.2)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 20, y + 5)
  const captured = () => canvas.evaluate((node) => node.hasPointerCapture(Number(node.dataset.testPointer)))
  expect(await captured()).toBe(true)
  await page.evaluate(() => {
    const handle = window.__sandboxLifecycleHarness!.handle
    handle.previewConstruction()
    handle.interaction!.suspend()
  })
  expect(await captured()).toBe(false)
  const frozen = await state(page)
  await page.keyboard.up('KeyW')
  await page.mouse.up()
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  const visibility = (hidden: boolean) => page.evaluate((hidden) => {
    // Controlled visibility transition. The browser remains in the foreground.
    Object.defineProperty(document, 'hidden', { configurable: true, value: hidden })
    document.dispatchEvent(new Event('visibilitychange'))
  }, hidden)
  await visibility(true)
  await visibility(false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForTimeout(850)
  const paused = await state(page)
  expect(paused).toMatchObject({
    interactionState: 'SUSPENDED', rafActive: false, frameCount: frozen.frameCount,
    simulationTime: frozen.simulationTime, camera: frozen.camera,
    construction: frozen.construction, player: frozen.player,
    reducedMotion: false, destination: null,
  })
  await visibility(true)
  await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.interaction!.resume())
  expect(await state(page)).toMatchObject({
    interactionState: 'ACTIVE', rafActive: false, simulationTime: frozen.simulationTime,
    frameCount: frozen.frameCount, reducedMotion: true, construction: { completed: true },
  })
  const first = await page.evaluate(async () => {
    const handle = window.__sandboxLifecycleHarness!.handle
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    await new Promise(requestAnimationFrame)
    return handle.getSnapshot()
  })
  expect(first.frameCount).toBe(frozen.frameCount + 1)
  expect(first.simulationTime).toBe(frozen.simulationTime)
  await page.waitForTimeout(850)
  const idle = await state(page)
  expect(idle.simulationTime).toBeGreaterThan(frozen.simulationTime)
  expect(idle.camera).toEqual(frozen.camera)
  expect(idle.player).toMatchObject({ x: frozen.player.x, y: frozen.player.y, z: frozen.player.z, speed: 0 })
  await page.mouse.move(x, y)
  await page.mouse.wheel(0, -350)
  await expect.poll(async () => (await state(page)).camera.viewSize).toBeLessThan(frozen.camera.viewSize)
  await page.evaluate(() => window.__sandboxLifecycleHarness!.handle.resetView())
  expect((await state(page)).camera.yawDeg).toBe(idle.cameraPreset.yawDeg)
})
