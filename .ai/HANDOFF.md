# Latest Handoff

- Updated: 2026-12-10
- Task starting baseline: `10b62acb7cd69647f2cc23ae2f946be85e700fbb`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P6-TRAVEL-GRAPH-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## Travel Graph schema

- `TravelGraph` remains a JSON-like pair of readonly node and edge arrays; algorithms build Maps internally only.
- Node types are exactly `CITY`, `WAYPOINT`, and `SCENIC`.
- CITY nodes reference a `cityId`; validation resolves it through injected `TravelGraphValidationContext.hasCity`, so synthetic tests do not add fake cities to the production registry.
- WAYPOINT is topology-only and SCENIC is a future journey-content anchor; neither owns CityDefinition, Landmark lifecycle, geography, scene positions, or render handles.
- All node and edge IDs reuse the shared stable lowercase ASCII kebab-case rule.
- Edge fields are `id`, `from`, `to`, positive finite `distanceKm`, positive finite `paperLength`, and boolean `bidirectional`.
- Parallel edges are valid. Self edges, missing endpoints, duplicate IDs, malformed IDs, invalid numeric values, and invalid city references are reported deterministically.

## Routing

- `findTravelRoute()` validates the graph and request IDs before running a small deterministic Dijkstra search.
- Route cost is summed `distanceKm` only. `paperLength` is accumulated after selection and never affects cost.
- Stable ASCII edge-path lexical order resolves equal-distance ties; repeated searches return identical results.
- Bidirectional edges can be traversed in either direction while retaining the original edge ID. Directed edges allow only `from → to`.
- Parallel edges select the lower-distance alternative. Positive edge validation preserves Dijkstra assumptions and cycles terminate normally.
- Origin equal to destination returns `FOUND` with one node, no edges, and zero totals.
- A valid disconnected graph returns `{ status: 'NO_ROUTE' }`; it never creates or falls back to FAST_TRAVEL.
- No A* heuristic is used because authoritative capital geography is unavailable.

## Journey planning

- `TravelRoute` stores ordered node IDs, original edge IDs, total distance, and total paper length.
- `createJourneyPlan()` verifies node/edge relationships and directed traversal, builds `JourneySegment` records with actual from/to direction, recomputes totals from graph edges, and rejects inconsistent route totals.
- Same-node routes create an empty serializable plan.
- `JourneyProgress` is only `{ segmentIndex, segmentProgress }`; validation enforces an existing segment and finite progress in `[0, 1]`.
- No speed, delta-time, animation, camera path, landscape asset, spawn point, or persistence behavior was added.

## Synthetic fixture and safety

- The fixture is explicitly labeled `SYNTHETIC TRAVEL GRAPH — NOT REAL CHINA ROUTING DATA OR REAL TRAVEL DISTANCE`.
- Fixture identities use `fixture-city-a`, `fixture-city-b`, waypoint, scenic, and isolated nodes only.
- It exercises a shorter multi-edge route, a longer direct route with shorter paper length, a cycle, a directed segment, bidirectional segments, and a disconnected destination.
- No real city route, real distance, production geography, capital coordinate, or GIS road data was added.

## Runtime impact

- No runtime, scene, UI, geography, city, Landmark, Papercraft, vendor, dependency, or package file changed.
- Travel Graph modules have no production import and did not enter Vite runtime chunks.
- FAST_TRAVEL prototype behavior is unchanged and does not call route search.
- WALK remains disabled in code and UI. The route-planning foundation alone is not playable WALK.
- `REGIONAL_JOURNEY` is documented future vocabulary only; no SceneLocation or SceneHost integration exists.

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 123 tests across 16 files.
  - previous tests: 87
  - new graph validation tests: 17
  - new routing tests: 11
  - new journey tests: 8
- `npm run lint`: passed.
- `npm run build`: passed; final run transformed 55 modules in 784 ms.
- `git diff --check`: passed after final context edits.
- Bundle output is unchanged from P5: index 205.98 kB / 66.29 kB gzip; shared harness/lifecycle 870.43 kB / 241.75 kB gzip; World Map 7.10 kB / 3.20 kB gzip; Beijing 16.76 kB / 7.47 kB gzip; loader 1.80 kB / 0.87 kB gzip.

## Runtime smoke

Observed in isolated Chrome/SwiftShader against local Vite on 2026-12-10:

- Default `/`: `CITY_LOCAL`, one canvas, no prototype travel controls.
- `/?scene=world-map-test`: `WORLD_MAP`, one canvas, WALK disabled, Enter Beijing available.
- Prototype transition: paper transition entered its busy state and completed to `CITY_LOCAL` with one canvas and the return control.
- Captured page exceptions: none.
- No runtime behavior was intentionally changed.

## Files changed

- `AGENTS.md`
- `src/travel/graph.ts`
- `src/travel/routing.ts`
- `src/travel/journey.ts`
- `tests/fixtures/syntheticTravelGraph.ts`
- `tests/travelGraph.test.ts`
- `tests/travelRouting.test.ts`
- `tests/journeyPlan.test.ts`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/HANDOFF.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`

Dependencies changed: No.

## Remaining P6-B decisions

- Synthetic REGIONAL_JOURNEY scene lifecycle and renderer composition.
- Journey progression/controller ownership and transition integration.
- Scenic encounter/discovery semantics and persistence.
- Game-time compression and paperLength tuning.
- Production travel graph authoring, provenance, versioning, and validation policy.
- City-local NavMesh/pathfinding remains a separate future design.
- WALK must remain unavailable until a Regional Journey runtime is accepted.

## Recommended next ChatGPT action

Review `CT-P6-TRAVEL-GRAPH-001`. If accepted, design `CT-P6-JOURNEY-SCENE-002` for a synthetic REGIONAL_JOURNEY renderer and progression prototype. Do not unlock production WALK or add real China travel routes before that design is approved.
