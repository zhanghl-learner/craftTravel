import { expect, test } from '@playwright/test'

const preview = '/p23-rock-v1-preview.html'
const read = async (page: import('@playwright/test').Page) => page.locator('.rock-preview').evaluate(element => ({
  stats: JSON.parse(element.dataset.p23RockStats || '{}'),
  buckets: JSON.parse(element.dataset.p23RockBuckets || '[]') as { name: string; count: number }[],
  assignments: JSON.parse(element.dataset.p23RockAssignments || '[]') as { index: number; key: string; x: number; z: number; scale: number }[],
}))

test('paper rock: all kinds and forced LODs load one shared asset set', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${preview}?kind=all&lod=0`)
  const shell = page.locator('.rock-preview')
  await expect(shell).toHaveAttribute('data-p23-rock-state', 'ready')
  await expect(shell.locator('canvas')).toHaveCount(1)
  const initial = await read(page)
  expect(initial.assignments).toHaveLength(7)
  expect(initial.stats.sourceGeometries).toBe(21)
  expect(initial.stats.rockTextureCount).toBe(1)
  for (const level of [1, 2, 0]) {
    await page.locator(`button[data-group="lod"][data-value="${level}"]`).click()
    await expect(shell).toHaveAttribute('data-p23-rock-lod', String(level))
    expect((await read(page)).assignments.every(item => item.key.endsWith(`LOD${level}`))).toBe(true)
  }
  for (const kind of ['rockA', 'rockB', 'rockC', 'cliffA', 'cliffB', 'ridgeA', 'ridgeB']) {
    await page.locator(`button[data-group="kind"][data-value="${kind}"]`).click()
    expect((await read(page)).assignments).toHaveLength(1)
  }
  expect(errors).toEqual([])
})

test('paper rock: Auto LOD changes with zoom and 70 instances retain stable positions', async ({ page }) => {
  await page.goto(`${preview}?mode=stress&lod=auto`)
  await expect(page.locator('.rock-preview')).toHaveAttribute('data-p23-rock-state', 'ready')
  const initial = await read(page)
  await page.locator('canvas').hover()
  await page.mouse.wheel(0, -1300)
  await expect.poll(async () => (await read(page)).stats.zoom).toBeGreaterThan(initial.stats.zoom * 1.5)
  const near = await read(page)
  await page.mouse.wheel(0, 3500)
  await expect.poll(async () => (await read(page)).stats.zoom).toBeLessThan(initial.stats.zoom * .6)
  const far = await read(page)
  for (const frame of [initial, near, far]) {
    expect(frame.assignments).toHaveLength(70)
    expect(new Set(frame.assignments.map(item => item.index)).size).toBe(70)
    expect(frame.buckets.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(70)
    expect(frame.stats.maxDraws).toBeLessThanOrEqual(100)
    expect(frame.stats.maxTriangles).toBeLessThanOrEqual(200_000)
  }
  const positions = (frame: typeof initial) => frame.assignments.map(({ index, x, z, scale }) => [index, x, z, scale])
  expect(positions(near)).toEqual(positions(initial))
  expect(positions(far)).toEqual(positions(initial))
  expect(far.buckets).not.toEqual(near.buckets)
})

test('paper rock: mixed and Temple scenes keep 170 distinct instances', async ({ page }) => {
  await page.goto(`${preview}?mode=mixed&lod=auto`)
  const shell = page.locator('.rock-preview')
  await expect(shell).toHaveAttribute('data-p23-rock-state', 'ready')
  for (const mode of ['mixed', 'temple', 'mixed']) {
    await page.locator(`button[data-group="mode"][data-value="${mode}"]`).click()
    await expect(shell).toHaveAttribute('data-p23-rock-state', 'ready')
    const frame = await read(page)
    expect(frame.assignments).toHaveLength(170)
    expect(new Set(frame.assignments.map(item => item.index)).size).toBe(170)
    expect(frame.buckets.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(170)
  }
})

test('paper rock: ten mount/dispose cycles, late load and 404 clean up', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${preview}?manual`)
  const result = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/rockV1/preview.ts'
    const { mountRockV1 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const counts: number[] = []
    for (let index = 0; index < 10; index++) {
      const instance = mountRockV1(host)
      await new Promise<void>((resolve, reject) => {
        const until = performance.now() + 15000
        const poll = () => {
          const state = host.querySelector<HTMLElement>('.rock-preview')?.dataset.p23RockState
          if (state === 'ready') resolve()
          else if (state === 'error' || performance.now() > until) reject(new Error(String(state)))
          else requestAnimationFrame(poll)
        }
        poll()
      })
      counts.push(host.querySelectorAll('canvas').length)
      instance.dispose(); instance.dispose()
      counts.push(host.querySelectorAll('canvas').length)
    }
    const late = mountRockV1(host)
    late.dispose(); late.dispose()
    await new Promise(resolve => setTimeout(resolve, 100))
    return { counts, final: host.querySelectorAll('canvas').length }
  })
  expect(result.counts).toEqual(Array.from({ length: 10 }, () => [1, 0]).flat())
  expect(result.final).toBe(0)
  await page.route('**/rock_v1.glb', route => route.fulfill({ status: 404, body: 'missing' }))
  const failed = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/rockV1/preview.ts'
    const { mountRockV1 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const instance = mountRockV1(host)
    await new Promise<void>((resolve, reject) => {
      const until = performance.now() + 15000
      const poll = () => {
        const state = host.querySelector<HTMLElement>('.rock-preview')?.dataset.p23RockState
        if (state === 'error') resolve()
        else if (performance.now() > until) reject(new Error(String(state)))
        else requestAnimationFrame(poll)
      }
      poll()
    })
    instance.dispose()
    return host.querySelectorAll('canvas').length
  })
  expect(failed).toBe(0)
  expect(errors).toEqual([])
})
