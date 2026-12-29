import { expect, test } from '@playwright/test'

const preview = '/p23-rock-v3-cliff-d1-preview.html'

test('D1 whitebox loads one real runtime mesh and supports every fixed view', async ({ page }) => {
  const errors: string[] = [], external: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith('http://127.0.0.1:4184/') &&
      !request.url().startsWith('blob:http://127.0.0.1:4184/')) external.push(request.url())
  })
  await page.goto(preview)
  const shell = page.locator('.d1-preview')
  await expect(shell).toHaveAttribute('data-d1-state', 'ready')
  await expect(shell).toHaveAttribute('data-d1-roots', '1')
  await expect(shell.locator('canvas')).toHaveCount(1)
  for (const view of ['front', 'back', 'left', 'right', 'top', 'iso', 'close', 'far', 'game']) {
    await shell.locator(`[data-control="view"] [data-value="${view}"]`).click()
    await expect(shell).toHaveAttribute('data-d1-view', view)
  }
  for (const [mode, roots] of [['compare', '3'], ['context', '6'], ['d1', '1']] as const) {
    await shell.locator(`[data-control="mode"] [data-value="${mode}"]`).click()
    await expect(shell).toHaveAttribute('data-d1-state', 'ready')
    await expect(shell).toHaveAttribute('data-d1-roots', roots)
  }
  expect(errors).toEqual([])
  expect(external).toEqual([])
})

test('D1 viewer tolerates repeated and late dispose and reports missing GLB', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(`${preview}?manual`)
  const result = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/rockV3CliffD1/preview.ts'
    const { mountCliffD1 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const counts: number[] = []
    const ready = () => new Promise<void>((resolve, reject) => {
      const limit = performance.now() + 15000
      const poll = () => {
        const state = host.querySelector<HTMLElement>('.d1-preview')?.dataset.d1State
        if (state === 'ready') resolve()
        else if (state === 'error' || performance.now() > limit) reject(new Error(String(state)))
        else requestAnimationFrame(poll)
      }
      poll()
    })
    for (let i = 0; i < 10; i++) {
      const instance = mountCliffD1(host)
      await ready()
      counts.push(host.querySelectorAll('canvas').length)
      instance.dispose(); instance.dispose()
      counts.push(host.querySelectorAll('canvas').length)
    }
    const late = mountCliffD1(host)
    late.dispose(); late.dispose()
    await new Promise(resolve => setTimeout(resolve, 100))
    return { counts, final: host.querySelectorAll('canvas').length }
  })
  expect(result.counts).toEqual(Array.from({ length: 10 }, () => [1, 0]).flat())
  expect(result.final).toBe(0)
  await page.route('**/cliffA_d1.glb', route => route.fulfill({ status: 404, body: 'missing' }))
  const failed = await page.evaluate(async () => {
    const moduleUrl = '/src/p23/rockV3CliffD1/preview.ts'
    const { mountCliffD1 } = await import(/* @vite-ignore */ moduleUrl)
    const host = document.getElementById('p23-root')!
    const instance = mountCliffD1(host)
    await new Promise<void>((resolve, reject) => {
      const limit = performance.now() + 15000
      const poll = () => {
        const state = host.querySelector<HTMLElement>('.d1-preview')?.dataset.d1State
        if (state === 'error') resolve()
        else if (performance.now() > limit) reject(new Error(String(state)))
        else requestAnimationFrame(poll)
      }
      poll()
    })
    const text = host.querySelector<HTMLElement>('[role=status]')?.textContent
    instance.dispose()
    return { text, canvases: host.querySelectorAll('canvas').length }
  })
  expect(failed.text).toContain('HTTP 404')
  expect(failed.canvases).toBe(0)
  expect(errors).toEqual([])
})
