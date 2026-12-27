import { expect, test } from '@playwright/test'

const preview = '/p23-vegetation-v1-1-preview.html'

test('P23 V1.1 vegetation: camera zoom changes real Auto buckets without moving plants', async ({ page }) => {
  await page.goto(`${preview}?mode=stress&lod=auto`)
  const shell = page.locator('.vegetation-preview')
  await expect(shell).toHaveAttribute('data-p23-veg-state', 'ready')
  const read = () => shell.evaluate(element => ({
    stats: JSON.parse(element.dataset.p23VegStats || '{}'),
    buckets: JSON.parse(element.dataset.p23VegBuckets || '[]') as { name: string; count: number }[],
    assignments: JSON.parse(element.dataset.p23VegAssignments || '[]') as { index: number; key: string; x: number; z: number; scale: number }[],
  }))
  const initial = await read()
  await page.locator('canvas').hover()
  await page.mouse.wheel(0, -900)
  await expect.poll(async () => (await read()).stats.zoom).toBeGreaterThan(initial.stats.zoom * 1.4)
  const near = await read()
  await page.mouse.wheel(0, 3000)
  await expect.poll(async () => (await read()).stats.zoom).toBeLessThan(initial.stats.zoom * .6)
  const far = await read()
  for (const frame of [initial, near, far]) {
    expect(frame.assignments).toHaveLength(100)
    expect(new Set(frame.assignments.map(plant => plant.index)).size).toBe(100)
    expect(frame.buckets.reduce((sum, bucket) => sum + bucket.count, 0)).toBe(100)
    expect(frame.stats.maxDraws).toBeLessThanOrEqual(100)
    expect(frame.stats.maxTriangles).toBeLessThanOrEqual(200_000)
  }
  const positions = (frame: typeof initial) => frame.assignments.map(({ index, x, z, scale }) => [index, x, z, scale])
  expect(positions(near)).toEqual(positions(initial))
  expect(positions(far)).toEqual(positions(initial))
  expect(near.buckets).not.toEqual(initial.buckets)
  expect(far.buckets).not.toEqual(initial.buckets)
})

test('P23 V1.1 vegetation: 100 plants use grouped instances and stable LOD switching', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${preview}?mode=stress&lod=0`)
  const shell = page.locator('.vegetation-preview')
  await expect(shell).toHaveAttribute('data-p23-veg-state', 'ready')
  await expect(shell.locator('canvas')).toHaveCount(1)
  const initial = await shell.evaluate(element => ({
    stats: JSON.parse(element.dataset.p23VegStats || '{}'),
    buckets: JSON.parse(element.dataset.p23VegBuckets || '[]'),
  }))
  expect(initial.stats.visiblePlants).toBe(100)
  expect(initial.buckets.reduce((sum: number, bucket: { count: number }) => sum + bucket.count, 0)).toBe(100)
  expect(initial.stats.activeBuckets).toBe(4)
  expect(initial.stats.sourceGeometries).toBe(12)
  expect(initial.stats.sharedTextureCount).toBe(1)
  expect(initial.stats.maxDraws).toBeLessThanOrEqual(100)
  expect(initial.stats.maxTriangles).toBeLessThanOrEqual(200_000)
  await page.locator('button[data-group="lod"][data-value="2"]').click()
  await expect(shell).toHaveAttribute('data-p23-veg-lod', '2')
  expect(JSON.parse(await shell.getAttribute('data-p23-veg-buckets') || '[]')
    .every((bucket: { name: string }) => bucket.name.endsWith('LOD2'))).toBe(true)
  await page.locator('button[data-group="lod"][data-value="auto"]').click()
  await expect(shell).toHaveAttribute('data-p23-veg-lod', 'auto')
  expect(errors).toEqual([])
})

test('P23 V1.1 vegetation: ten mount/dispose cycles, cancellation and 404 clean up', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${preview}?manual`)
  const result = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/vegetationV11/preview.ts'
    const { mountVegetationV11 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const counts: number[] = []
    for (let i = 0; i < 10; i++) {
      const instance = mountVegetationV11(host)
      await new Promise<void>((resolve, reject) => {
        const until = performance.now() + 15000
        const poll = () => {
          const state = host.querySelector<HTMLElement>('.vegetation-preview')?.dataset.p23VegState
          if (state === 'ready') resolve()
          else if (state === 'error' || performance.now() > until) reject(new Error(String(state)))
          else requestAnimationFrame(poll)
        }
        poll()
      })
      host.querySelector<HTMLButtonElement>('button[data-group="mode"][data-value="stress"]')!.click()
      host.querySelector<HTMLButtonElement>('button[data-group="lod"][data-value="2"]')!.click()
      counts.push(host.querySelectorAll('canvas').length)
      instance.dispose(); instance.dispose()
      counts.push(host.querySelectorAll('canvas').length)
    }
    const late = mountVegetationV11(host)
    late.dispose(); late.dispose()
    await new Promise(resolve => setTimeout(resolve, 100))
    return { counts, final: host.querySelectorAll('canvas').length }
  })
  expect(result.counts).toEqual(Array.from({ length: 10 }, () => [1, 0]).flat())
  expect(result.final).toBe(0)
  await page.route('**/vegetation_v1_1.glb', route => route.fulfill({ status: 404, body: 'missing' }))
  const failed = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/vegetationV11/preview.ts'
    const { mountVegetationV11 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const instance = mountVegetationV11(host)
    await new Promise<void>((resolve, reject) => {
      const until = performance.now() + 15000
      const poll = () => {
        const state = host.querySelector<HTMLElement>('.vegetation-preview')?.dataset.p23VegState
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
