import { expect, test, type Page } from '@playwright/test'
import { createLandscapeGrid, createLandscapePlan, landscapeSurfaceAt } from '../../src/sandbox/landscape/plan'
import type { LandscapeSnapshot } from '../../src/sandbox/landscape/createLandscape'
import { revealState, waitForCity, waitForDesk } from './helpers/runtime'

const grid = createLandscapeGrid()
const plan = createLandscapePlan(grid)
const progressKey = 'crafttravel:progress'

async function state(page: Page): Promise<LandscapeSnapshot> {
  const raw = await page.locator('#scene-root').getAttribute('data-landscape-state')
  if (!raw) throw new Error('Landscape state unavailable')
  return JSON.parse(raw) as LandscapeSnapshot
}

async function ready(page: Page) {
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect.poll(async () => (await state(page)).interactionState, { timeout: 30_000 }).toBe('ACTIVE')
  await expect.poll(async () => (await state(page)).landmark?.enabled, { timeout: 30_000 }).toBe(true)
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
}

async function clickPathPoint(page: Page, x: number, z: number, awaitArrival = true) {
  const current = await state(page)
  const y = landscapeSurfaceAt(grid, plan, x, z, 0).y
  const yaw = current.camera.yawDeg * Math.PI / 180
  const pitch = current.camera.pitchDeg * Math.PI / 180
  const dx = x - current.camera.target.x
  const dy = y - current.camera.target.y
  const dz = z - current.camera.target.z
  const aspect = current.render.canvasCssWidth / current.render.canvasCssHeight
  const px = ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / (current.camera.viewSize * aspect / 2) + 1) * current.render.canvasCssWidth / 2
  const py = (1 - (-dx * Math.sin(yaw) * Math.sin(pitch) + dy * Math.cos(pitch) - dz * Math.cos(yaw) * Math.sin(pitch)) / (current.camera.viewSize / 2)) * current.render.canvasCssHeight / 2
  expect(px).toBeGreaterThan(2)
  expect(py).toBeGreaterThan(2)
  expect(px).toBeLessThan(current.render.canvasCssWidth - 2)
  expect(py).toBeLessThan(current.render.canvasCssHeight - 2)
  await page.mouse.click(px, py)
  if (awaitArrival) await expect.poll(async () => {
    const next = await state(page)
    return next.destination === null && Math.hypot(next.player.x - x, next.player.z - z) <= .28
  }, { timeout: 12_000 }).toBe(true)
}

async function approach(page: Page) {
  for (const [x, z] of [[4.2, 23.2], [6.5, 19.2], [8.9, 15.4], [9.4, 10.8], [8, 6.5]] as const) {
    await clickPathPoint(page, x, z)
  }
  expect((await state(page)).landmark?.lifecycle.revealState).toBe('RESTING')
  await clickPathPoint(page, 10.6, 2.1, false)
  await expect.poll(async () => (await state(page)).landmark?.lifecycle.revealState).toBe('REVEALING')
}

test('real path approach builds once, saves the shared Temple ID and restores after reload', async ({ page }, info) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  const initial = await state(page)
  expect(initial.landmark).toMatchObject({ lifecycle: { revealState: 'RESTING' }, enabled: true })
  expect(initial.construction.groups.every((group) => !group.visible)).toBe(true)
  await page.screenshot({ path: info.outputPath('initial.png') })
  await approach(page)
  expect((await state(page)).player.distanceToTemple).toBeLessThanOrEqual(11.7)
  const during = await state(page)
  expect(during.construction.elapsed).toBeLessThan(3.4)
  expect((await page.evaluate((key) => localStorage.getItem(key), progressKey)) ?? '').not.toContain('temple-of-heaven')
  await page.screenshot({ path: info.outputPath('building.png') })
  await expect.poll(async () => (await state(page)).landmark?.lifecycle.revealState, { timeout: 15_000 }).toBe('REVEALED')
  expect((await state(page)).landmark?.saveState).toBe('saved')
  const progress = JSON.parse((await page.evaluate((key) => localStorage.getItem(key), progressKey))!)
  expect(progress.landmarks['temple-of-heaven']).toEqual({ discovered: true })
  expect(Object.keys(progress.landmarks)).toEqual(['temple-of-heaven'])
  await page.screenshot({ path: info.outputPath('built.png') })
  await page.reload()
  await ready(page)
  expect((await state(page)).landmark).toMatchObject({ lifecycle: { revealState: 'REVEALED' }, saveState: 'restored' })
  expect((await state(page)).construction.elapsed).toBe(3.4)
  await page.screenshot({ path: info.outputPath('restored.png') })
  await page.getByRole('button', { name: '返回纸艺北京' }).click()
  await waitForCity(page, 'beijing')
  expect(await revealState(page, 'temple-of-heaven')).toBe('REVEALED')
  await page.getByRole('button', { name: '旅行目的地' }).click()
  await waitForDesk(page)
  await expect(page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京' }) }))
    .toContainText('已发现 1 / 2 个地标')
})

test('leaving during construction does not discover, while existing progress restores instantly', async ({ page, context }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  await approach(page)
  await page.goto('/?view=desk')
  await expect(page.locator('#scene-root canvas')).toHaveCount(0)
  expect((await page.evaluate((key) => localStorage.getItem(key), progressKey)) ?? '').not.toContain('temple-of-heaven')
  await context.addInitScript((key) => localStorage.setItem(key, JSON.stringify({ version: 1, landmarks: { 'temple-of-heaven': { discovered: true } }, journeys: {}, encounters: {} })), progressKey)
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  expect((await state(page)).landmark).toMatchObject({ lifecycle: { revealState: 'REVEALED' }, saveState: 'restored' })
})

test('future-version progress is not overwritten and the UI reports unsaved construction', async ({ page, context }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const future = JSON.stringify({ version: 99, landmarks: {}, journeys: {}, encounters: {}, future: 'keep' })
  await context.addInitScript(({ key, value }) => localStorage.setItem(key, value), { key: progressKey, value: future })
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  await approach(page)
  await expect.poll(async () => (await state(page)).landmark?.lifecycle.revealState, { timeout: 15_000 }).toBe('REVEALED')
  expect((await state(page)).landmark?.saveState).toBe('unsaved')
  await expect(page.getByRole('status')).toContainText('存档未能永久保存')
  expect(await page.evaluate((key) => localStorage.getItem(key), progressKey)).toBe(future)
})

test('reduced motion requires proximity and a failed progress write is reported as unsaved', async ({ page, context }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await context.addInitScript((key) => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function (name, value) {
      if (name === key) throw new Error('simulated progress write failure')
      return original.call(this, name, value)
    }
  }, progressKey)
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  expect((await state(page)).landmark?.lifecycle.revealState).toBe('RESTING')
  for (const [x, z] of [[4.2, 23.2], [6.5, 19.2], [8.9, 15.4], [9.4, 10.8], [8, 6.5]] as const) {
    await clickPathPoint(page, x, z)
  }
  expect((await state(page)).landmark?.lifecycle.revealState).toBe('RESTING')
  await clickPathPoint(page, 10.6, 2.1, false)
  await expect.poll(async () => (await state(page)).landmark?.lifecycle.revealState).toBe('REVEALED')
  expect((await state(page)).landmark?.saveState).toBe('unsaved')
  await expect(page.getByRole('status')).toContainText('存档未能永久保存')
  expect(await page.evaluate((key) => localStorage.getItem(key), progressKey)).toBeNull()
})
