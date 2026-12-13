// Offline, read-only verification of the approved extension; never rewrites the checkout.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const root = fileURLToPath(new URL('../../', import.meta.url))
const dir = fileURLToPath(new URL('.', import.meta.url))
const manifest = JSON.parse(readFileSync(join(dir, 'provenance.json'), 'utf8'))
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex')
const blob = (bytes) => createHash('sha1').update(`blob ${bytes.length}\0`).update(bytes).digest('hex')
const original = execFileSync('git', ['show', `${manifest.originalRepositoryCommit}:${manifest.harnessPath}`], { cwd: root })
assert.equal(sha256(original), manifest.originalSha256)
assert.equal(blob(original), manifest.originalGitBlob)
const delivered = readFileSync(join(root, manifest.harnessPath))
assert.equal(sha256(delivered), manifest.patchedSha256)
const patch = join(dir, '0001-interaction-lifecycle.patch')
assert.equal(sha256(readFileSync(patch)), manifest.patchSha256)
assert.equal(sha256(readFileSync(join(dir, 'LICENSE'))), manifest.licenseSha256)
for (const file of manifest.vendor) {
  const bytes = readFileSync(join(root, file.path))
  assert.equal(sha256(bytes), file.sha256, file.path)
  assert.equal(blob(bytes), file.gitBlob, file.path)
}
const temp = mkdtempSync(join(tmpdir(), 'crafttravel-papercraft-verify-'))
try {
  const path = join(temp, manifest.harnessPath)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, original)
  execFileSync('git', ['apply', '--unidiff-zero', '--check', patch], { cwd: temp })
  execFileSync('git', ['apply', '--unidiff-zero', patch], { cwd: temp })
  assert.deepEqual(readFileSync(path), delivered, 'forward reconstruction')
  execFileSync('git', ['apply', '--unidiff-zero', '-R', patch], { cwd: temp })
  assert.deepEqual(readFileSync(path), original, 'reverse restoration')
  console.log(JSON.stringify({ originalSha256: manifest.originalSha256, patchedSha256: manifest.patchedSha256, patchSha256: manifest.patchSha256, forward: 'identical', reverse: 'identical', unmodifiedVendorFiles: manifest.vendor.length }))
} finally { rmSync(temp, { recursive: true, force: true }) }
