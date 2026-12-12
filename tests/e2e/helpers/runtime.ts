import { expect, test as base, type BrowserContext, type Page } from '@playwright/test'
import type { Camera, Object3D, Vector3 } from 'three'

type RevealState = 'RESTING' | 'REVEALING' | 'REVEALED'
type LandmarkId = 'temple-of-heaven' | 'summer-palace'

interface BeijingDebug {
  ready: boolean
  sceneMode: 'CITY_LOCAL'
  cityId: string
  sceneInstanceId: string
  getLandmarkState(id: LandmarkId): { revealState: RevealState }
  goToLandmark(id: LandmarkId): boolean
  temple: { tierHandles: { group: Object3D }[] }
  summer: { handles: { group: Object3D }[] }
  landmarkDistances: Record<LandmarkId, number>
}

interface PapercraftDebug {
  step(seconds: number): number
  camera: Camera
}

interface BrowserDebugWindow extends Window {
  __craftTravel?: BeijingDebug
  __papercraft?: PapercraftDebug
}

const errorsByPage = new WeakMap<Page, string[]>()

export const test = base
test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  errorsByPage.set(page, errors)
  page.on('pageerror', (error) => errors.push(`pageerror: ${error.stack ?? error.message}`))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`console.error: ${message.text()}`)
  })
  await page.addInitScript(() => {
    window.addEventListener('unhandledrejection', (event) => {
      console.error('unhandledrejection:', event.reason)
    })
  })
})

test.afterEach(async ({ page }, testInfo) => {
  const errors = errorsByPage.get(page) ?? []
  if (testInfo.status !== testInfo.expectedStatus || errors.length) {
    const state = await page.evaluate(() => ({
      url: location.href,
      sceneMode: window.__craftTravel?.sceneMode ?? null,
      cityId: window.__craftTravel?.cityId ?? null,
      canvasCount: document.querySelectorAll('#scene-root canvas').length,
      busy: document.querySelector('.app-runtime')?.getAttribute('aria-busy') ?? null,
    })).catch(() => ({ url: page.url(), sceneMode: null, cityId: null, canvasCount: -1, busy: null }))
    await testInfo.attach('runtime-diagnostics.json', {
      body: Buffer.from(JSON.stringify({ test: testInfo.title, viewport: page.viewportSize(), ...state, failures: testInfo.errors.map((error) => error.message), errors }, null, 2)),
      contentType: 'application/json',
    })
  }
  expect(errors, 'browser pageerror, console.error and unhandled rejection').toEqual([])
})

export { expect }

export async function seedProgress(context: BrowserContext, ids: readonly string[] = []): Promise<void> {
  const landmarks = Object.fromEntries(ids.map((id) => [id, { discovered: true }]))
  const value = JSON.stringify({ version: 1, landmarks, journeys: {}, encounters: {} })
  await context.addInitScript((serialized) => {
    if (localStorage.getItem('crafttravel:progress') === null) localStorage.setItem('crafttravel:progress', serialized)
  }, value)
}

export async function waitForCity(page: Page, cityId: string): Promise<void> {
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect.poll(() => page.evaluate((expected) => {
    const debug = window.__craftTravel
    return debug?.ready && debug.sceneMode === 'CITY_LOCAL' && debug.cityId === expected
  }, cityId)).toBe(true)
  await expect(page.locator('#scene-root canvas')).toHaveCount(1)
}

export async function waitForDesk(page: Page): Promise<void> {
  await expect(page.locator('.travel-desk-shell')).toBeVisible()
  await expect(page.locator('.app-runtime')).toHaveAttribute('aria-busy', 'false')
  await expect(page.locator('.ticket-enter').first()).toBeEnabled()
  await expect(page.locator('#scene-root canvas')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.__craftTravel === undefined)).toBe(true)
}

export async function revealState(page: Page, id: LandmarkId): Promise<RevealState | null> {
  return page.evaluate((landmarkId) =>
    (window as BrowserDebugWindow).__craftTravel?.getLandmarkState(landmarkId)?.revealState ?? null, id)
}

export async function triggerLandmark(page: Page, id: LandmarkId): Promise<void> {
  const started = await page.evaluate((landmarkId) =>
    (window as BrowserDebugWindow).__craftTravel?.goToLandmark(landmarkId), id)
  expect(started).toBe(true)
  for (let i = 0; i < 140; i++) {
    const phase = await revealState(page, id)
    if (phase === 'REVEALING') return
    await page.evaluate(() => (window as BrowserDebugWindow).__papercraft?.step(0.2))
  }
  throw new Error(`${id} did not enter REVEALING; last state=${await revealState(page, id)}`)
}

export async function completeLandmark(page: Page, id: LandmarkId): Promise<void> {
  await page.evaluate(() => (window as BrowserDebugWindow).__papercraft?.step(5.2))
  await expect.poll(() => revealState(page, id)).toBe('REVEALED')
  await expect.poll(() => readProgress(page).then((progress) => progress.landmarks[id]?.discovered)).toBe(true)
}

export async function readProgress(page: Page): Promise<{
  version: number
  landmarks: Record<string, { discovered: boolean }>
  journeys: Record<string, unknown>
  encounters: Record<string, unknown>
}> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('crafttravel:progress') ?? 'null'))
}

export async function projectedLandmarkPoint(page: Page, id: LandmarkId): Promise<{ x: number; y: number; distance: number }> {
  return page.evaluate((landmarkId) => {
    const win = window as BrowserDebugWindow
    const debug = win.__craftTravel
    const camera = win.__papercraft?.camera
    if (!debug || !camera) throw new Error('Scene projection debug handle unavailable')
    const group = landmarkId === 'temple-of-heaven' ? debug.temple.tierHandles[1].group : debug.summer.handles[5].group
    const point: Vector3 = group.getWorldPosition(group.position.clone())
    point.y += landmarkId === 'temple-of-heaven' ? 2 : 0.8
    point.project(camera)
    const rect = document.querySelector('#scene-root canvas')?.getBoundingClientRect()
    if (!rect) throw new Error('Scene canvas unavailable')
    return {
      x: rect.left + (point.x + 1) * rect.width / 2,
      y: rect.top + (1 - point.y) * rect.height / 2,
      distance: debug.landmarkDistances[landmarkId],
    }
  }, id)
}

export async function clickLandmarkModel(page: Page, id: LandmarkId): Promise<void> {
  const point = await projectedLandmarkPoint(page, id)
  try {
    await page.mouse.click(point.x, point.y)
    await expect(page.getByRole('dialog', { name: id === 'temple-of-heaven' ? '祈年殿' : '颐和园' })).toBeVisible()
  } catch (error) {
    throw new Error(`Real pointer hit failed for ${id} at ${JSON.stringify(point)}; URL=${page.url()}; phase=${await revealState(page, id)}; ${String(error)}`)
  }
}
