import { expect, it } from 'vitest'
import { photoBoxes, textLayout, wrapText, exportFilename } from '../../src/journal/composition/layout'
it('supports stable zero, one, four and eight-photo layouts within bounds', () => {
  expect(photoBoxes(0)).toEqual([])
  expect(photoBoxes(1)).toHaveLength(1)
  expect(photoBoxes(8)).toEqual(photoBoxes(4))
  for (const b of photoBoxes(4)) { expect(b.x + b.width).toBeLessThan(1200); expect(b.y + b.height).toBeLessThan(1600) }
  expect(() => photoBoxes(-1)).toThrow()
})
it('wraps Chinese, English and emoji and refuses silent overflow', () => {
  const measure = (s: string) => Array.from(s).length * 30
  expect(wrapText('中文🙂abc', 90, measure)).toEqual(['中文🙂', 'abc'])
  expect(textLayout('标题', '正文', 0, measure, measure).notes).toEqual(['正文'])
  expect(() => textLayout('标题', '长文'.repeat(1000), 4, measure, measure)).toThrow('超出')
  expect(() => textLayout('', '', 0, measure, measure)).toThrow()
})
it('creates safe filenames', () => { expect(exportFilename('../北京', 'a/b')).toMatch(/^crafttravel-[a-zA-Z0-9_-]+\.png$/) })
