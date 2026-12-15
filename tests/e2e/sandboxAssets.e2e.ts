import { writeFile } from 'node:fs/promises'
import fs from 'node:fs'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { test, expect } from './helpers/runtime'
import type { AssetReviewSnapshot } from '../../src/sandbox/asset-review/createReview'

const GROUP_NAMES = ['base', 'hall', 'roofLower', 'roofMiddle', 'roofUpper', 'finial']
const manifest = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/sandbox/assets/asset-manifest.json'), 'utf8')) as {
  assets: { id: string }[]
}

async function readState(page: Page): Promise<AssetReviewSnapshot> {
  const raw = await page.locator('[data-asset-review-app]').getAttribute('data-asset-review-state')
  if (!raw) throw new Error('Asset review state is unavailable')
  return JSON.parse(raw) as AssetReviewSnapshot
}

async function openAssets(page: Page, query = '') {
  await page.goto(`/sandbox-assets-preview.html${query}`)
  await page.waitForFunction(() => {
    const raw = document.querySelector('[data-asset-review-app]')?.getAttribute('data-asset-review-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 2 && value.render.drawCalls > 0
  }, null, { timeout: 30_000 })
}

async function storageSnapshot(page: Page) {
  return page.evaluate(async () => ({
    local: Object.fromEntries(Object.keys(localStorage).sort().map((key) => [key, localStorage.getItem(key)])),
    databases: (await indexedDB.databases()).map((entry) => entry.name).filter(Boolean).sort(),
  }))
}

test('real GLTFLoader viewer displays every local asset with interactive multi-angle and responsive evidence', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openAssets(page)
  const initial = await readState(page)
  const pageErrors: string[] = []
  page.on('pageerror', (error) => pageErrors.push(error.message))
  expect(initial.status).toBe('mounted')
  expect(initial.mode).toBe('board')
  expect(initial.loadedAssets).toBe(13)
  expect(initial.totalAssets).toBe(13)
  expect(initial.assets.map((asset) => asset.id)).toEqual(manifest.assets.map((asset) => asset.id))
  expect(initial.assets.every((asset) => asset.loaded && asset.triangles > 0)).toBe(true)
  expect(initial.templeGroups).toEqual(GROUP_NAMES)
  expect(initial.canvasCount).toBe(1)
  expect(initial.observerCount).toBe(1)
  expect(initial.listenerCount).toBe(6)
  expect(initial.loadMs).toBeGreaterThan(0)
  expect(initial.ownedResources.geometries).toBeGreaterThanOrEqual(48)
  expect(initial.ownedResources.materials).toBeGreaterThanOrEqual(35)
  expect(initial.ownedResources.textures).toBeGreaterThanOrEqual(25)
  expect(initial.render.drawCalls).toBeLessThanOrEqual(250)
  expect(initial.render.pixelRatio).toBe(1)
  await page.screenshot({ path: info.outputPath('board-overview-1440.png') })

  await page.getByRole('button', { name: '祈年殿地标', exact: true }).click()
  await expect.poll(async () => (await readState(page)).mode).toBe('temple')
  const templeInitial = await readState(page)
  await page.screenshot({ path: info.outputPath('browser-overview.png') })

  await page.mouse.move(760, 440)
  await page.mouse.wheel(0, -500)
  await expect.poll(async () => (await readState(page)).camera.viewSize).toBeLessThan(13)
  const close = await readState(page)
  await page.screenshot({ path: info.outputPath('browser-close.png') })

  await page.getByRole('button', { name: '回到默认视角', exact: true }).click()
  await expect.poll(async () => (await readState(page)).camera.viewSize).toBeCloseTo(18.4, 1)
  await page.mouse.move(990, 440)
  await page.mouse.down()
  await page.mouse.move(650, 440, { steps: 16 })
  await page.mouse.up()
  await expect.poll(async () => (await readState(page)).camera.yawDeg).toBeGreaterThan(70)
  const side = await readState(page)
  await page.screenshot({ path: info.outputPath('browser-side.png') })

  await page.mouse.move(900, 440)
  await page.mouse.down()
  await page.mouse.move(650, 440, { steps: 12 })
  await page.mouse.up()
  await expect.poll(async () => (await readState(page)).camera.yawDeg).toBeGreaterThan(140)
  const back = await readState(page)
  await page.screenshot({ path: info.outputPath('browser-back.png') })

  await page.getByRole('button', { name: '环境资产', exact: true }).click()
  await expect.poll(async () => (await readState(page)).mode).toBe('environment')
  await page.waitForTimeout(200)
  const environment = await readState(page)
  await page.screenshot({ path: info.outputPath('environment-overview-1440.png') })

  await page.getByRole('button', { name: '同尺度组合', exact: true }).click()
  await page.setViewportSize({ width: 1024, height: 768 })
  await expect.poll(async () => (await readState(page)).render.canvasCssWidth).toBe(1024)
  const small = await readState(page)
  await page.screenshot({ path: info.outputPath('board-overview-1024.png') })

  const renderer = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl')
    const extension = context?.getExtension('WEBGL_debug_renderer_info')
    const value = {
      vendor: context && extension ? context.getParameter(extension.UNMASKED_VENDOR_WEBGL) : null,
      renderer: context && extension ? context.getParameter(extension.UNMASKED_RENDERER_WEBGL) : null,
      userAgent: navigator.userAgent,
    }
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return value
  })
  expect(pageErrors).toEqual([])
  expect(small.canvasCount).toBe(1)
  expect(small.render.pixelRatio).toBe(1)
  await writeFile(
    info.outputPath('asset-viewer.json'),
    JSON.stringify({ initial, templeInitial, close, side, back, environment, small, renderer }, null, 2),
  )
})

test.describe('DPR2 asset-view CSS geometry', () => {
  test.use({ deviceScaleFactor: 2, hasTouch: true })

  test('backing store, pixel ratio and screenshot remain aligned at 1024×768', async ({ page }, info) => {
    await page.setViewportSize({ width: 1024, height: 768 })
    await openAssets(page)
    const state = await readState(page)
    expect(state.render.pixelRatio).toBe(2)
    expect(state.render.canvasCssWidth).toBe(1024)
    expect(state.render.canvasCssHeight).toBe(768)
    expect(state.render.canvasWidth).toBe(2048)
    expect(state.render.canvasHeight).toBe(1536)
    await page.screenshot({ path: info.outputPath('board-overview-dpr2.png') })
    await writeFile(info.outputPath('dpr2.json'), JSON.stringify(state, null, 2))
  })
})

test('unmount and remount release each owned geometry/material/texture once and restore equal counts', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openAssets(page)
  const storage = await storageSnapshot(page)
  const initial = await readState(page)
  expect(initial.ownedResources).toEqual({ geometries: 48, materials: 35, textures: 25 })

  await page.getByRole('button', { name: '卸载查看器', exact: true }).click()
  await expect.poll(async () => (await readState(page)).status).toBe('disposed')
  const disposed = await readState(page)
  expect(disposed.canvasCount).toBe(0)
  expect(disposed.rafActive).toBe(false)
  expect(disposed.ownedResources).toEqual({ geometries: 0, materials: 0, textures: 0 })
  expect(await page.locator('#asset-review-root canvas').count()).toBe(0)

  await page.getByRole('button', { name: '重新挂载', exact: true }).click()
  await page.waitForFunction(() => {
    const raw = document.querySelector('[data-asset-review-app]')?.getAttribute('data-asset-review-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 2 && value.render.drawCalls > 0
  })
  const remounted = await readState(page)
  expect(remounted.canvasCount).toBe(1)
  expect(remounted.ownedResources).toEqual(initial.ownedResources)
  expect(remounted.render.drawCalls).toBe(initial.render.drawCalls)
  expect(remounted.render.triangles).toBe(initial.render.triangles)
  expect(remounted.render.geometries).toBe(initial.render.geometries)
  expect(remounted.render.textures).toBe(initial.render.textures)
  expect(await storageSnapshot(page)).toEqual(storage)
  await writeFile(info.outputPath('lifecycle.json'), JSON.stringify({ initial, disposed, remounted, storage }, null, 2))
})

test('missing GLBs show a visible alert and a disposed view rejects late asynchronous resources', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/sandbox-assets-preview.html?delayMs=700')
  await expect(page.getByRole('button', { name: '卸载查看器', exact: true })).toBeEnabled()
  await page.getByRole('button', { name: '卸载查看器', exact: true }).click()
  await expect.poll(async () => (await readState(page)).status).toBe('disposed')
  await page.waitForTimeout(900)
  const late = await readState(page)
  expect(late.status).toBe('disposed')
  expect(late.canvasCount).toBe(0)
  expect(late.loadedAssets).toBe(0)
  expect(late.ownedResources.textures).toBe(0)

  await page.goto('/sandbox-assets-preview.html?failAssetId=temple-of-heaven')
  await page.waitForFunction(() => {
    const raw = document.querySelector('[data-asset-review-app]')?.getAttribute('data-asset-review-state')
    return raw ? JSON.parse(raw).status === 'error' : false
  })
  const failed = await readState(page)
  await expect(page.getByRole('alert')).toContainText('加载失败')
  await expect(page.getByRole('button', { name: '重新挂载', exact: true })).toBeEnabled()
  expect(failed.status).toBe('error')
  expect(failed.error).not.toBeNull()
  expect(failed.canvasCount).toBe(0)
  expect(failed.loadedAssets).toBe(0)
  expect(failed.ownedResources).toEqual({ geometries: 0, materials: 0, textures: 0 })
  await writeFile(info.outputPath('failure-late.json'), JSON.stringify({ late, failed }, null, 2))
})
