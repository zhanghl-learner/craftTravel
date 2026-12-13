import { writeFile } from 'node:fs/promises'
import type { Camera, Vector3 } from 'three'
import { test, expect, seedProgress, waitForCity, clickLandmarkModel } from './helpers/runtime'

test('P21-B blocker: native modal input isolation does not pause an existing city movement destination', async ({ page, context }, info) => {
  await seedProgress(context, ['temple-of-heaven', 'summer-palace'])
  await page.goto('/?city=beijing')
  await waitForCity(page, 'beijing')
  await page.evaluate(() => {
    const scene = window.__craftTravel as unknown as { goToLandmark(id: string): void }
    const paper = window.__papercraft as { step(seconds: number): void }
    scene.goToLandmark('temple-of-heaven')
    paper.step(12)
  })
  const point = await page.evaluate(() => {
    const paper = window.__papercraft as { heroPos: Vector3; camera: Camera }
    const target = paper.heroPos.clone().set(1, 0, -3)
    target.project(paper.camera)
    const rect = document.querySelector('#scene-root canvas')!.getBoundingClientRect()
    return { x: rect.left + (target.x + 1) * rect.width / 2, y: rect.top + (1 - target.y) * rect.height / 2 }
  })
  await page.mouse.click(point.x, point.y)
  await page.evaluate(() => (window.__papercraft as { step(s: number): void }).step(0.03))
  await expect.poll(() => page.evaluate(() => (window.__craftTravel as unknown as { destination: unknown }).destination !== null)).toBe(true)
  await clickLandmarkModel(page, 'temple-of-heaven')
  const before = await page.evaluate(() => {
    const paper = window.__papercraft as { heroPos: Vector3; camera: Camera }
    const debug = window.__craftTravel as unknown as { destination: unknown }
    // Test-only native modal plus capture barrier, without touching the scene animation protocol.
    const dialog = document.createElement('dialog')
    dialog.id = 'guide-isolation-diagnostic'
    dialog.textContent = 'P21-B diagnostic: native modal active; no further scene input.'
    document.body.append(dialog)
    dialog.showModal()
    const stopMovement = (event: KeyboardEvent) => { if (/^(Key[WASD]|Arrow)/.test(event.code)) event.stopImmediatePropagation() }
    window.addEventListener('keydown', stopMovement, true)
    for (const code of ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']) window.dispatchEvent(new KeyboardEvent('keyup', { code }))
    return { hero: paper.heroPos.toArray(), camera: paper.camera.position.toArray(), destination: debug.destination }
  })
  expect(before.destination).not.toBeNull()
  await page.evaluate(() => (window.__papercraft as { step(s: number): void }).step(0.8))
  const after = await page.evaluate(() => {
    const paper = window.__papercraft as { heroPos: Vector3; camera: Camera }
    return { hero: paper.heroPos.toArray(), camera: paper.camera.position.toArray(), modal: document.querySelector<HTMLDialogElement>('#guide-isolation-diagnostic')!.open }
  })
  const distance = Math.hypot(after.hero[0] - before.hero[0], after.hero[2] - before.hero[2])
  expect(after.modal).toBe(true)
  expect(distance, 'Existing destination still drives the hero with no new scene input').toBeGreaterThan(0.1)
  await writeFile(info.outputPath('guide-input-blocker.json'), JSON.stringify({ before, after, distance }, null, 2))
  await info.attach('guide-input-blocker.json', { body: Buffer.from(JSON.stringify({ before, after, distance }, null, 2)), contentType: 'application/json' })
  await page.screenshot({ path: info.outputPath('guide-input-blocker.png') })
})
