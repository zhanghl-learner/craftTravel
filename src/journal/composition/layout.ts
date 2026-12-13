export const PAGE_WIDTH = 1200
export const PAGE_HEIGHT = 1600
export interface Box { x: number; y: number; width: number; height: number }
export function photoBoxes(count: number): Box[] {
  if (!Number.isInteger(count) || count < 0 || count > 8) throw new Error('无效照片数量')
  if (!count) return []
  return [{ x: 110, y: 270, width: 980, height: 450 }, ...Array.from({ length: Math.min(count, 4) - 1 }, (_, i) => ({ x: 110 + i * 334, y: 750, width: 312, height: 190 }))]
}
export function wrapText(text: string, width: number, measure: (text: string) => number): string[] {
  if (width <= 0) throw new Error('无效文字区域')
  const lines: string[] = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const char of Array.from(paragraph)) {
      if (line && measure(line + char) > width) { lines.push(line); line = '' }
      line += char
    }
    lines.push(line)
  }
  return lines
}
export function textLayout(title: string, note: string, count: number, measureTitle: (s: string) => number, measureNote: (s: string) => number) {
  if (!title.trim()) throw new Error('纪念标题不能为空')
  const top = count > 1 ? 1010 : count ? 800 : 350
  const titles = wrapText(title, 960, measureTitle)
  const notes = wrapText(note, 960, measureNote)
  const noteTop = top + titles.length * 58 + 75
  if (noteTop + notes.length * 40 > 1410) throw new Error('文字超出单页容量，请缩短标题或笔记后再制作。原始记录不会被修改。')
  return { top, titles, notes, noteTop }
}
export function exportFilename(cityId: string, entryId: string) {
  const safe = (s: string) => s.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80)
  return `crafttravel-${safe(cityId)}-${safe(entryId)}.png`
}
