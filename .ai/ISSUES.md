# Known issues and risks

## ISSUE-001 — `scene.js` owns too many responsibilities

- Status: Further mitigated by `CT-P5-SCENE-TRANSITION-001`
- Evidence: Beijing palette, ground, vegetation, Temple geometry, and local visual composition now live in `src/cities/beijing/scene.js`; `src/papercraft/scene.js` remains responsible for lifecycle/reveal orchestration, movement, persistence, events, and debug state.
- Remaining impact: Explicit mount/dispose and host ownership are now separate from Beijing orchestration, but the top-level Beijing scene still combines lifecycle, movement, persistence, events, and debug concerns; a complete City Runtime does not yet exist.

## ISSUE-002 — Proximity and construction lifecycles are semantically detached

- Status: Mitigated by `CT-P1-LIFECYCLE-001`
- Evidence: `src/landmarks/lifecycle.ts` now separates durable Discovery, Presence, and Reveal; the Temple uses that lifecycle as its semantic source of truth. The legacy proximity utility remains for generic hysteresis/status compatibility.
- Remaining impact: Other landmarks and a future streaming/runtime layer do not yet exist, so the abstraction has only one scene integration.

## ISSUE-003 — City data is not extracted

- Status: Resolved for the P2 foundation
- Resolution: `CT-P2-CITY-ARCH-001` added render-independent CityDefinition types, validation, a thin registry, and Beijing/Temple data with stable IDs.
- Remaining scope: The schema is intentionally minimal and has not yet been reproduced by a second city.

## ISSUE-004 — Landmark content is hardcoded in React

- Status: Resolved for the current Landmark content foundation by `CT-P8-CONTENT-001`
- Resolution: Temple title, summary, architecture/history sections, paper-card details, and travel note now live in validated `src/content/beijing.ts`; React stores an active ID and renders registry content generically.
- Remaining scope: Temple is the only production Landmark content. External loading, schema versioning, localization, and citation/provenance remain future decisions.

## ISSUE-005 — Persistence capability remains local-only

- Status: Mitigated by `CT-P7-PERSISTENCE-001`
- Evidence: `crafttravel:progress` V1 now validates and preserves Landmark discovery, Journey completion, and Encounter discovery through one best-effort repository; the Temple legacy key migrates without being deleted, and unknown future versions are protected from overwrite.
- Remaining impact: There is no midway Journey resume, timestamps, reset/import/export, account/cloud sync, server persistence, or multi-device conflict policy.

## ISSUE-006 — Movement is not pathfinding

- Status: Open
- Evidence: Beijing click movement is direct steering to a clamped raycast destination. Regional Journey now consumes a JourneyPlan and constrains the same direct movement to an authored paper corridor.
- Impact: The guided synthetic corridor prevents off-route wandering but is not NavMesh/pathfinding. Beijing local movement still has no reliable navigation around general blockers and rivers.

## ISSUE-007 — Automated coverage is narrow

- Status: Open
- Evidence: One hundred sixty-two Vitest tests across twenty-three files now also cover LandmarkContent validation, injected definition resolution, duplicate detection, synthetic content, deterministic lookup, and unknown-ID behavior. Full scene/localStorage integration, construction timing, listener cleanup, movement, DOM integration, UI, and visual output remain browser-verified rather than committed end-to-end automation.
- Impact: Runtime integration and visual regressions can still escape unit tests.

## ISSUE-008 — Main production chunk size

- Status: Open; re-verified 2026-12-09
- Evidence: `CT-P4-WORLD-MAP-001` dynamically split the build into index 201.79 kB / 64.85 kB gzip, shared harness 869.71 kB / 241.46 kB gzip, Beijing scene 18.06 kB / 7.93 kB gzip, and prototype world-map scene 6.63 kB / 2.98 kB gzip. Vite still warns about the 869.71 kB shared harness chunk.
- Impact: Future city growth requires code/asset splitting and performance budgets.
- Current action: The prototype scene is query-loaded rather than added to Beijing's scene chunk. Further shared-runtime splitting remains outside this task.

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

## ISSUE-012 — World Map renderer is synthetic-only

- Status: Open by design
- Evidence: `/?scene=world-map-test` consumes `synthetic-world-map-processed`, labels itself `SYNTHETIC GEOGRAPHY / NOT PRODUCTION CHINA MAP`, and contains only Fixture North/South.
- Impact: Renderer behavior is validated, but the prototype cannot represent or be published as a real China map.
- Current action: Keep the default entry on Beijing. Require authorized province data, derived-data permission, and compliance review before production promotion.
