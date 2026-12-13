import { readFile } from 'node:fs/promises'
import { test, expect, seedProgress, waitForDesk, readProgress } from './helpers/runtime'

test('composition exports local PNG with correct dimensions and keeps Journal and Progress intact', async ({ page, context }, info) => {
  await seedProgress(context)
  await page.goto('/?view=desk'); await waitForDesk(page)
  const before = await readProgress(page)
  await page.getByRole('button', { name: '我的旅行手帐' }).click()
  await page.getByRole('button', { name: /新建纪念/ }).click()
  await page.getByLabel('纪念标题').fill('北京 · 我的纸间故事🙂')
  await page.getByLabel('旅行笔记（可选）').fill('湖光与纸上的记忆。A quiet afternoon.')
  await page.getByRole('button', { name: '保存纪念' }).click()
  async function download() {
    await page.getByRole('button', { name: '制作纸艺纪念页' }).click()
    const dialog = page.getByRole('dialog', { name: '纸艺纪念页' })
    await expect(dialog.getByRole('img')).toBeVisible()
    const pending = page.waitForEvent('download')
    await dialog.getByRole('button', { name: '下载 PNG' }).click()
    const file = await pending
    const path = await file.path()
    const bytes = await readFile(path!)
    expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137,80,78,71,13,10,26,10]))
    expect(bytes.readUInt32BE(16)).toBe(1200); expect(bytes.readUInt32BE(20)).toBe(1600)
    expect(bytes.length).toBeGreaterThan(10000)
    expect(bytes.includes(Buffer.from('eXIf'))).toBe(false)
    return dialog
  }
  let dialog = await download()
  await expect(dialog).toContainText('使用 0 张照片')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '制作纸艺纪念页' })).toBeFocused()
  await page.getByLabel('添加照片').setInputFiles('tests/fixtures/journal-photo.png')
  await expect(page.getByRole('button', { name: '查看照片 1' })).toBeVisible()
  const snapshot = () => page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => { const r = indexedDB.open('crafttravel-journal'); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
    try {
      const rows = await new Promise<{ blob: Blob }[]>((resolve, reject) => { const r = db.transaction('photos').objectStore('photos').getAll(); r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })
      return Promise.all(rows.map(async (p) => Array.from(new Uint8Array(await p.blob.arrayBuffer()))))
    } finally { db.close() }
  })
  const original = await snapshot()
  dialog = await download()
  expect(await snapshot()).toEqual(original)
  await page.screenshot({ path: info.outputPath('composition-desktop.png') })
  await page.setViewportSize({ width: 1024, height: 768 })
  await page.screenshot({ path: info.outputPath('composition-narrow.png') })
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '查看照片 1' })).toBeVisible()
  expect(await readProgress(page)).toEqual(before)
  await expect(page.locator('#scene-root canvas')).toHaveCount(0)
})

test('four and eight photos, repeated downloads, overflow and encoding failures', async ({ page, context }) => {
  await seedProgress(context)
  await page.goto('/?view=desk'); await waitForDesk(page)
  await page.getByRole('button', { name: '我的旅行手帐' }).click()
  await page.getByRole('button', { name: /新建纪念/ }).click()
  await page.getByLabel('纪念标题').fill('四季的纪念')
  await page.getByRole('button', { name: '保存纪念' }).click()
  for (let n = 1; n <= 8; n++) {
    await page.getByLabel('添加照片').setInputFiles('tests/fixtures/journal-photo.png')
    await expect(page.getByRole('button', { name: `查看照片 ${n}`, exact: true })).toBeVisible()
    if (n === 4 || n === 8) {
      await page.getByRole('button', { name: '制作纸艺纪念页' }).click()
      const dialog = page.getByRole('dialog', { name: '纸艺纪念页' })
      await expect(dialog.getByRole('img')).toBeVisible()
      await expect(dialog).toContainText('使用 4 张照片')
      if (n === 8) await expect(dialog).toContainText('其余照片仍保存在旅行手帐中')
      for (let i = 0; i < 2; i++) {
        const pending = page.waitForEvent('download')
        await dialog.getByRole('button', { name: '下载 PNG' }).click()
        expect((await pending).suggestedFilename()).toMatch(/\.png$/)
      }
      await page.keyboard.press('Escape')
    }
  }
  await page.getByRole('button', { name: '编辑', exact: true }).click()
  await page.getByLabel('旅行笔记（可选）').fill('长篇旅行故事'.repeat(300))
  await page.getByRole('button', { name: '保存纪念' }).click()
  await page.getByRole('button', { name: '制作纸艺纪念页' }).click()
  await expect(page.getByRole('alert')).toContainText('超出单页容量')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: '编辑', exact: true }).click()
  await page.getByLabel('旅行笔记（可选）').fill('短笔记')
  await page.getByRole('button', { name: '保存纪念' }).click()
  await page.evaluate(() => { HTMLCanvasElement.prototype.toBlob = function (callback) { callback(null) } })
  await page.getByRole('button', { name: '制作纸艺纪念页' }).click()
  await expect(page.getByRole('alert')).toContainText('PNG 编码失败')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: '查看照片 8', exact: true })).toBeVisible()
})
