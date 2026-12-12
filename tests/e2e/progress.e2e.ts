import { test, expect, readProgress, revealState, seedProgress, waitForCity, waitForDesk } from './helpers/runtime'

for (const [label, ids, temple, summer] of [
  ['none', [], 'RESTING', 'RESTING'],
  ['temple only', ['temple-of-heaven'], 'REVEALED', 'RESTING'],
  ['summer only', ['summer-palace'], 'RESTING', 'REVEALED'],
  ['both', ['temple-of-heaven', 'summer-palace'], 'REVEALED', 'REVEALED'],
] as const) {
  test(`Progress V1 ${label} restores without replay and updates Desk count`, async ({ page, context }) => {
    await seedProgress(context, ids)
    await page.goto('/?city=beijing')
    await waitForCity(page, 'beijing')
    await page.reload()
    await waitForCity(page, 'beijing')
    expect(await revealState(page, 'temple-of-heaven')).toBe(temple)
    expect(await revealState(page, 'summer-palace')).toBe(summer)
    const progress = await readProgress(page)
    expect(progress.version).toBe(1)
    expect(Object.keys(progress.landmarks).sort()).toEqual([...ids].sort())
    await page.getByRole('button', { name: '旅行目的地' }).click()
    await waitForDesk(page)
    await expect(page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京' }) }))
      .toContainText(`已发现 ${ids.length} / 2 个地标`)
    await expect(page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '广州' }) }))
      .toContainText('已发现 0 / 1 个地标')
  })
}

test('Guangzhou discovery restores, opens its content and updates Desk count', async ({ page, context }) => {
  await seedProgress(context, ['canton-tower'])
  await page.goto('/?city=guangzhou')
  await waitForCity(page, 'guangzhou')
  await expect.poll(() => page.evaluate(() => window.__craftTravel?.construction)).toBe('BUILT')
  await page.reload()
  await waitForCity(page, 'guangzhou')
  expect((await readProgress(page)).landmarks['canton-tower']?.discovered).toBe(true)
  await page.evaluate(() => {
    const debug = window.__craftTravel as unknown as { openLandmark(): void }
    debug.openLandmark()
  })
  await expect(page.getByRole('dialog', { name: '广州塔' })).toContainText('建筑特点')
  await expect(page.getByRole('dialog')).toContainText('资料来源')
  await page.getByRole('button', { name: '关闭介绍' }).click()
  await page.getByRole('button', { name: '旅行目的地' }).click()
  await waitForDesk(page)
  await expect(page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '广州' }) }))
    .toContainText('已发现 1 / 1 个地标')
})
