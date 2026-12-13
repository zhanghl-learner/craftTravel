# Latest handoff

Task: `CT-P20F-JOURNAL-BACKUP-001`
Updated: 2026-12-13 Asia/Shanghai
Starting baseline: `47cd7ae5ef3564a6470aa1f3b935f6c6afcd22e1` on main, initially clean and equal to origin/main.
P20-E: accepted by ChatGPT before this task; acceptance was static and did not independently execute tests.
Delivery: P20-F implementation complete; resolve delivery SHA from `git log -1` and verify origin/main after push.

## Implementation and boundaries

- Added `src/journal/backup/{model,images,archive}.ts`: Backup V1 strict manifest/canonical STORE ZIP, original Blob files, SHA-256 and CRC integrity, exact whitelist fields and bidirectional references, resource/dimension checks before native image decoding, conflict-only add/skip plan.
- Repository/types gain `readBackupSnapshot()` (single two-store readonly transaction) and `restoreBackup(plan)` (single two-store readwrite transaction). Existing V1 fields, stores, indexes, DB version and CRUD semantics remain unchanged. Commit hashes immutable local Blobs under the native IDB lock via a bounded keep-alive request chain (10 seconds/100000 count requests); any full-snapshot difference from preflight aborts, including unrelated changes. Only add writes; only oncomplete reports success. Handles close, and failures roll back all scheduled records.
- Lazy JournalBackupPanel provides all-city snapshot counts and explicit export confirmation, local ZIP validation/preflight, additions/skips, separate confirmation, cancellation, busy states, failure feedback and commit-vs-refresh distinction. Drafts disable data management and busy gallery operations prevent opening. Keyboard/Escape and opener focus are handled. No Progress, navigation, landmark intent, source-photo or PNG renderer change.
- Pinned sole direct archive dependency `fflate@0.8.4`, MIT. It was already in the lockfile as a dev transitive dependency at the same version/SRI; no other dependency version changed. Registry/upstream license/API/maintenance metadata checked. ZIP metadata is strictly validated before library STORE decoding; no custom decompressor, DEFLATE, ZIP64, encryption or cloud exists.
- Documentation: new JOURNAL_BACKUP.md, updated Journal/E2E/security docs and concise AI context, confirmed decisions and issue statuses. Limits are intentionally narrower than the proposed 256 MiB: 64 MiB archive/content, 8 MiB JSON, 2000 entries/4000 photos/4003 ZIP members, 10 MiB per photo/8 per Entry, 16M pixels/8192 side, animation rejection. See the format document for compatibility and unsupported external ZIP-tool rewrites.

## Observed verification

- `npm ci`: exit 0, unchanged unrelated packages. ESLint deprecation notice remains; no unrelated dependency upgrade.
- `npm run typecheck`: exit 0.
- `npm run test`: exit 0, 235/235 across 34 files (24 new backup cases). Tests cover empty/0/4/8 photos, multi-city Unicode and dates, original byte/ID/time/order evidence, invalid locations/references/fields/signatures, ZIP structure/path/duplicate/CRC/method/hash/count/version errors, resource guards, snapshot consistency, exact skips, metadata and same-size Blob conflicts, stale concurrent create/update/delete, injected quota rollback, unavailable storage, oversized/disguised image headers and post-failure CRUD. Unit image decoding is stubbed; no native-decoder claim is based on that stub.
- `npm run lint`: exit 0, no warnings in final source.
- `npm run build`: exit 0, 100 modules; index 237.28 kB / 76.44 gzip, shared model 24.24 / 9.08, lazy manager 26.20 / 12.31. Existing harness 870.44 / 241.68 and >500 kB warning remain. Chunk boundaries changed; compare aggregate rather than the index alone.
- Backup-specific Playwright: four native Chromium cases passed (29.1 s). Actual ZIP exported with all cities despite filter; new BrowserContext import preview had no writes; unrelated local record stayed; exact repeat skipped; reload preserved original Blob bytes, fields and timestamps. PNG still rendered and Progress stayed unchanged. Cancel/corruption/hash/conflict paths left local data untouched. Real transaction tests injected quota after Entry adds and confirmed complete rollback and later restore; queued a second connection write during SHA-256 and confirmed serialization/no lost write; an actual second tab changed data between UI preview/confirm and the restore was refused. Native JPEG/WebP roundtrips also passed.
- A preliminary full 22-case suite passed (4.4 min). Two final full Playwright suites passed 23/23 in 4.3 and 4.4 minutes, zero retries, including all 19 baseline cases. Additional strict ZIP-header agreement checks passed the 24-case targeted unit suite; no baseline assertion or test configuration was weakened.
- `npm audit --json` and `npm audit --omit=dev --json`: both exit 0, zero findings for the new lockfile.
- Visual 1440×900 and 1024×768 screenshots inspected: ignored `test-results/backup.e2e.ts-actual-ZIP-*/backup-export-desktop.png`, `backup-preview-narrow.png`, `backup-conflict-narrow.png`. Privacy copy, preview counts and conflict errors visible; the narrow panel scrolls to confirmation controls.
- `git diff --check`: exit 0 before commit. No personal images/ZIPs or generated artifacts are committed.

## Remaining limits

- ISSUE-015 is PARTIALLY MITIGATED, not resolved: original EXIF/GPS remains, ZIP is unencrypted, user must keep a durable copy, finite budgets/unsupported images/future versions and bounded verification can refuse a dataset. Browser memory/performance on low-end devices and true physical disk exhaustion were not independently stress-tested; quota is deterministically injected in tests. Native image decoding has no hard engine-level deadline; dimension/byte/container checks bound accepted input before decode.
- The queue-during-hash test uses two native database connections in one page; cross-tab preflight invalidation uses an actual second page/tab. No assumption of a UI lock substitutes for the IDB transaction lock.
- ISSUE-009 remains RESOLVED for this audited baseline. ISSUE-014 PARTIALLY MITIGATED. Production Geography BLOCKED pending P13 official written evidence. Third city deferred.
- Stop and return to ChatGPT for acceptance; no P21/P22 or new iteration started.
