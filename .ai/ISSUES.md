# Known issues and risks

## ISSUE-001 — `scene.js` owns too many responsibilities

- Status: Mitigated by `CT-P2-CITY-ARCH-001`
- Evidence: Beijing palette, ground, vegetation, Temple geometry, and local visual composition now live in `src/cities/beijing/scene.js`; `src/papercraft/scene.js` remains responsible for lifecycle/reveal orchestration, movement, persistence, events, and debug state.
- Remaining impact: The top-level scene is substantially smaller but still combines several runtime concerns; a complete City Runtime does not yet exist.

## ISSUE-002 — Proximity and construction lifecycles are semantically detached

- Status: Mitigated by `CT-P1-LIFECYCLE-001`
- Evidence: `src/landmarks/lifecycle.ts` now separates durable Discovery, Presence, and Reveal; the Temple uses that lifecycle as its semantic source of truth. The legacy proximity utility remains for generic hysteresis/status compatibility.
- Remaining impact: Other landmarks and a future streaming/runtime layer do not yet exist, so the abstraction has only one scene integration.

## ISSUE-003 — City data is not extracted

- Status: Resolved for the P2 foundation
- Resolution: `CT-P2-CITY-ARCH-001` added render-independent CityDefinition types, validation, a thin registry, and Beijing/Temple data with stable IDs.
- Remaining scope: The schema is intentionally minimal and has not yet been reproduced by a second city.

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
- Evidence: Sixty-four Vitest tests cover proximity, Landmark lifecycle, CityDefinition, geography foundations, province geometry, and the preprocessing pipeline. Construction timing, localStorage integration, movement, events, UI, and visual output are browser-verified but do not have committed automated regression coverage.
- Impact: Runtime integration and visual regressions can still escape unit tests.

## ISSUE-008 — Main production chunk size

- Status: Open; re-verified 2026-12-09
- Evidence: `npm run build` for `CT-P3-GEO-DATA-002` produced 1,089.66 kB minified / 314.79 kB gzip and emitted Vite's chunk-size warning. This is unchanged from the accepted geography-foundation build, confirming that the offline pipeline did not enter the runtime bundle.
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

## ISSUE-011 — Authoritative city and landmark geography is not sourced

- Status: Open
- Evidence: `docs/DATA_SOURCES.md` records no authoritative Beijing or Temple latitude/longitude source; P2 therefore leaves optional `geo` fields absent.
- Impact: Future nationwide projection and map placement cannot rely on CityDefinition geography yet.
- Current action: The geography foundation and province preprocessing pipeline support explicit CRS, provenance, MultiPolygon data, and dataset-derived bounds, but no authorized production province source or city/capital coordinates are integrated. Do not derive them from artistic `scenePosition`, polygon centroids, random repositories, or unknown-license data.
