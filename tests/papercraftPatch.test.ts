import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { expect, test } from 'vitest'

test('approved Papercraft patch reconstructs, reverses and preserves all upstream libraries offline', () => {
  const script = fileURLToPath(new URL('../patches/papercraft/verify.mjs', import.meta.url))
  const result = JSON.parse(execFileSync(process.execPath, [script], { encoding: 'utf8' }))
  expect(result.forward).toBe('identical')
  expect(result.reverse).toBe('identical')
  expect(result.unmodifiedVendorFiles).toBe(6)
})
