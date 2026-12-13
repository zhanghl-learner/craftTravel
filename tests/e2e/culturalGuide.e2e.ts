import { writeFile } from 'node:fs/promises'
import type { Locator, Page } from '@playwright/test'
import { test, expect, seedProgress, waitForCity, waitForDesk, clickLandmarkModel } from './helpers/runtime'
import { getLandmarkGuide, type LandmarkGuide } from '../../src/content/guide/registry'
import { getContentSource } from '../../src/content/sources'
import { chapterLabels, observationLabels } from '../../src/app/guide/presentation'

const modulePath = '/tests/e2e/helpers/guideRuntime.js'
function runtime(page: Page) {
  const call = (name: string, arg?: string) => page.evaluate(async ({ modulePath, name, arg }) => (await import(/* @vite-ignore */ modulePath))[name](arg), { modulePath, name, arg })
  return { call, read: () => call('snapshot') }
}
const distance = (a: number[], b: number[]) => Math.hypot(...a.map((value, i) => value - b[i]))
const frozen = ['instanceId', 'hero', 'camera', 'quaternion', 'target', 'time', 'destination', 'construction', 'lifecycle', 'summer', 'progress', 'writes', 'closes', 'canvasCount', 'url', 'historyLength'] as const
async function verifyChapter(panel: Locator, guide: LandmarkGuide, index: number) {
  const chapter = guide.chapters[index]
  await expect(panel.getByRole('heading', { name: chapter.title, exact: true })).toBeVisible()
  await expect(panel.getByText(chapter.body, { exact: true })).toBeVisible()
  for (const observation of chapter.observations) {
    const block = panel.locator('.cultural-guide-observation').filter({ has: panel.page().getByRole('heading', { name: observation.title, exact: true }) })
    await expect(block.getByText(observationLabels[observation.kind], { exact: true })).toBeVisible()
    await expect(block.getByText(observation.body, { exact: true })).toBeVisible()
    if (!observation.evidence) await expect(block).toContainText('项目纸艺表达，非真实建筑复原')
  }
  const evidence = [chapter.evidence, ...chapter.observations.flatMap((o) => o.evidence ? [o.evidence] : [])]
  const details = panel.locator('details')
  await expect(details).toHaveCount(evidence.length)
  for (let i = 0; i < evidence.length; i++) {
    await details.nth(i).locator('summary').click()
    await expect(details.nth(i).locator('summary')).toContainText(evidence[i].reviewedAt)
    for (const id of evidence[i].sourceIds) {
      const source = getContentSource(id)!
      await expect(details.nth(i)).toContainText(source.authority)
      const link = details.nth(i).getByRole('link', { name: `${source.title} ↗` })
      await expect(link).toHaveAttribute('href', source.reference)
      await expect(link).toHaveAttribute('target', '_blank'); await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }
  }
}
async function allChapters(panel: Locator, guide: LandmarkGuide) {
  await expect(panel.getByText(guide.introduction, { exact: true })).toBeVisible()
  await expect(panel.getByRole('button', { name: '上一章' })).toBeDisabled()
  await verifyChapter(panel, guide, 0)
  await panel.getByRole('button', { name: '下一章' }).click(); expect(await panel.locator('.cultural-guide-scroll').evaluate((node) => node.scrollTop)).toBe(0); await verifyChapter(panel, guide, 1)
  await panel.getByRole('button', { name: chapterLabels.details, exact: true }).click(); await verifyChapter(panel, guide, 2)
  await expect(panel.getByRole('button', { name: '下一章' })).toBeDisabled()
  await panel.getByRole('button', { name: '上一章' }).click(); await expect(panel.getByRole('heading', { name: guide.chapters[1].title })).toBeVisible()
  await panel.getByRole('button', { name: chapterLabels.architecture, exact: true }).click()
  await expect(panel.locator('details[open]')).toHaveCount(0)
}
for (const [city, id, width, height, duration] of [['beijing', 'temple-of-heaven', 1440, 900, 800], ['guangzhou', 'canton-tower', 1024, 768, 2000]] as const) {
  test(`Reader ${city}: real moving model pointer, complete chapters and frozen scene`, async ({ page, context }, info) => {
    await page.setViewportSize({ width, height }); await seedProgress(context, ['temple-of-heaven', 'summer-palace', 'canton-tower'])
    await page.goto(`/?city=${city}`); await waitForCity(page, city)
    const { call, read } = runtime(page); await call('prepare', id)
    await expect.poll(async () => (await read()).destination).toBeNull()
    const journalBefore = await call('journalSnapshot')
    const ground = await call('point', 'ground'); await page.mouse.click(ground.x, ground.y)
    const moving = await read(); expect(moving.destination).not.toBeNull()
    await expect.poll(async () => distance((await read()).hero, moving.hero)).toBeGreaterThan(0.1)
    const model = await call('point', 'model'); await page.mouse.click(model.x, model.y)
    const card = page.locator('.landmark-card'); await expect(card).toBeVisible()
    await page.keyboard.down('KeyD') // held before opening; later repeats must not survive resume
    const entry = card.getByRole('button', { name: '翻开文化手册' }); await entry.click()
    const panel = page.locator('.cultural-guide-dialog'); await expect(panel).toBeVisible()
    await expect(panel.getByRole('button', { name: '返回地标介绍' })).toBeFocused()
    await expect(panel).toHaveCount(1)
    await page.evaluate((id) => window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id } })), city === 'beijing' ? 'summer-palace' : 'temple-of-heaven')
    await expect(panel.getByRole('heading', { name: getLandmarkGuide(id)!.title })).toBeVisible()
    const before = await read(); expect(before.destination).toBeNull()
    await page.keyboard.down('KeyD'); await page.keyboard.down('KeyW'); await page.keyboard.press('ArrowDown')
    const rect = await panel.boundingBox(); await page.mouse.move(rect!.x + 80, rect!.y + 250); await page.mouse.down(); await page.mouse.move(rect!.x + 140, rect!.y + 280); await page.mouse.up()
    const body = panel.getByRole('region', { name: '文化手册正文' }); await body.focus(); await page.keyboard.press('ArrowDown'); await page.mouse.wheel(0, 280)
    await expect.poll(() => body.evaluate((node) => node.scrollTop)).toBeGreaterThan(0)
    await page.mouse.click(8, 8) // inert backdrop, cannot move scene or close the card
    await page.waitForTimeout(duration)
    const paused = await read(); for (const key of frozen) expect(paused[key]).toEqual(before[key])
    expect(paused.frames).toBeGreaterThan(before.frames); expect(paused.wallTime - before.wallTime).toBeGreaterThanOrEqual(duration)
    await page.screenshot({ path: info.outputPath('reader-paused.png') })
    await page.keyboard.up('KeyD'); await page.keyboard.up('KeyW')
    await allChapters(panel, getLandmarkGuide(id)!)
    if (city === 'guangzhou') { await panel.getByRole('button', { name: '细节探索', exact: true }).click(); await expect(panel).toContainText(getLandmarkGuide(id)!.chapters[2].body); await expect(panel.locator('details[open]')).toHaveCount(0) }
    await panel.getByRole('button', { name: '返回地标介绍' }).focus()
    for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); expect(await panel.evaluate((node) => node.contains(document.activeElement))).toBe(true) }
    await page.keyboard.press('Shift+Tab'); expect(await panel.evaluate((node) => node.contains(document.activeElement))).toBe(true)
    await panel.getByRole('button', { name: '历史故事', exact: true }).focus(); await page.keyboard.press('Enter')
    await expect(panel.getByRole('button', { name: '历史故事', exact: true })).toBeFocused()
    await page.keyboard.press('Escape'); await expect(panel).toHaveCount(0); await expect(card).toBeVisible(); await expect(entry).toBeFocused()
    await page.waitForTimeout(800); const wallResume = await read()
    await expect.poll(async () => (await read()).time - before.time).toBeGreaterThanOrEqual(0.8)
    const resumed = await read()
    expect(distance(resumed.hero, before.hero)).toBeLessThanOrEqual(1e-4); expect(distance(resumed.target, before.target)).toBeLessThanOrEqual(1e-4)
    expect(resumed.destination).toBeNull(); expect(resumed.progress).toBe(before.progress); expect(resumed.closes).toEqual(before.closes)
    expect(await call('journalSnapshot')).toEqual(journalBefore)
    await entry.dblclick(); await expect(panel.getByRole('heading', { name: getLandmarkGuide(id)!.chapters[0].title })).toBeVisible()
    await expect(panel).toHaveCount(1); await page.keyboard.press('Escape')
    await page.keyboard.down('ArrowUp'); await expect.poll(async () => distance((await read()).hero, resumed.hero)).toBeGreaterThan(0.05); await page.keyboard.up('ArrowUp')
    const freshGround = await call('point', 'ground'), freshStart = await read(); await page.mouse.click(freshGround.x, freshGround.y)
    await expect.poll(async () => (await read()).destination !== null).toBe(true)
    await expect.poll(async () => distance((await read()).hero, freshStart.hero)).toBeGreaterThan(0.05)
    await page.screenshot({ path: info.outputPath('fresh-input.png') })
    await writeFile(info.outputPath('reader-lifecycle.json'), JSON.stringify({ city, duration, journalBefore, moving, before, paused, wallResume, resumed, rootResidual: distance(resumed.hero, before.hero), targetResidual: distance(resumed.target, before.target) }, null, 2))
  })
}

test('Summer Guide independent content, narrow/reduced-motion reading and unchanged journal prefill', async ({ page, context }, info) => {
  await page.setViewportSize({ width: 1024, height: 768 }); await seedProgress(context, ['summer-palace'])
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?city=beijing'); await waitForCity(page, 'beijing')
  const { call, read } = runtime(page); await call('prepare', 'summer-palace'); await expect.poll(async () => (await read()).destination).toBeNull()
  await clickLandmarkModel(page, 'summer-palace'); await page.getByRole('button', { name: '翻开文化手册' }).click()
  const panel = page.locator('.cultural-guide-dialog'); await allChapters(panel, getLandmarkGuide('summer-palace')!)
  await expect(panel).not.toContainText('祈年殿'); await expect(panel).toHaveCSS('animation-name', 'none')
  await page.screenshot({ path: info.outputPath('summer-reader-1024.png') })
  await page.setViewportSize({ width: 375, height: 667 }); await page.screenshot({ path: info.outputPath('reader-375.png') })
  expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
  const box = await panel.boundingBox(); expect(box!.x).toBeGreaterThanOrEqual(0); expect(box!.x + box!.width).toBeLessThanOrEqual(375)
  await panel.getByRole('button', { name: '下一章' }).click(); await expect(panel.getByRole('heading', { name: '从清漪园到颐和园' })).toBeVisible()
  await panel.getByRole('button', { name: '返回地标介绍' }).click()
  await page.setViewportSize({ width: 1024, height: 768 })
  const before = await read(); await page.getByRole('button', { name: '记录旅行纪念' }).click()
  const form = page.getByRole('form', { name: '新建纪念' }); await expect(form).toBeVisible()
  await expect(form.getByLabel('城市')).toHaveValue('beijing'); await expect(form.getByLabel('关联地标（可选）')).toHaveValue('summer-palace')
  await expect(form.getByLabel('旅行日期（可选，按实际经历填写）')).toHaveValue('')
  await form.getByRole('button', { name: '取消', exact: true }).click(); await expect(page.locator('.journal-card')).toHaveCount(0)
  expect(await page.evaluate(() => localStorage.getItem('crafttravel:progress'))).toBe(before.progress)
})

test('Reader Back/Forward keeps COVERING frozen until Host invalidation and remounts a new generation', async ({ page, context }, info) => {
  await page.setViewportSize({ width: 1024, height: 768 }); await seedProgress(context, ['temple-of-heaven'])
  await page.goto('/?view=desk'); await waitForDesk(page)
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京', exact: true }) }).getByRole('button', { name: '进入城市' }).click(); await waitForCity(page, 'beijing')
  const { call, read } = runtime(page); await call('prepare', 'temple-of-heaven'); await expect.poll(async () => (await read()).destination).toBeNull()
  await clickLandmarkModel(page, 'temple-of-heaven'); await page.getByRole('button', { name: '翻开文化手册' }).click()
  const before = await call('watchOutgoing'); await page.goBack(); await waitForDesk(page)
  await expect(page.locator('.cultural-guide-dialog')).toHaveCount(0)
  const covering = await call('readOutgoing'); expect(covering.some((frame: { covering: boolean }) => frame.covering)).toBe(true); expect(covering.some((frame: { connected: boolean }) => !frame.connected)).toBe(true)
  for (const frame of covering) { expect(frame.time).toBe(before.time); expect(frame.hero).toEqual(before.hero); expect(frame.target).toEqual(before.target); expect(frame.focusIsGuideEntry).toBe(false) }
  await page.goForward(); await waitForCity(page, 'beijing'); expect((await read()).instanceId).not.toBe(before.instanceId)
  await expect(page.locator('.cultural-guide-dialog')).toHaveCount(0)
  await call('prepare', 'temple-of-heaven'); await expect.poll(async () => (await read()).destination).toBeNull()
  await clickLandmarkModel(page, 'temple-of-heaven'); await page.getByRole('button', { name: '翻开文化手册' }).click()
  await expect(page.locator('.cultural-guide-dialog')).toBeVisible(); await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '翻开文化手册' })).toBeFocused()
  await writeFile(info.outputPath('navigation.json'), JSON.stringify({ before, covering, after: await read() }, null, 2))
})

test('invalid/cross-city events are ignored, undiscovered entry is absent and modal failure releases its session', async ({ page, context }) => {
  await seedProgress(context); await page.goto('/?city=beijing'); await waitForCity(page, 'beijing')
  for (const id of ['constructor', '__proto__', 'missing', 'canton-tower']) {
    await page.evaluate((id) => window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id } })), id)
    await expect(page.locator('.landmark-card')).toHaveCount(0)
  }
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('crafttravel:landmark', { detail: { id: 'temple-of-heaven' } })))
  await expect(page.locator('.landmark-card')).toBeVisible(); await expect(page.getByRole('button', { name: '翻开文化手册' })).toHaveCount(0)
  await page.getByRole('button', { name: '关闭介绍' }).click()
  // Separate discovered App reload; no production injection or raw lifecycle control.
  await page.evaluate(() => localStorage.setItem('crafttravel:progress', JSON.stringify({ version: 1, landmarks: { 'temple-of-heaven': { discovered: true } }, journeys: {}, encounters: {} })))
  await page.reload(); await waitForCity(page, 'beijing')
  const { call, read } = runtime(page); await call('prepare', 'temple-of-heaven'); await expect.poll(async () => (await read()).destination).toBeNull()
  await clickLandmarkModel(page, 'temple-of-heaven')
  await page.evaluate(() => { HTMLDialogElement.prototype.showModal = () => { throw new Error('test-only native dialog failure') } })
  await page.getByRole('button', { name: '翻开文化手册' }).click()
  await expect(page.locator('.cultural-guide-dialog')).toHaveCount(0); await expect(page.getByRole('alert')).toContainText('文化手册显示失败')
  const before = await read(); await expect.poll(async () => (await read()).time - before.time).toBeGreaterThan(0.1)
})
