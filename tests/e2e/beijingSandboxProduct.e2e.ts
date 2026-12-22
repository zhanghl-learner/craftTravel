import { expect, test, type BrowserContext, type Page } from '@playwright/test'
import { bridgeHeight, createLandscapeGrid, createLandscapePlan, isOnBridge, landscapeSurfaceAt } from '../../src/sandbox/landscape/plan'

const grid = createLandscapeGrid()
const plan = createLandscapePlan(grid)

async function seedProgress(context: BrowserContext, ids: string[]) {
  const landmarks = Object.fromEntries(ids.map((id) => [id, { discovered: true }]))
  await context.addInitScript((value) => {
    if (localStorage.getItem('crafttravel:progress') === null) localStorage.setItem('crafttravel:progress', value)
  }, JSON.stringify({ version: 1, landmarks, journeys: {}, encounters: {} }))
}

async function clickTempleModel(page: Page) {
  const point = await page.evaluate(() => {
    const debug = window.__craftTravel as unknown as { temple: { tierHandles: { group: import('three').Object3D }[] } }
    const camera = (window.__papercraft as { camera: import('three').Camera }).camera
    const group = debug.temple.tierHandles[1].group
    const world = group.getWorldPosition(group.position.clone())
    world.y += 2
    world.project(camera)
    const rect = document.querySelector('#scene-root canvas')!.getBoundingClientRect()
    return { x: rect.left + (world.x + 1) * rect.width / 2, y: rect.top + (1 - world.y) * rect.height / 2 }
  })
  await page.mouse.click(point.x, point.y)
  await expect(page.getByRole('dialog', { name: '祈年殿' })).toBeVisible()
}

const sandboxUrl = /\?city=beijing&runtime=sandbox(?:#.*)?$/

async function state(page: Page) {
  const raw = await page.locator('#scene-root').getAttribute('data-landscape-state')
  return raw ? JSON.parse(raw) as import('../../src/sandbox/landscape/createLandscape').LandscapeSnapshot : null
}

async function clickPathPoint(page: Page, x: number, z: number) {
  const current = (await state(page))!
  const y = isOnBridge(x, z, 0) ? bridgeHeight(x) : landscapeSurfaceAt(grid, plan, x, z, 0).y
  const yaw = current.camera.yawDeg * Math.PI / 180
  const pitch = current.camera.pitchDeg * Math.PI / 180
  const dx = x - current.camera.target.x
  const dy = y - current.camera.target.y
  const dz = z - current.camera.target.z
  const aspect = current.render.canvasCssWidth / current.render.canvasCssHeight
  const screenX = dx * Math.cos(yaw) - dz * Math.sin(yaw)
  const screenY = -dx * Math.sin(yaw) * Math.sin(pitch) + dy * Math.cos(pitch) - dz * Math.cos(yaw) * Math.sin(pitch)
  const px = (screenX / (current.camera.viewSize * aspect / 2) + 1) * current.render.canvasCssWidth / 2
  const py = (1 - screenY / (current.camera.viewSize / 2)) * current.render.canvasCssHeight / 2
  expect(px).toBeGreaterThan(2)
  expect(py).toBeGreaterThan(2)
  expect(px).toBeLessThan(current.render.canvasCssWidth - 2)
  expect(py).toBeLessThan(current.render.canvasCssHeight - 2)
  await page.mouse.click(px, py)
  await expect.poll(async () => {
    const next = (await state(page))!
    return next.destination === null && Math.hypot(next.player.x - x, next.player.z - z) <= 0.28
  }, { timeout: 12_000 }).toBe(true)
}

async function sandboxReady(page: Page) {
  await expect(page.locator('.sandbox-product-shell')).toBeVisible()
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect.poll(async () => (await state(page))?.status, { timeout: 30_000 }).toBe('mounted')
  await expect.poll(async () => (await state(page))?.interactionState).toBe('ACTIVE')
  await expect.poll(async () => {
    const current = await state(page)
    return Boolean(current?.rafActive && current.frameCount >= 2)
  }).toBe(true)
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
  await expect(page).toHaveURL(sandboxUrl)
  await expect(page.getByText('不包含颐和园、三维文化热点', { exact: false })).toBeVisible()
  await expect(page.locator('.landmark-card, .cultural-guide-panel, .journal-shell')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '画质：标准' })).toBeVisible()
}

async function paperReady(page: Page, city = 'beijing') {
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect.poll(() => page.evaluate((id) => window.__craftTravel?.ready && window.__craftTravel?.cityId === id, city)).toBe(true)
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
  await expect(page.locator('.sandbox-product-shell')).toHaveCount(0)
}

async function deskReady(page: Page) {
  await expect(page.locator('.travel-desk-shell')).toBeVisible()
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('#scene-root canvas')).toHaveCount(0)
}

test('default paths stay paper and sandbox is loaded only after explicit opt-in', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/?city=beijing')
  await paperReady(page)
  expect(requests.some((url) => /\/src\/sandbox\/|\/assets\/landscape\/|\.glb(?:\?|$)/.test(url))).toBe(false)
  await page.getByRole('button', { name: '北京沙盘体验（试验）' }).click()
  await sandboxReady(page)
  expect(requests.some((url) => /\/src\/sandbox\/landscape\/sceneModule\.ts/.test(url))).toBe(true)
  expect(requests.filter((url) => /\.glb(?:\?|$)/.test(url)).length).toBeGreaterThan(0)
  await page.getByRole('button', { name: '返回纸艺北京' }).click()
  await paperReady(page)
  await expect(page).toHaveURL(/\?city=beijing$/)
  await page.goto('/?city=guangzhou')
  await paperReady(page, 'guangzhou')
  await page.goto('/?view=desk')
  await deskReady(page)
  expect(requests.some((url) => /\/src\/sandbox\/landscape\/sceneModule\.ts/.test(url))).toBe(true)
})

test('direct link, refresh, history and five repeated switches preserve one owner', async ({ page }) => {
  test.setTimeout(180_000)
  await page.goto('/?city=beijing&runtime=sandbox#journey')
  await sandboxReady(page)
  await expect(page).toHaveURL(/runtime=sandbox#journey$/)
  await page.reload()
  await sandboxReady(page)
  for (let i = 0; i < 5; i++) {
    await page.getByRole('button', { name: '返回纸艺北京' }).click()
    await paperReady(page)
    await page.getByRole('button', { name: '北京沙盘体验（试验）' }).click()
    await sandboxReady(page)
    const current = await state(page)
    expect(current).toMatchObject({ canvasCount: 1, observerCount: 1, rafActive: true, interactionState: 'ACTIVE' })
  }
  await page.goBack()
  await paperReady(page)
  await page.goForward()
  await sandboxReady(page)
  await page.getByRole('button', { name: '旅行目的地' }).click()
  await deskReady(page)
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '广州' }) }).getByRole('button', { name: '进入城市' }).click()
  await paperReady(page, 'guangzhou')
  await page.getByRole('button', { name: '旅行目的地' }).click()
  await deskReady(page)
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京' }) }).getByRole('button', { name: '进入城市' }).click()
  await paperReady(page)
})

test('unsupported variants normalize to existing product scenes', async ({ page }) => {
  await page.goto('/?city=guangzhou&runtime=sandbox')
  await paperReady(page, 'guangzhou')
  await expect(page).toHaveURL(/\?city=guangzhou$/)
  await page.goto('/?city=beijing&runtime=unknown')
  await paperReady(page)
  await expect(page).toHaveURL(/\?city=beijing$/)
  await page.goto('/?view=desk&runtime=sandbox')
  await deskReady(page)
  await expect(page).toHaveURL(/\?view=desk$/)
})

test('sandbox navigation leaves progress and journal bytes unchanged and accepts real exploration input', async ({ page, context }) => {
  await context.addInitScript(() => localStorage.setItem('crafttravel:progress', JSON.stringify({ version: 1, landmarks: { 'temple-of-heaven': { discovered: true } }, journeys: {}, encounters: {} })))
  await page.goto('/?view=desk')
  await deskReady(page)
  await page.evaluate(async () => {
    const { createLocalJournalRepository } = await new Function('return import("/src/journal/index.ts")')() as typeof import('../../src/journal')
    const repository = createLocalJournalRepository()
    const entry = await repository.createEntry({ cityId: 'beijing', title: '沙盘前的纪念', note: '保留原样' })
    if (!entry.ok) throw Error(entry.message)
    const photo = await (await fetch('/tests/fixtures/journal-photo.png')).blob()
    const added = await repository.addPhoto(entry.value.id, photo)
    if (!added.ok) throw Error(added.message)
  })
  const before = await page.evaluate(async () => {
    const { createLocalJournalRepository } = await new Function('return import("/src/journal/index.ts")')() as typeof import('../../src/journal')
    const { snapshotEvidence } = await new Function('return import("/src/journal/backup/model.ts")')() as typeof import('../../src/journal/backup/model')
    const result = await createLocalJournalRepository().readBackupSnapshot()
    if (!result.ok) throw Error(result.message)
    return { local: Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])), journal: await snapshotEvidence(result.value) }
  })
  await page.locator('.city-ticket').filter({ has: page.getByRole('heading', { name: '北京' }) }).getByRole('button', { name: '北京沙盘体验（试验）' }).click()
  await sandboxReady(page)
  const start = await state(page)
  await page.getByRole('button', { name: '画质：标准' }).click()
  await expect(page.getByRole('button', { name: '画质：高' })).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(async () => (await state(page))?.quality).toBe('high')
  await page.keyboard.down('KeyW')
  await expect.poll(async () => (await state(page))?.lastInput).toBe('keyboard')
  await expect.poll(async () => Math.hypot((await state(page))!.player.x - start!.player.x, (await state(page))!.player.z - start!.player.z)).toBeGreaterThan(0.3)
  await page.keyboard.up('KeyW')
  await page.mouse.click(740, 590)
  await expect.poll(async () => ['click', 'blocked-obstacle', 'blocked-water', 'blocked-boundary'].includes((await state(page))?.lastInput ?? '')).toBe(true)
  const after = await page.evaluate(async () => {
    const { createLocalJournalRepository } = await new Function('return import("/src/journal/index.ts")')() as typeof import('../../src/journal')
    const { snapshotEvidence } = await new Function('return import("/src/journal/backup/model.ts")')() as typeof import('../../src/journal/backup/model')
    const result = await createLocalJournalRepository().readBackupSnapshot()
    if (!result.ok) throw Error(result.message)
    return { local: Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])), journal: await snapshotEvidence(result.value) }
  })
  expect(after).toEqual(before)
})

test('formal sandbox entry traverses real path clicks onto the bridge', async ({ page }) => {
  test.setTimeout(120_000)
  await page.goto('/?city=beijing&runtime=sandbox')
  await sandboxReady(page)
  for (const [x, z] of [[4.2, 23.2], [6.5, 19.2], [8.9, 15.4], [5.7, 15.15], [2, 14.9], [-1.75, 14.8], [-5, 14.8]] as const) {
    await clickPathPoint(page, x, z)
  }
  const bridge = (await state(page))!
  expect(bridge.player.surface).toBe('bridge')
  expect(bridge.player.onSurface).toBe(true)
  expect(bridge.player.y).toBeCloseTo(bridgeHeight(bridge.player.x), 5)
  expect(bridge.render.drawCalls).toBeLessThanOrEqual(250)
  expect(bridge.render.triangles).toBeLessThanOrEqual(200_000)
})

test('broken GLB rolls back to paper and direct sandbox link also recovers', async ({ page }) => {
  let failures = 0
  await page.route('**/*.glb*', async (route) => {
    if (failures++ === 0) await route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: 'invalid GLB' })
    else await route.continue()
  })
  await page.goto('/?city=beijing')
  await paperReady(page)
  await page.getByRole('button', { name: '北京沙盘体验（试验）' }).click()
  await paperReady(page)
  await expect(page).toHaveURL(/\?city=beijing$/)
  await expect(page.getByRole('alert')).toContainText('场景切换失败')
  expect(failures).toBeGreaterThan(0)
  await page.goto('/?city=beijing&runtime=sandbox')
  await sandboxReady(page)
})

test('failed initial sandbox deep link restores paper Beijing once', async ({ page }) => {
  let failed = false
  await page.route('**/*.glb*', async (route) => {
    if (!failed) {
      failed = true
      await route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: 'invalid GLB' })
    } else await route.continue()
  })
  await page.goto('/?city=beijing&runtime=sandbox#kept')
  await paperReady(page)
  expect(failed).toBe(true)
  await expect(page).toHaveURL(/\?city=beijing#kept$/)
  await expect(page.getByRole('alert')).toContainText('北京沙盘加载失败')
})

test('sandbox module rejection keeps the paper URL and canvas', async ({ page }) => {
  let rejected = false
  await page.route('**/src/sandbox/landscape/sceneModule.ts*', async (route) => {
    rejected = true
    await route.abort('failed')
  })
  await page.goto('/?city=beijing#kept')
  await paperReady(page)
  await page.getByRole('button', { name: '北京沙盘体验（试验）' }).click()
  await paperReady(page)
  expect(rejected).toBe(true)
  await expect(page).toHaveURL(/\?city=beijing#kept$/)
  await expect(page.getByRole('alert')).toContainText('场景切换失败')
})

test('failed direct link and failed paper recovery show safe zero-canvas controls', async ({ page }) => {
  let glbFailed = false
  let paperFailed = false
  await page.route('**/*.glb*', async (route) => {
    if (!glbFailed) {
      glbFailed = true
      await route.fulfill({ status: 200, contentType: 'model/gltf-binary', body: 'invalid GLB' })
    } else await route.continue()
  })
  await page.route('**/src/papercraft/scene.js*', async (route) => {
    paperFailed = true
    await route.abort('failed')
  })
  await page.goto('/?city=beijing&runtime=sandbox')
  await expect(page.getByRole('heading', { name: '场景暂时无法打开' })).toBeVisible()
  await expect(page.locator('#scene-root canvas')).toHaveCount(0)
  expect(glbFailed && paperFailed).toBe(true)
  await expect(page).toHaveURL(/\?view=desk$/)
  await page.getByRole('button', { name: '返回旅行目的地' }).click()
  await deskReady(page)
})

test('slow sandbox request superseded by history cannot commit late', async ({ page }) => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => { release = resolve })
  let held = false
  let delayedRequest: import('@playwright/test').Request | undefined
  await page.route('**/*.glb*', async (route) => {
    if (!held) {
      held = true
      delayedRequest = route.request()
      await gate
    }
    await route.continue()
  })
  await page.goto('/?city=beijing')
  await paperReady(page)
  await page.getByRole('button', { name: '北京沙盘体验（试验）' }).click()
  await expect.poll(() => held).toBe(true)
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'true')
  await page.evaluate(() => { window.history.pushState(null, '', '?view=desk'); window.dispatchEvent(new PopStateEvent('popstate')) })
  const terminal = Promise.race([
    page.waitForEvent('requestfinished', { predicate: (request) => request === delayedRequest }).then(() => 'finished'),
    page.waitForEvent('requestfailed', { predicate: (request) => request === delayedRequest }).then(() => 'failed'),
  ])
  release()
  expect(['finished', 'failed']).toContain(await terminal)
  await deskReady(page)
  await expect(page).toHaveURL(/\?view=desk$/)
  await expect(page.locator('.sandbox-product-shell')).toHaveCount(0)
})

test('open paper landmark reader is disposed before history enters sandbox', async ({ page, context }) => {
  await seedProgress(context, ['temple-of-heaven'])
  await page.goto('/?city=beijing')
  await paperReady(page)
  await page.evaluate(() => {
    const debug = window.__craftTravel as unknown as { goToLandmark(id: string): boolean }
    debug.goToLandmark('temple-of-heaven')
    ;(window.__papercraft as { step(seconds: number): number }).step(30)
  })
  await clickTempleModel(page)
  await page.getByRole('button', { name: '翻开文化手册' }).click()
  await expect(page.locator('.cultural-guide-dialog')).toBeVisible()
  await page.evaluate(() => { window.history.pushState(null, '', '?city=beijing&runtime=sandbox'); window.dispatchEvent(new PopStateEvent('popstate')) })
  await sandboxReady(page)
  await expect(page.locator('.cultural-guide-dialog, .landmark-card')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.__craftTravel === undefined)).toBe(true)
  await page.keyboard.down('KeyW')
  await expect.poll(async () => (await state(page))?.lastInput).toBe('keyboard')
  await page.keyboard.up('KeyW')
})
