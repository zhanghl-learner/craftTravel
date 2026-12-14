import { writeFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import { test, expect, waitForCity, waitForDesk } from './helpers/runtime'
import {
  DEFAULT_ORBIT_VIEW,
  SANDBOX_CAMERA,
  computeCameraState,
  projectWorldToCss,
  type Vec3,
} from '../../src/sandbox/scene/camera'
import type { SandboxSnapshot } from '../../src/sandbox/scene/createPrototype'
import { CONSTRUCTION_GROUP_NAMES } from '../../src/sandbox/scene/construction'
import {
  PLAYER_START,
  SANDBOX_SEED,
  TEMPLE_SITE,
  WALK_BOUNDS,
  createTerrainGrid,
  pathCenterX,
  sampleWalkableHeight,
} from '../../src/sandbox/scene/terrain'

const grid = createTerrainGrid(SANDBOX_SEED)

async function readState(page: Page): Promise<SandboxSnapshot> {
  const raw = await page.locator('#sandbox-app').getAttribute('data-sandbox-state')
  if (!raw) throw new Error('Sandbox state attribute is unavailable')
  return JSON.parse(raw) as SandboxSnapshot
}

async function openSandbox(page: Page) {
  await page.goto('/sandbox-preview.html')
  await page.waitForFunction(() => {
    const raw = document.querySelector('#sandbox-app')?.getAttribute('data-sandbox-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 3
  })
}

function cameraFromState(state: SandboxSnapshot) {
  return computeCameraState(
    { yawDeg: state.camera.yawDeg, pitchDeg: state.camera.pitchDeg, viewSize: state.camera.viewSize },
    state.render.canvasCssWidth / state.render.canvasCssHeight,
    state.camera.target,
  )
}

function projectWorld(state: SandboxSnapshot, point: Vec3) {
  return projectWorldToCss(point, cameraFromState(state), {
    width: state.render.canvasCssWidth,
    height: state.render.canvasCssHeight,
  })
}

function groundPoint(state: SandboxSnapshot, x: number, z: number) {
  const projected = projectWorld(state, { x, y: sampleWalkableHeight(grid, x, z), z })
  expect(projected.inFront).toBe(true)
  expect(projected.x).toBeGreaterThan(0)
  expect(projected.y).toBeGreaterThan(0)
  expect(projected.x).toBeLessThan(state.render.canvasCssWidth)
  expect(projected.y).toBeLessThan(state.render.canvasCssHeight)
  return projected
}

async function storageSnapshot(page: Page) {
  return page.evaluate(async () => ({
    local: Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])),
    databases: (await indexedDB.databases()).map((entry) => entry.name).filter(Boolean).sort(),
  }))
}

test('sandbox mounts one canvas, respects render budgets and records a real 10-second RAF sample', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openSandbox(page)
  const state = await readState(page)
  expect(state.status).toBe('mounted')
  expect(state.canvasCount).toBe(1)
  expect(state.rafActive).toBe(true)
  expect(state.observerCount).toBe(1)
  expect(await page.locator('#sandbox-root canvas').count()).toBe(1)
  await expect(page.getByRole('heading', { name: '晴日祈年', exact: true })).toBeVisible()
  await expect(page.getByText('实验视觉样板 · 非正式北京场景', { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '预览营建', exact: true })).toBeEnabled()
  await expect(page.getByRole('button', { name: '卸载样板', exact: true })).toBeEnabled()
  await expect(page.getByRole('button', { name: '重新挂载', exact: true })).toBeDisabled()
  expect(state.construction.completed).toBe(true)
  expect(state.construction.groups.map((group) => group.name)).toEqual(CONSTRUCTION_GROUP_NAMES)
  expect(state.construction.groups.every((group) => group.visible && group.scale === 1)).toBe(true)
  expect(state.player.onTerrain).toBe(true)
  expect(state.player.groundError).toBeLessThanOrEqual(1e-5)
  expect(state.render.drawCalls).toBeLessThanOrEqual(200)
  expect(state.render.triangles).toBeLessThanOrEqual(150_000)
  expect(state.render.pixelRatio).toBeLessThanOrEqual(2)
  expect(state.render.shadowMapSize).toBeLessThanOrEqual(2048)
  await page.screenshot({ path: info.outputPath('overview-1440.png') })

  const raf = await page.evaluate((durationMs) => new Promise<{
    durationMs: number
    frames: number
    medianMs: number
    p95Ms: number
    maxMs: number
  }>((resolve) => {
    const times: number[] = []
    let startedAt: number | null = null
    const tick = (timestamp: number) => {
      if (startedAt === null) startedAt = timestamp
      times.push(timestamp)
      if (timestamp - startedAt < durationMs) {
        requestAnimationFrame(tick)
        return
      }
      const intervals = times.slice(1).map((value, index) => value - times[index]).sort((a, b) => a - b)
      const percentile = (value: number) => intervals[Math.min(intervals.length - 1, Math.ceil(intervals.length * value) - 1)]
      resolve({
        durationMs: timestamp - startedAt,
        frames: intervals.length,
        medianMs: percentile(0.5),
        p95Ms: percentile(0.95),
        maxMs: intervals.at(-1) ?? 0,
      })
    }
    requestAnimationFrame(tick)
  }), 10_000)

  expect(raf.frames).toBeGreaterThan(30)
  expect(raf.medianMs).toBeGreaterThan(0)
  expect(raf.medianMs).toBeLessThan(100)
  expect(raf.p95Ms).toBeLessThan(250)
  expect(raf.maxMs).toBeLessThan(1000)
  await writeFile(info.outputPath('performance.json'), JSON.stringify({
    measuredAt: new Date().toISOString(),
    viewport: { width: 1440, height: 900, dpr: 1 },
    softwareWebGL: true,
    browser: await page.evaluate(() => navigator.userAgent),
    renderer: state.render,
    raf,
  }, null, 2))
})

test('real click and keyboard movement stay grounded, reject the building and respect bounds and collision', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openSandbox(page)
  const initial = await readState(page)
  expect({ x: initial.player.x, z: initial.player.z }).toEqual(PLAYER_START)

  const buildingPoint = projectWorld(initial, { x: TEMPLE_SITE.x, y: 5, z: TEMPLE_SITE.z })
  await page.mouse.click(buildingPoint.x, buildingPoint.y)
  await expect.poll(async () => (await readState(page)).lastInput).toBe('blocked-building')
  const blocked = await readState(page)
  expect(blocked.destination).toBeNull()
  expect(blocked.player.x).toBe(initial.player.x)
  expect(blocked.player.z).toBe(initial.player.z)

  const pathPoint = groundPoint(initial, pathCenterX(12.2), 12.2)
  await page.mouse.click(pathPoint.x, pathPoint.y)
  await expect.poll(async () => {
    const state = await readState(page)
    return state.lastInput === 'click' && state.destination !== null && state.player.speed > 0.4
  }).toBe(true)
  await page.screenshot({ path: info.outputPath('walking-path-1440.png') })
  const walking = await readState(page)
  expect(walking.player.onTerrain).toBe(true)
  expect(walking.player.groundError).toBeLessThanOrEqual(1e-5)
  expect(Math.hypot(walking.player.x - initial.player.x, walking.player.z - initial.player.z)).toBeGreaterThan(0.1)
  await expect.poll(async () => (await readState(page)).destination, { timeout: 10_000 }).toBeNull()
  const arrived = await readState(page)
  expect(Math.hypot(arrived.player.x - pathCenterX(12.2), arrived.player.z - 12.2)).toBeLessThan(0.25)
  expect(arrived.player.onTerrain).toBe(true)

  const collisionPoint = groundPoint(arrived, -7, -10)
  await page.mouse.click(collisionPoint.x, collisionPoint.y)
  await expect.poll(async () => (await readState(page)).destination !== null).toBe(true)
  let collisionSample = await readState(page)
  for (let index = 0; index < 70 && !collisionSample.player.blockedByTemple; index++) {
    await page.waitForTimeout(100)
    collisionSample = await readState(page)
  }
  expect(collisionSample.player.blockedByTemple).toBe(true)
  expect(collisionSample.player.insideTemple).toBe(false)
  expect(collisionSample.player.distanceToTemple).toBeGreaterThanOrEqual(TEMPLE_SITE.collisionRadius - 0.03)
  await page.screenshot({ path: info.outputPath('temple-collision-1440.png') })

  await page.reload()
  await page.waitForFunction(() => {
    const raw = document.querySelector('#sandbox-app')?.getAttribute('data-sandbox-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 3
  })
  await page.locator('#sandbox-root canvas').focus()
  await page.keyboard.down('KeyS')
  await expect.poll(async () => {
    const state = await readState(page)
    return state.player.atBoundary && Math.abs(state.player.z - WALK_BOUNDS.maxZ) < 0.05
  }, { timeout: 10_000 }).toBe(true)
  await page.keyboard.up('KeyS')
  const boundary = await readState(page)
  expect(boundary.player.z).toBeLessThanOrEqual(WALK_BOUNDS.maxZ + 1e-6)
  expect(boundary.player.onTerrain).toBe(true)
  expect(boundary.player.y).toBeCloseTo(sampleWalkableHeight(grid, boundary.player.x, boundary.player.z), 6)
  await page.screenshot({ path: info.outputPath('boundary-1440.png') })
})

test('drag rotates, wheel zooms, reset restores defaults and no camera gesture moves the traveler', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openSandbox(page)
  const initial = await readState(page)

  await page.mouse.move(900, 450)
  await page.mouse.down()
  await page.mouse.move(1180, 430, { steps: 12 })
  await page.mouse.up()
  await expect.poll(async () => (await readState(page)).lastInput).toBe('drag')
  const dragged = await readState(page)
  expect(dragged.camera.yawDeg).not.toBe(initial.camera.yawDeg)
  expect(dragged.player.x).toBe(initial.player.x)
  expect(dragged.player.z).toBe(initial.player.z)
  expect(dragged.destination).toBeNull()
  await page.screenshot({ path: info.outputPath('rotated-side-1440.png') })

  await page.mouse.move(820, 460)
  await page.mouse.wheel(0, -9999)
  await expect.poll(async () => (await readState(page)).camera.viewSize).toBe(SANDBOX_CAMERA.minViewSize)
  const zoomed = await readState(page)
  expect(zoomed.lastInput).toBe('wheel')
  expect(zoomed.player.x).toBe(initial.player.x)
  expect(zoomed.player.z).toBe(initial.player.z)
  await page.screenshot({ path: info.outputPath('traveler-close-1440.png') })

  await page.getByRole('button', { name: '回到默认视角', exact: true }).click()
  await expect.poll(async () => {
    const state = await readState(page)
    return state.camera.yawDeg === DEFAULT_ORBIT_VIEW.yawDeg
      && state.camera.pitchDeg === DEFAULT_ORBIT_VIEW.pitchDeg
      && state.camera.viewSize === DEFAULT_ORBIT_VIEW.viewSize
  }).toBe(true)

  const nearTemple = groundPoint(await readState(page), pathCenterX(5.2), 5.2)
  await page.mouse.click(nearTemple.x, nearTemple.y)
  await expect.poll(async () => (await readState(page)).destination, { timeout: 10_000 }).toBeNull()
  await page.mouse.move(760, 420)
  await page.mouse.wheel(0, -760)
  await page.waitForTimeout(150)
  await page.screenshot({ path: info.outputPath('temple-close-1440.png') })
})

test('1024 overview/close resize and 375 control-only usability remain bounded', async ({ page }, info) => {
  await page.setViewportSize({ width: 1024, height: 768 })
  await openSandbox(page)
  await expect.poll(async () => {
    const state = await readState(page)
    return state.render.canvasCssWidth === 1024 && state.render.canvasCssHeight === 768
  }).toBe(true)
  const overview = await readState(page)
  expect(overview.render.canvasWidth).toBe(1024)
  expect(overview.render.canvasHeight).toBe(768)
  await page.screenshot({ path: info.outputPath('overview-1024.png') })

  await page.mouse.move(680, 360)
  await page.mouse.wheel(0, -800)
  await page.waitForTimeout(150)
  await page.screenshot({ path: info.outputPath('close-1024.png') })

  await page.setViewportSize({ width: 375, height: 667 })
  await expect.poll(async () => (await readState(page)).render.canvasCssWidth).toBe(375)
  const layout = await page.evaluate(() => {
    const banner = document.querySelector('.sandbox-banner')!.getBoundingClientRect()
    const controls = document.querySelector('.sandbox-controls')!.getBoundingClientRect()
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('.sandbox-button')].map((button) => {
      const rect = button.getBoundingClientRect()
      return { label: button.textContent?.trim(), height: rect.height, width: rect.width }
    })
    return {
      viewport: { width: innerWidth, height: innerHeight },
      scrollWidth: document.documentElement.scrollWidth,
      banner: { left: banner.left, top: banner.top, right: banner.right, bottom: banner.bottom },
      controls: { left: controls.left, top: controls.top, right: controls.right, bottom: controls.bottom },
      overlap: banner.bottom > controls.top,
      buttons,
      instructions: document.querySelector('.sandbox-instructions')?.textContent,
    }
  })
  expect(layout.scrollWidth).toBeLessThanOrEqual(375)
  expect(layout.banner.left).toBeGreaterThanOrEqual(0)
  expect(layout.banner.right).toBeLessThanOrEqual(375)
  expect(layout.controls.left).toBeGreaterThanOrEqual(0)
  expect(layout.controls.right).toBeLessThanOrEqual(375)
  expect(layout.controls.bottom).toBeLessThanOrEqual(667)
  expect(layout.overlap).toBe(false)
  expect(layout.instructions).toContain('WASD')
  expect(layout.buttons.every((button) => button.height >= 44)).toBe(true)
  await page.screenshot({ path: info.outputPath('controls-375.png') })
})

test('construction preview reaches real mid-stage, completes, replays, respects reduced motion and leaves storage untouched', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openSandbox(page)
  const beforeStorage = await storageSnapshot(page)
  expect((await readState(page)).construction.completed).toBe(true)

  await page.getByRole('button', { name: '预览营建', exact: true }).click()
  await expect.poll(async () => {
    const state = await readState(page)
    return state.construction.playing && state.construction.progress >= 0.25 && state.construction.progress <= 0.75
  }).toBe(true)
  const mid = await readState(page)
  expect(mid.construction.completed).toBe(false)
  const visibleMid = mid.construction.groups.filter((group) => group.visible).map((group) => group.name)
  expect(visibleMid).toContain('base')
  expect(visibleMid).not.toContain('finial')
  await page.screenshot({ path: info.outputPath('construction-mid-1440.png') })

  await expect.poll(async () => {
    const state = await readState(page)
    return state.construction.completed && !state.construction.playing
  }, { timeout: 10_000 }).toBe(true)
  const complete = await readState(page)
  expect(complete.construction.progress).toBe(1)
  expect(complete.construction.groups.every((group) => group.visible && group.scale === 1)).toBe(true)
  await page.screenshot({ path: info.outputPath('construction-complete-1440.png') })

  await page.getByRole('button', { name: '预览营建', exact: true }).click()
  await expect.poll(async () => {
    const state = await readState(page)
    return state.construction.playing && state.construction.progress < 0.5
  }).toBe(true)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(async () => (await readState(page)).reducedMotion).toBe(true)
  await page.getByRole('button', { name: '预览营建', exact: true }).click()
  await expect.poll(async () => {
    const state = await readState(page)
    return state.construction.completed && !state.construction.playing && state.construction.progress === 1
  }).toBe(true)
  const reduced = await readState(page)
  expect(reduced.construction.groups.every((group) => group.visible && group.scale === 1)).toBe(true)
  expect(await storageSnapshot(page)).toEqual(beforeStorage)
  await writeFile(info.outputPath('construction.json'), JSON.stringify({ mid, complete, reduced, beforeStorage }, null, 2))
})

test.describe('DPR2 CSS geometry', () => {
  test.use({ deviceScaleFactor: 2, hasTouch: true })

  test('CSS viewport, renderer pixel ratio and ground clicks remain aligned', async ({ page }, info) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await openSandbox(page)
    const state = await readState(page)
    expect(state.render.pixelRatio).toBe(2)
    expect(state.render.canvasCssWidth).toBe(1024)
    expect(state.render.canvasCssHeight).toBe(768)
    expect(state.render.canvasWidth).toBe(2048)
    expect(state.render.canvasHeight).toBe(1536)
    await page.screenshot({ path: info.outputPath('overview-dpr2-1024.png') })

    await page.mouse.move(680, 360)
    await page.mouse.wheel(0, -800)
    await page.waitForTimeout(150)
    await page.screenshot({ path: info.outputPath('close-dpr2-1024.png') })

    const zoomed = await readState(page)
    const point = groundPoint(zoomed, pathCenterX(12), 12)
    await page.mouse.click(point.x, point.y)
    await expect.poll(async () => (await readState(page)).destination !== null).toBe(true)
    await writeFile(info.outputPath('dpr2-geometry.json'), JSON.stringify({ initial: state, zoomed, clicked: await readState(page) }, null, 2))
  })
})

test('unmount/remount releases and restores one canvas/listener set, without changing storage or the formal App', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openSandbox(page)
  const beforeStorage = await storageSnapshot(page)
  const initial = await readState(page)
  expect(initial.listenerCount).toBeGreaterThan(0)
  expect(initial.observerCount).toBe(1)
  expect(initial.rafActive).toBe(true)

  for (let cycle = 0; cycle < 2; cycle++) {
    await page.getByRole('button', { name: '卸载样板', exact: true }).click()
    await expect.poll(async () => (await readState(page)).status).toBe('disposed')
    const disposed = await readState(page)
    expect(disposed.canvasCount).toBe(0)
    expect(disposed.rafActive).toBe(false)
    expect(disposed.listenerCount).toBe(0)
    expect(disposed.observerCount).toBe(0)
    expect(await page.locator('#sandbox-root canvas').count()).toBe(0)
    const stoppedFrame = disposed.frameCount
    await page.waitForTimeout(300)
    expect((await readState(page)).frameCount).toBe(stoppedFrame)
    await expect(page.getByRole('button', { name: '重新挂载', exact: true })).toBeEnabled()

    await page.getByRole('button', { name: '重新挂载', exact: true }).click()
    await page.waitForFunction(() => {
      const raw = document.querySelector('#sandbox-app')?.getAttribute('data-sandbox-state')
      const value = raw ? JSON.parse(raw) : null
      return value?.status === 'mounted' && value.frameCount >= 3
    })
    const remounted = await readState(page)
    expect(remounted.canvasCount).toBe(1)
    expect(remounted.listenerCount).toBe(initial.listenerCount)
    expect(remounted.observerCount).toBe(1)
    expect(remounted.rafActive).toBe(true)
  }
  expect(await storageSnapshot(page)).toEqual(beforeStorage)

  await page.goto('/?view=desk')
  await waitForDesk(page)
  await expect(page.locator('.travel-desk-shell')).toBeVisible()
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京', exact: true }) })
    .getByRole('button', { name: '进入城市' }).click()
  await waitForCity(page, 'beijing')
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
})
