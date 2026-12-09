# Current Codex task

- Task ID: `CT-P3-GEO-DATA-002`
- Name: Authoritative Province Geography Intake + Preprocessing Pipeline
- Status: Completed — pipeline foundation; production geography not integrated
- Task starting branch: `main`
- Task starting baseline: `06627a243826462d50328e8b760b25c016f6eea1`

## Scope delivered

- Established a provider-independent normalized raw province geometry boundary.
- Added structural, finite-coordinate, CRS, stable-ID, and region/geometry relationship validation.
- Added whole-MultiPolygon projection, deterministic ring orientation, projected-space simplification, dataset-derived bounds, and uniform aspect-preserving normalization.
- Added a JSON-serializable processed dataset and provenance manifest.
- Exercised the full pipeline with an explicitly non-production synthetic fixture.

## Explicitly not implemented

- Production province geography or provider-specific intake; no source with complete authorization evidence is recorded.
- Capital/city coordinates, national outline, Three.js world map, province interaction, scene transitions, teleport, or pathfinding.
- GIS dependencies or a preprocessing CLI; the pure processing module is directly tested.

## Verification status

- `npm run typecheck`: passed.
- `npm run test`: passed; 64 tests across eight files (43 existing, 21 new).
- Final lint, build, diff, runtime smoke, bundle, Git, and push results are recorded in `.ai/HANDOFF.md`.
