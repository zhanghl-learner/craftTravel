# Known issues and risks

## ISSUE-001 — `scene.js` owns too many responsibilities

- Status: Open
- Evidence: `src/papercraft/scene.js` owns art, layout, traveler, movement, construction, persistence, events, and debug state.
- Impact: It is a Phase 0 prototype monolith and cannot be copied safely for many cities.
- Current action: `CT-P1-LIFECYCLE-001` extracts lifecycle semantics only; broader scene decomposition remains pending.

## ISSUE-002 — Proximity and construction lifecycles are semantically detached

- Status: Mitigated by `CT-P1-LIFECYCLE-001`
- Evidence: `src/landmarks/lifecycle.ts` now separates durable Discovery, Presence, and Reveal; the Temple uses that lifecycle as its semantic source of truth. The legacy proximity utility remains for generic hysteresis/status compatibility.
- Remaining impact: Other landmarks and a future streaming/runtime layer do not yet exist, so the abstraction has only one scene integration.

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
- Evidence: Eleven Vitest tests cover proximity and pure Landmark lifecycle transitions. Construction timing, localStorage integration, movement, events, UI, and visual output are browser-verified but do not have committed automated regression coverage.
- Impact: Runtime integration and visual regressions can still escape unit tests.

## ISSUE-008 — Main production chunk size

- Status: Open; re-verified 2026-12-08
- Evidence: `npm run build` for `CT-P1-LIFECYCLE-001` produced 1,087.04 kB minified / 313.49 kB gzip and emitted Vite's chunk-size warning.
- Impact: Future city growth requires code/asset splitting and performance budgets.
- Current action: Record only; build-configuration and dependency changes are outside this task.

## ISSUE-009 — Historical npm audit findings

- Status: Historical record only
- Evidence: `docs/DEV_LOG.md` recorded 10 transitive findings on 2026-12-07.
- Impact: Current applicability is unknown.
- Current action: Do not claim they remain without a fresh audit; no dependency changes in this task.

## ISSUE-010 — Documentation drift

- Status: Resolved
- Resolution: Resolved by `CT-P0-CLOSEOUT-002` on 2026-12-08.
- Evidence: README, product design, roadmap, test plan, and city development guide now distinguish the current one-time construction from historical folding prototypes and pending long-term reveal language.
