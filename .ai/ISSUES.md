# Known issues and risks

## ISSUE-001 — `scene.js` owns too many responsibilities

- Status: Further mitigated by `CT-P5-SCENE-TRANSITION-001`
- Evidence: Beijing palette, ground, vegetation, Temple geometry, and local visual composition now live in `src/cities/beijing/scene.js`; `src/papercraft/scene.js` remains responsible for lifecycle/reveal orchestration, movement, persistence, events, and debug state.
- Remaining impact: Explicit mount/dispose and host ownership are now separate from Beijing orchestration, but the top-level Beijing scene still combines lifecycle, movement, persistence, events, and debug concerns; a complete City Runtime does not yet exist.

## ISSUE-002 — Proximity and construction lifecycles are semantically detached

- Status: Further mitigated by `CT-P9-SECOND-CITY-001`
- Evidence: Temple `historical-construction` and Canton Tower `vertical-assembly` both use the same durable Discovery/Presence/Reveal reducer while keeping renderer timelines local. Persistence occurs only after reveal completion and restore bypasses first-reveal animation.
- Remaining impact: Presence remains semantic-only; real asset streaming/unloading is not implemented.

## ISSUE-003 — City data is not extracted

- Status: Resolved for the current two-city foundation
- Resolution: Beijing/Temple and Guangzhou/Canton Tower use the same render-independent definitions, validation, stable-ID registry, optional geography boundary, and artistic positions without schema changes.
- Remaining scope: Large-registry loading, asset manifests, and production authoring workflow remain future work.

## ISSUE-004 — Landmark content is hardcoded in React

- Status: Resolved for the current Landmark content foundation by `CT-P8-CONTENT-001`
- Resolution: Temple and Canton Tower copy live in city content modules; React stores an active ID and renders both through the same generic registry path with no Guangzhou-specific JSX.
- P14: Source/evidence records and generic provenance display now cover the two current Landmarks. External loading, schema versioning, localization and time-sensitive travel content remain future decisions.

## ISSUE-005 — Persistence capability remains local-only

- Status: Mitigated by `CT-P7-PERSISTENCE-001`
- Evidence: `crafttravel:progress` V1 now validates and preserves Landmark discovery, Journey completion, and Encounter discovery through one best-effort repository; the Temple legacy key migrates without being deleted, and unknown future versions are protected from overwrite.
- Evidence added by P9: Temple and Canton Tower discoveries coexist and restore independently; Canton Tower adds no legacy or feature-specific key.
- Remaining impact: There is no midway Journey resume, timestamps, reset/import/export, account/cloud sync, server persistence, or multi-device conflict policy.

## ISSUE-006 — Movement is not pathfinding

- Status: Open
- Evidence: Beijing click movement is direct steering to a clamped raycast destination. Regional Journey now consumes a JourneyPlan and constrains the same direct movement to an authored paper corridor.
- Impact: The guided synthetic corridor prevents off-route wandering but is not NavMesh/pathfinding. Beijing local movement still has no reliable navigation around general blockers and rivers.

## ISSUE-007 — Automated coverage is narrow

- Status: Mitigated by `CT-P17-E2E-FOUNDATION-001`; remains open for broader device and performance coverage.
- Evidence: P17 adds isolated Playwright browser tests for direct links, history, canvas lifecycle, dual Beijing discovery, Progress V1 reload, genuine model pointer clicks, Desk counts, Guangzhou and the synthetic World Map. Vitest retains 190 pure logic tests across 28 files. The E2E runner captures page errors, console errors, unhandled rejections, failed screenshots, traces and runtime diagnostics.
- Remaining impact: Long-session memory/performance, mobile devices, visual quality across platforms, and all Journey flows are not covered by this first browser suite.

## ISSUE-008 — Main production chunk size

- Status: Open; re-verified 2026-12-12
- Evidence: P9 keeps index 214.37 kB / 69.03 kB gzip, Guangzhou 13.65 kB / 6.23 kB gzip, Beijing 15.87 kB / 7.21 kB gzip, World Map 7.10 kB / 3.20 kB gzip, Regional Journey 9.05 kB / 4.17 kB gzip, and shared harness 870.44 kB / 241.68 kB gzip. Vite still warns about the shared harness chunk.
- Impact: Future city growth requires code/asset splitting and performance budgets.
- Current action: Both cities, World Map, and Regional Journey remain separate dynamic chunks. Further shared-runtime splitting remains outside this task.

## ISSUE-009 — Locked development-tool dependency vulnerabilities

- Status: Open; assessed by `CT-P18-DEPENDENCY-AUDIT-001` on 2026-12-12; remediation remains pending. Prior “10 transitive findings” wording was inaccurate because three affected roots are direct dependencies.
- Evidence: `npm audit --json` returned 10 affected package nodes (1 Critical, 1 High, 8 Moderate) and 15 distinct GHSA advisories. The Critical node is direct dev dependency `vitest@4.0.15` (UI/API exposure conditions); the High node is direct dev dependency `vite@7.2.7` (including reachable dev-server file-access paths). Both commands returned vulnerability data, not registry or lockfile errors. Detailed ranges, chains, conditions and sources are in `docs/DEPENDENCY_SECURITY.md`.
- Production-tree nuance: `npm audit --omit=dev --json` returned one High node, Vite. Root `@vitejs/plugin-react` is currently in `dependencies` and pulls the Vite peer into npm's non-dev installation tree. This is not proof that Vite runs in the browser bundle; deployment output was not analyzed. Local binding to `127.0.0.1` reduces exposure but is not a fix.
- Impact: Development server, test UI/mocker and lint/build tooling have conditional file-access, code-execution or denial-of-service risks. No exploit test or external hosting review was performed; do not classify the findings as safe or production-exploitable without those conditions.
- Current action: Propose independent P19-A to upgrade Vite to at least 7.3.8 and Vitest/mocker to at least 4.1.12, then P19-B to upgrade typescript-eslint to at least 8.75.0 while verifying nested minimatch >=11.0.8. Validate each with npm audits, clean install, typecheck, Vitest, lint, build and full Playwright E2E. No package upgrade was made in P18.

## ISSUE-010 — Documentation drift

- Status: Resolved
- Resolution: Resolved by `CT-P0-CLOSEOUT-002` on 2026-12-08.
- Evidence: README, product design, roadmap, test plan, and city development guide now distinguish the current one-time construction from historical folding prototypes and pending long-term reveal language.

## ISSUE-011 — Authoritative city and landmark geography is not sourced

- Status: BLOCKED / source authorization unresolved
- Evidence: No authoritative Beijing, Guangzhou, Temple, or Canton Tower coordinate source is recorded; their optional `geo` fields remain absent.
- Impact: Future nationwide projection and map placement cannot rely on CityDefinition geography yet.
- Current action: The geography foundation and province preprocessing pipeline support explicit CRS, provenance, MultiPolygon data, and dataset-derived bounds, but no authorized production province source or city/capital coordinates are integrated. Do not derive them from artistic `scenePosition`, polygon centroids, random repositories, or unknown-license data.
- P12 gate: Standard maps are references, not an identified GIS boundary license. Tianditu and official results require exact dataset/CRS plus written derivative, redistribution and commercial rights; a separate map-review path remains unresolved. See `docs/DATA_SOURCES.md`.
- P13: Inquiry package prepared in `docs/geography-inquiry/`; awaiting external written evidence. Status remains BLOCKED.

## ISSUE-012 — World Map renderer is synthetic-only

- Status: Open by design
- Evidence: `/?scene=world-map-test` consumes `synthetic-world-map-processed`, labels itself `SYNTHETIC GEOGRAPHY / NOT PRODUCTION CHINA MAP`, and contains only Fixture North/South.
- Impact: Renderer behavior is validated, but the prototype cannot represent or be published as a real China map.
- Current action: Keep the default entry on Beijing. Require authorized province data, derived-data permission, and compliance review before production promotion.
- P12: Synthetic renderer cannot be promoted until all production GEO-GATE conditions pass.

## ISSUE-013 — Production navigation history is not yet defined

- Status: Open; introduced by P10.
- Evidence: Travel Desk navigation is session-local React state with no URL, browser-history, deep-link, or last-location persistence.
- Impact: Reload/back/deep-link behavior is intentionally unspecified for future production use.
- Current action: Decide navigation policy before adding a router or persistence fields.
- P11 update: Mitigated by native product URL/history support. Future startup landing policy, account-aware restore, and route syntax remain open.

## ISSUE-014 — Summer Palace miniature needs a visual refinement pass

- Status: PARTIALLY MITIGATED by `CT-P16-SUMMER-VISUAL-001` on 2026-12-12.
- Evidence: Isolated software-WebGL captures at 1440×900 and 1024×768 show a larger printed lake, staggered hill folds, and two upright folded-volume pavilions at the completed and restored poses. The Summer site stays inside both initial frames after shifting the existing camera subject toward the midpoint of the two Beijing landmarks. The nearby pine and stray ground drift marks no longer overlap the garden ring. The mid-rise view separates lake, hill and pavilion phases; no visible clipping or z-fighting was observed in the captured views.
- Remaining impact: The far initial view is still small and intentionally softened by the macro depth-of-field lens; the paper site reads clearly only when approached. This is not yet a polished distant landmark silhouette, so the issue remains open for a later visual acceptance pass. Captures: `/private/tmp/crafttravel-p16-final-{initial,mid,revealed,restored}-{1440x900,1024x768}.png`.
