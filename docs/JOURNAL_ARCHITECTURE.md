# Local Travel Journal V1

## Boundary

`src/journal/` stores user-authored memories independently of Progress V1. `crafttravel:progress` remains the only source of virtual Landmark discovery, Journey completion and Encounter discovery. Journal entries are never auto-created by scene events. The repository has no React, Three.js, Papercraft, SceneHost, network or localStorage dependency. The production adapter resolves city and Landmark IDs through the existing CityDefinition registry; pure validation accepts an injected lookup context.

Beijing and Guangzhou are the first flagship city templates. Third-city work is deferred. P20-A adds no journal UI, uploads, image editor, AI processing, cloud sync or account identity.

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

P20-B can present an Entry form and local photo picker through the repository's result API, show virtual stamps by separately reading Progress V1, and keep personal `visitedOn` distinct from verified discovery. UI should explain local-only storage and original-photo metadata before any export/sharing feature is added. AI image generation and cloud sync remain separate future decisions.

## Verification

Vitest uses dev-only `fake-indexeddb` for validation, CRUD, Blob roundtrip, rapid writes, transaction rollback, storage errors, corrupt rows and future-version handling. `tests/journal/browser-smoke.mjs` uses an isolated Chromium BrowserContext and a strict-port local Vite server to verify real IndexedDB persistence across reloads. It never accesses the developer's normal browser profile.
