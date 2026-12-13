import type { Vector3 } from 'three'
import { test, expect, seedProgress, waitForDesk } from './helpers/runtime'

test('unmanaged synthetic world and journey still render and accept fresh walking input', async ({ page, context }) => {
  await seedProgress(context)
  await page.goto('/?scene=world-map-test')
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect.poll(() => page.evaluate(() => window.__craftTravel?.sceneMode)).toBe('WORLD_MAP')
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
  await page.getByRole('button', { name: 'START SYNTHETIC WALK' }).click()
  // Wait for the actual destination, not the old idle flag before async loading starts.
  await page.getByRole('heading', { name: '合成长卷旅途' }).waitFor({ state: 'visible' })
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect.poll(() => page.evaluate(() => window.__craftTravel?.sceneMode)).toBe('REGIONAL_JOURNEY')
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
  const read = () => page.evaluate(() => {
    const paper = window.__papercraft as { heroPos: Vector3; time: number }
    return { hero: paper.heroPos.toArray(), time: paper.time }
  })
  const before = await read()
  await page.keyboard.down('KeyW')
  await expect.poll(async () => (await read()).hero[2] - before.hero[2]).toBeLessThan(-0.1)
  await page.keyboard.up('KeyW')
  expect((await read()).time).toBeGreaterThan(before.time)
  await expect(page).toHaveURL(/scene=world-map-test/)
  await page.goto('/?view=desk'); await waitForDesk(page)
})
