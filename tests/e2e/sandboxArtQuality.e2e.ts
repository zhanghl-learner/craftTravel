import { writeFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import { test, expect } from './helpers/runtime'
import type { SandboxSnapshot } from '../../src/sandbox/scene/createPrototype'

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
    return value?.status === 'mounted' && value.frameCount >= 4
  })
}

test('refined sandbox keeps art budgets, three vegetation silhouettes and complete multi-angle composition', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openSandbox(page)
  const state = await readState(page)
  expect(state.art.treeKinds).toEqual(['broadleaf', 'ornamental', 'pine'])
  expect(state.art.ornamental).toBe(12)
  expect(state.art.flowers).toBeGreaterThanOrEqual(30)
  expect(state.art.grassTufts).toBeGreaterThanOrEqual(40)
  expect(state.render.textures).toBeGreaterThanOrEqual(8)
  expect(state.render.drawCalls).toBeLessThanOrEqual(200)
  expect(state.render.triangles).toBeLessThanOrEqual(150_000)
  expect(state.render.pixelRatio).toBeLessThanOrEqual(2)
  expect(state.render.shadowMapSize).toBe(2048)
  await page.screenshot({ path: info.outputPath('after-overview-1440.png') })

  await page.mouse.move(1180, 430)
  await page.mouse.down()
  await page.mouse.move(280, 430, { steps: 18 })
  await page.mouse.up()
  await expect.poll(async () => (await readState(page)).lastInput).toBe('drag')
  const back = await readState(page)
  expect(back.camera.yawDeg).not.toBe(state.camera.yawDeg)
  await page.screenshot({ path: info.outputPath('after-back-1440.png') })

  await page.mouse.move(760, 440)
  await page.mouse.wheel(0, -1100)
  await page.waitForTimeout(180)
  await page.screenshot({ path: info.outputPath('after-back-close-1440.png') })

  await page.getByRole('button', { name: '回到默认视角', exact: true }).click()
  await page.mouse.move(760, 460)
  await page.mouse.down()
  await page.mouse.move(760, 410, { steps: 8 })
  await page.mouse.up()
  await page.mouse.wheel(0, -1600)
  await page.waitForTimeout(180)
  const detail = await readState(page)
  expect(detail.camera.pitchDeg).toBeLessThanOrEqual(46)
  await page.screenshot({ path: info.outputPath('after-character-detail-1440.png') })
  await writeFile(info.outputPath('art-quality.json'), JSON.stringify({ state, back, detail }, null, 2))
})

test('unmount and remount release and recreate texture/geometry resources without accumulation', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openSandbox(page)
  const initial = await readState(page)
  expect(initial.render.textures).toBeGreaterThanOrEqual(8)
  expect(initial.render.geometries).toBeGreaterThan(100)

  await page.getByRole('button', { name: '卸载样板', exact: true }).click()
  await expect.poll(async () => (await readState(page)).status).toBe('disposed')
  expect(await page.locator('#sandbox-root canvas').count()).toBe(0)

  await page.getByRole('button', { name: '重新挂载', exact: true }).click()
  await page.waitForFunction(() => {
    const raw = document.querySelector('#sandbox-app')?.getAttribute('data-sandbox-state')
    const value = raw ? JSON.parse(raw) : null
    return value?.status === 'mounted' && value.frameCount >= 4
  })
  const remounted = await readState(page)
  expect(remounted.canvasCount).toBe(1)
  expect(remounted.render.textures).toBe(initial.render.textures)
  expect(remounted.render.geometries).toBe(initial.render.geometries)
  expect(remounted.render.drawCalls).toBeLessThanOrEqual(initial.render.drawCalls + 1)
  expect(remounted.render.triangles).toBeLessThanOrEqual(initial.render.triangles + 2)
  await writeFile(info.outputPath('resource-lifecycle.json'), JSON.stringify({ initial: initial.render, remounted: remounted.render }, null, 2))
})
