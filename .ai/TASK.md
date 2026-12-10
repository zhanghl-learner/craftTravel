# Current Codex task

- Task ID: `CT-P6-TRAVEL-GRAPH-001`
- Name: Travel Graph + Regional Route Planning Foundation
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `10b62acb7cd69647f2cc23ae2f946be85e700fbb`

## Scope delivered

- Added pure TravelNode, TravelEdge, and TravelGraph data with only CITY, WAYPOINT, and SCENIC node types.
- Added stable-ID, endpoint, city-reference, positive distance/paper length, and direction validation using an injected city resolver.
- Added deterministic distanceKm-only Dijkstra supporting directed/bidirectional edges, cycles, parallel alternatives, stable ties, same-node routes, and explicit NO_ROUTE.
- Added JSON-like TravelRoute, directed JourneySegment, JourneyPlan, and minimal JourneyProgress validation.
- Added an explicitly synthetic/non-production fixture and 36 unit tests across graph validation, routing, and journey planning.
- Preserved P5 FAST_TRAVEL, disabled WALK, scene runtime, UI, geography, dependencies, and runtime bundles.

## Explicitly not implemented

- Production travel graph or real China route data.
- REGIONAL_JOURNEY scene/renderer, executable WALK gameplay, journey progression animation, scenic encounters, or persistence.
- City-local NavMesh/pathfinding, GIS road generation, A* heuristic, real travel time, or routing strategies.

## Verification status

- `npm run typecheck`: passed.
- `npm run test`: passed; 123 tests across 16 files (87 previous, 36 new).
- `npm run lint`: passed.
- `npm run build`: passed; runtime chunk names and sizes remain unchanged from P5.
- Runtime smoke: default Beijing, synthetic World Map, WALK disabled, and World Map → Beijing transition passed with one canvas and no captured page exception.
- Final command and Git results are recorded in `.ai/HANDOFF.md`.
