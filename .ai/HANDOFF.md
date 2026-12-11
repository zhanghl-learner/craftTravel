# Latest Handoff

- Updated: 2026-12-11
- Task starting baseline: `bd075048bffde8bd9a18b1ff99e674eb39ae5a11`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P6-JOURNEY-SCENE-002`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## Regional Journey lifecycle

- `SceneLocation` now includes `{ type: 'REGIONAL_JOURNEY'; journeyId }`; ACTIVE/TRANSITIONING remains the application state model.
- The prototype-specific `requestSyntheticJourney()` creates a WALK transition without enabling production `TravelIntent` WALK.
- React holds an immutable JourneySession and passes it through a typed regional loader closure. SceneHost still owns mount/dispose only.
- The journey scene follows the existing explicit lifecycle and idempotent cleanup: animation loop, captured listeners, debug surface, renderer, and canvas are disposed before replacement.
- Completion emits once, lingers 750 ms, and transitions back to World Map. No fixture city is mapped to Beijing or another City Local.

## Synthetic plan and layout

- Runtime source is explicitly labeled `SYNTHETIC JOURNEY — NOT REAL CHINA ROUTING DATA OR REAL TRAVEL DISTANCE`.
- It defines separate prototype nodes/edges and builds its plan through TravelGraph validation, deterministic routing, and `createJourneyPlan()`; it does not import `tests/fixtures/**`.
- The selected plan has three segments with paper lengths 14, 18, and 16, total 48.
- Authored polylines remain comparable to those lengths and form one continuous long scroll. Fold seams visually mark segment boundaries.
- Overall progress weights completed/current segment progress by paperLength. `distanceKm` never controls geometry or appears as real travel UI.

## Movement and progression

- WASD, arrow keys, and click-to-ground use the existing harness movement semantics.
- A 4.4-unit corridor envelope is enforced by the walk field, and click destinations are clamped to the same authored path.
- Pure nearest-polyline projection returns segmentIndex, segmentProgress, overallProgress, point-on-path, and distance from path.
- Progress may decrease when walking backward. Completion requires actual movement to overall progress >= 0.98 and is never timer-driven.
- `crafttravel:journey-progress` is rate/delta limited rather than dispatched every render frame.

## Encounter and UI

- JourneyEncounter is a separate SCENIC-only model and imports no LandmarkDefinition/lifecycle code.
- One authored trigger at segment 1 progress 0.55 unfolds four layered paper-hill cards around their real creases.
- Revealed IDs are idempotent for the mounted session; backward movement and revisit do not replay the encounter.
- Progress, reveal, and completion are scene-memory only. No storage key or reload recovery was added; re-entry resets them.
- World Map retains FastTravel and disabled production WALK, plus a separate Journey debug action with explicit synthetic/non-geographic warnings.
- Journey UI shows Segment X/3, percentage, movement instructions, scenic discovery, and completion; it shows no real km.

## Browser acceptance

Observed in isolated Chrome/SwiftShader against local Vite on 2026-12-11:

- Default Beijing: `CITY_LOCAL`, one canvas, no Journey UI; KeyW moved the traveler 0.684 paper units.
- World Map: one canvas; FastTravel and Journey debug buttons present; non-real-geography warning present.
- Journey start: `regional-journey-1`, one canvas, three segments, total paper length 48, traveler/overlay/warnings visible.
- Movement: ArrowUp moved 0.936 units. A canvas click produced a clamped destination and direct steering. Sustained sideways input stopped at x -1.57 near the path rather than leaving the corridor.
- Progress: actual forward input traversed segments 0, 1, and 2; completion was reached by movement.
- Encounter: exactly one encounter event fired; after walking backward and forward again, count remained one and the revealed ID remained present.
- Completion: exactly one completion event fired and the scene returned to `world-map-2` with one canvas.
- Re-entry: `regional-journey-2` started at progress 0 with no revealed encounters and one canvas.
- Repeated lifecycle: in one SPA session, two complete scripted walk-field loops settled as `regional-journey-1 → world-map-2 → regional-journey-2 → world-map-3`; every checkpoint had exactly one canvas and no captured exception.
- FastTravel regression: World Map → `beijing-1` → `world-map-2`, one canvas at each settled state.
- Captured page/log errors: none. No duplicate event or WebGL-context warning was observed.
- Settled, mid-reveal, walking, and close frames were captured and visually inspected.

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 140 tests across 19 files (123 previous, 17 new/expanded).
- `npm run lint`: passed.
- `npm run build`: passed; 63 modules transformed in 1.56 s.
- `git diff --check`: passed.
- Outputs: index 210.22 kB / 67.38 kB gzip; shared harness/lifecycle 870.44 kB / 241.68 kB gzip; World Map 7.10 kB / 3.20 kB gzip; Regional Journey scene 8.72 kB / 3.99 kB gzip; synthetic Journey/domain 9.24 kB / 3.21 kB gzip; Beijing 16.79 kB / 7.49 kB gzip; loader 1.78 kB / 0.86 kB gzip. Existing shared-chunk warning remains.

## Files changed

- `AGENTS.md`
- `src/regional-journey/**`
- `src/runtime/travelSceneState.ts`
- `src/runtime/sceneLoader.ts`
- `src/app/App.tsx`
- `src/styles.css`
- `src/vite-env.d.ts`
- `tests/journeyProgression.test.ts`
- `tests/journeyEncounter.test.ts`
- `tests/travelSceneState.test.ts`
- `tests/sceneLoader.test.ts`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`
- `.ai/HANDOFF.md`

Dependencies changed: No.

## Remaining P6 decisions

- Production travel graph/content authoring, provenance, versioning, and validation policy.
- Real destination City Local handoff and travel content schema.
- Versioned journey/discovery persistence and reload/deep-link behavior.
- Production encounter content model and game-time compression tuning.
- City-local NavMesh/pathfinding remains separate future work.
- No real China route should be added until geography/content provenance is approved.

## Recommended next ChatGPT action

Review `CT-P6-JOURNEY-SCENE-002`. If accepted, decide whether to advance toward a production Travel Content schema, unified persistence, or a second real CityDefinition before attempting real inter-city WALK.
