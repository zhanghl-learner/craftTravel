# Current architecture

## P22-B4A sandbox cultural Guide consumer

The explicit Beijing sandbox product variant consumes the existing Temple
Guide definitions and React Reader. `App` retains one GuideSessionOwner across
paper and sandbox locations. A pure eligibility helper checks city/Guide
identity, REVEALED lifecycle, enabled landmark and persisted or current-session
unsaved discovery. At click time App also checks the current SceneHost instance,
generation, ACTIVE interaction and mounted snapshot before acquiring its
existing suspension Lease. The native dialog owns chapter/focus behavior;
normal close restores a connected opener, while navigation hides without old
focus restoration. Sandbox presentation copy clarifies that existing paper
observations do not provide sandbox 3D hotspots. No new scene event, debug
writer, content fact, persistence store or renderer integration is introduced.


## P22-B3 formal sandbox Temple discovery

Only the explicit Beijing sandbox branch in `sceneLoader` passes the existing
Progress repository into `createSandboxLandscapeSceneModule`. Each mounted
instance owns a pure `SandboxTempleDiscovery` using the existing Landmark
lifecycle reducer and Temple ID. `mountProductScene` activates it after
`whenReady`, current Host instance-ID and ACTIVE checks. `mountLandscape`
samples the actual player each ACTIVE simulation frame against the 11.7-unit
plaza radius, advances six construction groups over 3.4 s, and marks Progress
only on `REVEAL_COMPLETED`. Disposal gates late callbacks. Saved discovery
initializes at completed pose. Preview/B0/B1 mounts omit the repository and
retain original full/replay behavior. Optional snapshot/subscription feed a
read-only accessible React status, never a persistence authority. SceneHost,
Lease, schema/store, art and other content domains are unchanged.


## B2 opt-in Beijing product runtime

The existing `beijing` CityDefinition has two location variants: the default
Papercraft scene and an explicit sandbox preview at
`?city=beijing&runtime=sandbox`. Product URL parsing, history equality and
travel transitions carry the variant; no second city or preference store exists.
`src/runtime/productSceneMount.ts` delegates normal scenes to the existing
SceneHost loader and waits for the sandbox instance's `whenReady()` promise.
The sandbox adapter resolves readiness only after real `mounted` state and
lifecycle synchronization, and rejects on error/dispose. An independent 30 s
deadline or AbortSignal invalidates the Host request; transition success needs
the same active instance. Initial direct-link failure restores paper Beijing;
transition failure restores its source, with a zero-canvas recovery panel if
that source also fails. A per-instance quality method serves the sandbox-only
Standard/High UI after active owner validation. `createLandscape` art, the
generic SceneHost/Lease, Progress and Journal remain unchanged. The sandbox
module and local GLBs load only through the explicit dynamic import. See
`docs/BEIJING_SANDBOX_INTEGRATION.md` for verification and limits.

Sandbox Art V1.0 is frozen on `06fefdc`. Gate 4b changed no architecture, assets, runtime,
tests or configuration; only acceptance/context documents are added. Runtime/Lease and formal
product boundaries are unchanged.

R2b-R2: `assets.ts` now loads one paired-tree GLB plus cliff/ridge GLBs and keeps unchanged
non-tree environment files. Clips are instanced by module/material; ridges are authored
world-space 3D layers. Active old tree paths and procedural crown/column/cone builders are
not instantiated. Formal product/runtime boundaries are unchanged.

## Local Journal V1 boundary

`src/journal/` is a separate local-first personal-memory domain. Native IndexedDB `crafttravel-journal` v1 stores entries and original photo Blobs in two object stores with atomic cross-store transactions. Pure validation uses injected city/landmark lookups; the production adapter reads existing CityDefinitions. Journal does not own virtual discovery, touch `crafttravel:progress`, or depend on React/Three.js/SceneHost. P20-B adds a text-only `JournalPanel` inside Travel Desk, using the repository result API and registry-derived city/landmark options. Opening or closing it does not change URL/history or mount a canvas. P20-C adds a local photo gallery using the existing Repository photo operations and temporary object URLs. No network upload, cloud or AI processing exists. See `docs/JOURNAL_ARCHITECTURE.md`.

## Browser regression boundary

Playwright Test owns browser E2E checks under `tests/e2e/*.e2e.ts`; Vitest retains pure logic tests under `tests/*.test.ts`. Playwright starts a strict-port Vite server on 4184, runs one software-WebGL Chromium worker, and gives each test a fresh BrowserContext. Tests seed the existing Progress V1 document before first navigation, use the read-only scene debug surface to reach landmarks, and use genuine browser pointer input for the Temple and Summer card checks. Assertions target lifecycle, storage, URLs, cards and canvas ownership rather than pixel baselines. Failure screenshots, traces and runtime diagnostics stay in ignored `test-results/`. See `docs/E2E_TESTING.md`.

## Landmark editorial provenance

`LandmarkDefinition` identifies scene facts; `LandmarkContent` holds stable display copy; `LandmarkContentEvidence` links the global Landmark ID to one or more `ContentSourceRecord` IDs and a review date. Source/evidence registries are static, renderer-independent definitions. The generic React card resolves both by Landmark ID. See `docs/CONTENT_SOURCES.md`.

## Production geography intake gate

Candidate source → provenance verification → license/authorization gate → map-compliance gate → provider adapter → existing geography pipeline. The provider adapter does not yet exist. Source access, derivative redistribution, and public map review are separate decisions; all must be evidenced before production intake. See `docs/DATA_SOURCES.md`.
P13 adds an official inquiry package; written provider and map-review responses must be recorded, mapped to the gates, and re-evaluated before an adapter task can begin.

## Product URL and browser history

The product URL parses to `ProductLocation` (Travel Desk or a registered City Local), then feeds `TravelSceneState`, React, and SceneHost. Native `popstate` drives Back/Forward through the same transition path. URL navigation contains no player progress or synthetic debug scene state.

## Runtime boundary

```text
React UI
   ↕ DOM CustomEvent (`crafttravel:*`)
Three.js / Papercraft scene
   ↕ City registry / CityDefinition / city scene result
Travel and proximity logic
```

- `src/app/`: paper-styled UI, status, guide, and landmark interpretation card.
- `src/cities/types.ts`: render-independent CityDefinition and LandmarkDefinition contracts plus lightweight validation.
- `src/cities/index.ts`: thin registry from stable city ID to validated CityDefinition.
- `src/cities/beijing/data.ts`: Beijing and Temple identity, display names, artistic scene position, mechanism, and radii.
- `src/cities/beijing/scene.js`: Beijing paper-world composition, Temple geometry/handles, and local artistic layout.
- `src/content/`: render-independent LandmarkContent schema, validation, production registry, and Beijing display copy.
- `src/geography/types.ts`: CRS-aware geography, projected-map, national-map, bounds, art-adjustment, and administrative-region vocabulary.
- `src/geography/projection.ts`: pure spherical Albers equal-area display projection.
- `src/geography/normalization.ts`: projected-bounds normalization and post-projection artistic adjustment.
- `src/geography/metadata.ts`: geography dataset provenance contract and validation.
- `src/geography/geometry.ts`: renderer-independent Polygon/MultiPolygon vocabulary, ring validation, projection, deterministic simplification, bounds, and normalization.
- `src/geography/processing.ts`: normalized province-source boundary, relationship validation, aspect-preserving fit, and processed dataset manifest.
- `src/world-map/`: prototype-only processed fixture, render adapter, interaction state, and Papercraft/Three.js scene composition.
- `src/papercraft/scene.js`: runtime orchestrator for city selection/composition, lifecycle, movement, interaction, persistence, events, and debug API.
- `src/papercraft/harness.js`: upstream-aligned Papercraft 3D harness.
- `src/vendor/papercraft/lib/`: vendored upstream runtime plumbing.
- `src/travel/proximity.ts`: deterministic proximity hysteresis state machine independent of rendering.
- `src/landmarks/lifecycle.ts`: pure Landmark lifecycle state and reducer, independent of rendering, UI, and persistence.
- `tests/`: Vitest coverage for proximity, Landmark lifecycle, CityDefinition, projection, normalization, provenance metadata, and administrative vocabulary.

React does not enter the render loop. Production UI listens for `crafttravel:status`, `crafttravel:landmark`, and `crafttravel:close-card`. `window.__craftTravel` is a debug and automated-inspection surface, not the production UI data source.

## Landmark content boundary

```text
City / Landmark Definitions
       │ stable cityId + landmarkId
       ├──────────────────┐
       ▼                  ▼
Content Registry     Player Progress
       │                  │
       ▼                  ▼
Generic React Card   Scene Restore
```

Structural definition, display content, player progress, and renderer composition are separate domains. `LandmarkDefinition` owns identity, local position, reveal mechanism, and interaction radii. `LandmarkContent` owns only JSON-like presentation strings keyed by `cityId` and `landmarkId`. `CraftTravelProgress` owns player facts. City scene modules own Three.js/Papercraft geometry and animation handles.

The first content schema contains a title, summary, ordered sections, and the optional postmark/details/tips required by the existing card. Section/detail IDs use stable ASCII IDs. Content contains no functions, components, DOM nodes, progress state, lifecycle state, or renderer data.

`src/content/registry.ts` validates production content once at module initialization against the CityDefinition registry. Its injected resolver lets tests validate synthetic content without registering a fake production city. Duplicate Landmark content fails fast; unknown lookup returns `undefined`. React stores only the active Landmark ID, looks up content at render time, and does not open a card when content is unavailable. Scenes still dispatch only `crafttravel:landmark` with a stable ID.

## Scene lifecycle and travel transition

```text
React TravelSceneState
   ↓ ACTIVE / TRANSITIONING
SceneHost
   ↓ dynamic SceneModule.mount({ container })
MountedScene
   ↓ dispose before replacement
World Map, Beijing runtime, Guangzhou runtime, or Regional Journey
```

`React` owns the active location, explicit `TRANSITIONING` state, paper-wipe phase, failure message, and prototype controls. `SceneHost` is a small application object that owns only the active mounted scene, disposes it before replacement, and rejects stale asynchronous loads. It is not a global store or scene plugin framework.

All runtime scene modules export explicit `mount()` functions and return idempotent `dispose()` instances. CraftTravel's lifecycle adapter captures the harness listeners registered synchronously on `window`, `document`, and the scene canvas; disposal stops `renderer.setAnimationLoop`, removes captured and scene-owned listeners, clears matching debug references, disposes the renderer, and removes the canvas. The upstream-aligned harness and vendor files remain unchanged.

The initial URL still selects only the boot location. `/` mounts Beijing and `/?scene=world-map-test` mounts the synthetic World Map; in-app transitions do not change history or the query. World Map, Beijing, Guangzhou, and Regional Journey remain independent dynamic chunks.

`FAST_TRAVEL` and `WALK` are separate intent vocabulary. Prototype `FAST_TRAVEL` to Beijing or Guangzhou and the explicit `START SYNTHETIC WALK` debug action are executable; ordinary production `WALK` remains disabled. `crafttravel:region-select` remains selection-only and has no geographic mapping to either city or the synthetic journey.

## Regional travel graph foundation

```text
WORLD_MAP
   ↓ future WALK intent
TravelGraph (curated CITY / WAYPOINT / SCENIC nodes and edges)
   ↓ deterministic distanceKm-based Dijkstra
TravelRoute
   ↓ createJourneyPlan
JourneyPlan (directed segments + paperLength)
   ↓ prototype-specific WALK request
REGIONAL_JOURNEY (guided paper corridor)
   ↓ synthetic completion
WORLD_MAP
```

The Travel Graph is a pure JSON-like domain model in `src/travel/` with no React, DOM, Three.js, Papercraft, storage, SceneHost, or geography dependency. CITY nodes reference CityDefinition IDs through an injected resolver; synthetic tests can therefore use fixture cities without adding fake production registrations.

Each curated edge stores `distanceKm` and `paperLength` as separate domains. P6 route search uses only positive `distanceKm` as cost. `paperLength` represents the authored compressed paper journey and is aggregated only after route selection. No global conversion ratio is defined.

The first route search is deterministic Dijkstra because authoritative capital geography is unavailable and no heuristic may be fabricated. It combines existing curated edges, supports directed/bidirectional and parallel edges, and returns explicit `NO_ROUTE` for disconnected valid graphs without falling back to FAST_TRAVEL.

`REGIONAL_JOURNEY` is now a third dynamically loaded runtime scene. React holds a lightweight immutable `JourneySession`; a typed scene-loader closure supplies it without expanding `SceneHost`. The synthetic runtime builds its three-segment `JourneyPlan` through the production graph/routing/journey domain, then renders a separate long-scroll papercraft scene.

Authored segment polylines determine visual shape, while each segment's `paperLength` determines its comparable gameplay length and weights overall progress. `distanceKm` is never converted to scene units. Keyboard and click steering use the harness movement semantics, with the walk field and click destinations constrained to a 4.4-unit corridor around the authored centerline. This is direct steering, not NavMesh/pathfinding.

The scene owns position-derived segment/overall progress, one `JourneyEncounter`, reveal idempotence, and completion detection. React owns the progress overlay and the completion transition back to World Map. `JourneyEncounter` remains independent from LandmarkDefinition/lifecycle. Completion and Encounter discovery are durable domain facts, while segment progress and traveler position remain session-only; every re-entry starts at the route origin, with previously discovered Scenic visuals already revealed. No real destination City Local mapping exists.

## City boundary

```text
City registry
   ↓ stable city ID
CityDefinition (render-independent data)
   ↓ selected by orchestrator
City Scene Composition (Three.js / Papercraft)
   ↓ stable landmark-ID runtime handles
CraftTravel Scene Orchestrator
   ↓ lifecycle events
Landmark Lifecycle
```

`CityDefinition` and `CityScene` are separate. Domain data may describe stable identity, names, optional authoritative geography, local artistic `scenePosition`, Reveal mechanism identity, and interaction radii. It cannot contain Three.js objects, Papercraft handles, DOM/storage access, animation callbacks, or mutable runtime state.

Geographic coordinates and artistic local coordinates are distinct domains. Beijing, Guangzhou, the Temple, and Canton Tower omit `geo` because no authoritative source is recorded in the repository; their artistic scene positions are not geography.

The registry eagerly validates Beijing and Guangzhou and is intentionally not a plugin or dynamic-loading framework. Landmark IDs are globally unique. A thin explicit loader maps each supported city ID to its own dynamic scene chunk and rejects unknown IDs instead of silently mounting Beijing.

Guangzhou owns an independent Pearl River waterfront composition in `src/cities/guangzhou/scene.js`. Its runtime reuses the shared lifecycle, progress, proximity, harness, event, and SceneHost contracts without introducing CityFactory/plugin/DI abstractions. Beijing remains the default `/` entry.

## Geography foundation

```text
Source Geography + provenance metadata
   ↓
GeoCoordinate { lat, lng, crs }
   ↓ Albers Equal Area Conic display projection
ProjectedCoordinate
   ↓ normalize with dataset-derived projected bounds
NationalMapCoordinate (east = +X, north = +Y)
   ↓ optional post-projection art adjustment
Future Papercraft map geometry
```

The three coordinate domains are intentionally distinct:

- `GeoCoordinate` is sourced geographic fact and retains either `EPSG:4490` or `EPSG:4326` identity.
- `NationalMapCoordinate` is renderer-independent logical space for a future nationwide map.
- `ScenePosition` is a city-local artistic `x/z` composition coordinate.

`NationalMapCoordinate` is not `ScenePosition`. Future `WORLD_MAP` and `CITY_LOCAL` scenes are separate spatial modes; no transition runtime is implemented yet. A later render adapter may map national-map `x/y` to world `x/z`, but geography logic does not perform that conversion.

The default display projection is spherical Albers Equal Area Conic with central meridian 105°, standard parallels 25°/47°, and latitude of origin 0°. It accepts both supported geographic CRSs as longitude/latitude input but does not claim they are numerically identical and does not perform datum transformation. Any future source requiring precise datum conversion needs an independently approved preprocessing step.

Projection, normalization, provenance validation, and artistic adjustment are pure TypeScript without Three.js, React, DOM, storage, or Papercraft dependencies. Formal China projected bounds must be calculated from an approved production dataset; the foundation does not guess or hardcode them. Projection is intended primarily for preprocessing rather than per-frame rendering.

## Province geography preprocessing

```text
Authorized provider source
   ↓ provider-specific adapter (future)
Normalized raw geography + source metadata
   ↓ structural, CRS, and region-relationship validation
Projected MultiPolygon geometry
   ↓ deterministic projected-space simplification
Dataset-derived projected bounds
   ↓ one uniform aspect-preserving scale
Processed province geography + provenance manifest
```

The normalized raw model is the provider adapter boundary. Core processing does not understand Tianditu, ArcGIS, GeoJSON service payloads, React, or Three.js. A future provider adapter may translate an approved response into this model without changing the processing stages.

`AdministrativeRegion` stores administrative identity and display metadata. `AdministrativeRegionGeometry` stores renderer-independent normalized polygons keyed by `regionId`; they are separate objects with a validated one-to-one relationship. Geometry preserves MultiPolygon parts and holes, normalizes outer rings counterclockwise and holes clockwise, and never removes a small disconnected polygon merely because it is small.

Raw data is immutable and not redistributed by default. Processed geometry is JSON-serializable but may be committed only when source terms permit derived redistribution. The current pipeline is exercised solely with a clearly synthetic two-region fixture; no production geography asset exists.

## World-map renderer prototype

```text
ProcessedProvinceDataset
   ↓ world-map descriptor / THREE.Shape adapter
Logical Region Group
   ↓ one thick paper mesh per Polygon child
Papercraft World Map Scene
   ↓ stable region identity
Hover / single selection
```

The geography layer remains renderer-independent; only `src/world-map/geometry.ts` imports Three.js. One `AdministrativeRegionGeometry` becomes one logical `THREE.Group`, so every MultiPolygon child shares hover and selection. Polygon holes become real `THREE.Path` holes and remain open through the extruded paper card.

Scene mode resolution is intentionally minimal: `/` loads Beijing `CITY_LOCAL`, while `/?scene=world-map-test` dynamically loads the synthetic `WORLD_MAP` prototype. Unknown values fall back to Beijing. This establishes no general SceneManager or world/local transition. Region selection emits `crafttravel:region-select` and never implies teleport.

The runtime fixture is a tiny preprocessed, explicitly synthetic module. It does not import the projection, simplification, or preprocessing implementation into the world-map scene. Production geography remains absent and the prototype cannot become the default entry before renderer acceptance and data authorization.

`AdministrativeRegion` and `CityDefinition` remain separate domain entities. Future capital anchors derive from authoritative `CityDefinition.geo`, never polygon centroids. Artistic displacement applies only after projection and never mutates source geography.

## Current local movement

Beijing and Guangzhou pointer input is raycast to a ground plane, clamped into each city's own walk area, stored as a destination, and passed to direct steering. Regional Journey applies the same input semantics inside an authored corridor. Keyboard movement is provided by the harness. City scenes have no local NavMesh/pathfinding, water avoidance, or general obstacle routing.

## Landmark Runtime foundation

```text
Landmark
├── Identity
├── Discovery: UNDISCOVERED | DISCOVERED
├── Presence: UNLOADED | PRELOADED | ACTIVE
├── Proximity: distance/threshold input owned by the scene
└── Reveal: RESTING | REVEALING | REVEALED
    └── Mechanism identity
```

The lifecycle reducer is independent of Three.js, React, and localStorage. Discovery, Presence, proximity input, and Reveal remain separate concepts; proximity does not define visual lifecycle state. Presence is currently a semantic boundary only—the Beijing scene keeps the Temple `ACTIVE` and does not implement asset streaming.

The Temple of Heaven uses the `historical-construction` mechanism. At 18 paper units the scene dispatches the first discovery trigger, then its existing visual controller drops three complete paper volumes and the sign in sequence. Animation elapsed time and status-message stage remain visual-controller details in `scene.js`; lifecycle state is the semantic source of truth. Compatibility debug state maps `RESTING / REVEALING / REVEALED` to `UNBUILT / BUILDING / BUILT`.

Canton Tower uses `vertical-assembly` with the same generic lifecycle states. Its renderer-local timeline rotates a lower frame, narrowing waist, upper frame, crown/antenna, and sign upward on paper creases. Leaving the discovery radius does not interrupt the sequence; Progress V1 is marked only after `REVEAL_COMPLETED`, and a later mount restores the tower directly to `DISCOVERED + REVEALED`.

## Player progress persistence

```text
Content Definitions
        ↓ stable ASCII IDs
CraftTravelProgress V1
        ↓ scene restore
Landmark / Journey / Encounter runtime
```

Content definitions are not player progress, and player progress is not renderer state. The single `crafttravel:progress` document stores only three V1 facts: Landmark discovery, Journey completion, and JourneyEncounter discovery. It never stores scene selection, route midpoint, traveler position, camera, mesh, transform, hinge, or animation state.

`src/progress/schema.ts` owns dependency-free validation, normalization, immutable updates, and empty fallback creation. `store.ts` owns injected best-effort storage IO and one authoritative repository snapshot; `runtime.ts` is the only browser adapter and creates the application singleton. Scenes consume repository APIs rather than parse localStorage.

The historical `crafttravel:temple-built-v11 = built` flag migrates only when the current document is absent. A valid current document always wins, and the legacy key remains for rollback compatibility. Corrupt or invalid V1 data falls back to empty and may be repaired by a later valid mutation. An unknown future version falls back in memory with writes blocked, so an older V1 client cannot destroy newer data.

Temple and Canton Tower discovery coexist in the same V1 landmark map and restore independently to `DISCOVERED + REVEALED`. Temple still writes the legacy marker best-effort; Canton Tower creates no feature-specific storage key. Journey completion does not lock replay. Persisted Encounter discovery initializes its Scenic handles and revealed-ID set in the completed state without dispatching the first-discovery event. Journey midpoint progress deliberately resets on every mount.

## Progressive scene decomposition

Beijing palette, ground print, road, environment pieces, Temple construction, traveler visual composition, and local layout live in `src/cities/beijing/scene.js`. Guangzhou's city-specific composition and renderer-local vertical-assembly controller live in `src/cities/guangzhou/scene.js` and load as a separate chunk. The top-level Beijing scene still retains its runtime orchestration; P9 intentionally adds no general CityFactory.

## Future architecture constraints

Confirmed constraints only:

- New cities must be data-driven without city-specific branches in core travel/render logic.
- City and landmark IDs must be stable.
- Geographic coordinates and artistic local coordinates remain separate.
- City content, model construction, persistence, travel, and UI concerns should become separable modules over time.

The CityDefinition form and content/progress boundaries are now validated across two production cities and three Landmark mechanisms. Geographic coordinate domains, the display projection family/configuration, normalization boundary, provenance policy, offline province processing pipeline, regional route-planning domain, and local versioned progress foundation have confirmed foundations. Production datasets, capital geography, local pathfinding, streaming, large-registry scaling, broader state management, and persistence beyond V1 remain pending decisions.

P15 implements `layered-unfold` for Summer Palace in Beijing only. The Beijing orchestrator indexes Temple and Summer runtime records by stable Landmark ID; each record tracks lifecycle and proximity, and the two renderer-local controllers keep separate timelines. Progress V1 is written only after each reveal completes. Temple's historical-construction controller and legacy debug surface remain in place. The Summer controller stages hinge progress for lake cards, hill folds, pavilions and details. A generic city runtime/factory remains deferred. `popup-fold` is still type-level vocabulary only.

## Journal composition

P20-D uses pure geometry/text layout in `src/journal/composition/layout.ts`, a browser Canvas renderer, and a repository-reading React preview panel. One 1200×1600 template draws up to four original-photo Blobs with contain scaling. The same encoded Blob drives preview and PNG download; no Journal or Progress state is written. Overflow is an explicit error; object URLs and ImageBitmaps are released.

## Landmark-to-Journal intent

P20-E passes a React-only, one-time validated city/Landmark intent through the existing successful Desk transition. Transition locks and a generation token invalidate duplicates/history cancellation; TravelDesk consumes the intent and JournalPanel opens an unsaved draft. The Journal stamp list is a generic read-only projection of the Progress snapshot, separate from personal memories. No URL, scene event, SceneHost, Progress or Journal schema changes.

## Journal Backup V1

P20-F adds an independent strict STORE ZIP format under src/journal/backup, one pinned archive dependency and a lazy React data-management panel. JournalRepository adds a consistent two-store snapshot and add-only atomic restore. Preflight compares full normalized record fields and Blob SHA-256. Commit rechecks all local data/evidence inside a bounded native IDB transaction with a count-request keep-alive (10s/100000 requests), rejecting any concurrent change and reporting success only on oncomplete. Database/Progress schema and navigation stay unchanged. See docs/JOURNAL_BACKUP.md for exact resource/profile limits and residual risks.

## Optional Cultural Guide domain

P21-A adds static readonly LandmarkGuide → ordered GuideChapter → GuideObservation under src/content/guide. It is optional and separate from existing LandmarkContent; both resolve stable city/Landmark IDs through CityDefinitions and reuse the existing ContentSourceRecord registry. Chapter and cultural-observation evidence is checked structurally by an injected pure validator (including real calendar/reference-date bounds) and semantically by docs/CULTURAL_GUIDE_EVIDENCE.md. A private Map factory validates, clones and deeply freezes stable results; empty/partial sets and unknown/prototype-key lookups are supported safely. Production has three Guides/nine chapters/fifteen observations. No App import, runtime fetch, renderer handles, persistence, player facts or new API changes in old content. Future observation IDs are not mesh/hotspot bindings.

## Scene suspension feasibility boundary (P21-B0)

Historical B0 state (superseded by the approved B1 extension below): no production suspension capability existed. Per-instance renderer.setAnimationLoop interception can freeze the original harness callback and advance a virtual clock only while active, but H.start exposes no supported reset for private steering/velocity/keys/drag/camera-follow state. Actual dual-city probes still move after owned destination cancellation and release. Gate 6.1 BLOCKED; no typed lease/controller/Host or App change was introduced. Test-side opt-in integration is not a production API. See docs/SCENE_SUSPENSION.md. Upstream extension/fork/semantic changes remain undecided.

## Controlled Papercraft lifecycle (P21-B1)

The verified 0.7.0 harness now has one explicitly approved local patch; six vendor lib files remain original. H.start returns a per-instance frozen ACTIVE/SUSPENDED/DISPOSED control with synchronous suspend/resume, readonly state and idempotent disposal. It directly guards the original callback, clears private motion/keys/drag/camera momentum without transform rollback, and uses the first resumed RAF as clock origin (dt=0). Deferred resize preserves suspended output. Debug step cannot advance suspended state and capture auto=false is preserved.

MountedScene optionally exposes typed interaction (state/suspend/resume/isSuspended), only for Beijing/GZ through one owned helper. A valid suspension freezes the harness then synchronously clears owned transient intent. Unsupported controls provide no capability; unexpected cancellation/resume exceptions fail closed/dispose. Instance dispose invalidates the handle and retains scope/renderer/DOM cleanup. At B1 delivery there was no Host lease ownership or App/reader integration; B2 below supersedes ownership only. No new DOM protocol or production debug API. World Map/Journey ignore the compatible additional start return. See docs/PAPERCRAFT_EXTENSION.md for verified licensing, exact hashes/reconstruction, input/time/focus semantics and tests.

## SceneHost suspension ownership — P21-B2

Host active record now owns {scene,private identity,suspension}. getSuspensionAccess returns one frozen per-record instanceId/acquire facade; no raw scene/capability reaches React. Private symbol tokens implement first-suspend/last-resume, dynamic validity, invalidation before outgoing disposal, permanent stale-generation rejection (including duplicate IDs), faulted no-retry state and synchronous reentry guards. Host remains reusable after dispose; original requestId/loader/mount/cleanup/error semantics persist. Invalid/faulted controllers clear tokens and their raw reference. Candidate metadata reads have additional requestId checks before publication; metadata exceptions dispose the unpublished candidate exactly once, preserving the original error. activeInstanceId reads the committed snapshot.

App-side bindSceneSuspension captures a ready record once and checks a live transitionLock callback synchronously before acquire. It is an importable action-bound integration contract, not a consumer/hook/Provider; no App UI/main wiring or auto-acquire effect was added while Reader is absent. Existing owners remain suspended through COVERING until Host invalidates, and rollback remount requires a new binding. Full API/error/release precedence and future UI pseudocode in docs/SCENE_SUSPENSION.md. Actual Reader/navigation-close lifecycle remains unimplemented.

## P21-B R1 — Cultural Guide consumer

App owns one GuideSessionOwner; CityLocalApp retains only the current Guide/session identity and opener closure. Binding is memoized by the actual committed Host facade object, with a live transitionLock gate; main mounts the initial scene before StrictMode React startup. User open validates city Landmark membership, current discovered Progress and Guide identity before acquiring. No render/effect acquire and no direct raw control/debug mutation. Scene/runtime/data/persistence boundaries are unchanged.

The generic native CulturalGuidePanel renders static Guide chapters/observations and independent evidence. It owns modal DOM/focus/scroll cleanup only, with local Tab cycling and Escape cancel. Session identity rejects callbacks from an older Reader cycle. City consumer attach cleanup is fenced by attachment identity across one microtask, cancelling synchronous StrictMode replay; a real unmount closes its own session, subject to navigation ownership rules.

At the existing synchronous transitionLock boundary App hides Reader without release. Existing Host mount/dispose invalidates ownership; finally after unlocking, the consumer discards stale ownership or explicitly releases a hidden session if the original generation remains. Original transition delays/state/history/rollback stay unchanged. Errors remain visible with normal navigation available; failed resume is never retried. No source fetch, learning store, Guide route, hotspot or reward is added.

## P21-C hotspot boundary

Exactly six data-only observation associations live separately under content/hotspots. Builders return real mesh/local-point references, while shared hotspots publisher owns readonly post-render RAF projection, cached full-scene occlusion,30Hz/diff publication and per-instance disposal. Only scalar typed DOM snapshots reach React; Host facade identity gates listeners/actions and marker caches are generation/reading-cycle scoped. Overlay state is local, with deterministic safe label layout. App/Reader reuse unchanged GuideSessionOwner/binding for actual user acquisition and transition retention; initial target is validated by stable chapter/observation IDs and scrolls only the Reader body. No original Guide fact/source, art, collider, movement, camera, radius, schema, route or runtime ownership contract changes. See docs/LANDMARK_HOTSPOTS.md and HANDOFF for current gates/evidence.

## P21-D presentation-only polish

The hotspot overlay consumes one exported `HOTSPOT_LABEL_SIZE` (136×44) in pure placement and CSS, so visual and collision geometry cannot drift. `LandmarkHotspots` still treats snapshots as display data only: a focused label removed by a newer snapshot hands focus to the existing card/Travel Destination fallback after disconnection; it never resurrects an old marker or acquires a Lease. Reader/old-card/Travel Desk/Journal changes remain CSS and non-factual presentation. No new event, store, loop, persistence field, network dependency or scene interaction boundary was introduced.

## P22-A isolated low-poly sandbox prototype

`sandbox-preview.html` loads an isolated native Three.js prototype under `src/sandbox/**`. The formal production HTML/main/SceneHost/scene loader/CSS never import it; the production build remains byte-identical. The sandbox owns its own orthographic camera, deterministic 104×104 terrain grid, terrain-conforming path/entrance plaza, semantic solid Temple groups (`base`, `hall`, `roofLower`, `roofMiddle`, `roofUpper`, `finial`), Q-style traveller, instanced low-poly vegetation, local movement/collision, 3.4s grouped build preview and `mountPrototype(container)` handle.

`mountPrototype` creates one renderer/canvas/RAF/ResizeObserver and owns tracked geometries/materials through `ResourceBag`; `dispose()` is idempotent and clears listeners, observer, RAF, renderer/context and canvas. Preview DOM receives a small observational snapshot, not a product debug global. It intentionally does not implement `MountedScene`, `CityInteractionLifecycle`, SceneHost Leases, Progress, Guide/hotspot bindings or navigation. The approved AGENTS exception is limited to this isolated directory; all existing papercraft laws still govern the formal product. See `docs/SANDBOX_VISUAL_PROTOTYPE.md` and `docs/SANDBOX_RUNTIME_COMPATIBILITY.md`.

## P22-A R1 art implementation

R1 keeps the same prototype/runtime boundary. `proceduralTextures.ts` creates nine local `CanvasTexture` resources through `ResourceBag`; terrain uses shared indexed vertices/smooth normals, the Temple uses curved lathe profiles plus instanced tile/stone/joinery details, and environment scatter adds a third tree silhouette and low ground-cover clusters while sharing geometry/materials. The default is 187 draw calls, still within the existing ≤200 contract. No new renderer, loop, store, dependency, external loader or formal product import was added. See `docs/SANDBOX_ART_QUALITY_REVIEW.md`.

## P22-A R2a isolated asset benchmark

`tools/art/blender/build_temple.py` authors a new Temple from native bpy geometry and exports `src/sandbox/assets/temple-of-heaven.glb` through Blender's glTF exporter; `convert_quaternius.py` transforms only 12 selected official CC0 environment sources to normalized, embedded-texture GLBs. `sandbox-assets-preview.html` + `src/sandbox/asset-review/**` is a separate dev-only viewer using existing Three.js `GLTFLoader`, one renderer/RAF/observer, tracked Set-based resource disposal, explicit error/delayed-load guards and drag/zoom/mode controls. It imports no formal Runtime, SceneHost, Progress, Guide, Journal or product entry. `sandbox-preview.html` and R1 behavior remain untouched. `asset-manifest.json` is the pure selection/placement source; `glbInspection.ts` checks self-contained structure without production use. See `docs/SANDBOX_ASSET_BENCHMARK.md`.

## P22-A R2b isolated landscape

`sandbox-landscape-preview.html` / `src/sandbox/landscape/**` is a separate dev-only single-camera landscape. `plan.ts` is the authoritative deterministic heightfield, curve/water/bridge geometry query, walkability, substep movement and LOD logic. `assets.ts` loads 13 derived local GLBs with existing Three.js GLTFLoader, adapts material color spaces/ownership and exposes real lod0/1/2 primitives. `world.ts` builds one smooth terrain, textured paths/plaza, arched walkable bridge, animated creek/pond/cascades, instanced vegetation/LOD bands, contact shadows, lanterns, traveler and the six-group Temple. `createLandscape.ts` owns one renderer/canvas/RAF/observer/input set, real-time construction/movement/camera and idempotent disposal.

`tools/art/blender/build_landscape_assets.py` derives the refined Temple and shared-texture LOD GLBs without changing R2a assets. R2b imports no formal App, Runtime/Host, Progress/Guide/Journal/navigation or dependency. Product build remains byte-identical. See `docs/SANDBOX_LANDSCAPE_REVIEW.md`; R2c and P22-B remain unimplemented.

R2b-R1 adds `src/sandbox/landscape/artDirection.ts` as a presentation-only owner of local
instance crowns, blooms, valley forest, mountains and waterfall rock meshes. Geometry/materials
remain in the world's existing `ResourceBag`; authored positions that can obstruct the player
come from `plan.ts` and use its normal obstacle query. `createLandscape.ts` still owns the sole
orthographic camera/renderer and `main.ts` only supplies controlled initial-view URL parameters
to the existing mount. No bindings or resources are added outside `src/sandbox/**`; the 13 GLBs
and formal product architecture are unchanged.

### P22-B0 landscape suspension

The mounted landscape handle owns its interaction capability. Each scheduled frame
belongs to its loop generation. A state observer may synchronously restart that loop,
so the previous callback checks generation before changing the pending frame ID.
Viewport and motion-preference changes defer to resume. Disposal invalidates the
capability and releases the mount's existing resources. The shared contract enters
the sandbox as a type-only import.
