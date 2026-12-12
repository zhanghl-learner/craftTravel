import { test, expect, clickLandmarkModel, completeLandmark, readProgress, revealState, seedProgress, triggerLandmark, waitForCity } from './helpers/runtime'

for (const order of [
  ['temple-of-heaven', 'summer-palace'],
  ['summer-palace', 'temple-of-heaven'],
] as const) {
  test(`${order.join(' then ')} discover independently`, async ({ page, context }) => {
    await seedProgress(context)
    await page.goto('/?city=beijing')
    await waitForCity(page, 'beijing')
    expect(await revealState(page, order[0])).toBe('RESTING')
    expect(await revealState(page, order[1])).toBe('RESTING')
    await triggerLandmark(page, order[0])
    expect(await revealState(page, order[0])).toBe('REVEALING')
    expect(await revealState(page, order[1])).toBe('RESTING')
    expect((await readProgress(page)).landmarks[order[0]]).toBeUndefined()
    await completeLandmark(page, order[0])
    expect(await revealState(page, order[1])).toBe('RESTING')
    await triggerLandmark(page, order[1])
    expect(await revealState(page, order[1])).toBe('REVEALING')
    await completeLandmark(page, order[1])
    const progress = await readProgress(page)
    expect(Object.keys(progress.landmarks).sort()).toEqual([...order].sort())
    expect(progress.version).toBe(1)
    expect(progress.journeys).toEqual({})
    expect(progress.encounters).toEqual({})
  })
}

test('real pointer clicks on both completed models open their own cards', async ({ page, context }, testInfo) => {
  await seedProgress(context, ['temple-of-heaven', 'summer-palace'])
  await page.goto('/?city=beijing')
  await waitForCity(page, 'beijing')
  await page.evaluate(() => {
    const debug = window.__craftTravel as unknown as { goToLandmark(id: string): boolean }
    debug.goToLandmark('temple-of-heaven')
    ;(window.__papercraft as { step(seconds: number): number }).step(30)
  })
  await clickLandmarkModel(page, 'temple-of-heaven')
  await expect(page.getByRole('dialog')).toContainText('二十八根主要木柱')
  await page.getByRole('button', { name: '关闭介绍' }).click()
  await page.evaluate(() => {
    const debug = window.__craftTravel as unknown as { goToLandmark(id: string): boolean }
    debug.goToLandmark('summer-palace')
    ;(window.__papercraft as { step(seconds: number): number }).step(30)
  })
  await page.screenshot({ path: testInfo.outputPath('summer-revealed.png') })
  await clickLandmarkModel(page, 'summer-palace')
  await expect(page.getByRole('dialog')).toContainText('昆明湖')
  await expect(page.getByRole('dialog')).toContainText('资料来源')
  await page.getByRole('button', { name: '关闭介绍' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
