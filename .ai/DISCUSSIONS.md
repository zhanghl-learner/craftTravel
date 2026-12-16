# Architecture discussions

Sandbox Art V1.0 is formally accepted and frozen. Gate 4b passed two complete browser runs;
remaining water/light/landscape richness is non-blocking art debt. No R2c or Runtime work
auto-starts; ChatGPT engineering review comes next.

R2b-R2: self-score 84/100 remains below 85 pending independent review. Main gaps are faceted
crown simplicity, restrained water depth and residual orthographic board feel. No further
automatic art pass or downstream work is authorized.

## DISC-001 — Long-term landmark reveal language

- Status: Resolved / Confirmed
- Resolution: Hybrid reveal language; mechanism varies by landmark/city. See DEC-011 and DEC-015.

## DISC-002 — Unified Landmark Lifecycle

- Status: Resolved / Confirmed
- Resolution: Discovery, Presence, proximity input, and Reveal are separate dimensions; Discovery is durable. See DEC-012 through DEC-014.

## DISC-003 — City data schema

- Status: Validated across two production cities
- Resolution so far: Beijing and Guangzhou use the same minimal CityDefinition with stable IDs, optional `geo`, separate artistic `scenePosition`, mechanism identity, and radii. Temple and Canton Tower content share the validated generic registry and React renderer without adding display copy to LandmarkDefinition.
- P14: Static source/evidence registries and generic review-date display establish editorial provenance for the two current Landmarks. Still pending: external loading/versioning, localization, time-sensitive travel information and evidence-driven scaling.

## DISC-004 — `scene.js` decomposition

- Status: Partially resolved
- Resolution so far: Beijing palette, ground, vegetation/layout, Temple geometry, and local visual composition moved to `src/cities/beijing/scene.js`. The top-level scene remains the runtime orchestrator for lifecycle, movement, interaction, persistence, events, and debug state. Later decomposition remains evidence-driven.

## DISC-005 — Nationwide map coordinate system

- Status: Further resolved / Synthetic renderer prototype established
- Resolution so far: The coordinate and province-pipeline foundations now feed a prototype renderer through processed geography only. Synthetic Polygon holes, MultiPolygon grouping, thick paper extrusion, hover, and selection are browser-verified. `WORLD_MAP` and `CITY_LOCAL` remain separate modes with only a debug query selecting the former.
- Still pending: an authorized production provider and exact dataset/version, production province geometry and licensing/publication review, authoritative capital coordinates, and formal China-map integration. P5 establishes only a synthetic lifecycle transition prototype. A CLI is optional until a real provider adapter requires one.
- P12: Technical coordinate/projection foundation is resolved. Production source and map-compliance gates remain blocked; `docs/DATA_SOURCES.md` records evidence and missing permissions.

## DISC-010 — Production geography authorization and compliance

- Status: Open / evidence gate established by P12.
- Resolution so far: Static standard maps are reference material. Online/API access, derivative rights, redistribution rights and map review are independent. No production candidate has a complete evidence chain.
- Pending: Written provider terms/authorization, exact dataset/version/CRS, topology-safe processing, competent authority guidance for interactive papercraft output, and final map review path.
- P13: Separate official data-provider and map-review inquiries plus technical brief and reply template are prepared in `docs/geography-inquiry/`; neither channel has been contacted.

## DISC-006 — Travel and pathfinding architecture

- Status: Partially resolved / Playable synthetic WALK runtime established
- Resolution so far: WALK has a distinct `REGIONAL_JOURNEY` scene. P6 defines pure graph/routing/planning data and now consumes it in a dynamically split, player-controlled synthetic long-scroll scene. Authored polylines and `paperLength` drive a guided corridor and weighted session-only route progress; SCENIC discovery is now durable through P7. FAST_TRAVEL remains independent, ordinary production WALK remains disabled, and Journey movement is not city-local pathfinding.
- Still pending: production travel graph/content and provenance, real destination City Local handoff, midway journey resume policy, encounter content schema, game-time compression tuning, route-authoring tools, and city-local NavMesh or walk graph. A* is not justified without authoritative geography.

## DISC-007 — Persistence and discovery schema

- Status: Partially resolved / Versioned local foundation established
- Resolution so far: P7 establishes one V1 local document, strict stable-ID validation, Temple legacy migration, durable Landmark/Journey/Encounter facts, best-effort storage failure behavior, corrupt/invalid repair behavior, and read-only fallback for unsupported future versions.
- Still pending: midway Journey resume, timestamps, journal/stamps, photo/check-in evidence, reset/export/import, account/cloud sync, multi-device conflict handling, and associated privacy/account policy.

## DISC-008 — City Runtime and factory APIs

- Status: Further resolved / Multi-city runtime validated
- Resolution so far: Stable city IDs select validated definitions and an explicit thin dynamic loader mounts independent Beijing or Guangzhou chunks. Repeated World Map ↔ Beijing ↔ Guangzhou switching, generic content, progress restore, and scene disposal are browser-validated. Unknown city IDs reject. SceneHost remains lifecycle-only; no CityFactory, plugin manager, or DI layer was needed.
- Still pending: asset manifests, asynchronous production content loading, large-registry scaling, production fallback UX, and whether real repetition eventually justifies a small shared city-runtime helper.
- P15 update: Beijing now has two independent landmark runtime records. This is local orchestration, not a new shared engine. Reassess extraction after another multi-landmark city and performance evidence.

## DISC-009 — Production city navigation history

- Status: P10 session navigation resolved; product policy still pending.
- Resolution so far: A React-only Travel Desk provides registry-driven city selection and FAST_TRAVEL transitions without geographic claims. Default Beijing and synthetic World Map debug entry remain stable.
- Still pending: URL/history/deep-link behavior, startup/last-location policy, browser back semantics, and eventual account/cloud travel state.
- P11 resolution: URL deep links and native Back/Forward now navigate Desk and registered cities; `/` remains Beijing. Pending: future default landing policy, account-aware last location, route syntax evolution, and navigation analytics.

## DISC-011 — P21-D follow-up candidates

- Status: Proposal only; no next task authorized.
- Old Landmark-card editorial/source repair: replace or annotate unsupported Temple column symbolism, resolve or replace the inaccessible UNESCO/old Guangzhou links, and move legacy content/source lookup away from plain prototype-backed objects. This requires a separate content/data approval because P21-D is read-only editorial scope.
- Journal save scroll/focus restoration: after a successful save, place focus on the saved card or status and ensure the confirmation/header are reachable. This requires Journal component-logic approval (`ISSUE-020`).
- Summer Palace distant silhouette: any further refinement requires an explicit scene/camera/material task; P21-D kept the existing artistic coordinates and deferred the issue.

## DISC-012 — P22-B sandbox runtime candidates

- Status: Proposal only; P22-B and all migration tasks are unauthorized/not started.
- Runtime adapter: wrap `mountPrototype` in an explicit `MountedScene`/`CityInteractionLifecycle` adapter rather than making the preview page or `sandbox-preview.html` a general runtime. Probe freeze/resume, camera/input ownership and fresh-input recovery before exposing a Host Lease.
- Content/hotspot migration: semantic groups are future attachment candidates, not existing anchors. P21 papercraft copy/anchors describe paper folds/cards, so solid-model migration needs separate visual/content review and stable-ID mapping rather than silent registry changes.
- Asset decision later: Kenney kits are CC0 at their asset pages, but no external package is needed now. If later adoption is requested, pin package version/file hashes and preserve the asset-level CC0 notice.

R1 note: the second procedural pass met the recorded engineering and Codex self-review gate, so no external-asset decision is requested now. If the user still rejects the live scene/contact sheets, subsequent choices should be explicit—further original asset production or a separately licensed, file-level-verified GLB pipeline—rather than another unbounded round of basic primitives.

R2a note: the approved asset route is now evidenced through a custom Blender Temple and a small CC0 Quaternius set. Remaining user decision is asset-direction acceptance in `frames/p22a-r2a-review/contact-temple.png` / `contact-assets.png`; if rejected, specify the bounded issue (landmark silhouette/detail, foliage/cartoon density, palette/light or asset scale) before any R2b landscape work. Asset review is not full-scene acceptance.

R2b note: actual landscape contact sheets are now in `frames/p22a-r2b-review/`. Codex self-review places the scene at the suggested 85/100 threshold with explicit residual weaknesses (soft rear hills, some sparse background planting and simplified waterfall). The next decision is whether the user accepts this real Three.js gameplay garden direction; if not, identify whether to refine landscape density/waterfall, move to original higher-detail foliage assets, or perform hardware exploration polish in R2c. No later task auto-starts.

P22-A R2b-R1 (2026-12-16): **REWORK_REQUIRED pending independent visual review**, not accepted. The real contact sheets show a substantial composition/style gain but Codex self-score is 78/100; reviewers should name the next bounded correction among hill/mountain simplification, rock-shelf silhouette, crown variety/twig remnants and water highlights. Gate 4a passed. Gate 4b, R2c and P22-B remain unauthorized; quantity or extra asset downloads are not an implicit next step.
