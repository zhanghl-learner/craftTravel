# Latest Handoff

- Updated: 2026-12-11
- Task starting baseline: `4c2e0d9795bfa5585d1318fbb61f93bb151b2f9c`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P7-PERSISTENCE-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## Progress model and ownership

- The fixed primary key is `crafttravel:progress`; current schema version is 1.
- V1 stores only `landmarks[id].discovered`, `journeys[id].completed`, and `encounters[id].discovered` booleans under stable ASCII IDs.
- It never stores route midpoint, traveler position, current scene, selection, renderer, camera, mesh, transform, hinge, or animation state.
- `src/progress/schema.ts` owns validation/normalization and pure immutable updates. `store.ts` owns injected IO and repository behavior. `runtime.ts` supplies the browser adapter and one application singleton.
- Sequential Temple, Encounter, and Journey mutations share the repository's current snapshot and cannot overwrite one another with stale scene snapshots.

## Compatibility and failure policy

- When the current document is absent, `crafttravel:temple-built-v11 = built` migrates to discovered `temple-of-heaven`; the legacy key remains.
- A valid current V1 document always wins over legacy data. Temple discovery still writes the legacy marker best-effort for prototype rollback compatibility.
- Corrupt JSON or invalid V1 falls back to empty and may be replaced by a later valid mutation.
- Unsupported future versions fall back in memory with current-key writes blocked, preserving the unknown raw document.
- Storage reads, writes, quota/security failures, and migration-save failure do not throw into gameplay. A failed migration save still restores Temple discovery for the current session.

## Scene integration

- Beijing reads Temple discovery from the repository and restores `DISCOVERED + REVEALED` without construction replay; construction completion marks discovery through the repository.
- Regional Journey persists Encounter discovery before its first-discovery event and persists Journey completion before the completion event/transition.
- A persisted Scenic Encounter initializes its revealed-ID set and card hinges in the completed state, with no repeated unfold or `crafttravel:journey-encounter` event.
- Completed journeys remain replayable and always start at overall progress zero. Segment progress and traveler position are not persisted.
- Read-only debug fields expose progress version/source and whether the Journey was previously completed; product UI does not depend on them.

## Browser acceptance

Observed in isolated Chrome/SwiftShader against local Vite on 2026-12-11:

- Legacy migration: legacy `built` with no current key restored Temple `DISCOVERED + REVEALED`, created V1, retained the legacy marker, and used one canvas.
- V1-only restore: after removing the legacy key, reload used source `CURRENT` and kept Temple revealed.
- First Journey: started at progress 0 with no prior completion or revealed encounter; completion produced exactly one Encounter event and one completion event.
- Coexistence: final V1 contained Temple discovery, `synthetic-walk-demo` completion, and `fixture-scenic-reveal` discovery simultaneously.
- Replay: started at progress 0, reported previous completion, began with the Scenic Encounter revealed, and emitted zero repeated Encounter events.
- Midway policy: a 28.70% journey position was abandoned; reload/re-entry returned to progress 0 while retaining Encounter discovery.
- Lifecycle: World Map → Journey → World Map → Beijing → World Map maintained exactly one canvas at each settled checkpoint.
- The replay frame was captured and visually inspected; the Scenic paper cards remained in their revealed state.
- Captured page/log errors: none.

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 154 tests across 22 files (140 previous, 14 new).
- `npm run lint`: passed.
- `npm run build`: passed; final run transformed 68 modules in 1.50 s.
- `git diff --check`: passed after documentation closeout.
- Outputs: index 210.25 kB / 67.39 kB gzip; progress runtime 3.72 kB / 1.54 kB gzip; World Map 7.10 kB / 3.20 kB gzip; Regional Journey 9.02 kB / 4.15 kB gzip; synthetic Journey/domain 9.24 kB / 3.21 kB gzip; Beijing 16.80 kB / 7.49 kB gzip; shared harness 870.44 kB / 241.68 kB gzip.
- Existing non-blocking shared-chunk warning remains.

## Files changed

- `AGENTS.md`
- `src/progress/**`
- `src/app/App.tsx`
- `src/papercraft/scene.js`
- `src/regional-journey/scene.js`
- `tests/progressSchema.test.ts`
- `tests/progressMigration.test.ts`
- `tests/progressStore.test.ts`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`
- `.ai/HANDOFF.md`

Dependencies changed: No.

## Remaining persistence decisions

- Journey midpoint resume, checkpoint compatibility, and future schema migration policy.
- Timestamps and journal/stamp/photo evidence semantics.
- Reset, export/import, and privacy UX.
- Optional accounts, cloud/server sync, multi-device conflicts, and retention policy.
- Legacy Temple compatibility-write removal version.

## Recommended next ChatGPT action

Review and accept `CT-P7-PERSISTENCE-001`. Do not begin another implementation task until product direction selects the next scope.
