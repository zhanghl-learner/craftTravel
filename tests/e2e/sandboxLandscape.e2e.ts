import { writeFile } from 'node:fs/promises'
import { test, expect, type Page } from '@playwright/test'
import type { LandscapeSnapshot } from '../../src/sandbox/landscape/createLandscape'
import {
  PLAYER_START,
  bridgeHeight,
  createLandscapeGrid,
  createLandscapePlan,
  isOnBridge,
  landscapeSurfaceAt,
  sampleLandscapeTerrain,
} from '../../src/sandbox/landscape/plan'

const grid = createLandscapeGrid()
const plan = createLandscapePlan(grid)
const GROUPS = ['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial']

async function readState(page: Page): Promise<LandscapeSnapshot> {
  const raw = await page.locator('[data-landscape-app]').getAttribute('data-landscape-state')
  if (!raw) throw new Error('Landscape snapshot is unavailable')
  return JSON.parse(raw) as LandscapeSnapshot
}

async function openLandscape(page: Page, query = '') {
  await page.goto(`/sandbox-landscape-preview.html${query}`)
  await page.waitForFunction(() => {
    const raw = document.querySelector('[data-landscape-app]')?.getAttribute('data-landscape-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 2 && value.render.drawCalls > 0
  }, null, { timeout: 30_000 })
}

function projectWorld(state: LandscapeSnapshot, x: number, y: number, z: number) {
  const yaw = state.camera.yawDeg * Math.PI / 180
  const pitch = state.camera.pitchDeg * Math.PI / 180
  const right = { x: Math.cos(yaw), z: -Math.sin(yaw) }
  const up = {
    x: -Math.sin(yaw) * Math.sin(pitch),
    y: Math.cos(pitch),
    z: -Math.cos(yaw) * Math.sin(pitch),
  }
  const dx = x - state.camera.target.x
  const dy = y - state.camera.target.y
  const dz = z - state.camera.target.z
  const aspect = state.render.canvasCssWidth / state.render.canvasCssHeight
  const screenX = dx * right.x + dz * right.z
  const screenY = dx * up.x + dy * up.y + dz * up.z
  const ndcX = screenX / (state.camera.viewSize * aspect / 2)
  const ndcY = screenY / (state.camera.viewSize / 2)
  return {
    x: (ndcX + 1) * state.render.canvasCssWidth / 2,
    y: (1 - ndcY) * state.render.canvasCssHeight / 2,
  }
}

function surfaceY(x: number, z: number): number {
  if (isOnBridge(x, z, 0)) return bridgeHeight(x)
  return landscapeSurfaceAt(grid, plan, x, z, 0).y
}

async function clickWaypoint(page: Page, x: number, z: number, y = surfaceY(x, z)) {
  const state = await readState(page)
  const point = projectWorld(state, x, y, z)
  expect(point.x, `projected x for ${x},${z}`).toBeGreaterThan(2)
  expect(point.y, `projected y for ${x},${z}`).toBeGreaterThan(2)
  expect(point.x, `projected x for ${x},${z}`).toBeLessThan(state.render.canvasCssWidth - 2)
  expect(point.y, `projected y for ${x},${z}`).toBeLessThan(state.render.canvasCssHeight - 2)
  await page.mouse.click(point.x, point.y)
  try {
    await expect.poll(async () => {
      const current = await readState(page)
      return current.destination === null && Math.hypot(current.player.x - x, current.player.z - z) <= 0.28
    }, { timeout: 12_000 }).toBe(true)
  } catch (error) {
    const current = await readState(page)
    throw new Error(`walk to ${x},${z} failed: ${JSON.stringify({ player: current.player, destination: current.destination })}`, { cause: error })
  }
  const arrived = await readState(page)
  expect(arrived.player.onSurface).toBe(true)
  expect(arrived.player.groundError).toBeLessThanOrEqual(1e-5)
  return arrived
}

async function storageSnapshot(page: Page) {
  return page.evaluate(async () => ({
    local: Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])),
    databases: (await indexedDB.databases()).map((entry) => entry.name).filter(Boolean).sort(),
  }))
}

async function clickHiddenControl(page: Page, action: 'reset' | 'construction') {
  await page.locator(`[data-action="${action}"]`).evaluate((element) => (element as HTMLButtonElement).click())
}

test('landscape loads real local GLBs, exposes all six Temple groups and meets desktop render budgets', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const requests: string[] = []
  const pageErrors: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  page.on('pageerror', (error) => pageErrors.push(error.message))
  await page.goto('/sandbox-landscape-preview.html')
  await expect(page.getByRole('heading', { name: '晴日祈年', exact: true })).toBeVisible()
  await page.waitForFunction(() => {
    const raw = document.querySelector('[data-landscape-app]')?.getAttribute('data-landscape-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 3
  })
  const withUi = await readState(page)
  const beforeStorage = await storageSnapshot(page)
  await page.screenshot({ path: info.outputPath('overview-ui-1440.png') })

  await openLandscape(page, '?ui=0')
  const initial = await readState(page)
  expect(initial.loading).toMatchObject({ loaded: 11, total: 11, error: null })
  expect(initial.loading.durationMs).toBeGreaterThan(0)
  expect(initial.assets.templeGroups).toEqual(GROUPS)
  expect(initial.assets.environmentModels).toBe(12)
  expect(initial.assets.runtimeBytes).toBe(5_485_952)
  expect(initial.scenery).toMatchObject({ trees: 68, shrubs: 18, flowers: 23, grass: 26, rocks: 9, lanterns: 6 })
  expect(initial.canvasCount).toBe(1)
  expect(initial.observerCount).toBe(1)
  expect(initial.rafActive).toBe(true)
  expect(initial.render.pixelRatio).toBe(1)
  expect(initial.render.shadowMapSize).toBe(2048)
  expect(initial.render.drawCalls).toBeLessThanOrEqual(250)
  expect(initial.render.triangles).toBeLessThanOrEqual(200_000)
  expect(initial.camera.yawDeg).toBe(4)
  expect(initial.camera.pitchDeg).toBe(27)
  expect(initial.camera.viewSize).toBe(36)
  await page.screenshot({ path: info.outputPath('overview-1440.png') })

  const raf = await page.evaluate((durationMs) => new Promise<{ frames: number; medianMs: number; p95Ms: number }>((resolve) => {
    const samples: number[] = []
    let started: number | null = null
    const tick = (timestamp: number) => {
      if (started === null) started = timestamp
      samples.push(timestamp)
      if (timestamp - started < durationMs) requestAnimationFrame(tick)
      else {
        const intervals = samples.slice(1).map((value, index) => value - samples[index]).sort((a, b) => a - b)
        const pick = (ratio: number) => intervals[Math.min(intervals.length - 1, Math.ceil(intervals.length * ratio) - 1)]
        resolve({ frames: intervals.length, medianMs: pick(0.5), p95Ms: pick(0.95) })
      }
    }
    requestAnimationFrame(tick)
  }), 10_000)
  expect(raf.frames).toBeGreaterThan(5)

  await page.mouse.move(980, 420)
  await page.mouse.down()
  await page.mouse.move(640, 420, { steps: 16 })
  await page.mouse.up()
  await expect.poll(async () => (await readState(page)).camera.yawDeg).toBeGreaterThan(35)
  const side = await readState(page)
  expect(side.render.drawCalls).toBeLessThanOrEqual(250)
  expect(side.render.triangles).toBeLessThanOrEqual(200_000)
  await page.screenshot({ path: info.outputPath('landscape-side-1440.png') })
  await page.mouse.move(960, 440)
  await page.mouse.down()
  await page.mouse.move(640, 440, { steps: 14 })
  await page.mouse.up()
  await expect.poll(async () => (await readState(page)).camera.yawDeg).toBeGreaterThan(90)
  const back = await readState(page)
  expect(back.render.drawCalls).toBeLessThanOrEqual(250)
  expect(back.render.triangles).toBeLessThanOrEqual(200_000)
  await page.screenshot({ path: info.outputPath('landscape-back-1440.png') })
  await clickHiddenControl(page, 'reset')
  expect((await readState(page)).camera).toMatchObject({ yawDeg: 4, pitchDeg: 27, viewSize: 36 })
  await page.mouse.move(720, 450)
  await page.mouse.wheel(0, -480)
  await expect.poll(async () => (await readState(page)).camera.viewSize).toBeLessThan(24)
  const near = await readState(page)
  expect(near.render.drawCalls).toBeLessThanOrEqual(250)
  expect(near.render.triangles).toBeLessThanOrEqual(200_000)
  await page.screenshot({ path: info.outputPath('landscape-near-1440.png') })
  expect(pageErrors).toEqual([])
  expect(requests.filter((url) => url.startsWith('http')).every((url) => url.startsWith('http://127.0.0.1:4184'))).toBe(true)
  expect(await storageSnapshot(page)).toEqual(beforeStorage)
  await writeFile(info.outputPath('landscape-load.json'), JSON.stringify({ withUi, initial, side, back, near, raf }, null, 2))
})

test('real clicks and keyboard traverse main path, plaza, branch, bridge and west bank without entering water', async ({ page }, info) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await openLandscape(page, '?ui=0')

  const pond = await readState(page)
  const pondPoint = projectWorld(pond, -10.8, sampleLandscapeTerrain(grid, -10.8, 8.5), 8.5)
  await page.mouse.click(pondPoint.x, pondPoint.y)
  await expect.poll(async () => (await readState(page)).lastInput).toBe('blocked-water')
  const rejected = await readState(page)
  expect(rejected.destination).toBeNull()
  expect(rejected.player.surface).not.toBe('water')

  await page.keyboard.down('KeyW')
  await page.waitForTimeout(1200)
  await page.keyboard.up('KeyW')
  const keyboard = await readState(page)
  expect(Math.hypot(keyboard.player.x - PLAYER_START.x, keyboard.player.z - PLAYER_START.z)).toBeGreaterThan(0.25)
  expect(keyboard.player.onSurface).toBe(true)
  expect(keyboard.player.surface).not.toBe('water')

  let state = keyboard
  for (const [x, z] of [[4.2, 23.2], [6.5, 19.2], [8.9, 15.4], [9.4, 10.8], [8.0, 6.5], [10.6, 2.1]] as const) {
    state = await clickWaypoint(page, x, z)
  }
  expect(state.player.distanceToTemple).toBeLessThan(10)
  expect(state.player.surface).toBe('plaza')
  await clickHiddenControl(page, 'reset')
  await page.mouse.move(700, 430)
  await page.mouse.wheel(0, -360)
  await page.waitForTimeout(250)
  await page.screenshot({ path: info.outputPath('temple-hall-close-1440.png') })
  await clickHiddenControl(page, 'reset')

  const returnRoute: readonly (readonly [number, number])[] = [
    [8.0, 6.5], [9.4, 10.8], [8.9, 15.4], [5.7, 15.15], [2.0, 14.9],
    [-1.75, 14.8], [-5, 14.8],
  ]
  let bridgeState = state
  for (const [x, z] of returnRoute) {
    bridgeState = await clickWaypoint(page, x, z)
  }
  expect(bridgeState.player.surface).toBe('bridge')
  expect(bridgeState.player.y).toBeCloseTo(bridgeHeight(bridgeState.player.x), 5)
  expect(bridgeState.render.drawCalls).toBeLessThanOrEqual(250)
  expect(bridgeState.render.triangles).toBeLessThanOrEqual(200_000)
  const onBridge = bridgeState
  await page.screenshot({ path: info.outputPath('bridge-traveler-1440.png') })
  const remaining: readonly (readonly [number, number])[] = [
    [-7.35, 14.8], [-8.6, 14.9], [-11.2, 15.8], [-14.4, 18.4], [-16.5, 22],
    [-14.4, 18.4], [-11.2, 15.8], [-8.6, 14.9], [-7.35, 14.8], [-5, 14.8], [-1.75, 14.8],
  ]
  for (const [x, z] of remaining) {
    bridgeState = await clickWaypoint(page, x, z)
  }
  expect(['bridge', 'path']).toContain(bridgeState.player.surface)
  expect(bridgeState.player.onSurface).toBe(true)
  await page.screenshot({ path: info.outputPath('returned-main-path-1440.png') })

  const meadow = await clickWaypoint(page, 0.8, 10.5)
  expect(meadow.player.surface).toBe('land')
  await page.keyboard.down('KeyA')
  await expect.poll(async () => (await readState(page)).player.blocked, { timeout: 15_000 }).toBe('water')
  const bank = await readState(page)
  expect(bank.player.surface).not.toBe('water')
  expect(bank.player.onSurface).toBe(true)
  expect(bank.player.blocked).toBe('water')
  expect(bank.render.drawCalls).toBeLessThanOrEqual(250)
  expect(bank.render.triangles).toBeLessThanOrEqual(200_000)
  await page.keyboard.up('KeyA')
  expect(errors).toEqual([])
  await writeFile(info.outputPath('exploration.json'), JSON.stringify({ rejected, keyboard, plaza: state, bridge: onBridge, returned: bridgeState, bank }, null, 2))
})

test('construction progresses in real time, settles exactly and preserves storage isolation', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await openLandscape(page)
  const before = await storageSnapshot(page)
  await page.getByRole('button', { name: '预览营建', exact: true }).click()
  await expect.poll(async () => {
    const state = await readState(page)
    return state.construction.playing && state.construction.elapsed > 1.3 && state.construction.elapsed < 2.7
  }, { timeout: 15_000 }).toBe(true)
  const mid = await readState(page)
  expect(mid.construction.groups.some((group) => group.visible && group.progress > 0 && group.progress < 1)).toBe(true)
  expect(mid.render.drawCalls).toBeLessThanOrEqual(250)
  expect(mid.render.triangles).toBeLessThanOrEqual(200_000)
  await page.screenshot({ path: info.outputPath('construction-mid-1440.png') })
  await expect.poll(async () => (await readState(page)).construction.completed, { timeout: 20_000 }).toBe(true)
  const complete = await readState(page)
  expect(complete.construction.groups.every((group) => group.visible && group.progress === 1 && group.offsetY === 0 && group.scale === 1)).toBe(true)
  await page.screenshot({ path: info.outputPath('construction-complete-1440.png') })
  expect(await storageSnapshot(page)).toEqual(before)
  await page.setViewportSize({ width: 1024, height: 768 })
  await expect.poll(async () => (await readState(page)).render.canvasCssWidth).toBe(1024)
  await page.getByRole('button', { name: '回到默认视角', exact: true }).click()
  await page.waitForTimeout(180)
  const small = await readState(page)
  expect(small.render.drawCalls).toBeLessThanOrEqual(250)
  expect(small.render.triangles).toBeLessThanOrEqual(200_000)
  await page.screenshot({ path: info.outputPath('overview-1024.png') })
  expect(errors).toEqual([])
  await writeFile(info.outputPath('construction.json'), JSON.stringify({ mid, complete, small }, null, 2))
})

test.describe('DPR2 quality landscape geometry', () => {
  test.use({ deviceScaleFactor: 2, hasTouch: true })

  test('caps standard mode at 1.5 DPR and switches to measured high quality at 2 DPR', async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
    await page.setViewportSize({ width: 1024, height: 768 })
    await openLandscape(page, '?ui=0')
    const state = await readState(page)
    expect(state.render.pixelRatio).toBe(1.5)
    expect(state.render.effectiveDpr).toBe(1.5)
    expect(state.render.canvasCssWidth).toBe(1024)
    expect(state.render.canvasCssHeight).toBe(768)
    expect(state.render.canvasWidth).toBe(1536)
    expect(state.render.canvasHeight).toBe(1152)
    expect(state.render.drawCalls).toBeLessThanOrEqual(250)
    expect(state.render.triangles).toBeLessThanOrEqual(200_000)
    await page.screenshot({ path: info.outputPath('overview-dpr2-1024.png') })
    await page.locator('[data-action="quality"]').evaluate((element) => (element as HTMLButtonElement).click())
    await expect.poll(async () => (await readState(page)).render.pixelRatio).toBe(2)
    const high = await readState(page)
    expect(high.quality).toBe('high')
    expect(high.render.canvasWidth).toBe(2048)
    expect(high.render.canvasHeight).toBe(1536)
    expect(high.canvasCount).toBe(1)
    expect(high.render.drawCalls).toBeLessThanOrEqual(250)
    expect(high.render.triangles).toBeLessThanOrEqual(200_000)
    await page.locator('[data-action="quality"]').evaluate((element) => (element as HTMLButtonElement).click())
    await expect.poll(async () => (await readState(page)).render.pixelRatio).toBe(1.5)
    expect(errors).toEqual([])
    await writeFile(info.outputPath('dpr2.json'), JSON.stringify({ standard: state, high }, null, 2))
  })
})

test('unmount/remount releases every owned resource and failure or late loads never leave a ghost canvas', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openLandscape(page)
  const storage = await storageSnapshot(page)
  const initial = await readState(page)
  await page.getByRole('button', { name: '卸载景观', exact: true }).click()
  await expect.poll(async () => (await readState(page)).status).toBe('disposed')
  const disposed = await readState(page)
  expect(disposed.canvasCount).toBe(0)
  expect(disposed.rafActive).toBe(false)
  expect(disposed.assets.bundleGeometries).toBe(0)
  expect(disposed.render).toMatchObject({ drawCalls: 0, triangles: 0, geometries: 0, textures: 0 })
  await page.getByRole('button', { name: '重新挂载', exact: true }).click()
  await page.waitForFunction(() => {
    const raw = document.querySelector('[data-landscape-app]')?.getAttribute('data-landscape-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 2 && value.render.drawCalls > 0
  })
  const remounted = await readState(page)
  expect(remounted.render.drawCalls).toBe(initial.render.drawCalls)
  expect(remounted.render.triangles).toBe(initial.render.triangles)
  expect(remounted.render.geometries).toBe(initial.render.geometries)
  expect(remounted.render.textures).toBe(initial.render.textures)
  expect(remounted.assets.bundleGeometries).toBe(initial.assets.bundleGeometries)
  expect(remounted.assets.bundleMaterials).toBe(initial.assets.bundleMaterials)
  expect(remounted.assets.bundleTextures).toBe(initial.assets.bundleTextures)
  expect(await storageSnapshot(page)).toEqual(storage)

  await page.route('**/temple-of-heaven-landscape.glb*', async (route) => {
    if (route.request().resourceType() === 'fetch') await route.abort()
    else await route.continue()
  })
  await page.goto('/sandbox-landscape-preview.html')
  await page.waitForFunction(() => JSON.parse(document.querySelector('[data-landscape-app]')?.getAttribute('data-landscape-state') || '{}').status === 'error')
  const failed = await readState(page)
  await expect(page.getByRole('alert')).toContainText('加载失败')
  expect(failed.canvasCount).toBe(0)
  expect(failed.assets.bundleGeometries).toBe(0)
  await page.unroute('**/temple-of-heaven-landscape.glb*')

  await page.route('**/*.glb*', async (route) => {
    if (route.request().resourceType() === 'fetch') {
      await new Promise((resolve) => setTimeout(resolve, 650))
      await route.continue()
    } else {
      await route.continue()
    }
  })
  await page.goto('/sandbox-landscape-preview.html')
  await page.waitForFunction(() => JSON.parse(document.querySelector('[data-landscape-app]')?.getAttribute('data-landscape-state') || '{}').status === 'loading')
  await page.getByRole('button', { name: '卸载景观', exact: true }).click()
  await expect.poll(async () => (await readState(page)).status).toBe('disposed')
  await page.waitForTimeout(900)
  const late = await readState(page)
  expect(late.status).toBe('disposed')
  expect(late.canvasCount).toBe(0)
  expect(late.rafActive).toBe(false)
  expect(late.assets.bundleGeometries).toBe(0)
  await page.unroute('**/*.glb*')
  await writeFile(info.outputPath('lifecycle-failure.json'), JSON.stringify({ initial, disposed, remounted, failed, late }, null, 2))
})
