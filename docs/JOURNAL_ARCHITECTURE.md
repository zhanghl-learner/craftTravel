# Local Travel Journal V1

## Boundary

`src/journal/` stores user-authored memories independently of Progress V1. `crafttravel:progress` remains the only source of virtual Landmark discovery, Journey completion and Encounter discovery. Journal entries are never auto-created by scene events. The repository has no React, Three.js, Papercraft, SceneHost, network or localStorage dependency. The production adapter resolves city and Landmark IDs through the existing CityDefinition registry; pure validation accepts an injected lookup context.

Beijing and Guangzhou are the first flagship city templates. Third-city work is deferred. Travel Desk includes text memories, local photo selection and PNG artwork export. There is no network photo upload, image editor, AI processing, cloud sync or account identity.

## Data and validation

`JournalEntry` holds a stable local ID, registered city ID, optional Landmark ID in that city, user title and note, optional user-entered `visitedOn`, ISO creation/update timestamps and photo IDs. `visitedOn` is a personal claim, not verified physical travel. IDs are lower-case stable ASCII IDs, at most 80 characters. Title uses 1–100 Unicode code points; note uses at most 2000 code points. Calendar dates and UTC ISO timestamps are validated, and updates cannot predate creation. Photo ID references must be unique and at most eight. Invalid stored rows fail reads rather than being silently treated as valid.

`JournalPhoto` holds ID, entry ID, MIME, byte size, timestamp and the original Blob. Accepted MIME values are JPEG, PNG and WebP; the maximum size is 10 MiB. Before a transaction, the repository checks MIME, size and a small file-signature prefix. This is **not full image decoding, sanitization or malware inspection**. The original Blob may retain EXIF and GPS metadata. No automatic stripping or upload occurs. Future export/share work must address metadata and content safety separately.

## IndexedDB layout and atomic operations

Database `crafttravel-journal`, version 1:

| Store | Key | Indexes |
| --- | --- | --- |
| `entries` | `id` | `byCityId`, `byLandmarkId` |
| `photos` | `id` | `byEntryId` |

The native IndexedDB adapter opens version 1. On first creation, it creates missing stores and indexes without deleting records. A newer database triggers `UNSUPPORTED_VERSION`; it is never deleted or downgraded. A blocked open returns `STORAGE_UNAVAILABLE`. Every operation opens a connection and closes it after completion, abort or failure. Database version changes close the connection.

Record creation uses a single-store `add` transaction. Photo add, photo delete and entry delete use one readwrite transaction over both stores. Photo add first reads the parent, checks the eight-photo limit, then adds the Blob and updates `photoIds` in the same transaction. Photo delete removes the Blob and reference in one transaction. Entry delete removes all photos found by `byEntryId` and the Entry together. IndexedDB serializes overlapping readwrite transactions, so rapid writes to one Entry cannot overwrite each other's photo IDs. A request's success alone is not reported as saved: the repository resolves success only on transaction completion. Request failure or explicit validation abort returns an error and leaves no partial write. Blob signature reading occurs before opening the transaction.

The repository exposes `createEntry`, `getEntry`, `listEntries`, `updateEntry`, `deleteEntry`, `addPhoto`, `getPhoto`, `listPhotosForEntry` and `deletePhoto`. Results are discriminated `{ok:true,value}` or `{ok:false,code,message}` with `VALIDATION_ERROR`, `NOT_FOUND`, `STORAGE_UNAVAILABLE`, `QUOTA_EXCEEDED`, `UNSUPPORTED_VERSION` and `UNKNOWN_ERROR`. ID and clock functions are injected for deterministic tests; the default ID source is `crypto.randomUUID()`.

## Local storage and future work

IndexedDB availability and quotas depend on browser policy, private mode and free space. Failed writes are surfaced to callers. This version does not promise persistence against browser data clearing, device loss or quota eviction. Database upgrades must preserve both stores and should add explicit migration tests before raising the version; never use `deleteDatabase()` as error recovery.

The Travel Desk opens `src/app/journal/JournalPanel.tsx` as an in-place paper journal. It uses `createLocalJournalRepository()` directly: the city filter and optional Landmark choices derive from registered CityDefinitions, while entry data stays in IndexedDB. The UI waits for repository success before showing saved or deleted state. New entries can set city and Landmark; edits change only title, note and optional visit date because the V1 update API does not change location. Delete requires a confirmation that associated photos are removed too. Closing the panel restores focus to its Travel Desk opener and does not change product URL/history, canvas count or Progress V1.

The panel reports loading, empty, saving, deleting and storage errors; it keeps draft input on failed writes. It states that IndexedDB is local to this browser, no account or upload exists, and clearing browser data or changing devices may lose entries. It offers PNG artwork export and a bounded complete Journal ZIP backup/restore workflow. Original-photo metadata remains in local source Blobs. AI image generation and cloud sync remain separate future decisions.

## Verification

Vitest uses dev-only `fake-indexeddb` for validation, CRUD, Blob roundtrip, rapid writes, transaction rollback, storage errors, corrupt rows and future-version handling. `tests/journal/browser-smoke.mjs` uses an isolated Chromium BrowserContext and a strict-port local Vite server to verify real IndexedDB persistence across reloads. It never accesses the developer's normal browser profile.

P20-B adds pure UI-model tests and isolated Playwright tests for create → reload → edit → confirmed delete, Beijing/Guangzhou filters, Progress isolation and scene canvas counts. See `tests/e2e/journal.e2e.ts` and `docs/E2E_TESTING.md` for runner behavior.

## P20-C local photo interface

Each saved Entry card owns a `JournalPhotoGallery`. It reads photos with `listPhotosForEntry`, selects one local JPEG/PNG/WebP file with a native file input, checks type/size and Repository signature validation, verifies browser decoding, then calls `addPhoto`. The UI reloads the gallery after the Repository reports transaction completion. It never attaches a photo to an unsaved Entry or uploads it. Current V1 caps remain 10 MiB per file and eight photos per Entry. A selected file is stored as the original Blob; no resize, compression, EXIF/GPS removal or full image sanitization occurs.

A gallery turns loaded Blobs into temporary object URLs for thumbnails and a larger paper-photo preview. It revokes every URL when the gallery unmounts or replaces its photo list, including after deletion; URLs are never stored in IndexedDB. Escape and a visible close button dismiss the preview. Photo deletion has its own confirmation; the card updates only after `deletePhoto` succeeds and a fresh read succeeds. Repository failures leave the current list visible and show an error. Entry deletion continues to remove its associated photos atomically through the P20-A Repository.

The panel states that original photos remain in this browser, may contain device, date or GPS metadata, and may be lost through browser-data clearing, device changes or storage pressure. P20-F adds bounded local complete Journal ZIP backup/restore; cross-device sync is absent. P20-D paper journal composition consumes stable Entry/photo IDs and Repository reads rather than persisting object URLs or layout transforms. Any later export interface needs explicit user action, provenance/privacy review and a separate metadata policy before image bytes leave the browser.

## P20-D fixed composition and local PNG

`src/journal/composition/layout.ts` contains pure 1200×1600 geometry, photo slots, text wrapping with injected metrics, explicit overflow rejection and safe filenames. One template supports zero photos, one main photo, or one main plus up to three secondary photos. `Entry.photoIds` determines the stable first-four order. Extra photos remain untouched and the panel explains the four-photo limit.

The renderer waits for browser fonts, uses local serif fallbacks, decodes each Blob as an ImageBitmap, draws with contain scaling, closes each bitmap in finally, and returns a Canvas-encoded PNG Blob. It writes no database state. Chinese and Latin text wrap within fixed bounds; page overflow blocks generation with an explicit message rather than silently truncating. Previews and downloads use that same encoded Blob, so their layouts are identical. A failed read, decode, Canvas context or encoding displays an error. Closing during rendering suppresses subsequent UI updates and URL creation; completed work releases its bitmap resources. Preview object URLs are revoked on unmount and reused during repeated downloads to avoid accumulating URLs.

Canvas redraw does not copy original JPEG/WebP bytes or original EXIF/GPS blocks. E2E inspects actual downloaded PNG signature, dimensions and absence of an eXIf chunk, and compares original photo Blob bytes before/after export. This scope does not sanitize the original IndexedDB photo. The PNG is a flattened artwork, not a full Journal backup; ISSUE-015 remains open. No upload, server, PDF, layout persistence, template chooser or free-form editor was added.

## P20-E Landmark Journal integration

The generic Landmark card reads the current Progress repository snapshot and shows a virtual exploration stamp only when the registered city's active Landmark is actually discovered. Its record-memory button calls the existing App openTravelDesk path with a transient `{cityId, landmarkId}` intent. The existing transition returns success/failure; only a successful, still-current Desk arrival delivers the intent. A generation token and transition lock prevent duplicate delivery; native history navigation invalidates outstanding intents, including queued transitions. Leaving Desk clears any undelivered intent. URL, native history sequence, TravelSceneState, SceneHost and scene event contracts remain unchanged.

TravelDesk consumes each delivered intent once, opens JournalPanel and clears the App intent. JournalPanel validates the pair against CityDefinitions and initializes only the city and Landmark fields. Text and visit date remain blank. No Journal entry is created before an explicit save; cancellation, closing, failure and reload do not create or replay a memory. Invalid pairs display a readable error rather than choosing another city. Multiple memories may refer to the same Landmark, and manual new memories may refer to undiscovered Landmarks.

The Journal's separate virtual-stamp area derives discovered/undiscovered labels for every registered city and Landmark from the current Progress snapshot. It never writes Progress. Personal memories remain user-authored claims, not verified physical visits; photo selection does not prove presence. Decorative city marks in PNG artwork are not official certifications or discovery awards. ISSUE-015 remains open because PNG is flattened artwork and original EXIF/GPS plus complete-backup risks remain.

## P20-F complete Journal backup and non-destructive restore

See `JOURNAL_BACKUP.md` for Backup V1 format, canonical STORE-only ZIP profile, strict budgets, image dimension/decode checks, SHA-256/CRC semantics, user privacy warning and compatibility limits. Backup V1 is independent of IndexedDB V1. Repository gains `readBackupSnapshot()` and `restoreBackup(plan)` without changing existing records, stores, version or CRUD behavior. A readonly two-store snapshot prevents inconsistent exports. Read-only validation and merge preflight precede explicit confirmation. A bounded readwrite transaction re-reads and hashes local Blobs under the native IDB lock, rejects any stale full-snapshot evidence, and uses add-only writes. Empty/identical restores make no row writes. Only transaction completion reports success; failures abort and close handles.

The lazy data-management panel preserves unsaved drafts, blocks parallel local UI writes, handles cancellation before submission, distinguishes a committed restore from list-refresh failure, and restores focus on close. It exports all cities independent of filters. ZIP includes original photo metadata/bytes and is unencrypted; no Progress backup, cloud, sanitizer, automatic backup or encryption was added. ISSUE-015 is partially mitigated within the documented finite limits, not resolved.
