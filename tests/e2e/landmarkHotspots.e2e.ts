import { getCityDefinition } from '../../src/cities'
import { writeFile } from 'node:fs/promises'
import { test, expect, seedProgress, waitForCity } from './helpers/runtime'
import { listHotspots } from '../../src/content/hotspots/registry'
import { getLandmarkGuide } from '../../src/content/guide/registry'
const path = '/tests/e2e/helpers/hotspotRuntime.js'
const delta = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]))
for (const [city, landmark, width, height, duration] of [['beijing', 'temple-of-heaven', 1440, 900, 800], ['beijing', 'summer-palace', 1024, 768, 800], ['guangzhou', 'canton-tower', 1024, 768, 2000]] as const) {
  test(`${landmark}: both actual hotspot targets, current camera projection and Reader ownership`, async ({ page, context }, info) => {
    await page.setViewportSize({ width, height }); await seedProgress(context, ['temple-of-heaven', 'summer-palace', 'canton-tower'])
    await page.goto(`/?city=${city}`); await waitForCity(page, city)
    const call = (name: string, arg?: string) => page.evaluate(async ({ path, name, arg }) => (await import(/* @vite-ignore */ path))[name](arg), { path, name, arg })
    const read = () => call('snapshot')
    await call('prepare', landmark); await expect.poll(async () => (await read()).destination).toBeNull()
    const targets = listHotspots().filter((record) => record.landmarkId === landmark)
    const book = getLandmarkGuide(landmark)!
    const journalBefore = await call('journalSnapshot')
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i], marker = page.locator(`[data-hotspot-id="${target.id}"]`)
      await expect(marker).toBeVisible()
      await page.screenshot({ path: info.outputPath(`${target.id}-scene.png`) })
      if (i === 0 && landmark !== 'summer-palace') {
        const point = await call('point', 'ground'); await page.mouse.click(point.x, point.y)
        const start = await read(); expect(start.destination).not.toBeNull()
        await expect.poll(async () => delta((await read()).hero, start.hero)).toBeGreaterThan(.05)
      }
      const previous = await read()
      if (i === 0) await marker.click(); else { await marker.focus(); await page.keyboard.press('Space') }
      const panel = page.locator('.cultural-guide-dialog'); await expect(panel).toBeVisible()
      const chapter = book.chapters.find((item) => item.id === target.chapterId)!, observation = chapter.observations.find((item) => item.id === target.observationId)!
      await expect(panel.getByRole('heading', { name: chapter.title, exact: true })).toBeVisible()
      const block = panel.locator(`[data-observation-id="${target.observationId}"]`)
      await expect(block).toHaveAttribute('data-target', 'true'); await expect(block.getByRole('heading', { name: observation.title })).toBeVisible()
      expect(await block.evaluate((node) => { const body = node.closest('.cultural-guide-scroll')!.getBoundingClientRect(), box = node.getBoundingClientRect(); return box.top >= body.top && box.top < body.bottom })).toBe(true)
      await expect(page.locator('.landmark-card')).toHaveCount(0)
      const before = await read(); expect(before.destination).toBeNull()
      await page.keyboard.press('ArrowDown'); await page.mouse.wheel(0, 120); await page.waitForTimeout(duration)
      const paused = await read()
      for (const key of ['hero', 'camera', 'quaternion', 'target', 'time', 'lifecycle', 'progress', 'construction', 'writes']) expect(paused[key]).toEqual(before[key])
      expect(paused.frames).toBeGreaterThan(before.frames)
      const duringPause = (await call('performanceSamples')).filter((sample: { at: number }) => sample.at >= before.wallTime && sample.at <= paused.wallTime)
      expect(duringPause).toHaveLength(0)
      await page.screenshot({ path: info.outputPath(`${target.id}-reader.png`) })
      await panel.getByRole('button', { name: '历史故事', exact: true }).click()
      await expect(panel.locator('[data-target=true]')).toHaveCount(0)
      expect(await panel.locator('.cultural-guide-scroll').evaluate((node) => node.scrollTop)).toBe(0)
      await page.keyboard.press('Escape'); await expect(panel).toHaveCount(0)
      await expect(marker).toBeFocused()
      await page.waitForTimeout(800); await expect.poll(async () => (await read()).time - before.time).toBeGreaterThanOrEqual(.8)
      const resumed = await read()
      expect(delta(resumed.hero, before.hero)).toBeLessThanOrEqual(1e-4); expect(delta(resumed.target, before.target)).toBeLessThanOrEqual(1e-4)
      expect(resumed.progress).toBe(previous.progress); expect(resumed.url).toBe(previous.url); expect(resumed.historyLength).toBe(previous.historyLength)
      await writeFile(info.outputPath(`${target.id}.json`), JSON.stringify({ target, before, paused, resumed }, null, 2))
    }
    expect(await call('journalSnapshot')).toEqual(journalBefore)
    const projections = await call('projections')
    const errors = projections.flatMap((record: { markers: { x: number; y: number; expected: { x: number; y: number } }[] }) => record.markers.map((marker) => Math.hypot(marker.x - marker.expected.x, marker.y - marker.expected.y)))
    expect(errors.length).toBeGreaterThan(0); expect(Math.max(...errors)).toBeLessThanOrEqual(2)
    await writeFile(info.outputPath('projections.json'), JSON.stringify(projections, null, 2))
    const beforeKey = await read(); await page.keyboard.down('ArrowUp'); await expect.poll(async () => delta((await read()).hero, beforeKey.hero)).toBeGreaterThan(.05); await page.keyboard.up('ArrowUp')
    const site = getCityDefinition(city)!.landmarks.find((item) => item.id === landmark)!
    const exitKey = landmark === 'summer-palace' ? 'ArrowDown' : 'ArrowRight'
    await page.keyboard.down(exitKey)
    await expect.poll(async () => { const state = await read(); return Math.hypot(state.hero[0] - site.scenePosition.x, state.hero[2] - site.scenePosition.z) }).toBeGreaterThan(site.interactionRadius)
    await page.keyboard.up(exitKey)
    await expect(page.locator(`[data-hotspot-id="${targets[0].id}"]`)).toHaveCount(0)
    await writeFile(info.outputPath('performance.json'), JSON.stringify(await call('performanceSamples'), null, 2))
  })
}

test('hotspot Reader retains original card, hides through native history, and never follows old markers to a new city', async ({ page, context }, info) => {
  await seedProgress(context, ['temple-of-heaven', 'summer-palace', 'canton-tower'])
  await page.goto('/?view=desk')
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京', exact: true }) }).getByRole('button', { name: '进入城市' }).click(); await waitForCity(page, 'beijing')
  const call = (name: string, arg?: string) => page.evaluate(async ({ path, name, arg }) => (await import(/* @vite-ignore */ path))[name](arg), { path, name, arg })
  await call('prepare', 'temple-of-heaven'); await expect.poll(async () => (await call('snapshot')).destination).toBeNull()
  const marker = page.locator('[data-hotspot-id="temple-tier-hotspot"]'); await marker.click()
  const panel = page.locator('.cultural-guide-dialog'); await expect(panel).toBeVisible()
  const before = await call('watchOutgoing'); await page.goBack()
  await expect(page.locator('#scene-root canvas')).toHaveCount(0); await expect(page.locator('[data-hotspot-id]')).toHaveCount(0)
  const focusDuringNavigation = (await call('readFocusEvents')).filter((event: { at: number; hotspotId: string | null }) => event.at > before.wallTime && event.hotspotId !== null)
  expect(focusDuringNavigation).toEqual([])
  const covering = await call('readOutgoing'); expect(covering.some((f: { covering: boolean }) => f.covering)).toBe(true)
  for (const frame of covering) { expect(frame.time).toBe(before.time); expect(frame.hero).toEqual(before.hero) }
  await page.goForward(); await waitForCity(page, 'beijing'); expect((await call('snapshot')).instanceId).not.toBe(before.instanceId)
  await expect(panel).toHaveCount(0)
  await call('prepare', 'temple-of-heaven'); await expect.poll(async () => (await call('snapshot')).destination).toBeNull()
  // Ordinary real model entry remains independent and starts at its first chapter.
  const model = await call('point', 'model'); await page.mouse.click(model.x, model.y)
  await expect(page.locator('.landmark-card')).toBeVisible()
  await page.getByRole('button', { name: '翻开文化手册' }).click()
  await expect(panel.getByRole('heading', { name: '一圈圈向上收拢' })).toBeVisible(); await page.keyboard.press('Escape')
  await expect(page.locator('.landmark-card')).toBeVisible(); await page.getByRole('button', { name: '关闭介绍' }).click()
  await expect(marker).toBeVisible(); await marker.focus(); await page.keyboard.press('Enter'); await expect(panel).toBeVisible(); await page.keyboard.press('Escape'); await expect(page.locator('.landmark-card')).toHaveCount(0)
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('crafttravel:hotspots', { detail: { instanceId: 'old', cityId: 'guangzhou', markers: [{ hotspotId: 'canton-waist-hotspot', x: 400, y: 300 }] } })))
  await expect(page.locator('[data-hotspot-id="canton-waist-hotspot"]')).toHaveCount(0)
  await writeFile(info.outputPath('navigation.json'), JSON.stringify({ before, covering, focusDuringNavigation, after: await call('snapshot') }, null, 2))
})

test('undiscovered and building landmarks expose no hotspots, completion enables them', async ({ page, context }, info) => {
  await page.setViewportSize({ width: 800, height: 600 }); await seedProgress(context)
  await page.goto('/?city=beijing'); await waitForCity(page, 'beijing')
  const call = (name: string, arg?: string) => page.evaluate(async ({ path, name, arg }) => (await import(/* @vite-ignore */ path))[name](arg), { path, name, arg })
  await expect(page.locator('[data-hotspot-id]')).toHaveCount(0)
  await call('prepare', 'temple-of-heaven')
  await expect.poll(async () => (await call('snapshot')).lifecycle.revealState).toBe('REVEALING')
  await expect(page.locator('[data-hotspot-id]')).toHaveCount(0)
  const building = await call('snapshot'); await page.waitForTimeout(800)
  expect(await call('performanceSamples')).toEqual([])
  await writeFile(info.outputPath('construction-idle.json'), JSON.stringify({ building, observed: await call('snapshot'), timings: await call('performanceSamples') }, null, 2))
  await expect.poll(async () => (await call('snapshot')).lifecycle.revealState, { timeout: 30000 }).toBe('REVEALED')
  await page.setViewportSize({ width: 1024, height: 768 })
  await expect(page.locator('[data-hotspot-id="temple-tier-hotspot"]')).toBeVisible()
})

test.describe('DPR2 CSS geometry', () => {
  test.use({ deviceScaleFactor: 2, hasTouch: true })
  test('restored hotspots track resize, canvas letterbox, real drag and touch in CSS pixels', async ({ page, context }, info) => {
    await page.setViewportSize({ width: 1024, height: 768 }); await seedProgress(context, ['temple-of-heaven'])
    await page.goto('/?city=beijing'); await waitForCity(page, 'beijing')
    const call = (name: string, arg?: string) => page.evaluate(async ({ path, name, arg }) => (await import(/* @vite-ignore */ path))[name](arg), { path, name, arg })
    await call('prepare', 'temple-of-heaven'); await expect.poll(async () => (await call('snapshot')).destination).toBeNull()
    await expect(page.locator('[data-hotspot-id="temple-tier-hotspot"]')).toBeVisible()
    await page.getByRole('button', { name: '收起', exact: true }).click()
    await page.setViewportSize({ width: 800, height: 600 })
    const point = await call('point', 'ground'); await page.mouse.move(point.x, point.y); await page.mouse.down(); await page.mouse.move(point.x + 50, point.y + 10); await page.mouse.up()
    await expect(page.locator('[data-hotspot-id="temple-tier-hotspot"]')).toBeVisible()
    // Supplementary actual-canvas embedding test, not forced marker visibility or camera mutation.
    await page.locator('#scene-root canvas').evaluate((node) => {
      const canvas = node as HTMLCanvasElement
      for (const [key, value] of Object.entries({ left: '40px', top: '30px', width: 'calc(100% - 80px)', height: 'calc(100% - 60px)' })) canvas.style.setProperty(key, value, 'important')
    })
    await expect.poll(async () => (await call('projections')).at(-1)?.markers[0]?.expected?.rect.left).toBe(40)
    await page.screenshot({ path: info.outputPath('dpr2-letterbox.png') })
    const touchBox = await page.locator('[data-hotspot-id="temple-tier-hotspot"]').boundingBox()
    await page.touchscreen.tap(touchBox!.x + touchBox!.width / 2, touchBox!.y + touchBox!.height / 2); await expect(page.locator('.cultural-guide-dialog')).toBeVisible()
    await page.emulateMedia({ reducedMotion: 'reduce' }); await page.setViewportSize({ width: 375, height: 667 })
    const panel = page.locator('.cultural-guide-dialog'); await expect(panel).toHaveCSS('animation-name', 'none')
    expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true)
    await page.screenshot({ path: info.outputPath('reader-375-reduced.png') }); await page.keyboard.press('Escape')
    const projections = await call('projections')
    for (const record of projections) for (const marker of record.markers) expect(Math.hypot(marker.x - marker.expected.x, marker.y - marker.expected.y)).toBeLessThanOrEqual(2)
    await writeFile(info.outputPath('dpr2-projections.json'), JSON.stringify({ projections, timings: await call('performanceSamples') }, null, 2))
  })
})
