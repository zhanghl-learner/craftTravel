import { test, expect, seedProgress, waitForCity, waitForDesk } from './helpers/runtime'

test('direct links and invalid city normalize to the right scene and canvas count', async ({ page, context }, testInfo) => {
  await seedProgress(context)
  for (const [path, kind] of [
    ['/', 'beijing'],
    ['/?city=beijing', 'beijing'],
    ['/?city=guangzhou', 'guangzhou'],
    ['/?view=desk', 'desk'],
    ['/?scene=world-map-test', 'world'],
    ['/?city=unknown-city', 'desk'],
  ] as const) {
    await page.goto(path)
    if (kind === 'desk') {
      await waitForDesk(page)
      if (path.includes('unknown-city')) await expect(page).toHaveURL(/\?view=desk$/)
      if (path === '/?view=desk') await page.screenshot({ path: testInfo.outputPath('travel-desk.png') })
    } else if (kind === 'world') {
      await expect.poll(() => page.evaluate(() => window.__craftTravel?.sceneMode)).toBe('WORLD_MAP')
      await expect(page.locator('#scene-root canvas')).toHaveCount(1)
      await expect(page.getByText(/SYNTHETIC GEOGRAPHY/)).toBeVisible()
    } else {
      await waitForCity(page, kind)
      if (path === '/') await page.screenshot({ path: testInfo.outputPath('beijing-initial.png') })
      if (kind === 'guangzhou') await page.screenshot({ path: testInfo.outputPath('guangzhou-initial.png') })
    }
  }
})

test('Beijing, Desk, Guangzhou, Back and Forward clean up old scene canvases', async ({ page, context }) => {
  await seedProgress(context)
  await page.goto('/?city=beijing')
  await waitForCity(page, 'beijing')
  const firstId = await page.evaluate(() => window.__craftTravel?.sceneInstanceId)
  await page.getByRole('button', { name: '旅行目的地' }).click()
  await waitForDesk(page)
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '广州' }) }).getByRole('button', { name: '进入城市' }).click()
  await waitForCity(page, 'guangzhou')
  await expect(page).toHaveURL(/\?city=guangzhou$/)
  const guangzhouId = await page.evaluate(() => window.__craftTravel?.sceneInstanceId)
  expect(guangzhouId).toBeTruthy()
  expect(guangzhouId).not.toBe(firstId)
  await page.goBack()
  await waitForDesk(page)
  await expect(page).toHaveURL(/\?view=desk$/)
  await page.goBack()
  await waitForCity(page, 'beijing')
  await expect(page).toHaveURL(/\?city=beijing$/)
  await page.goForward()
  await waitForDesk(page)
  await page.goForward()
  await waitForCity(page, 'guangzhou')
  await expect(page).toHaveURL(/\?city=guangzhou$/)
  await page.getByRole('button', { name: '旅行目的地' }).click()
  await waitForDesk(page)
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京' }) }).getByRole('button', { name: '进入城市' }).click()
  await waitForCity(page, 'beijing')
  const finalId = await page.evaluate(() => window.__craftTravel?.sceneInstanceId)
  expect(finalId).not.toBe(firstId)
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
})
