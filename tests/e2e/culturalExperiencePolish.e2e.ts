import { writeFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import type { Camera, Object3D } from 'three'
import { test, expect, seedProgress, waitForCity, waitForDesk } from './helpers/runtime'
import { getLandmarkGuide } from '../../src/content/guide/registry'
import { chapterLabels } from '../../src/app/guide/presentation'

const landmarks = [
  { city: 'beijing', id: 'temple-of-heaven', title: '祈年殿' },
  { city: 'beijing', id: 'summer-palace', title: '颐和园' },
  { city: 'guangzhou', id: 'canton-tower', title: '广州塔' },
] as const

const runtimePath = '/tests/e2e/helpers/guideRuntime.js'
function runtime(page: Page) {
  return (name: string, arg?: string) => page.evaluate(
    async ({ runtimePath, name, arg }) => (await import(/* @vite-ignore */ runtimePath))[name](arg),
    { runtimePath, name, arg },
  )
}

async function clickModel(page: Page, id: string, title: string) {
  const point = await page.evaluate((landmarkId) => {
    const debug = window.__craftTravel as unknown as {
      temple?: { tierHandles: { group: Object3D }[] }
      summer?: { handles: { group: Object3D }[] }
      cantonTower?: { parts: { group: Object3D }[] }
    }
    const paper = window.__papercraft as { camera: Camera }
    let group
    let lift
    if (landmarkId === 'temple-of-heaven') {
      group = debug.temple!.tierHandles[1].group
      lift = 2
    } else if (landmarkId === 'summer-palace') {
      group = debug.summer!.handles[5].group
      lift = 0.8
    } else {
      group = debug.cantonTower!.parts[1].group
      lift = 4
    }
    const world = group.getWorldPosition(group.position.clone())
    world.y += lift
    world.project(paper.camera)
    const canvas = document.querySelector('#scene-root canvas')
    if (!canvas) throw new Error('Scene canvas unavailable')
    const rect = canvas.getBoundingClientRect()
    return {
      x: rect.left + (world.x + 1) * rect.width / 2,
      y: rect.top + (1 - world.y) * rect.height / 2,
    }
  }, id)
  await page.mouse.click(point.x, point.y)
  await expect(page.getByRole('dialog', { name: title })).toBeVisible()
}

async function hotspotGeometry(page: Page) {
  return page.evaluate(() => {
    const overlaps = (a: DOMRect, b: DOMRect) => a.left < b.right + 5 && a.right > b.left - 5 && a.top < b.bottom + 5 && a.bottom > b.top - 5
    const ui = [...document.querySelectorAll('.brand-card, .guide-card, .status-ribbon, .travel-desk-button')]
      .map((node) => ({ name: node.className, rect: node.getBoundingClientRect() }))
    const labels = [...document.querySelectorAll<HTMLElement>('[data-hotspot-id]')].map((node) => {
      const rect = node.getBoundingClientRect()
      return {
        id: node.dataset.hotspotId,
        width: rect.width,
        height: rect.height,
        viewportSafe: rect.left >= 0 && rect.top >= 0 && rect.right <= innerWidth && rect.bottom <= innerHeight,
        collisions: ui.filter((item) => overlaps(rect, item.rect)).map((item) => item.name),
        box: { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom },
      }
    })
    const pairwise = labels.flatMap((label, index) => labels.slice(index + 1).map((other) => {
      const a = DOMRect.fromRect({ x: label.box.left, y: label.box.top, width: label.width, height: label.height })
      const b = DOMRect.fromRect({ x: other.box.left, y: other.box.top, width: other.width, height: other.height })
      return overlaps(a, b) ? [label.id, other.id] : null
    })).filter(Boolean)
    return { labels, pairwise }
  })
}

function expectSafeGeometry(geometry: Awaited<ReturnType<typeof hotspotGeometry>>) {
  expect(geometry.labels).toHaveLength(2)
  expect(geometry.pairwise).toEqual([])
  for (const label of geometry.labels) {
    expect(label.width).toBe(136)
    expect(label.height).toBe(44)
    expect(label.viewportSafe).toBe(true)
    expect(label.collisions).toEqual([])
  }
}

for (const landmark of landmarks) {
  test(`${landmark.id}: 44px labels avoid UI, refresh after fold/resize and retain safe focus`, async ({ page, context }, info) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await seedProgress(context, [landmark.id])
    await page.goto(`/?city=${landmark.city}`)
    await waitForCity(page, landmark.city)
    const call = runtime(page)
    await call('prepare', landmark.id)
    await expect.poll(async () => (await call('snapshot')).destination).toBeNull()
    await expect(page.locator('[data-hotspot-id]')).toHaveCount(2)

    const expanded = await hotspotGeometry(page)
    expectSafeGeometry(expanded)
    const firstId = expanded.labels[0].id!
    const secondId = expanded.labels[1].id!
    const first = page.locator(`[data-hotspot-id="${firstId}"]`)
    const second = page.locator(`[data-hotspot-id="${secondId}"]`)
    await first.focus()
    await expect.poll(() => first.evaluate((node) => getComputedStyle(node).outlineStyle)).toBe('solid')
    expect(await first.evaluate((node) => getComputedStyle(node).outlineWidth)).toBe('3px')
    await second.click()
    const panel = page.locator('.cultural-guide-dialog')
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect.poll(() => page.evaluate((id) => {
      const active = document.activeElement
      return !!active && (active.matches(`[data-hotspot-id="${id}"]`) || active.classList.contains('travel-desk-button'))
    }, secondId)).toBe(true)

    await page.getByRole('button', { name: '收起', exact: true }).click()
    await expect.poll(async () => {
      const geometry = await hotspotGeometry(page)
      return geometry.labels.length === 2 && geometry.labels.every((label) => label.collisions.length === 0)
    }).toBe(true)
    const collapsed = await hotspotGeometry(page)
    expectSafeGeometry(collapsed)
    await page.getByRole('button', { name: '玩法', exact: true }).click()
    await expect.poll(async () => {
      const geometry = await hotspotGeometry(page)
      return geometry.labels.length === 2 && geometry.labels.every((label) => label.collisions.length === 0)
    }).toBe(true)
    expectSafeGeometry(await hotspotGeometry(page))

    if (landmark.id === 'temple-of-heaven') {
      await page.setViewportSize({ width: 1024, height: 768 })
      await expect.poll(async () => (await hotspotGeometry(page)).labels.every((label) => label.width === 136 && label.height === 44)).toBe(true)
      expectSafeGeometry(await hotspotGeometry(page))
    }

    await first.focus()
    await page.keyboard.press('Enter')
    await expect(panel).toBeVisible()
    await expect(panel.getByRole('button', { name: '返回纸艺场景' })).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await expect.poll(() => page.evaluate((id) => {
      const active = document.activeElement
      return !!active && (active.matches(`[data-hotspot-id="${id}"]`) || active.classList.contains('travel-desk-button'))
    }, firstId)).toBe(true)
    await page.waitForTimeout(800)
    expect(await page.evaluate((id) => {
      const active = document.activeElement
      if (!(active instanceof HTMLElement) || active.getClientRects().length === 0) return false
      return active.matches(`[data-hotspot-id="${id}"]`) || active.classList.contains('travel-desk-button')
    }, firstId)).toBe(true)

    await page.screenshot({ path: info.outputPath(`${landmark.id}-hotspots.png`) })
    await writeFile(info.outputPath(`${landmark.id}-labels.json`), JSON.stringify({ expanded, collapsed, final: await hotspotGeometry(page) }, null, 2))
  })
}

for (const [city, landmark, title, memoryTitle] of [
  ['beijing', 'temple-of-heaven', '祈年殿', 'P21-D 北京合成纪念'],
  ['guangzhou', 'canton-tower', '广州塔', 'P21-D 广州合成纪念'],
] as const) {
  test(`${city}: culture Reader returns to original card and prefills a separate Journal memory`, async ({ page, context }, info) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await seedProgress(context, [landmark])
    await page.goto(`/?city=${city}`)
    await waitForCity(page, city)
    const call = runtime(page)
    await call('prepare', landmark)
    await expect.poll(async () => (await call('snapshot')).destination).toBeNull()
    await clickModel(page, landmark, title)
    await page.getByRole('button', { name: '翻开文化手册', exact: true }).click()
    const panel = page.locator('.cultural-guide-dialog')
    await expect(panel.getByRole('heading', { name: getLandmarkGuide(landmark)!.title, exact: true })).toBeVisible()
    await page.getByRole('button', { name: '返回地标介绍' }).click()
    const progressBefore = await page.evaluate(() => localStorage.getItem('crafttravel:progress'))
    await page.getByRole('button', { name: '记录旅行纪念', exact: true }).click()
    const form = page.getByRole('form', { name: '新建纪念' })
    await expect(form).toBeVisible()
    await expect(form.getByLabel('城市')).toHaveValue(city)
    await expect(form.getByLabel('关联地标（可选）')).toHaveValue(landmark)
    await form.getByLabel('纪念标题').fill(memoryTitle)
    await form.getByLabel('旅行笔记（可选）').fill('隔离 BrowserContext 中的合成验收记录，不代表真实到访。')
    await form.getByRole('button', { name: '保存纪念' }).click()
    const card = page.locator('.journal-card').filter({ hasText: memoryTitle })
    await expect(card).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem('crafttravel:progress'))).toBe(progressBefore)
    await page.screenshot({ path: info.outputPath(`${city}-journal.png`) })
    await page.getByRole('button', { name: '返回旅行目的地' }).click()
    await waitForDesk(page)
    await expect(page.locator('.travel-desk-shell')).toBeVisible()
  })
}

for (const landmark of landmarks) {
  test(`${landmark.id}: 375px reduced-motion Reader keeps 44px controls, scroll and expanded sources`, async ({ page, context }, info) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await seedProgress(context, [landmark.id])
    await page.goto(`/?city=${landmark.city}`)
    await waitForCity(page, landmark.city)
    const call = runtime(page)
    await call('prepare', landmark.id)
    await expect.poll(async () => (await call('snapshot')).destination).toBeNull()
    await clickModel(page, landmark.id, landmark.title)
    await page.getByRole('button', { name: '翻开文化手册', exact: true }).click()
    const panel = page.locator('.cultural-guide-dialog')
    await expect(panel).toBeVisible()
    await expect(panel.getByRole('button', { name: '返回地标介绍' })).toBeFocused()
    await panel.getByRole('button', { name: chapterLabels.details, exact: true }).click()
    const details = panel.locator('details')
    expect(await details.count()).toBeGreaterThan(0)
    for (let index = 0; index < await details.count(); index++) await details.nth(index).locator('summary').click()
    await page.setViewportSize({ width: 375, height: 667 })
    await expect.poll(() => panel.evaluate((node) => node.getBoundingClientRect().right)).toBeLessThanOrEqual(375)
    const layout = await panel.evaluate((node) => {
      const dialog = node.getBoundingClientRect()
      const body = node.querySelector<HTMLElement>('.cultural-guide-scroll')!
      const buttons = [...node.querySelectorAll<HTMLElement>('button')].map((button) => {
        const rect = button.getBoundingClientRect()
        return { name: button.textContent?.trim(), width: rect.width, height: rect.height }
      })
      const links = [...node.querySelectorAll<HTMLAnchorElement>('details[open] a[href]')]
      const initialScroll = body.scrollTop
      body.scrollTop = body.scrollHeight
      return {
        dialog: { left: dialog.left, top: dialog.top, right: dialog.right, bottom: dialog.bottom },
        viewport: { width: innerWidth, height: innerHeight },
        horizontalOverflow: node.scrollWidth > node.clientWidth || body.scrollWidth > body.clientWidth,
        bodyScrollable: body.scrollHeight > body.clientHeight,
        scrollMoved: body.scrollTop > initialScroll,
        buttons,
        links: links.map((link) => ({ href: link.href, target: link.target, rel: link.rel })),
        animationName: getComputedStyle(node).animationName,
        openSources: node.querySelectorAll('details[open]').length,
      }
    })
    expect(layout.dialog.left).toBeGreaterThanOrEqual(0)
    expect(layout.dialog.right).toBeLessThanOrEqual(layout.viewport.width)
    expect(layout.dialog.top).toBeGreaterThanOrEqual(0)
    expect(layout.dialog.bottom).toBeLessThanOrEqual(layout.viewport.height)
    expect(layout.horizontalOverflow).toBe(false)
    expect(layout.bodyScrollable).toBe(true)
    expect(layout.scrollMoved).toBe(true)
    expect(layout.animationName).toBe('none')
    expect(layout.openSources).toBeGreaterThan(0)
    for (const button of layout.buttons) expect(button.height, button.name).toBeGreaterThanOrEqual(44)
    expect(layout.links.length).toBeGreaterThan(0)
    for (const link of layout.links) {
      expect(link.href.startsWith('https://')).toBe(true)
      expect(link.target).toBe('_blank')
      expect(link.rel).toBe('noopener noreferrer')
    }
    await page.screenshot({ path: info.outputPath(`${landmark.id}-reader-375.png`) })
    await writeFile(info.outputPath(`${landmark.id}-reader-375.json`), JSON.stringify(layout, null, 2))
  })
}
