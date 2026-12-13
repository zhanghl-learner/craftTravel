import type { JournalEntry, JournalPhoto } from '../types'
import { PAGE_HEIGHT, PAGE_WIDTH, photoBoxes, textLayout } from './layout'

const font = '"Songti SC", "Noto Serif SC", serif'
export async function renderComposition(entry: JournalEntry, city: string, landmark: string | undefined, photos: readonly JournalPhoto[]): Promise<Blob> {
  await document.fonts.ready
  const canvas = document.createElement('canvas')
  canvas.width = PAGE_WIDTH; canvas.height = PAGE_HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('当前浏览器无法绘制纪念页。')
  ctx.font = `bold 46px ${font}`
  const measureTitle = (s: string) => ctx.measureText(s).width
  const titleWidths = new Map<string, number>()
  // Separate font metrics while retaining the pure layout calculation.
  for (const char of Array.from(entry.title)) titleWidths.set(char, measureTitle(char))
  ctx.font = `28px ${font}`
  const layout = textLayout(entry.title, entry.note, photos.length, (s) => Array.from(s).reduce((n, c) => n + (titleWidths.get(c) ?? 46), 0), (s) => ctx.measureText(s).width)
  ctx.fillStyle = '#e4cfaa'; ctx.fillRect(0, 0, 1200, 1600)
  ctx.fillStyle = '#faf0d9'; ctx.fillRect(38, 30, 1124, 1530)
  ctx.strokeStyle = '#c8ae82'; ctx.lineWidth = 2
  for (let y = 90; y < 1510; y += 55) { ctx.beginPath(); ctx.moveTo(65, y); ctx.lineTo(86, y + 12); ctx.stroke() }
  ctx.fillStyle = '#913d31'; ctx.font = `22px ${font}`; ctx.fillText('CRAFTTRAVEL · 纸间旅行', 110, 105)
  ctx.font = `bold 56px ${font}`; ctx.fillText(city, 110, 185)
  ctx.fillStyle = '#70523b'; ctx.font = `28px ${font}`; if (landmark) ctx.fillText(landmark, 110, 233)
  const boxes = photoBoxes(photos.length)
  for (let i = 0; i < boxes.length; i++) {
    const b = boxes[i]
    let bitmap: ImageBitmap
    try { bitmap = await createImageBitmap(photos[i].blob) } catch { throw new Error('照片无法解码，请检查原始照片。') }
    try {
      ctx.fillStyle = '#bda783'; ctx.fillRect(b.x - 9, b.y - 9, b.width + 28, b.height + 32)
      ctx.fillStyle = '#fff9e9'; ctx.fillRect(b.x - 16, b.y - 16, b.width + 32, b.height + 32)
      ctx.fillStyle = '#e8dcc3'; ctx.fillRect(b.x, b.y, b.width, b.height)
      const scale = Math.min(b.width / bitmap.width, b.height / bitmap.height)
      const w = bitmap.width * scale, h = bitmap.height * scale
      ctx.drawImage(bitmap, b.x + (b.width - w) / 2, b.y + (b.height - h) / 2, w, h)
    } finally { bitmap.close() }
  }
  ctx.fillStyle = '#503929'; ctx.font = `bold 46px ${font}`
  layout.titles.forEach((line, i) => ctx.fillText(line, 110, layout.top + i * 58))
  ctx.font = `22px ${font}`; if (entry.visitedOn) ctx.fillText(`旅行日期 · ${entry.visitedOn}`, 110, layout.noteTop - 38)
  ctx.font = `28px ${font}`; layout.notes.forEach((line, i) => ctx.fillText(line, 110, layout.noteTop + i * 40))
  ctx.strokeStyle = '#a34332'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(985, 1480, 56, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = '#a34332'; ctx.font = `24px ${font}`; ctx.textAlign = 'center'; ctx.fillText(city, 985, 1488)
  return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('PNG 编码失败，请重试。')), 'image/png'))
}
