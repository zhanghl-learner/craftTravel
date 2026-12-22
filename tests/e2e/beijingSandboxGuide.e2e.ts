import { expect, test, type Page } from '@playwright/test'
import { createLandscapeGrid, createLandscapePlan, landscapeSurfaceAt } from '../../src/sandbox/landscape/plan'
import type { LandscapeSnapshot } from '../../src/sandbox/landscape/createLandscape'
import { getLandmarkGuide } from '../../src/content/guide/registry'
import { getContentSource } from '../../src/content/sources'

const grid = createLandscapeGrid()
const plan = createLandscapePlan(grid)
const guide = getLandmarkGuide('temple-of-heaven')!
const progressKey = 'crafttravel:progress'

async function state(page: Page): Promise<LandscapeSnapshot> {
  const raw = await page.locator('#scene-root').getAttribute('data-landscape-state')
  if (!raw) throw new Error('Landscape snapshot unavailable')
  return JSON.parse(raw) as LandscapeSnapshot
}
async function ready(page: Page) {
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect.poll(async () => (await state(page)).landmark?.enabled, { timeout: 30_000 }).toBe(true)
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
}
async function waypoint(page: Page, x: number, z: number, arrival = true) {
  const s = await state(page)
  const y = landscapeSurfaceAt(grid, plan, x, z, 0).y
  const yaw = s.camera.yawDeg * Math.PI / 180, pitch = s.camera.pitchDeg * Math.PI / 180
  const dx = x - s.camera.target.x, dy = y - s.camera.target.y, dz = z - s.camera.target.z
  const aspect = s.render.canvasCssWidth / s.render.canvasCssHeight
  const px = ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / (s.camera.viewSize * aspect / 2) + 1) * s.render.canvasCssWidth / 2
  const py = (1 - (-dx * Math.sin(yaw) * Math.sin(pitch) + dy * Math.cos(pitch) - dz * Math.cos(yaw) * Math.sin(pitch)) / (s.camera.viewSize / 2)) * s.render.canvasCssHeight / 2
  expect(px).toBeGreaterThan(2); expect(py).toBeGreaterThan(2)
  expect(px).toBeLessThan(s.render.canvasCssWidth - 2); expect(py).toBeLessThan(s.render.canvasCssHeight - 2)
  await page.mouse.click(px, py)
  if (arrival) await expect.poll(async () => {
    const next = await state(page)
    return next.destination === null && Math.hypot(next.player.x - x, next.player.z - z) <= .28
  }, { timeout: 12_000 }).toBe(true)
}
async function approach(page: Page) {
  for (const [x, z] of [[4.2, 23.2], [6.5, 19.2], [8.9, 15.4], [9.4, 10.8], [8, 6.5]] as const) await waypoint(page, x, z)
  await waypoint(page, 10.6, 2.1, false)
  await expect.poll(async () => (await state(page)).landmark?.lifecycle.revealState).toBe('REVEALING')
}
async function seedTemple(page: Page) {
  await page.addInitScript((key) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ version: 1, landmarks: { 'temple-of-heaven': { discovered: true } }, journeys: {}, encounters: {} }))
  }, progressKey)
}

test('real construction unlocks the existing three-chapter Reader, freezes the scene and survives ten open/close cycles', async ({ page }, info) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  const entry = page.getByRole('button', { name: '翻开文化手册' })
  await expect(entry).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('entry-undiscovered.png') })
  await approach(page)
  await expect(entry).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('entry-building.png') })
  await expect.poll(async () => (await state(page)).landmark?.lifecycle.revealState, { timeout: 15_000 }).toBe('REVEALED')
  await expect(entry).toBeVisible()
  await page.screenshot({ path: info.outputPath('entry-complete.png') })
  const progress = await page.evaluate((key) => localStorage.getItem(key), progressKey)
  await page.keyboard.down('KeyW')
  await entry.click()
  const panel = page.locator('.cultural-guide-dialog')
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('button', { name: '返回沙盘场景' })).toBeFocused()
  await expect(panel).toContainText('当前沙盘暂不提供对应三维热点入口')
  await expect(panel).not.toContainText('可在纸艺场景观察')
  const frozen = await state(page)
  expect(frozen.interactionState).toBe('SUSPENDED')
  expect(frozen.rafActive).toBe(false)
  await page.keyboard.down('KeyD')
  await page.waitForTimeout(900)
  const paused = await state(page)
  expect(paused.simulationTime).toBe(frozen.simulationTime)
  expect(paused.player).toMatchObject({ x: frozen.player.x, z: frozen.player.z })
  expect(paused.camera).toEqual(frozen.camera)
  await page.screenshot({ path: info.outputPath('reader-paused.png') })
  await page.keyboard.up('KeyW'); await page.keyboard.up('KeyD')
  for (let i = 0; i < guide.chapters.length; i++) {
    const chapter = guide.chapters[i]
    await expect(panel.getByRole('heading', { name: chapter.title, exact: true })).toBeVisible()
    await expect(panel.getByText(chapter.body, { exact: true })).toBeVisible()
    await panel.locator('details').first().locator('summary').click()
    for (const sourceId of chapter.evidence.sourceIds) {
      const source = getContentSource(sourceId)!
      await expect(panel.locator('details').first()).toContainText(source.authority)
      await expect(panel.locator('details').first()).toContainText(source.title)
    }
    await page.screenshot({ path: info.outputPath(`reader-chapter-${i + 1}.png`) })
    if (i < guide.chapters.length - 1) await panel.getByRole('button', { name: '下一章' }).click()
  }
  await panel.getByRole('button', { name: '返回沙盘场景' }).focus()
  for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); expect(await panel.evaluate((node) => node.contains(document.activeElement))).toBe(true) }
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(entry).toBeFocused()
  await expect.poll(async () => (await state(page)).interactionState).toBe('ACTIVE')
  await page.screenshot({ path: info.outputPath('reader-closed.png') })
  await entry.dblclick()
  await expect(panel).toHaveCount(1)
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  const resumed = await state(page)
  await page.waitForTimeout(800)
  const idle = await state(page)
  expect(Math.hypot(idle.player.x - resumed.player.x, idle.player.z - resumed.player.z)).toBeLessThan(.001)
  for (let i = 0; i < 10; i++) {
    await entry.click()
    await expect(panel).toBeVisible()
    await panel.getByRole('button', { name: '返回沙盘场景' }).click()
    await expect(panel).toHaveCount(0)
  }
  expect(await page.evaluate((key) => localStorage.getItem(key), progressKey)).toBe(progress)
  expect((await state(page)).canvasCount).toBe(1)
  expect((await state(page)).observerCount).toBe(1)
  await page.keyboard.down('KeyW')
  await expect.poll(async () => Math.hypot((await state(page)).player.x - idle.player.x, (await state(page)).player.z - idle.player.z)).toBeGreaterThan(.2)
  await page.keyboard.up('KeyW')
})

test('restored discovery opens the Reader and History closes it without stale focus or canvas', async ({ page }, info) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 1024, height: 768 })
  await seedTemple(page)
  await page.goto('/?view=desk')
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京' }) }).getByRole('button', { name: '北京沙盘体验（试验）' }).click()
  await ready(page)
  const entry = page.getByRole('button', { name: '翻开文化手册' })
  await expect(entry).toBeVisible()
  await page.screenshot({ path: info.outputPath('entry-restored-1024.png') })
  await entry.click()
  await expect(page.locator('.cultural-guide-dialog')).toBeVisible()
  await page.screenshot({ path: info.outputPath('reader-1024.png') })
  await page.goBack()
  await expect(page.locator('.travel-desk-shell')).toBeVisible()
  await expect(page.locator('.cultural-guide-dialog')).toHaveCount(0)
  await expect(page.locator('#scene-root canvas')).toHaveCount(0)
  await page.screenshot({ path: info.outputPath('navigation-desk.png') })
  await page.goForward()
  await ready(page)
  await expect(page.locator('.cultural-guide-dialog')).toHaveCount(0)
  await expect(entry).toBeVisible()
  await entry.click()
  await expect(page.locator('.cultural-guide-dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(entry).toBeFocused()
})

test('unsaved session may read without claiming persistence or adding writes', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.addInitScript((key) => {
    const original = Storage.prototype.setItem
    Storage.prototype.setItem = function (name, value) { if (name === key) throw new Error('blocked progress write'); return original.call(this, name, value) }
  }, progressKey)
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  await approach(page)
  await expect.poll(async () => (await state(page)).landmark?.saveState, { timeout: 15_000 }).toBe('unsaved')
  await expect(page.getByRole('status')).toContainText('存档未能永久保存')
  await page.getByRole('button', { name: '翻开文化手册' }).click()
  await expect(page.locator('.cultural-guide-dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  expect(await page.evaluate((key) => localStorage.getItem(key), progressKey)).toBeNull()
})

test('dialog display failure releases the sandbox Lease and shows recovery feedback', async ({ page }) => {
  await seedTemple(page)
  await page.addInitScript(() => {
    HTMLDialogElement.prototype.showModal = function () { throw new Error('simulated dialog failure') }
  })
  await page.goto('/?city=beijing&runtime=sandbox')
  await ready(page)
  await page.getByRole('button', { name: '翻开文化手册' }).click()
  await expect(page.locator('.cultural-guide-dialog')).toHaveCount(0)
  await expect(page.getByRole('alert')).toContainText('文化手册显示失败')
  await expect.poll(async () => (await state(page)).interactionState).toBe('ACTIVE')
  expect((await state(page)).rafActive).toBe(true)
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
})
