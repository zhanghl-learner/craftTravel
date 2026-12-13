// Opt-in experiment: see docs/SCENE_SUSPENSION.md. Never part of feature acceptance.
import { writeFile } from 'node:fs/promises'
import type { Camera, Object3D, Vector3 } from 'three'
import { test, expect, seedProgress, waitForCity, clickLandmarkModel } from '../e2e/helpers/runtime'
import type * as ProbeModule from '../diagnostics/suspensionProbe'

interface Paper { heroPos: Vector3; camera: Camera; time: number; place(x: number, z: number): void }
interface Scene {
  sceneInstanceId: string
  distance: number
  destination: unknown
  construction: string
  landmarkState: unknown
  goToLandmark(id: string): void
  cantonTower: { parts: { group: Object3D }[] }
}

for (const city of ['beijing', 'guangzhou']) {
  for (const [width, height, duration] of [[1440, 900, 800], [1024, 768, 2000]]) {
    test(`B0 diagnostic ${city} ${width} pause ${duration}ms`, async ({ page, context }, info) => {
      await page.setViewportSize({ width, height })
      await seedProgress(context, ['temple-of-heaven', 'summer-palace', 'canton-tower'])
      await page.goto(`/?city=${city}`)
      await waitForCity(page, city)
      await page.evaluate((id) => {
        const scene = window.__craftTravel as unknown as Scene
        scene.goToLandmark(id)
        const destination = scene.destination as { x: number; z: number }
        // Existing debug setup only: no fixed step/resume, no use by the pause probe.
        ;(window.__papercraft as unknown as Paper).place(destination.x, destination.z)
      }, city === 'beijing' ? 'temple-of-heaven' : 'canton-tower')
      await expect.poll(() => page.evaluate(() => {
        const scene = window.__craftTravel as unknown as Scene
        return scene.destination === null && scene.distance < 9
      }), { timeout: 25000 }).toBe(true)

      const point = await page.evaluate((cityId) => {
        const paper = window.__papercraft as unknown as Paper
        const point = paper.heroPos.clone()
        if (cityId === 'beijing') point.set(1, 0, -3)
        else point.x -= 10
        point.project(paper.camera)
        const rect = document.querySelector('#scene-root canvas')!.getBoundingClientRect()
        return { x: rect.left + (point.x + 1) * rect.width / 2, y: rect.top + (1 - point.y) * rect.height / 2 }
      }, city)
      await page.mouse.click(point.x, point.y)
      await expect.poll(() => page.evaluate(() => (window.__craftTravel as unknown as Scene).destination !== null)).toBe(true)
      const read = () => page.evaluate(async (cityId) => {
        const path = '/tests/diagnostics/suspensionProbe.ts'
        const mod = await import(/* @vite-ignore */ path) as typeof ProbeModule
        const paper = window.__papercraft as unknown as Paper
        const scene = window.__craftTravel as unknown as Scene
        return {
          hero: paper.heroPos.toArray(), camera: paper.camera.position.toArray(), quaternion: paper.camera.quaternion.toArray(),
          time: paper.time, destination: scene.destination, construction: scene.construction, lifecycle: scene.landmarkState,
          progress: localStorage.getItem('crafttravel:progress'), instanceId: scene.sceneInstanceId,
          probe: mod.probes.get(cityId)!.state(), publicKeys: mod.probes.get(cityId)!.publicKeys,
        }
      }, city)
      const moving = await read()
      await expect.poll(async () => (await read()).time - moving.time).toBeGreaterThan(0.1)
      const advanced = await read()
      expect(Math.hypot(...advanced.hero.map((v, i) => v - moving.hero[i]))).toBeGreaterThan(0.001)
      if (city === 'beijing') await clickLandmarkModel(page, 'temple-of-heaven')
      else {
        const model = await page.evaluate(() => {
          const scene = window.__craftTravel as unknown as Scene
          const paper = window.__papercraft as unknown as Paper
          const group = scene.cantonTower.parts[1].group
          const p = group.getWorldPosition(group.position.clone()); p.y += 4; p.project(paper.camera)
          const rect = document.querySelector('#scene-root canvas')!.getBoundingClientRect()
          return { x: rect.left + (p.x + 1) * rect.width / 2, y: rect.top + (1 - p.y) * rect.height / 2 }
        })
        await page.mouse.click(model.x, model.y)
        await expect(page.getByRole('dialog', { name: '广州塔' })).toBeVisible()
      }
      const control = (action: 'pause' | 'resume') => page.evaluate(async ({ cityId, action }) => {
        const path = '/tests/diagnostics/suspensionProbe.ts'
        const mod = await import(/* @vite-ignore */ path) as typeof ProbeModule
        mod.probes.get(cityId)![action]()
      }, { cityId: city, action })
      await control('pause')
      const before = await read()
      expect(before.destination).toBeNull()
      // Wall-clock observation is the subject of this experiment, not a readiness sleep.
      await page.waitForTimeout(duration)
      const paused = await read()
      for (const key of ['hero', 'camera', 'quaternion', 'time', 'construction', 'lifecycle', 'progress'] as const) expect(paused[key]).toEqual(before[key])
      expect(paused.probe.callbacks).toBeGreaterThan(before.probe.callbacks)
      expect(paused.probe.forwarded).toBe(before.probe.forwarded)
      await page.screenshot({ path: info.outputPath('paused.png') })
      await control('resume')
      await page.waitForTimeout(800)
      const resumed = await read()
      const distance = Math.hypot(...resumed.hero.map((v, i) => v - before.hero[i]))
      const cameraDistance = Math.hypot(...resumed.camera.map((v, i) => v - before.camera[i]))
      const evidence = { city, viewport: { width, height }, duration, moving, advanced, before, paused, resumed, distance, cameraDistance }
      await writeFile(info.outputPath('suspension-feasibility.json'), JSON.stringify(evidence, null, 2))
      await info.attach('suspension-feasibility', { body: Buffer.from(JSON.stringify(evidence, null, 2)), contentType: 'application/json' })
      await page.screenshot({ path: info.outputPath('resumed.png') })
      expect(resumed.time).toBeGreaterThan(before.time)
      expect(resumed.destination).toBeNull()
      // Passing proves the strict resume gate FAILS; never count this as suspension acceptance.
      expect(distance, 'private scripted steering survives legal owned intent cancellation').toBeGreaterThan(1e-4)
    })
  }
}
