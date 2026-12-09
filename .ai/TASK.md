# Current Codex task

- Task ID: `CT-P4-WORLD-MAP-001`
- Name: Synthetic Papercraft World Map Renderer Prototype
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `6ea7502edc6d6b35301b212e68afa5d75ebe6165`

## Scope delivered

- Added a minimal scene-mode resolver: `/` remains Beijing and `/?scene=world-map-test` opens the prototype.
- Added an explicitly synthetic, already-processed two-region runtime fixture without importing preprocessing code.
- Added the processed-geography render adapter, real polygon holes, MultiPolygon Region Groups, and thick matte paper meshes.
- Added smooth whole-region hover, single selection, clear selection, stable region IDs, a DOM selection event, and debug state.
- Added prominent synthetic/non-production UI warnings and no travel, teleport, route, or province content.

## Explicitly not implemented

- Production China/province geography, real province names, national outline, or capital coordinates.
- `WORLD_MAP ↔ CITY_LOCAL` product transition, teleport, pathfinding, formal world-map UI, or a general SceneManager.

## Verification status

- `npm run typecheck`: passed.
- `npm run test`: passed; 79 tests across 11 files (64 existing, 15 new).
- Browser verification covered default Beijing, synthetic overview, warning, hole, MultiPolygon, hover, selection switching, child-island selection, clear selection, and console errors.
- Final lint, build, diff, bundle, Git, and push results are recorded in `.ai/HANDOFF.md`.
