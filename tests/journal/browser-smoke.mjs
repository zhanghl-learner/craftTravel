import { chromium } from '@playwright/test'

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext()
const page = await context.newPage()
const baseURL = process.env.CT_JOURNAL_SMOKE_URL ?? 'http://127.0.0.1:4185/'
try {
  await page.goto(baseURL)
  const result = await page.evaluate(async () => {
    const { createLocalJournalRepository } = await import('/src/journal/index.ts')
    const repo = createLocalJournalRepository()
    const created = await repo.createEntry({ cityId: 'beijing', landmarkId: 'temple-of-heaven', title: '本地手帐', note: '原始照片' })
    if (!created.ok) throw new Error(`create: ${created.code} ${created.message}`)
    localStorage.setItem('crafttravel:progress', 'journal-smoke-progress-sentinel')
    return { entryId: created.value.id }
  })
  await page.reload()
  const photoId = await page.evaluate(async (entryId) => {
    const { createLocalJournalRepository } = await import('/src/journal/index.ts')
    const repo = createLocalJournalRepository()
    const read = await repo.getEntry(entryId)
    if (!read.ok || read.value.title !== '本地手帐') throw new Error('Entry missing after reload')
    const blob = new Blob([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 1])], { type: 'image/png' })
    const added = await repo.addPhoto(entryId, blob)
    if (!added.ok) throw new Error(`addPhoto: ${added.code} ${added.message}`)
    return added.value.id
  }, result.entryId)
  await page.reload()
  const verified = await page.evaluate(async ({ entryId, photoId }) => {
    const { createLocalJournalRepository } = await import('/src/journal/index.ts')
    const repo = createLocalJournalRepository()
    const photo = await repo.getPhoto(photoId)
    if (!photo.ok) throw new Error(`getPhoto: ${photo.code} ${photo.message}`)
    const bytes = [...new Uint8Array(await photo.value.blob.arrayBuffer())]
    if (bytes.join(',') !== '137,80,78,71,13,10,26,10,1') throw new Error('Blob bytes changed')
    const deletedPhoto = await repo.deletePhoto(photoId)
    if (!deletedPhoto.ok) throw new Error(`deletePhoto: ${deletedPhoto.code}`)
    const deletedEntry = await repo.deleteEntry(entryId)
    if (!deletedEntry.ok) throw new Error(`deleteEntry: ${deletedEntry.code}`)
    const entries = await repo.listEntries()
    if (!entries.ok || entries.value.length !== 0) throw new Error('Entry remained')
    const orphan = await repo.getPhoto(photoId)
    if (orphan.ok || orphan.code !== 'NOT_FOUND') throw new Error('Orphan photo remained')
    if (localStorage.getItem('crafttravel:progress') !== 'journal-smoke-progress-sentinel') throw new Error('Progress changed')
    return { bytes: bytes.length, entries: entries.value.length, orphan: orphan.code, progressUnchanged: true }
  }, { entryId: result.entryId, photoId })
  process.stdout.write(JSON.stringify(verified) + '\n')
} finally {
  await context.close()
  await browser.close()
}
