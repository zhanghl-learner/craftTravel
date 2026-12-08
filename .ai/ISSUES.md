# Known issues and risks

## ISSUE-001 — `scene.js` owns too many responsibilities

- Status: Open
- Evidence: `src/papercraft/scene.js` owns art, layout, traveler, movement, construction, persistence, events, and debug state.
- Impact: It is a Phase 0 prototype monolith and cannot be copied safely for many cities.
- Current action: Document only; no refactor in CT-P0-CLOSEOUT-001.

## ISSUE-002 — Proximity and construction lifecycles are semantically detached

- Status: Open
- Evidence: `src/travel/proximity.ts` models reversible fold/open states while the Temple uses one-time `UNBUILT / BUILDING / BUILT` state in `scene.js`.
- Impact: Future landmark APIs could expose contradictory state.
- Current action: Await DISC-002.

## ISSUE-003 — City data is not extracted

- Status: Open
- Evidence: Beijing layout and landmark construction are hardcoded in `scene.js`.
- Impact: A second city would encourage duplication without an approved data boundary.

## ISSUE-004 — Landmark content is hardcoded in React

- Status: Open
- Evidence: Temple description and history are embedded in `src/app/App.tsx`.
- Impact: Content cannot yet be independently loaded, validated, cited, or localized.

## ISSUE-005 — Persistence is a prototype key

- Status: Open
- Evidence: `crafttravel:temple-built-v11` stores a single built flag.
- Impact: No schema version, migration, multi-landmark discovery, export/import, or account sync.

## ISSUE-006 — Movement is not pathfinding

- Status: Open
- Evidence: Click movement is direct steering to a clamped raycast destination.
- Impact: No route graph or reliable navigation around general blockers, rivers, or cities.

## ISSUE-007 — Automated coverage is narrow

- Status: Open
- Evidence: Four Vitest tests cover only the proximity utility.
- Impact: Construction, persistence, movement, events, UI, browser flows, and visual output lack automated regression coverage.

## ISSUE-008 — Main production chunk size

- Status: Open; re-verified 2026-12-08
- Evidence: `npm run build` produced 1,085.87 kB minified / 313.09 kB gzip and emitted Vite's chunk-size warning.
- Impact: Future city growth requires code/asset splitting and performance budgets.
- Current action: Record only in Phase 0; no build-configuration or dependency changes are authorized in this task.

## ISSUE-009 — Historical npm audit findings

- Status: Historical record only
- Evidence: `docs/DEV_LOG.md` recorded 10 transitive findings on 2026-12-07.
- Impact: Current applicability is unknown.
- Current action: Do not claim they remain without a fresh audit; no dependency changes in this task.

## ISSUE-010 — Documentation drift remains possible outside allowed files

- Status: Open
- Evidence: `README.md` still uses earlier unfold wording.
- Impact: Readers may confuse historical reveal language with current construction behavior.
- Current action: Recorded only because CT-P0-CLOSEOUT-001 does not authorize README edits.
