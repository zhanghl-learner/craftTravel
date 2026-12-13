import { writeFile } from 'node:fs/promises'
import { test, expect } from './helpers/runtime'

const fixture = '/tests/e2e/fixtures/harnessLifecycle.js'
test('controlled harness lifecycle freezes real callbacks, rejects stale inputs and rebases the clock', async ({ page }, info) => {
  await page.goto('/tests/e2e/fixtures/harnessLifecycle.html')
  const read = () => page.evaluate(async (path) => (await import(/* @vite-ignore */ path)).snapshot(), fixture)
  const call = (name: string) => page.evaluate(async ({ path, name }) => (await import(/* @vite-ignore */ path))[name](), { path: fixture, name })
  await expect.poll(async () => (await read()).time).toBeGreaterThan(0.1)
  expect(await call('repeatedStart')).toBe(true)
  await page.keyboard.down('KeyD')
  await expect.poll(async () => (await read()).hero[0]).toBeGreaterThan(0.1)
  expect(await call('suspend')).toBe(true)
  expect(await call('suspend')).toBe(true)
  const before = await read()
  await page.waitForTimeout(2000)
  const otherTab = await page.context().newPage()
  await otherTab.goto('about:blank'); await otherTab.bringToFront()
  await page.bringToFront(); await otherTab.close()
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.mouse.move(100, 100); await page.mouse.down(); await page.mouse.move(180, 180); await page.mouse.up()
  await page.mouse.wheel(0, 120)
  await page.keyboard.down('KeyD') // real repeat while still held
  await page.keyboard.press('KeyW')
  const paused = await read()
  for (const key of ['hero', 'camera', 'quaternion', 'target', 'time']) expect(paused[key]).toEqual(before[key])
  expect(paused.stats.callbacks).toBeGreaterThan(before.stats.callbacks)
  expect(paused.stats.steps).toBe(before.stats.steps)
  // Guard compatibility only; never used to suspend or resume the fixture.
  await page.evaluate(() => (window.__papercraft as { step(s: number): void }).step(1))
  expect((await read()).time).toBe(before.time)
  expect(await call('resume')).toBe(true)
  await page.keyboard.down('KeyD')
  await expect.poll(async () => (await read()).time - before.time, { timeout: 20000 }).toBeGreaterThanOrEqual(0.8)
  const after = await read()
  expect(after.hero).toEqual(before.hero)
  expect(after.stats.firstResume.dt).toBe(0)
  expect(after.stats.firstResume.rawGap).toBeGreaterThan(2000)
  await page.keyboard.up('KeyD'); await page.keyboard.down('KeyD')
  await expect.poll(async () => (await read()).hero[0] - after.hero[0]).toBeGreaterThan(0.1)
  await page.keyboard.up('KeyD')
  expect(await call('suspend')).toBe(true)
  await call('dispose')
  expect(await call('resume')).toBe(false)
  expect(await call('suspend')).toBe(false)
  await expect(page.locator('canvas')).toHaveCount(0)
  await writeFile(info.outputPath('harness-clock.json'), JSON.stringify({ before, paused, after }, null, 2))
  await info.attach('harness-clock.json', { body: Buffer.from(JSON.stringify({ before, paused, after }, null, 2)), contentType: 'application/json' })
})

test('fresh no-input camera control and cleared held-input camera follow only the original natural drift', async ({ page, context }, info) => {
  await page.goto('/tests/e2e/fixtures/harnessLifecycle.html')
  const reference = await context.newPage()
  const errors: string[] = []
  reference.on('pageerror', (e) => errors.push(e.message))
  reference.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await reference.goto('/tests/e2e/fixtures/harnessLifecycle.html')
  const snapshot = (target: typeof page) => target.evaluate(async (path) => (await import(/* @vite-ignore */ path)).snapshot(), fixture)
  const action = (target: typeof page, name: string) => target.evaluate(async ({ path, name }) => (await import(/* @vite-ignore */ path))[name](), { path: fixture, name })
  try {
    await page.bringToFront()
    await page.keyboard.down('KeyD')
    await expect.poll(async () => (await snapshot(page)).hero[0]).toBeGreaterThan(0.1)
    await action(page, 'suspend'); await action(reference, 'suspend')
    const movingBefore = await snapshot(page), idleBefore = await snapshot(reference)
    // Both minimal fixtures share the authored view/target. Only one had prior movement input.
    expect(movingBefore.target).toEqual(idleBefore.target)
    expect(movingBefore.view).toEqual(idleBefore.view)
    await action(page, 'resume'); await action(reference, 'resume')
    await expect.poll(async () => (await snapshot(page)).time - movingBefore.time).toBeGreaterThanOrEqual(0.8)
    await expect.poll(async () => (await snapshot(reference)).time - idleBefore.time).toBeGreaterThanOrEqual(0.8)
    const movingAfter = await snapshot(page), idleAfter = await snapshot(reference)
    const naturalError = (s: typeof movingAfter) => {
      // Independent geometric oracle for the unchanged published drift, not copied physics.
      const yaw = (s.view.yaw + Math.sin(s.time * 0.21) * 0.5) * Math.PI / 180
      const pitch = (s.view.pitch + Math.sin(s.time * 0.17) * 0.3) * Math.PI / 180
      const expected = [s.target[0] + Math.sin(yaw) * Math.cos(pitch) * s.view.dist, s.target[1] + Math.sin(pitch) * s.view.dist, s.target[2] + Math.cos(yaw) * Math.cos(pitch) * s.view.dist]
      return Math.hypot(...expected.map((v, i) => v - s.camera[i]))
    }
    for (const [before, after] of [[movingBefore, movingAfter], [idleBefore, idleAfter]]) {
      expect(after.hero).toEqual(before.hero)
      expect(after.target).toEqual(before.target)
      expect(naturalError(after)).toBeLessThanOrEqual(1e-4)
    }
    expect(errors).toEqual([])
    await writeFile(info.outputPath('camera-reference.json'), JSON.stringify({ movingBefore, movingAfter, idleBefore, idleAfter, movingNaturalError: naturalError(movingAfter), idleNaturalError: naturalError(idleAfter) }, null, 2))
    await info.attach('camera-reference.json', { body: Buffer.from(JSON.stringify({ movingBefore, movingAfter, idleBefore, idleAfter, movingNaturalError: naturalError(movingAfter), idleNaturalError: naturalError(idleAfter) }, null, 2)), contentType: 'application/json' })
    await page.keyboard.up('KeyD')
  } finally { await reference.close() }
})

test('lifecycle preserves pre-existing capture auto=false and disposed callbacks stay stopped', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/harnessLifecycle.html')
  const read = () => page.evaluate(async (path) => (await import(/* @vite-ignore */ path)).snapshot(), fixture)
  const call = (name: string) => page.evaluate(async ({ path, name }) => (await import(/* @vite-ignore */ path))[name](), { path: fixture, name })
  await expect.poll(async () => (await read()).time).toBeGreaterThan(0.1)
  // Compatibility test of the original capture mode, separate from automatic-loop pause tests.
  await page.evaluate(() => (window.__papercraft as { step(s: number): void }).step(0))
  const capture = await read()
  await call('suspend'); await call('resume')
  await page.waitForTimeout(800)
  const after = await read()
  expect(after.stats.callbacks).toBeGreaterThan(capture.stats.callbacks)
  expect(after.time).toBe(capture.time)
  expect(after.state).toBe('ACTIVE')
  await call('dispose')
  const disposed = await read()
  await page.waitForTimeout(200)
  expect((await read()).stats.callbacks).toBe(disposed.stats.callbacks)
  expect(await call('resume')).toBe(false)
  expect(await call('repeatedStart')).toBe(true)
})

test('an unmoved hero keeps legal rising-ground motion after resume without horizontal travel', async ({ page }) => {
  await page.goto('/tests/e2e/fixtures/harnessLifecycle.html?ride=1')
  const read = () => page.evaluate(async (path) => (await import(/* @vite-ignore */ path)).snapshot(), fixture)
  const call = (name: string) => page.evaluate(async ({ path, name }) => (await import(/* @vite-ignore */ path))[name](), { path: fixture, name })
  await expect.poll(async () => (await read()).hero[1]).toBeGreaterThan(0.01)
  await call('suspend')
  const before = await read()
  await page.waitForTimeout(800)
  expect((await read()).hero).toEqual(before.hero)
  expect((await read()).time).toBe(before.time)
  await call('resume')
  await expect.poll(async () => (await read()).time - before.time).toBeGreaterThanOrEqual(0.8)
  const after = await read()
  expect(after.hero[1]).toBeGreaterThan(before.hero[1] + 0.03)
  expect(Math.hypot(after.hero[0] - before.hero[0], after.hero[2] - before.hero[2])).toBeLessThanOrEqual(1e-4)
})
