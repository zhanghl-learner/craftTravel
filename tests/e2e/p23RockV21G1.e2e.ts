import { expect, test } from '@playwright/test'

const preview = '/p23-rock-v2-1-g1-preview.html'

test('G1 V2.1 craft rocks expose exactly three independent LOD0 roots and real view/material controls', async ({ page }) => {
  const errors: string[] = [], external: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith('http://127.0.0.1:4184/') &&
      !request.url().startsWith('blob:http://127.0.0.1:4184/')) external.push(request.url())
  })
  await page.goto(preview)
  const shell = page.locator('.rock-v21-preview')
  await expect(shell).toHaveAttribute('data-p23-v21-state', 'ready')
  await expect(shell.locator('canvas')).toHaveCount(1)
  for (const kind of ['rockA', 'cliffA', 'ridgeA']) {
    await page.locator(`button[data-group="kind"][data-value="${kind}"]`).click()
    await expect(shell).toHaveAttribute('data-p23-v21-kind', kind)
    await expect(shell).toHaveAttribute('data-p23-v21-roots', '1')
    for (const view of ['front', 'back', 'left', 'right', 'top']) {
      await page.locator(`button[data-group="view"][data-value="${view}"]`).click()
      await expect(shell).toHaveAttribute('data-p23-v21-view', view)
    }
    for (const look of ['plain', 'neutral', 'game']) {
      await page.locator(`button[data-group="look"][data-value="${look}"]`).click()
      await expect(shell).toHaveAttribute('data-p23-v21-look', look)
    }
  }
  expect(errors).toEqual([])
  expect(external).toEqual([])
})

test('G1 three-version comparison and static context stay isolated and use one canvas', async ({ page }) => {
  await page.goto(`${preview}?kind=cliffA&mode=compare`)
  const shell = page.locator('.rock-v21-preview')
  await expect(shell).toHaveAttribute('data-p23-v21-state', 'ready')
  await expect(shell).toHaveAttribute('data-p23-v21-roots', '3')
  await page.locator('button[data-group="mode"][data-value="v1"]').click()
  await expect(shell).toHaveAttribute('data-p23-v21-roots', '1')
  await page.locator('button[data-group="mode"][data-value="v2"]').click()
  await expect(shell).toHaveAttribute('data-p23-v21-roots', '1')
  await page.locator('button[data-group="mode"][data-value="context"]').click()
  await expect(shell).toHaveAttribute('data-p23-v21-state', 'ready')
  await expect(shell).toHaveAttribute('data-p23-v21-roots', '6')
  await expect(shell.locator('canvas')).toHaveCount(1)
  await page.locator('button[data-group="mode"][data-value="v2"]').click()
  await expect(shell).toHaveAttribute('data-p23-v21-roots', '1')
})

test('G1 viewer releases ten mounts, tolerates immediate dispose and displays a 404', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${preview}?manual`)
  const result = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/rockV21G1/preview.ts'
    const { mountRockV21G1 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const counts: number[] = []
    for (let i = 0; i < 10; i++) {
      const instance = mountRockV21G1(host)
      await new Promise<void>((resolve, reject) => {
        const until = performance.now() + 15000
        const poll = () => {
          const state = host.querySelector<HTMLElement>('.rock-v21-preview')?.dataset.p23V21State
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
    const late = mountRockV21G1(host)
    late.dispose(); late.dispose()
    await new Promise(resolve => setTimeout(resolve, 100))
    return { counts, final: host.querySelectorAll('canvas').length }
  })
  expect(result.counts).toEqual(Array.from({ length: 10 }, () => [1, 0]).flat())
  expect(result.final).toBe(0)
  await page.route('**/rock_v2_1_g1.glb', route => route.fulfill({ status: 404, body: 'missing' }))
  const failed = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/rockV21G1/preview.ts'
    const { mountRockV21G1 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const instance = mountRockV21G1(host)
    await new Promise<void>((resolve, reject) => {
      const until = performance.now() + 15000
      const poll = () => {
        const state = host.querySelector<HTMLElement>('.rock-v21-preview')?.dataset.p23V21State
        if (state === 'error') resolve()
        else if (performance.now() > until) reject(new Error(String(state)))
        else requestAnimationFrame(poll)
      }
      poll()
    })
    const visible = host.querySelector<HTMLElement>('[role=status]')?.textContent || ''
    instance.dispose()
    return { visible, canvases: host.querySelectorAll('canvas').length }
  })
  expect(failed.visible).toContain('HTTP 404')
  expect(failed.canvases).toBe(0)
  expect(errors).toEqual([])
})
