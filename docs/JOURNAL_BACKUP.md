# Local Journal Backup V1

P20-F exports/restores all personal Journal records across cities. PNG remains a flattened artwork; ZIP is the recoverable dataset. Nothing is uploaded. Progress discovery, account data and other browser storage are excluded. P20-E was accepted by ChatGPT before this task (acceptance was static, not an independent test run).

## User flow

Open Journal → 手帐数据管理 → 准备完整备份. The counts come from a single consistent two-store readonly snapshot, independent of city filter. Confirm download to save a ZIP, including a valid empty ZIP for an empty Journal. Photo decoding, CRC and hash checks must finish before a download is requested. A browser download request does not verify the user saved the file to durable storage.

For restore, choose the ZIP, wait for read-only validation and conflict preflight, inspect version/counts/additions/skips, then explicitly confirm. Cancelling/closing preflight never writes. Submit is a single atomic transaction and cannot be cancelled from the panel once started. Closing the whole browser/navigation may interrupt it; IndexedDB completion/abort semantics apply. If a committed restore cannot refresh the list, UI distinguishes those states. Reopen Journal to refresh rather than treating it as an uncommitted operation. Unsaved text drafts disable the manager; a still-busy photo operation prevents opening it. Controls are keyboard accessible and closing restores opener focus.

## ZIP format

Only ordinary single-volume STORE (method 0) ZIPs with explicit sizes/CRC in both local and central headers are supported. Canonical ASCII file paths only:

- `manifest.json`
- `entries.json`: all V1 fields, original stable IDs, dates, timestamps and ordered photoIds; undefined optional values normalize to absent fields.
- `photos.json`: id, entryId, mimeType, size, createdAt, path for each photo.
- `photos/<photoId>.jpg|png|webp`: original Blob bytes, no transcoding.

Manifest has exactly format `crafttravel-journal-backup`, backupVersion 1, journalSchemaVersion 1, exportedAt (UTC ISO), entryCount, photoCount and files. Each non-manifest file appears exactly once with canonical path, exact byteLength and lowercase SHA-256 of its raw bytes. Manifest does not hash itself. Every member is declared; unknown members/fields are rejected. SHA-256 detects accidental integrity changes but is not a signature, authentication or encryption; someone who edits a file can recalculate the manifest.

ZIP download names contain only the timestamp, not personal titles or GPS. ZIP is **not encrypted** and contains original photos which may carry GPS, device and capture-time metadata. Do not share publicly. Store it safely yourself, especially before clearing browser data. Restore does not prove physical presence or invent visit dates. Source Blobs are not sanitized. PNG Canvas redraw does not solve original-photo metadata exposure in ZIP.

## Safety and limits

Central limits in `src/journal/backup/model.ts`:

| Resource | Limit |
| --- | --- |
| ZIP input/output | 64 MiB |
| Sum of uncompressed files | 64 MiB |
| Each JSON file | 8 MiB |
| Entries / Photos / ZIP members | 2000 / 4000 / 4003 |
| Each photo / photos per Entry | 10 MiB / 8 |
| Decoded photo | 16 million pixels, each side at most 8192 |
| Restore transaction verification | 10 seconds, at most 100000 keep-alive IDB requests |

The proposed 256 MiB archive budget was conservatively reduced to 64 MiB because this first implementation uses bounded in-memory STORE ZIP encoding/decoding. Files and hashes are handled sequentially, without Base64; synchronous fflate operations are copying STORE data, never unbounded DEFLATE expansion. Peak browser memory includes multiple bounded buffers plus IndexedDB Blob handles; these caps are engineering guards, not measured guarantees for every device. Large workloads may pause the main thread or fail the bounded transaction. Oversized Journals get a clear failure with no partial download; such data is **not** protected by this feature. The budget does not increase browser quota. No automatic backup or guarantee against device loss exists.

A separate security metadata pass checks both central and local headers before fflate reads output: canonical paths, duplicates, contiguity, exact lengths/counts, CRC, header agreement and actual input ranges. No custom ZIP decompressor is implemented. Rejects encrypted archives, DEFLATE/other methods, ZIP64, descriptors, split archives, comments, extras, external file attributes (including symlinks/directories), aliases, absolute/backslash/dot/NUL paths, unknown files, truncation and unsupported versions. This intentionally narrow profile may reject ZIPs rewritten by general archive tools; use the original CraftTravel-produced file. Actual STORE output is rechecked against file lengths and SHA-256. MIME/signatures use existing Journal validation; image dimensions are checked before browser decoding and ImageBitmaps are closed. Animated PNG/WebP, unsupported JPEG SOF formats and undecodable/oversized images fail closed. No preview of unvalidated images is created.

## Merge and transactions

`readBackupSnapshot()` reads entries and photos in one readonly transaction. Structural, domain and bidirectional-reference validation rejects duplicate IDs, unknown/cross-city Landmarks, invalid dates, orphan/missing/multiple-ownership photos, extra fields and out-of-range values. Async Blob reads/hashes/decoding for export or preflight occur after that transaction completes.

`mergePlan` compares every normalized V1 Entry field, photo ordering and every photo's full metadata and SHA-256. Different same-ID content rejects the entire restore. Identical entries skip; unrelated local entries stay. No overwrite, put, delete, renaming, timestamp winner or partial success mode exists.

`restoreBackup(plan)` detaches caller-owned arrays, validates them, and starts one readwrite transaction over both stores. It re-reads the whole local dataset, validates it, and computes full-field/full-Blob evidence while a bounded IDB count request chain keeps the transaction active. A timer and request count abort verification that cannot finish promptly. All comparisons run while the native transaction lock is held; writes are only scheduled from a live IDB request callback after verification, never from an external Promise callback. It compares the full local snapshot against preflight evidence: **any** concurrent local change, including an unrelated entry, conservatively rejects and requires new preflight. Immutable Blobs are hashed in that locked transaction; size/updatedAt are not used as byte identity. Other-tab writes queued while it runs execute after commit/abort via native IndexedDB serialization. No lock is held while waiting for user confirmation.

Only missing IDs are written with add. Success is returned exclusively on transaction completion; errors/quota/constraint/timeout abort everything. Empty/all-skipped restores write no rows. All DB handles close. No database deletion, schema/version/store migration or Progress write exists. The public API has two additional methods; existing CRUD behavior is unchanged.

## Dependency and verification

Exact runtime `fflate@0.8.4`, MIT, official npm `fflate` package / https://github.com/101arrowz/fflate. It was already present transitively for dev tooling; this task pins the same version as the only added direct archive dependency. Registry SRI stays in lockfile. Upstream documents browser ZIP APIs; our wrapper restricts the actual supported profile before decoding, because generic ZIP convenience APIs do not by themselves enforce the application's path, CRC and resource policy. See `DEPENDENCY_SECURITY.md` for audit and bundle results.

Unit tests use fake-indexeddb and the same ZIP codec; browser decoding is a documented unit-test stub. Real isolated Chromium tests decode fixture images and inspect actual downloads, import into a new BrowserContext, verify original bytes/IDs/timestamps/order, preserve unrelated records/Progress, repeat imports, cancel, reject hashes and conflicts, and use PNG composition afterward. Native transaction tests inject a thrown quota error after Entry adds, verify rollback and later CRUD; queue another connection's write during in-transaction SHA-256; and use a separate actual tab to invalidate the preflight before UI confirmation. No real user files or normal browser profile are read.

ISSUE-015 is only PARTIALLY MITIGATED: user custody, metadata, no encryption, unsupported images/future backup versions, finite resource budget and lack of automatic recovery remain material limitations.
