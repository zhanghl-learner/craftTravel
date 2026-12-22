# Confirmed decisions

DEC-031 B4A: The approved task permits only the explicit Beijing sandbox
variant to open the existing Temple cultural Reader after completed/restored
or current-session unsaved discovery. Reuse the single App-owned
GuideSessionOwner and SceneSuspensionLease, revalidate the committed instance
and discovery on click, and provide sandbox context text without claiming 3D
hotspots. The paper Reader remains the default presentation. B4B hotspots,
B4C Journal, new facts, Host/Lease/Progress contracts and art remain separate.


DEC-030 B3: Per user-approved `CT-P22B3-LANDMARK-PROGRESS-INTEGRATION-001`,
the formal Beijing sandbox variant alone consumes the existing authoritative
Progress repository. Per-instance discovery activates only after SceneHost
accepts a ready landscape; actual player crossing the 11.7-unit plaza radius
starts the existing 3.4 s Temple construction. Completion alone records
globally stable `temple-of-heaven`; restored progress is fully built.
Unfinished/disposed instances do not commit, and save failure is reported as
unsaved. Isolated previews remain full/replayable without a repository. This
does not authorize B4 or other domain migration.


DEC-029 B2: The user-approved B2 task accepts the B1 visual gate and permits
only an explicit Beijing sandbox product variant. `?city=beijing&runtime=sandbox`
selects the preview; missing or unsupported runtime normalizes to the existing
product location. The ordinary Beijing entry remains Papercraft. A narrow
sandbox SceneModule readiness/quality bridge belongs to its mounted instance;
the single SceneHost and Lease semantics remain unchanged. The sandbox offers
exploration without Progress, Journal, Guide, hotspot or discovery integration.
B3 and later content migration remain separate decisions.

DEC-028 B1 R1: Keep the legacy Beijing 15 s window and >1.6 simulation
threshold, and the Summer two-label geometry requirement; stabilize only the
test sampling/ready condition based on captured failures. Confirm real GLB
request completion and old/new ownership in the dev-only Adapter test. Keep
Playwright artifacts outside the served Vite root during full regression, then
copy evidence after the server stops; Vite was observed reloading pages when
trace HTML appeared under `frames/`. No product Runtime, visual, dependency or
global test-config decision is made by this R1. Independent B1 visual approval
and any B2 migration remain separate.

DEC-027 B1: Use a sandbox-only SceneModule and stable loading-aware lifecycle
bridge with the existing SceneHost and SuspensionLease. Keep the production
loader, Runtime, city registry, routes, content, Progress and frozen landscape
unchanged. This Gate validates ownership only; B2 product migration requires a
separate decision. B0 R1 has independent visual acceptance per B1 intake.

DEC-026 R1: accept the scoped `CT-P22B0-R1-LIFECYCLE-VISUAL-CLOSEOUT` repair of the
isolated B0 landscape capability and its evidence. The prior B0 result is
`REWORK_REQUIRED` until this R1 engineering gate and independent visual review finish.
P22-A and Sandbox Art V1.0 are accepted; ISSUE-021 remains open. This decision does not
authorize B1, Host/Lease, formal product integration or an art redesign.

DEC-025 V3: accept Gate4b and V1 engineering evidence, accept V2 with the preserved software
WebGL timing-sensitivity risk, and keep P22-A pending final independent visual sign-off.
Art V1.0 remains accepted; no further code/config/test change is authorized by documentation
closeout. P22-B remains separate.

DEC-024 R2c: use a 0.35s no-progress cancellation window without changing speed/substeps or
surface authority; keep standard DPR1.5 and add session-only high DPR2/softer shadow radius;
explicitly dispose all InstancedMesh buffers. Keep measured M4 60 FPS evidence separate from
SwiftShader regression and do not sacrifice Art V1 material split merely for advisory 180 draws.

## DEC-023 — Freeze Sandbox Art V1.0 after accepted independent score

The user accepted R2b-R2 at ChatGPT's independent **85/100**. Gate 4b verified two independent
77/77 full E2E runs and byte-identical production output on `06fefdc`. Freeze current art,
assets, layout, camera and behavior; further water/light/richness work is non-blocking debt,
not authorization to reopen design. R2c/P22-B remain separate.

## DEC-022 — Natural assets replace defective procedural overlays

Confirmed by R2b-R2 task: keep frozen Temple/camera/layout and use Blender-authored paired
tree LODs, instanced grass-cap cliff modules and continuous 3D ridges. Remove old tree
requests rather than stacking new assets. Old files remain historical; R2c/P22-B remain out.

## DEC-021 — R2b-R1 art stays inside the single isolated landscape

- Status: Confirmed by `CT-P22A-R2B-R1-SCENE-ART-DIRECTION-001`.
- Date: 2026-12-16.
- Decision: Keep the existing orthographic camera, movement/surface authority, CC0 GLB lineage,
  formal-product isolation and 15 MiB/250-call/200k-triangle budgets. Use local instanced
  procedural crowns, rocks, blooms and three-dimensional mountain meshes to improve read while
  preserving authored paths, bridge sampling and six Temple nodes.
- Consequences: Approved R2b fixed camera/tree-count test values are updated; R1/R2a/formal tests
  and assets stay untouched. Direction remains pending visual acceptance and does not authorize
  R2c or P22-B.

## DEC-020 — Journal V1 is local and separate from Progress

- Status: Confirmed by `CT-P20A-JOURNAL-FOUNDATION-001` task.
- Date: 2026-12-12.
- Decision: Keep personal entries and original photo Blobs in a versioned IndexedDB Journal domain. Keep virtual discovery in Progress V1. No automatic Journal creation, account, upload, AI processing or third-city work in P20-A.
- Consequences: UI and future sync/export need explicit follow-up tasks; original photos may retain EXIF/GPS metadata.
- Source: `docs/JOURNAL_ARCHITECTURE.md`.

## DEC-001 — React/scene event boundary

- Status: Confirmed
- Date: 2026-12-08 (normalized from Phase 0 implementation)
- Context: React owns UI while Three.js/Papercraft owns realtime rendering.
- Decision: Communicate through DOM `crafttravel:*` CustomEvents; keep React out of the render loop. Treat `window.__craftTravel` as debug/inspection only.
- Reason: Preserves separation between UI state and realtime rendering.
- Consequences: Event contracts need stable names and payloads.
- Source: `docs/ARCHITECTURE.md`, `src/app/App.tsx`, `src/papercraft/scene.js`.

## DEC-002 — Preserve the Papercraft upstream boundary

- Status: Confirmed
- Date: 2026-12-07
- Context: CraftTravel vendors Papercraft runtime plumbing and harness.
- Decision: Keep `src/papercraft/harness.js` and `src/vendor/papercraft/lib/` upstream-aligned; put CraftTravel behavior in owned modules.
- Reason: Reduce divergence and preserve a clear third-party boundary.
- Consequences: Runtime changes require explicit architecture review.
- Source: `AGENTS.md`, `THIRD_PARTY_NOTICES.md`, `docs/DEV_LOG.md`.

## DEC-003 — Do not reuse countryside example content

- Status: Confirmed
- Date: 2026-12-07
- Context: Papercraft examples demonstrate technique, not CraftTravel content.
- Decision: CraftTravel's Beijing scene, silhouettes, prints, palette, UI, and character are original.
- Reason: Preserve subject specificity and avoid example-scene leakage.
- Consequences: Each city needs original art direction and assets.
- Source: `AGENTS.md`, `THIRD_PARTY_NOTICES.md`, `docs/DEV_LOG.md`.

## DEC-004 — Phase 0 is a Beijing local test card

- Status: Confirmed
- Date: 2026-12-07
- Context: Phase 0 validates the core material and interaction loop.
- Decision: Use an artistic Beijing local scene, not a nationwide or administrative map.
- Reason: Bound Phase 0 to a testable vertical slice.
- Consequences: It must not be presented as real GIS or navigation.
- Source: `README.md`, `docs/PRODUCT_DESIGN.md`, `src/app/App.tsx`.

## DEC-005 — Separate geographic and artistic coordinates

- Status: Confirmed principle
- Date: 2026-12-07
- Context: Future map locations and city-scene layouts serve different purposes.
- Decision: Keep longitude/latitude distinct from local artistic scene coordinates.
- Reason: Real geography cannot directly define stylized paper composition.
- Consequences: A future projection and mapping boundary is required.
- Source: `AGENTS.md`, `docs/CITY_DEVELOPMENT_GUIDE.md`.

## DEC-006 — Future cities are data-driven

- Status: Confirmed principle
- Date: 2026-12-07
- Context: City expansion must not add city-specific branches to core logic.
- Decision: Stable city/landmark IDs and independently loadable city content will drive future expansion.
- Reason: Avoid copying the Phase 0 monolith per city.
- Consequences: Final schema/runtime APIs remain to be designed.
- Source: `AGENTS.md`, `docs/CITY_DEVELOPMENT_GUIDE.md`.

## DEC-007 — Phase 0 uses one-time historical construction

- Status: Confirmed current implementation; not a long-term universal rule
- Date: 2026-12-07
- Context: Reversible fold/book/insert mechanisms were explored and superseded.
- Decision: The current Temple uses `UNBUILT → BUILDING → BUILT` with falling paper volumes and sign insertion.
- Reason: Historical rationale not fully documented; `DEV_LOG.md` records the implementation sequence and visual revisions.
- Consequences: Generic proximity semantics no longer describe the Temple lifecycle.
- Source: `docs/DEV_LOG.md`, `src/papercraft/scene.js`.

## DEC-008 — Completed Temple remains built

- Status: Confirmed current implementation
- Date: 2026-12-07
- Context: The construction event represents a first discovery.
- Decision: Leaving the area does not remove or refold the Temple.
- Reason: Historical rationale not fully documented.
- Consequences: Distance affects framing/blur, not durable discovery.
- Source: `docs/DEV_LOG.md`, `src/papercraft/scene.js`.

## DEC-009 — Phase 0 built state uses localStorage

- Status: Confirmed prototype decision
- Date: 2026-12-07
- Context: Reloads should retain the completed Temple.
- Decision: Store `built` under `crafttravel:temple-built-v11`.
- Reason: Minimal persistence suitable for Phase 0.
- Consequences: Versioning, migration, discovery schema, and multi-device behavior are unresolved.
- Source: `src/app/App.tsx`, `src/papercraft/scene.js`.

## DEC-010 — Click travel is direct steering

- Status: Confirmed current implementation
- Date: 2026-12-07
- Context: Phase 0 only needs local test-card movement.
- Decision: Raycast to the ground, clamp the destination, and steer directly toward it.
- Reason: Historical rationale not fully documented.
- Consequences: This is not route planning and cannot guarantee navigation around complex blockers.
- Source: `src/papercraft/scene.js`.

## DEC-011 — Hybrid Landmark Reveal Language

- Status: Confirmed
- Date: 2026-12-08
- Context: Discovery needs common product semantics without forcing every culture and landmark into one animation.
- Decision: Use unified Landmark Discovery with a hybrid reveal vocabulary. `historical-construction`, `popup-fold`, and `layered-unfold` are valid mechanism identities; only the first is implemented today.
- Reason: Reveal should fit the landmark's cultural, architectural, and visual meaning.
- Consequences: Mechanism identity is shared, while each implemented visual controller may differ.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-012 — Separate Discovery, Presence, Proximity, and Reveal

- Status: Confirmed
- Date: 2026-12-08
- Context: The legacy proximity utility mixes fold/open visual stages with distance transitions.
- Decision: Keep durable Discovery, scene Presence, proximity/trigger input, and visual Reveal as separate dimensions rather than one large enum.
- Reason: Distance, loading, first discovery, and animation completion have different lifetimes and owners.
- Consequences: The lifecycle core owns Discovery, Presence, and Reveal; the scene supplies distance and thresholds.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-013 — First discovery owns the full Reveal event

- Status: Confirmed
- Date: 2026-12-08
- Context: First discovery should remain a meaningful paper-physical event while revisits stay immediate.
- Decision: An undiscovered resting Landmark enters `REVEALING` on its discovery trigger and becomes `DISCOVERED + REVEALED` only after the full mechanism completes. Restored discoveries start revealed.
- Reason: Couples durable discovery completion to a successfully completed first reveal without replaying it on every visit.
- Consequences: Visual controllers report completion to the lifecycle reducer.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-014 — Landmark Discovery is durable

- Status: Confirmed
- Date: 2026-12-08
- Context: Rendering, distance, unloading, folding, or replay must not erase player history.
- Decision: No Presence, proximity, or visual change can transition `DISCOVERED` back to `UNDISCOVERED`.
- Reason: Discovery is player progress, not rendering state.
- Consequences: Future persistence and journal systems may enrich Discovery but cannot infer it from current visibility.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-015 — Temple uses historical-construction

- Status: Confirmed
- Date: 2026-12-08
- Context: The Phase 0 Temple visual is accepted and must become the first mechanism instance without redesign.
- Decision: Identify the Temple as `historical-construction` and adapt its existing tier/sign falling controller to the shared lifecycle.
- Reason: Preserves the accepted paper visual while establishing a reusable semantic boundary.
- Consequences: `popup-fold` and `layered-unfold` remain unimplemented future options.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`, `src/papercraft/scene.js`.

## DEC-016 — CityDefinition and CityScene are separate

- Status: Confirmed
- Date: 2026-12-08
- Context: Multi-city growth needs domain data without coupling it to rendering handles.
- Decision: Keep declarative CityDefinition data separate from city-specific Three.js/Papercraft scene composition.
- Reason: Data can be validated and referenced independently while each city retains a culturally specific paper world.
- Consequences: Runtime handles are returned by the city scene builder and looked up by stable ID.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-017 — City and Landmark IDs are stable ASCII identifiers

- Status: Confirmed
- Date: 2026-12-08
- Context: Display names can change or localize while persistence and references require durable identity.
- Decision: Use lowercase kebab-case ASCII identifiers; current values are `beijing` and `temple-of-heaven`.
- Reason: Stable machine identity must remain separate from user-facing names.
- Consequences: Lightweight validation rejects empty or malformed IDs and duplicate landmark IDs.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-018 — Geographic and artistic coordinates remain separate

- Status: Confirmed
- Date: 2026-12-08
- Context: Real-world geography and a stylized local paper composition serve different purposes.
- Decision: Represent optional authoritative latitude/longitude as `geo` and local paper-world placement as `scenePosition`.
- Reason: Artistic composition must not masquerade as GIS data.
- Consequences: Beijing `geo` remains absent until an authoritative source is recorded; Temple `scenePosition` is retained.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-019 — City data is render-independent and serializable-ish

- Status: Confirmed
- Date: 2026-12-08
- Context: City definitions need a small reusable domain boundary.
- Decision: City data may contain identity, names, coordinates, mechanism identity, and radii, but not Three.js objects, Papercraft handles, DOM/storage access, callbacks, or mutable runtime state.
- Reason: Keeps validation, references, and future content loading independent of a renderer.
- Consequences: Visual layout details and Reveal handles remain in city scene modules.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-020 — Top-level scene becomes a progressive runtime orchestrator

- Status: Confirmed
- Date: 2026-12-08
- Context: The Phase 0 scene combined Beijing art and application runtime behavior.
- Decision: Extract Beijing composition first while retaining lifecycle, movement, interaction, persistence, events, and debug wiring in `src/papercraft/scene.js`.
- Reason: Establishes a useful city boundary without an unsafe all-at-once rewrite.
- Consequences: Further runtime decomposition remains possible and is not implied complete.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-021 — Do not introduce generic landmark geometry factories yet

- Status: Confirmed
- Date: 2026-12-08
- Context: The Temple is the only implemented complex landmark geometry.
- Decision: Standardize identity, definition, lifecycle, and runtime lookup only; keep Temple construction explicit in the Beijing scene.
- Reason: A universal geometry/reveal plugin API would be speculative at the current scale.
- Consequences: Factory abstractions are reconsidered only after another real mechanism or city creates evidence.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-022 — Geo, national-map, and local-scene coordinates are separate domains

- Status: Confirmed
- Date: 2026-12-09
- Context: Geographic facts, nationwide-map layout, and city-local paper composition have different owners and semantics.
- Decision: Keep `GeoCoordinate`, `NationalMapCoordinate`, and `ScenePosition` as distinct types and coordinate spaces.
- Reason: Prevents sourced geography from being confused with normalized or artistic positions.
- Consequences: Render adapters, not geography logic, will eventually map national `x/y` into Three.js `x/z`.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-023 — China display projection uses Albers Equal Area Conic

- Status: Confirmed
- Date: 2026-12-09
- Context: A deterministic nationwide logical plane is needed before integrating province data.
- Decision: Use a spherical Albers Equal Area Conic display projection with central meridian 105°, standard parallels 25° and 47°, and latitude of origin 0°.
- Reason: Provides an explicit equal-area display foundation suitable for preprocessing and testing.
- Consequences: These are CraftTravel display parameters, not a claim about China's sole legal projection.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-024 — Geography projection remains renderer-independent

- Status: Confirmed
- Date: 2026-12-09
- Context: Projection and normalization should be reusable in preprocessing without loading the realtime scene.
- Decision: Implement projection, normalization, and map-art adjustment as pure TypeScript without Three.js, Papercraft, React, DOM, or storage dependencies.
- Reason: Keeps geography deterministic, testable, and outside the render loop.
- Consequences: Future map geometry consumes projected assets through a separate adapter.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-025 — Geographic source provenance is mandatory

- Status: Confirmed
- Date: 2026-12-09
- Context: Boundary and coordinate data cannot be evaluated safely without source and usage information.
- Decision: Every future geography dataset must retain dataset ID, provider, source CRS, and license/terms, with version, retrieval, and review metadata where available.
- Reason: Geography is sourced factual data, not anonymous render content.
- Consequences: Synthetic fixtures must be explicitly non-production; no production dataset is integrated by this task.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-026 — AdministrativeRegion and CityDefinition are separate domains

- Status: Confirmed
- Date: 2026-12-09
- Context: Administrative polygons and playable city definitions can share strings while representing different entities.
- Decision: Model province-level `AdministrativeRegion` separately from `CityDefinition`.
- Reason: Prevents administrative geometry, city content, and local scenes from collapsing into one schema.
- Consequences: Matching IDs do not imply type or lifecycle equivalence.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-027 — Capital anchors derive from authoritative city geography

- Status: Confirmed
- Date: 2026-12-09
- Context: Polygon centroids do not reliably represent capital-city locations.
- Decision: Future capital anchors must project approved `CityDefinition.geo` coordinates, not administrative polygon centroids.
- Reason: Anchors represent sourced cities rather than geometric centers.
- Consequences: No capital anchor can be produced until the relevant city geography has an approved source.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-028 — Artistic displacement occurs only after projection

- Status: Confirmed
- Date: 2026-12-09
- Context: A papercraft map may need spacing adjustments without corrupting factual coordinates.
- Decision: Apply optional offset/scale only to `NationalMapCoordinate` or later render coordinates.
- Reason: Source `GeoCoordinate` must remain immutable and auditable.
- Consequences: Art adjustments cannot be written back as geography.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-029 — World map and local city scene use separate spatial modes

- Status: Confirmed foundation
- Date: 2026-12-09
- Context: A nationwide map and a detailed city diorama require different scales and coordinate systems.
- Decision: Treat future `WORLD_MAP` and `CITY_LOCAL` as separate spaces connected by an explicit transition.
- Reason: Avoids one enormous shared Three.js world and coordinate ambiguity.
- Consequences: This task records the boundary only; it does not add mode state, routing, or transitions.
- Source: User + ChatGPT approval in `CT-P3-GEO-FOUNDATION-001`.

## DEC-030 — Province geography enters through offline preprocessing

- Status: Confirmed
- Date: 2026-12-09
- Decision: Provider data must be adapted to a normalized raw model and processed offline; runtime code does not call geography provider APIs.
- Consequences: The processing core remains deterministic and provider-independent.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-031 — Administrative metadata and geometry remain separate

- Status: Confirmed
- Date: 2026-12-09
- Decision: `AdministrativeRegion` and `AdministrativeRegionGeometry` are separate records linked by a validated stable region ID.
- Consequences: Administrative facts do not become renderer geometry, and geometry does not own region metadata.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-032 — Province geometry supports MultiPolygon and holes

- Status: Confirmed
- Date: 2026-12-09
- Decision: One region owns one MultiPolygon object that preserves every polygon, disconnected piece, outer ring, and hole.
- Consequences: Processing may not guess merges or silently remove islands.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-033 — Simplification occurs after projection

- Status: Confirmed
- Date: 2026-12-09
- Decision: Deterministic ring simplification operates in projected-coordinate space with an explicit tolerance.
- Consequences: It does not simplify degree coordinates, mutate raw input, change outer/hole roles, or emit invalid rings.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-034 — Nationwide bounds derive from approved input

- Status: Confirmed
- Date: 2026-12-09
- Decision: Projected bounds are calculated from all coordinates in the approved dataset rather than hardcoded as guessed China bounds.
- Consequences: Empty and degenerate datasets fail processing.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-035 — Province-map normalization preserves aspect ratio

- Status: Confirmed
- Date: 2026-12-09
- Decision: Province dataset fitting uses one uniform X/Y scale and derives the target height from the projected aspect ratio.
- Consequences: The normalized national map is centered without geographic stretching.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-036 — Raw geography is not redistributed by default

- Status: Confirmed
- Date: 2026-12-09
- Decision: Raw sources stay outside Git unless authorization explicitly permits redistribution; derived data is committed only when its terms also permit it.
- Consequences: Unclear licensing stops production intake.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-037 — Province ingestion does not imply capital geography

- Status: Confirmed
- Date: 2026-12-09
- Decision: Province geometry intake neither creates capital anchors nor populates city coordinates.
- Consequences: Capital geography remains a separately sourced and approved task.
- Source: User + ChatGPT approval in `CT-P3-GEO-DATA-002`.

## DEC-038 — World Map renderer consumes only processed geography

- Status: Confirmed
- Date: 2026-12-09
- Decision: The renderer accepts `ProcessedProvinceDataset`, never raw coordinates or provider payloads.
- Consequences: Projection and simplification stay outside the renderer and its runtime interaction loop.
- Source: User + ChatGPT approval in `CT-P4-WORLD-MAP-001`.

## DEC-039 — Region Group owns MultiPolygon interaction identity

- Status: Confirmed
- Date: 2026-12-09
- Decision: Every region is one logical group whose Polygon children share stable `regionId`, hover, and selection.
- Consequences: Hitting a detached island selects and raises the full logical region.
- Source: User + ChatGPT approval in `CT-P4-WORLD-MAP-001`.

## DEC-040 — World Map uses thick papercraft region geometry

- Status: Confirmed prototype decision
- Date: 2026-12-09
- Decision: Region polygons render as matte 0.26-unit die-cut cardstock with visible edge and contact shadow.
- Consequences: The map does not use zero-thickness GIS planes or glossy PBR surfaces.
- Source: User + ChatGPT approval in `CT-P4-WORLD-MAP-001`.

## DEC-041 — Polygon holes remain real render holes

- Status: Confirmed
- Date: 2026-12-09
- Decision: Inner rings become `THREE.Path` holes in the shape/extrusion rather than decorative marks.
- Consequences: The paper board remains visible through each hole.
- Source: User + ChatGPT approval in `CT-P4-WORLD-MAP-001`.

## DEC-042 — World Map prototype uses synthetic geography only

- Status: Confirmed
- Date: 2026-12-09
- Decision: Renderer development uses an explicitly labeled two-region processed fixture until production geography is authorized.
- Consequences: The prototype contains no real China boundary, province name, or capital coordinate.
- Source: User + ChatGPT approval in `CT-P4-WORLD-MAP-001`.

## DEC-043 — Default product entry remains Beijing during prototype stage

- Status: Confirmed
- Date: 2026-12-09
- Decision: `/` continues to load Beijing; only `/?scene=world-map-test` loads the synthetic map.
- Consequences: Invalid scene queries safely fall back to Beijing and prototype code is dynamically split.
- Source: User + ChatGPT approval in `CT-P4-WORLD-MAP-001`.

## DEC-044 — Region selection does not imply teleport

- Status: Confirmed
- Date: 2026-12-09
- Decision: P4 selection provides visual/debug state and a DOM event only.
- Consequences: No city loading, transition, route planning, or travel action occurs.
- Source: User + ChatGPT approval in `CT-P4-WORLD-MAP-001`.

## DEC-045 — Scene switching uses explicit TRANSITIONING state

- Status: Confirmed
- Date: 2026-12-10
- Decision: World Map and city-local switching passes through an explicit `TRANSITIONING` state that locks duplicate requests until cover, swap, and reveal finish.
- Consequences: React owns application transition state; a scene cannot directly switch another scene.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-046 — Region selection and travel intent remain separate

- Status: Confirmed
- Date: 2026-12-10
- Decision: `crafttravel:region-select` changes synthetic selection only; travel requires a separate explicit intent.
- Consequences: Fixture regions have no implied city destination.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-047 — FAST_TRAVEL and WALK are distinct product intents

- Status: Confirmed
- Date: 2026-12-10
- Decision: Prototype FAST_TRAVEL may switch scenes; WALK remains unavailable until cross-city routing is approved.
- Consequences: WALK cannot call FAST_TRAVEL or disguise a timed teleport.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-048 — Runtime scene modules use explicit mount/dispose lifecycle

- Status: Confirmed
- Date: 2026-12-10
- Decision: Beijing and World Map export `mount(context)` and return an idempotent instance with `dispose()` instead of executing on import.
- Consequences: Dynamic modules can be reused safely in one SPA session.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-049 — SceneHost owns only the active scene lifecycle

- Status: Confirmed
- Date: 2026-12-10
- Decision: A thin SceneHost loads, mounts, disposes, and guards stale async requests; it does not own React state, routing, plugins, or city data.
- Consequences: A broader SceneManager or global state framework remains unnecessary.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-050 — P5 transitions use a full-screen paper sheet

- Status: Confirmed prototype decision
- Date: 2026-12-10
- Decision: Cover scene swaps with a cream/kraft matte sheet carrying subtle fibre, crease, and paper shadow, then reveal the destination.
- Consequences: No spinner, black flash, generic fade, or origami engine is introduced.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-051 — Synthetic World Map has no geographic link to Beijing

- Status: Confirmed
- Date: 2026-12-10
- Decision: The Beijing button is labeled DEBUG TRANSITION and does not read the selected fixture region as a destination.
- Consequences: The prototype validates lifecycle only and makes no geography claim.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-052 — Scene disposal prevents duplicate runtimes

- Status: Confirmed
- Date: 2026-12-10
- Decision: Disposal stops the animation loop, removes owned listeners/canvas/debug references, and disposes the renderer before the next scene mounts.
- Consequences: Repeated switching must be verified for stable canvas, input, and WebGL behavior.
- Source: User + ChatGPT approval in `CT-P5-SCENE-TRANSITION-001`.

## DEC-053 — WALK uses a separate REGIONAL_JOURNEY space

- Status: Confirmed foundation
- Date: 2026-12-10
- Decision: Future cross-city WALK enters a compressed `REGIONAL_JOURNEY` between World Map and City Local rather than simulating the journey inside either existing space.
- Consequences: P6 establishes vocabulary and planning only; no Regional Journey scene or executable WALK is added.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-054 — Regional routing and local movement are separate systems

- Status: Confirmed
- Date: 2026-12-10
- Decision: Curated cross-city Travel Graph routing remains separate from future city-local NavMesh/walk-graph pathfinding.
- Consequences: Beijing direct steering is unchanged and cannot consume the regional graph.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-055 — Travel Graph nodes use CITY, WAYPOINT, and SCENIC only

- Status: Confirmed
- Date: 2026-12-10
- Decision: The first graph vocabulary contains only CITY endpoints, topological WAYPOINT nodes, and future-content SCENIC anchors.
- Consequences: Hotels, transport, quests, commerce, weather, and Landmark lifecycle are outside this schema.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-056 — distanceKm and paperLength are separate domains

- Status: Confirmed
- Date: 2026-12-10
- Decision: Every edge stores positive `distanceKm` real-semantic metadata and positive `paperLength` authored game-space length without a global conversion ratio.
- Consequences: Source distance and paper journey representation cannot substitute for each other.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-057 — P6 routing cost uses distanceKm only

- Status: Confirmed
- Date: 2026-12-10
- Decision: Initial route choice minimizes summed `distanceKm`; `paperLength` does not influence route selection.
- Consequences: Scenic/balanced strategies remain future product decisions rather than premature framework code.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-058 — Route search combines curated travel edges

- Status: Confirmed
- Date: 2026-12-10
- Decision: Algorithms select among authored segments and never derive walking routes from GIS roads or real geography.
- Consequences: Production graphs require separately approved route content.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-059 — NO_ROUTE never falls back to FAST_TRAVEL

- Status: Confirmed
- Date: 2026-12-10
- Decision: A valid disconnected graph returns explicit `NO_ROUTE`; WALK planning cannot silently become FAST_TRAVEL.
- Consequences: Travel modes preserve distinct product meaning and failure behavior.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-060 — Dijkstra is the initial graph search algorithm

- Status: Confirmed
- Date: 2026-12-10
- Decision: Use deterministic Dijkstra with stable ASCII edge-path tie-breaking for the small first graph.
- Reason: Authoritative capital geography is unavailable, so A* would require a fabricated heuristic.
- Consequences: A* may be reconsidered only after sourced geography and a demonstrated scale requirement exist.
- Source: User + ChatGPT approval in `CT-P6-TRAVEL-GRAPH-001`.

## DEC-061 — REGIONAL_JOURNEY is a distinct runtime scene

- Status: Confirmed
- Date: 2026-12-11
- Decision: Cross-city journey presentation uses a third dynamically mounted scene between World Map and City Local; the synthetic prototype completes back to World Map.
- Consequences: SceneLocation carries only a stable journey ID, while an immutable JourneySession is supplied through a typed loader closure. SceneHost remains lifecycle-only.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-062 — WALK is player-controlled rather than autoplay

- Status: Confirmed
- Date: 2026-12-11
- Decision: Journey progression comes from actual WASD, arrow, or click-directed traveler movement.
- Consequences: Time alone cannot progress or complete a journey; ordinary production WALK remains disabled.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-063 — Regional Journey uses a guided paper corridor

- Status: Confirmed
- Date: 2026-12-11
- Decision: The first Regional Journey is a continuous authored long-scroll corridor rather than an open world.
- Consequences: Movement and click destinations are constrained around the centerline without introducing NavMesh/pathfinding.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-064 — paperLength drives authored gameplay scale

- Status: Confirmed
- Date: 2026-12-11
- Decision: Authored segment path lengths remain comparable to JourneySegment.paperLength, and overall progress weights each segment by paperLength.
- Consequences: distanceKm remains route metadata and has no fixed conversion to scene units.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-065 — JourneyEncounter remains separate from LandmarkDefinition

- Status: Confirmed
- Date: 2026-12-11
- Decision: Synthetic SCENIC discovery uses a minimal JourneyEncounter model and scene-local layered unfold.
- Consequences: Regional journey content does not import LandmarkDefinition or Landmark lifecycle semantics.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-066 — P6-B journey progress and encounters are session-only

- Status: Superseded in part by DEC-071, DEC-072, and DEC-076
- Date: 2026-12-11
- Decision: Progress, completion, and revealed encounter IDs live only in the mounted journey runtime.
- Consequences: No localStorage, sessionStorage, IndexedDB, reload recovery, or new persistence key is added; re-entry starts at zero.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-067 — Synthetic WALK completes back to World Map

- Status: Confirmed prototype decision
- Date: 2026-12-11
- Decision: The synthetic journey emits completion once, lingers briefly, and transitions to World Map.
- Consequences: Fixture City B is not mapped to Beijing or any real City Local scene.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-068 — Regional Journey remains dynamically split

- Status: Confirmed
- Date: 2026-12-11
- Decision: Journey data/runtime and scene composition load only after the explicit debug action.
- Consequences: Default Beijing, World Map, Beijing scene, Regional Journey, and loader remain separate build chunks except for existing shared Papercraft runtime code.
- Source: User + ChatGPT approval in `CT-P6-JOURNEY-SCENE-002`.

## DEC-069 — Player progress uses one versioned local schema

- Status: Confirmed
- Date: 2026-12-11
- Decision: Local player facts use the single `crafttravel:progress` document with explicit schema version 1 instead of adding suffixed keys for each feature.
- Consequences: Schema evolution requires an explicit future version/migration policy; no state framework or backend is introduced.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-070 — Persistence stores domain facts, never renderer state

- Status: Confirmed
- Date: 2026-12-11
- Decision: Persist stable-ID booleans only; never persist Three.js/Papercraft handles, scene/camera state, transforms, animation frames, selection, or traveler position.
- Consequences: Each scene derives its visual restore state from domain facts on mount.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-071 — V1 stores Landmark, Journey, and Encounter facts

- Status: Confirmed
- Date: 2026-12-11
- Decision: V1 contains `landmarks[id].discovered`, `journeys[id].completed`, and `encounters[id].discovered` under stable ASCII IDs.
- Consequences: Unknown fields are normalized away; partially invalid V1 documents fail closed to an empty V1 fallback.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-072 — Journey midway progress is not persisted in V1

- Status: Confirmed
- Date: 2026-12-11
- Decision: Segment index/progress, overall progress, and traveler position remain session-only even after a Journey has been completed before.
- Consequences: Replay is always allowed and begins at progress zero; completion is historical knowledge, not a route lock or resume point.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-073 — Temple legacy key migrates into V1

- Status: Confirmed
- Date: 2026-12-11
- Decision: When no current document exists, `crafttravel:temple-built-v11 = built` migrates to discovered `temple-of-heaven`; a valid current schema wins and the legacy key is retained.
- Consequences: Temple discovery writes both the new source of truth and the compatibility marker best-effort during the prototype transition.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-074 — Unknown future versions must not be overwritten

- Status: Confirmed
- Date: 2026-12-11
- Decision: An unsupported progress version returns an empty in-memory fallback with V1 writes blocked.
- Consequences: Older clients cannot destroy future schema data; corrupt JSON or invalid V1 may instead be repaired by a later valid mutation.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-075 — Progress IO is best-effort and gameplay-safe

- Status: Confirmed
- Date: 2026-12-11
- Decision: Storage get/set and migration-save failures are caught and reported through diagnostic results rather than thrown into gameplay.
- Consequences: One application-level repository keeps the authoritative in-memory snapshot and serializes sequential domain updates without lost records.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-076 — JourneyEncounter discovery becomes durable

- Status: Confirmed
- Date: 2026-12-11
- Decision: Encounter discovery persists independently from Landmark content and restores its Scenic visual directly to the revealed state.
- Consequences: A persisted Encounter emits no repeat first-discovery event or unfold animation, while Journey route progress still restarts at zero.
- Source: User + ChatGPT approval in `CT-P7-PERSISTENCE-001`.

## DEC-077 — Landmark content is render-independent

- Status: Confirmed
- Date: 2026-12-11
- Decision: Landmark explanatory copy lives in `src/content/` without React, DOM, Three.js, Papercraft, scene, or runtime-state dependencies.
- Consequences: Content can be validated and queried independently from UI and scene composition.
- Source: User + ChatGPT approval in `CT-P8-CONTENT-001`.

## DEC-078 — Content uses stable definition IDs

- Status: Confirmed
- Date: 2026-12-11
- Decision: Every LandmarkContent associates through stable `cityId` and `landmarkId`; display names are never registry keys.
- Consequences: Production validation resolves the exact CityDefinition/LandmarkDefinition pair, while tests may inject a synthetic resolver.
- Source: User + ChatGPT approval in `CT-P8-CONTENT-001`.

## DEC-079 — Content and player progress remain separate

- Status: Confirmed
- Date: 2026-12-11
- Decision: LandmarkContent contains no discovered/completed/progress or reveal/runtime state and never imports the progress repository.
- Consequences: P7 remains the only player-fact source, and content changes cannot mutate discovery state.
- Source: User + ChatGPT approval in `CT-P8-CONTENT-001`.

## DEC-080 — P8 content stays TypeScript-module based

- Status: Confirmed foundation
- Date: 2026-12-11
- Decision: The first content source is a small statically imported TypeScript module.
- Consequences: P8 adds no CMS, database, remote/runtime JSON loader, Markdown renderer, localization framework, or schema dependency.
- Source: User + ChatGPT approval in `CT-P8-CONTENT-001`.

## DEC-081 — React landmark cards use generic registry lookup

- Status: Confirmed
- Date: 2026-12-11
- Decision: React stores `activeLandmarkId`, queries `getLandmarkContent(id)`, and maps generic sections/details/tips rather than branching on Temple identity.
- Consequences: Unknown content returns `undefined` and does not open a card; scene events continue to carry stable IDs only.
- Source: User + ChatGPT approval in `CT-P8-CONTENT-001`.

## DEC-082 — Content schema remains minimal and JSON-like

- Status: Confirmed foundation
- Date: 2026-12-11
- Decision: P8 models only title, summary, ordered sections, and the postmark/details/tips already required by the existing Landmark card.
- Consequences: CityContent, JourneyEncounterContent, citations, rich text, commerce, weather, and tourism-platform metadata remain unimplemented.
- Source: User + ChatGPT approval in `CT-P8-CONTENT-001`.

## DEC-083 — Guangzhou is the second production CityDefinition

- Status: Confirmed
- Date: 2026-12-12
- Decision: Register `guangzhou` with Canton Tower as its first production Landmark while leaving unsourced city and landmark geography absent.
- Consequences: The existing CityDefinition schema is validated across two visually distinct cities without schema expansion.
- Source: User + ChatGPT approval in `CT-P9-SECOND-CITY-001`.

## DEC-084 — Canton Tower uses vertical-assembly reveal

- Status: Confirmed
- Date: 2026-12-12
- Decision: Canton Tower uses `vertical-assembly`; its staged hinged-card controller stays renderer-local and does not add lifecycle states.
- Consequences: The generic Discovery/Presence/Reveal reducer now supports two production mechanism identities.
- Source: User + ChatGPT approval in `CT-P9-SECOND-CITY-001`.

## DEC-085 — Landmark IDs are globally unique across cities

- Status: Confirmed
- Date: 2026-12-12
- Decision: Production Landmark IDs are globally unique, including `temple-of-heaven` and `canton-tower`.
- Consequences: Content and Progress V1 continue to use direct Landmark-ID maps without composite runtime keys.
- Source: User + ChatGPT approval in `CT-P9-SECOND-CITY-001`.

## DEC-086 — Multi-city loading remains a thin explicit loader

- Status: Confirmed
- Date: 2026-12-12
- Decision: Scene loading maps supported city IDs to independent dynamic imports and explicitly rejects unknown IDs.
- Consequences: No CityFactory, plugin system, DI container, or silent Beijing fallback is introduced.
- Source: User + ChatGPT approval in `CT-P9-SECOND-CITY-001`.

## DEC-087 — New Landmarks use Progress V1 only

- Status: Confirmed
- Date: 2026-12-12
- Decision: Canton Tower discovery persists only under `crafttravel:progress` after reveal completion.
- Consequences: The Temple legacy key remains compatibility-only and is not copied for later Landmarks.
- Source: User + ChatGPT approval in `CT-P9-SECOND-CITY-001`.

## DEC-088 — City Local visual composition is city-specific

- Status: Confirmed
- Date: 2026-12-12
- Decision: Guangzhou uses a Pearl River waterfront, muted-cyan modern paper-city composition rather than a recoloured Beijing layout.
- Consequences: Shared domain/runtime contracts do not erase city-specific art direction or reveal controllers.
- Source: User + ChatGPT approval in `CT-P9-SECOND-CITY-001`.

## DEC-089 — World Map debug city entries remain non-geographic

- Status: Confirmed
- Date: 2026-12-12
- Decision: Beijing and Guangzhou FAST_TRAVEL buttons are explicit debug actions independent of Fixture North/South selection.
- Consequences: P9 creates no real map placement, city-region mapping, or Beijing–Guangzhou WALK route.
- Source: User + ChatGPT approval in `CT-P9-SECOND-CITY-001`.

## DEC-090 — Travel Desk is a non-geographic product selector

- Status: Confirmed; Date: 2026-12-12
- Decision: Production city selection uses a React Travel Desk rather than the synthetic World Map.
- Consequence: The desk does not imply distance, map placement, or WALK routes.

## DEC-091 — Desk cards use registry and Progress V1

- Status: Confirmed; Date: 2026-12-12
- Decision: City cards are mapped from the CityDefinition registry and compute discovered counts from the existing Progress V1 document.
- Consequence: No duplicate discovery state or new progress fields are introduced.

## DEC-092 — Desk transitions use FAST_TRAVEL

- Status: Confirmed; Date: 2026-12-12
- Decision: Desk-to-city and city-to-desk transitions use FAST_TRAVEL lifecycle state.
- Consequence: Existing WALK and synthetic journey semantics remain unchanged.

## DEC-093 — Travel Desk is React-only

- Status: Confirmed; Date: 2026-12-12
- Decision: Travel Desk is not a SceneModule; SceneHost disposes the active scene before it renders.
- Consequence: Desk acceptance requires zero scene canvases and city acceptance requires one.

## DEC-094 — Default and debug entry points remain stable

- Status: Confirmed; Date: 2026-12-12
- Decision: `/` still boots Beijing; `/?scene=world-map-test` remains the synthetic debug route.
- Consequence: P10 does not add URL routing or production geography.

## DEC-095 — Native product URL and history

- Status: Confirmed; Date: 2026-12-12
- Decision: Desk and registered cities use native query URLs and pushState/popstate, without a router dependency.
- Consequence: `/` remains Beijing; `?view=desk` and `?city=<id>` are canonical product URLs.

## DEC-096 — Invalid URLs normalize safely

- Status: Confirmed; Date: 2026-12-12
- Decision: Invalid city or view queries replace the current URL with `?view=desk`; a valid city query wins over view.
- Consequence: Unknown cities never silently mount Beijing.

## DEC-097 — Debug and gameplay state stay outside product URLs

- Status: Confirmed; Date: 2026-12-12
- Decision: `?scene=world-map-test` overrides product queries on boot; debug travel does not push product history. URL stores only product location.
- Consequence: Progress, movement, reveal state, and journey state remain in their existing domains.

## DEC-098 — Production geography requires an explicit authorization chain

- Status: Confirmed; Date: 2026-12-12
- Decision: Exact official source/version/CRS, access, derivative use, redistribution and attribution must be evidenced before intake. API access alone is insufficient.
- Consequence: No candidate is currently approved for production.

## DEC-099 — Standard maps are compliance references

- Status: Confirmed; Date: 2026-12-12
- Decision: Standard-map images can guide visual QA but do not establish machine-readable boundary extraction or redistribution rights.
- Consequence: No vectorization of a standard map as the production dataset without separate authorization.

## DEC-100 — Data license and map approval are independent gates

- Status: Confirmed; Date: 2026-12-12
- Decision: A licensed dataset does not automatically approve a transformed public papercraft map; map review and final display must be resolved separately.
- Consequence: Synthetic World Map remains the only map renderer in the product.

## DEC-101 — Production topology and provenance gate

- Status: Confirmed; Date: 2026-12-12
- Decision: Unknown-source mirrors are excluded. Nonzero independent per-ring RDP and factual boundary offsets are blocked until topology-safe processing and compliance validation.
- Consequence: Complete islands, holes, disconnected geometry and shared borders must be validated before promotion.

## DEC-102 — Official inquiry evidence remains separate by authority

- Status: Confirmed; Date: 2026-12-12
- Decision: Data-provider permissions and competent map-review guidance are collected separately and mapped to the production GEO-GATEs.
- Consequence: A verbal reply, draft inquiry, or provider access token cannot alone promote a blocked Gate to PASS; written scope and conditions must be recorded.

## DEC-103 — Landmark copy and editorial evidence stay separate

- Status: Confirmed; Date: 2026-12-12
- Decision: Static LandmarkContentEvidence links globally unique Landmark IDs to one or more stable ContentSourceRecord IDs and a review date; the generic card resolves sources separately.
- Consequence: Scene definitions, progress and display copy do not embed source objects or fetching logic.

## DEC-104 — Static Landmark copy excludes time-sensitive travel facts

- Status: Confirmed; Date: 2026-12-12
- Decision: Current cards retain stable historical/architectural facts and in-scene tips; prices, schedules, reservations and live travel data require a future update policy.
- Consequence: Source review is editorial and manual, with no automatic refresh or CMS.

## DEC-105 — Beijing multi-landmark runtime stays local

- Status: Confirmed; Date: 2026-12-12
- Decision: P15 uses a stable-ID runtime record in the Beijing scene orchestrator for independent Temple and Summer lifecycle, proximity, reveal and interaction. Summer uses the existing `layered-unfold` mechanism without a new lifecycle state or Progress schema.
- Consequence: The Guangzhou runtime and shared harness remain unchanged; broader city-runtime extraction waits for evidence of repeated need.

## DEC-106 — Browser regressions use isolated Playwright contexts

- Status: Confirmed; Date: 2026-12-12
- Decision: P17 uses Playwright Test with one Chromium worker, a strict-port local Vite server and one fresh BrowserContext per case. Vitest remains the pure logic suite. Scene debug handles may steer and inspect, while the Temple/Summer interaction assertions must use real pointer input.
- Consequence: Product runtime and Progress V1 remain unchanged. Failure screenshots, traces and logs are local artifacts, not committed golden images or CI automation.

## P20-F — Confirmed Journal backup/restore scope

- Source: user-approved CT-P20F-JOURNAL-BACKUP-001; P20-E already accepted by ChatGPT (static acceptance).
- Backup V1 is independent from IndexedDB V1: ZIP + strict manifest + original photo Blobs, SHA-256 integrity, no encryption or EXIF/GPS cleaning, no Progress.
- Non-destructive add-only merge: exact same IDs/content skip, any same-ID difference rejects the whole restore. Preserve all original fields/order/bytes; never replace, rename or pick a timestamp winner.
- Local engineering choice: fflate 0.8.4 MIT, STORE-only strict canonical archive validation before bounded copying; 64 MiB ZIP/content, 8 MiB JSON, 2000 entries, 4000 photos and 16M-pixel/8192-side photo budget. This conservative in-memory profile is narrower than the suggested 256 MiB budget; over-limit datasets fail explicitly and remain a residual backup gap.
- Commit holds a bounded two-store native IDB transaction while hashing immutable Blobs. A count-request chain with explicit 10s/100000-request abort limits keeps it active. The complete preflight-local evidence must still match; any change, even unrelated, requires fresh preflight. Real Chromium rollback, second-connection serialization and actual cross-tab stale-plan tests substantiate this design. No user-confirmation time is spent holding the transaction.

## P21 staged cultural Guide direction — confirmed scope

- Source: user-approved CT-P21A-CULTURAL-GUIDE-DATA-001. P20-A through F already accepted; P20-F was static ChatGPT engineering acceptance using Codex verification evidence.
- P21-A is data/evidence only; P21-B generic paper Guide UI, P21-C 3D detail associations and P21-D cultural/visual closeout are the confirmed staged direction. Detailed later UI/hotspot designs remain unconfirmed and unimplemented. P22 awaits dual-city expansion design; third city deferred.
- Keep the optional Guide domain outside CityDefinition, old LandmarkContent/evidence, Progress, Journal and scenes. Stable IDs, exactly ordered architecture/history/details chapters, static serializable readonly data, explicit code-point budgets and separate cultural vs papercraft observations.
- Reuse ContentSourceRecord. Chapters and cultural observations carry independent evidence with actual review dates. Real calendar validation and an injected fixed maximum date apply only to Guide; do not change the legacy regex date contract. Pure registry allows missing Guides, uses Map-safe lookup, validates on creation and returns deeply frozen detached data.
- Original official-source reads that failed are not counted as verification; use actually read authoritative alternatives and document editorial claim-to-paragraph mapping. No runtime network, content/learning state, extra source system or hidden 3D binding.

## P21-B0 — Confirmed feasibility gate and stop policy

Source: user-approved CT-P21B0-SCENE-SUSPENSION-001. Preserve harness/vendor byte identity; prove dual-city automatic-loop freezing and zero-residual resume before production capability. Debug mutation APIs, synthetic key/blur events, transform rollback and settling/relaxed tolerances are prohibited implementations. If no supported internal-state reset exists, stop BLOCKED with evidence. This gate failed; no upstream extension, fork, product semantic change or production controller was approved implicitly. See docs/SCENE_SUSPENSION.md; proposals there remain proposals.

## P21-B1 — Explicitly approved controlled harness lifecycle extension

Source: user-approved CT-P21B1-PAPERCRAFT-LIFECYCLE-001. After exact upstream commit/LICENSE/original-byte verification, allow only the minimal local harness lifecycle patch and corresponding AGENTS protection clause; retain vendor byte identity and independent offline-rebuildable diff. Document local identifier 0.7.0+crafttravel.1 without changing upstream/package versions. Supported per-instance start controller and optional city interaction capability are authorized; SceneHost leases, production UI, navigation, geometry/physics/art/data/persistence changes are not. Suspend cancels private motion/input momentum, preserves current root/view/build/time, and resume rebases from its first real RAF rather than debug controls or catch-up. ISSUE-017 remains pending ownership/reader integration; no future task auto-starts.

## P21-B2 — Confirmed Host suspension ownership

Source: user-approved CT-P21B2-SCENE-SUSPENSION-LEASE-001; B1 accepted by ChatGPT static review. Freeze B1 harness/adapters/helper/patch/vendor. Give each committed Host record a private identity/controller and frozen bound access; never authenticate by ID text or resolve a new current scene from an old closure. Independent Symbol leases suspend first/resume last, verify real state and fail closed without blind retries; invalidate before disposal without resume. Completed release precedence is ALREADY_RELEASED; outstanding invalidated releases are STALE. Preserve reusable Host disposal and original requestId gates.

Use the small app binding with the existing synchronous transitionLock ref; no Reader consumer means no unused auto-acquire effect or App UI change. COVERING refuses new requests, outgoing ownership remains suspended until actual Host invalidation, same-city rollback rebinds generation. No new global protocol/store, dependency, timing/physics, navigation state or UI policy. Actual Reader must be a separately approved task; ISSUE-017 stays partially mitigated.

## P21-B R1 — Confirmed resumed Reader implementation

Source: CT-P21B-CULTURAL-GUIDE-UI-001-R1 replaces the original blocked B prompt. P21-A/B1/B2 statically accepted; B0 diagnosis accepted. Reuse all existing Guide data and B2 APIs without changing their files. Native dialog, scoped keyboard focus cycling, independent body scroll and an eager small generic component avoid adding a lazy-loading/error state before the first consumer. Main bundle cost must be measured, not assumed free.

Use one App-owned consumer session coordinator with private reading-session identity plus Host facade identity. Only eligible explicit user actions acquire. Normal close releases once, navigation hide retains ownership through COVERING, and transition completion reconciles by actual generation. Identity-fenced attachment microtask handles StrictMode replay/true unmount, not transition timing guesses. Modal DOM cleanup never releases leases by itself. No scene/nav/data/schema/dependency changes or next task are authorized.

## P21-C confirmed six associations and projection

Source: user-approved CT-P21C-LANDMARK-HOTSPOTS-001. Exactly two approved real-card themes per landmark; all other observations remain reading-only. Keep mappings renderer-independent, anchors builder-local and runtime surface references out of content. Use actual CSS-rect projection after H.start's final camera/render work, real full-scene nearest-ray depth, bounded30Hz/diff snapshots and one disposed observer RAF per instance. No fake screen coordinates or landmark-wide occlusion exemptions. React uses scalar events plus the existing facade identity/transition gate; snapshots never grant ownership. Reuse the original Reader/session/Lease, preserve old-card context and restore focus only from a fresh current marker or a safe fallback. Independent manual visual acceptance remains pending. No later task is authorized.

## P21-D confirmed experience-polish boundary

Source: `CT-P21D-CULTURAL-EXPERIENCE-POLISH-001` scope, executed in the user-requested transitional `codex/ds-dev` worktree. Presentation work may change scoped UI/CSS, the 136×44 label contract and deterministic placement, and DOM focus/accessibility handling, while keeping the six associations, projection/occlusion protocol, Reader ownership, content/source data, scenes, navigation and persistence frozen.

- The 44px hotspot target is shared by the pure layout contract and CSS; larger/tighter layouts may hide labels rather than bypass occlusion or overlap permanent UI.
- A focused hotspot that is legitimately removed by a newer snapshot hands focus to the original card entry or Travel Destination fallback; old-generation markers never return and focus is not stolen from another active element.
- Reader and shared old-card/Travel Desk/Journal control improvements stay presentation-only. Journal save-scroll behavior requires a separate component-logic task and was not changed.
- Current cultural evidence verification is recorded without editing body/source/reviewedAt data; old-card editorial/API gaps remain separate.

## P22-A confirmed direction and local prototype choices

Source: `CT-P22A-SANDBOX-VISUAL-PROTOTYPE-001`; starting baseline `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. User-confirmed direction is cozy miniature + low-poly, continuous explorable terrain, and a visual-first pass before any progressive replacement.

- Confirmed boundary: implement only an isolated Beijing Temple visual prototype. Do not modify the formal papercraft product, SceneHost/Runtime, content, Progress, Journal, navigation, dependencies, test config or production build. The AGENTS experiment exception applies only to `sandbox-preview.html` and `src/sandbox/**`.
- Confirmed asset approach: original procedural geometry/materials, no copied third-party code/assets, no CDN/runtime network and no new engine/dependency. Research decisions are in `docs/SANDBOX_STYLE_RESEARCH.md`.
- Local implementation choices (prototype-only, not product-wide decisions): orthographic orbit camera; seed `20261214`; 104×104 terrain with 64 cells; walk bounds x±28/z[−20,28]; circle collision radius 8.05; 3.4s staged build; max DPR 2 and 2048 shadow map; dev-only `sandbox-preview.html` entry.
- No P22-B adapter, suspension/Lease capability, Progress or hotspot mapping is implicit. Any formal migration requires a separately approved task, runtime compatibility work and editorial re-review of papercraft descriptions/anchors.

## P22-A R1 confirmed art-only rework

Source: `CT-P22A-R1-SANDBOX-ART-QUALITY-001`, baseline `0064ef15416d37ede7d507a5842a3c3b196e0a75`. The user-confirmed cozy miniature/low-poly direction remains fixed; R1 may improve only procedural sandbox geometry, local textures, palette/lighting presentation and tests/docs within `src/sandbox/**`. Keep the existing seed, continuous terrain/walk safety, camera/input semantics, semantic construction groups and all formal papercraft/product boundaries. No external asset is required or adopted; no expensive post-processing, extra shadow lights or budget relaxation is permitted. The result remains pending user visual acceptance and does not authorize P22-B or `main` integration.

## P22-A R2a confirmed asset route and boundary

Source: `CT-P22A-R2A-ASSET-BENCHMARK-001`, baseline `672f3c4addd77e08c182a4ef94fd8b5a49e6d605`. User-confirmed direction is a single high-angle orthographic, medium-detail cozy stylized miniature with an original Blender Temple and selected Quaternius environment assets. The cancelled third-person/two-camera option is not authorized. R2a permits only asset generators/selected license-verified GLBs/isolated viewer/tests/docs; R2b landscape and R2c camera/exploration are later tasks and P22-B remains unstarted. The archive's pack-specific CC0 license supports the selected environment subset; no full package or paid assets enter Git. The Blender six-node hierarchy is an asset grouping contract, not a hotspot or persistence contract.

## P22-A R2b confirmed landscape implementation

Source: `CT-P22A-R2B-SANDBOX-LANDSCAPE-001`, baseline `0b54598258cc027406ff76df333e439ae4041567`. R2a is statically accepted with conditional user closure, not unconditional visual acceptance. R2b keeps the confirmed single high-angle orthographic/cozy stylized direction and implements only an isolated five-zone walkable landscape with derived local assets. Old R1/R2a previews/assets/tests remain unchanged. The Temple derivative may locally lengthen hall/eaves/tighten radii while retaining six actual nodes; environmental derivatives must retain CC0 provenance and shared texture/LOD identity. One surface definition owns visible geometry, click/keyboard movement, bridge precedence and obstacles. No second camera, R2c, P22-B Runtime/Lease, formal content/hotspot/Progress/product integration, dependency/config or main merge is authorized.

## P22-B0 confirmed single-instance control

The task records P22-A as accepted, with Art V1.0 at 85/100 and V2's software
RAF timing sensitivity retained. The original V3 report preserves its historical
review status.

The approved B0 scope gives the independent landscape mount a synchronous,
type-only-compatible `CityInteractionLifecycle` capability. Suspension cancels
transient input and frame advancement while retaining the current pose. Resume
starts with zero delta and keeps the camera target until fresh movement or reset.
Host adapter, Lease ownership and product migration require separate authorization.
