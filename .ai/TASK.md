# Current Codex task

- Task ID: `CT-P3-GEO-FOUNDATION-001`
- Name: Geography Coordinate + Projection Foundation
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `2a812dcbfcb2152dad927bbbe113d6a5fb3694c4`

## Scope

- Establish renderer-independent geography coordinate domains and validation.
- Implement the confirmed Albers Equal Area Conic display projection.
- Normalize projected coordinates into national-map logical space.
- Support post-projection artistic adjustment without mutating source geography.
- Establish provenance metadata and minimal administrative-region vocabulary.
- Preserve Beijing runtime behavior and leave all unsourced `geo` fields absent.

## Implemented foundation

- `GeoCoordinate` now retains `EPSG:4490` or `EPSG:4326` CRS identity.
- `ProjectedCoordinate`, `NationalMapCoordinate`, projected bounds, and national-map bounds are distinct types.
- The default spherical Albers configuration is 105° central meridian, 25°/47° standard parallels, and 0° latitude of origin.
- Normalization maps explicit synthetic/dataset-derived projected bounds to logical map bounds while preserving east `+X` / north `+Y`.
- Map-art scale/offset applies only after projection.
- GeographyDatasetMetadata requires dataset ID, provider, source CRS, and license/terms.
- AdministrativeRegion is separate from CityDefinition and validates stable IDs.
- CityDefinition delegates optional geography validation to the shared geography layer.

## Explicitly not implemented

- Production geography, China outline, province boundaries, province list, or capital anchors.
- World-map rendering, scene switching, teleport, pathfinding, or UI.
- Precise EPSG:4490/EPSG:4326 datum transformation.
- Projection preprocessing CLI or GIS dependencies.
- Beijing or Temple coordinates.

## Verification

- `npm run typecheck`: passed.
- `npm run test`: passed; six files and forty-three tests (4 proximity, 7 lifecycle, 9 CityDefinition, 23 geography).
- `npm run lint`: passed.
- `npm run build`: passed; final verification transformed 45 modules in 739 ms.
- Browser smoke check: Beijing scene loaded with its canvas, stable IDs, and lifecycle; no page or console errors observed.
- Main bundle: 1,089.66 kB minified / 314.79 kB gzip; existing chunk-size warning remains.
