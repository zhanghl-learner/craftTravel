# Latest handoff

Updated: 2026-12-13 (Asia/Shanghai)
Task: `CT-P20C-LOCAL-PHOTO-001`
Starting baseline: `32a4e8d7db14dd6ba7bec688f111811b23cf5383` on `main`, equal to `origin/main`; initial worktree clean.
Delivery state: P20-C implementation on `main`; use `git log -1` for the live delivery SHA and verify `HEAD == origin/main` and a clean worktree after push.

## Delivered

- Added `JournalPhotoGallery` to saved Journal cards. It accepts one locally selected JPEG/PNG/WebP photo at a time; type, 10 MiB size, eight-photo cap, Repository signature check and browser decoding are checked before `addPhoto`. The Repository remains the authoritative transaction boundary. Invalid or failed files show an error, and existing photos remain visible.
- Loaded IndexedDB Blobs receive temporary object URLs for thumbnails and a large paper-photo preview. Escape and a visible button close the preview. Object URLs are revoked whenever the list is replaced or the gallery unmounts. New uploads wait for the initial photo read to finish. No object URL is persisted.
- Each photo has its own delete confirmation with an irreversible-loss warning. The list updates only after `deletePhoto` succeeds and a fresh read succeeds. The panel discloses local-only storage, original-photo EXIF/GPS risk and data-loss risk. No upload, backup/export, account, cloud, AI or P20-D composition was added.
- Journal V1 schema, database version, repository, Progress V1, cities, scenes, navigation and dependencies remain unchanged.

## Verification

- `npm ci`: passed with unchanged lockfile.
- `npm run typecheck`: passed after fixing a test-only TypeScript cast.
- `npm run test`: 206/206 across 31 files passed (three new photo-input tests).
- `npm run lint`: passed.
- `npm run build`: passed; the existing shared harness chunk warning remains (870.44 kB / 241.68 kB gzip).
- Photo-specific Playwright: 3/3 passed in isolated Chromium. Verified add, preview, Escape, reload persistence, cancel/confirm delete, reload removal, invalid type, oversize, corrupt image rejection, and object URL revocation on unmount. Two complete Playwright runs passed 15/15 in 3.3 and 3.4 minutes with zero retries, including the existing 12 cases.
- `npm audit --json`: exited 0 with zero reported vulnerabilities.
- Visual inspection: 1440×900 photo preview and 1024×768 thumbnail/delete confirmation screenshots in ignored `test-results/journalPhoto.e2e.ts-*/`. The narrow confirmation was widened after inspection and rechecked.
- `git diff --check`: run before commit.

## Remaining limits

- ISSUE-015 remains OPEN: original Blobs may retain EXIF/GPS; there is no backup, export, recovery or cross-device sync. Browser storage can be cleared or evicted.
- ISSUE-009 remains RESOLVED for the audited dependency baseline. ISSUE-014 remains PARTIALLY MITIGATED. Production Geography remains BLOCKED pending P13 official written evidence.
- Return to ChatGPT for P20-C acceptance; do not start P20-D automatically.
