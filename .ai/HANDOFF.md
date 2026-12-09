# Latest Handoff

- Updated: 2026-12-09
- Task starting baseline: `2a812dcbfcb2152dad927bbbe113d6a5fb3694c4`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P3-GEO-FOUNDATION-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## What changed

Added a pure TypeScript geography foundation: CRS-aware source coordinates, spherical Albers projection, projected-bounds normalization, national-map logical coordinates, post-projection artistic adjustment, dataset provenance metadata, and minimal administrative-region vocabulary. City geography validation now reuses the shared geography layer.

## Coordinate and projection contract

- Source geography: immutable `GeoCoordinate { lat, lng, crs }` supporting `EPSG:4490` and `EPSG:4326`.
- Projection: spherical Albers Equal Area Conic with 105° central meridian, 25°/47° standard parallels, and 0° latitude of origin.
- Projection output: `ProjectedCoordinate` in display-projection metres.
- Normalized output: `NationalMapCoordinate` with east `+X` and north `+Y`.
- Artistic adjustment: optional positive scale and finite offsets after normalization.
- Local scene: `ScenePosition` remains a separate artistic `x/z` domain.
- CRS limitation: both supported CRSs can enter the display projection, but no datum conversion or numerical-equivalence claim is made.

## Data and provenance status

- No production geography dataset or province boundary was downloaded or integrated.
- No Beijing or Temple `geo` value was added.
- Metadata requires stable dataset ID, provider, source CRS, and license/terms.
- Tests use an explicitly non-production synthetic fixture.
- Formal China bounds must come from a future approved dataset, not guessed constants.

## Files changed

- `src/shared/stableId.ts`
- `src/geography/types.ts`
- `src/geography/validation.ts`
- `src/geography/projection.ts`
- `src/geography/normalization.ts`
- `src/geography/metadata.ts`
- `src/cities/types.ts`
- `tests/cityDefinition.test.ts`
- `tests/geographyProjection.test.ts`
- `tests/geographyNormalization.test.ts`
- `tests/geographyMetadata.test.ts`
- `docs/DATA_SOURCES.md`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/HANDOFF.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 43 tests across six files.
  - proximity: 4
  - Landmark lifecycle: 7
  - CityDefinition: 9
  - geography foundation: 23
- `npm run lint`: passed.
- `npm run build`: passed; final verification transformed 45 modules in 739 ms.
- `git diff --check`: passed.
- Main JavaScript: 1,089.66 kB minified / 314.79 kB gzip with the existing non-blocking chunk-size warning.

## Runtime verification

The runtime scene files were not modified. A browser smoke check loaded the Beijing canvas, reported `cityId === 'beijing'` and `landmarkId === 'temple-of-heaven'`, initialized the Temple lifecycle, and produced no page or console errors.

## Issues updated

- ISSUE-007 now records the actual 43-test coverage and remaining lack of committed runtime/visual automation.
- ISSUE-008 is re-verified on 2026-12-09 with the P3 build result.
- ISSUE-011 remains open: the foundation supports CRS/provenance, but authoritative production geography is still absent.

## Remaining geography decisions

- Approved production China/province dataset, provider, version, license, and review information.
- Dataset-derived projected China bounds.
- Province asset preprocessing format and tooling.
- Capital-city source coordinates and anchors.
- Papercraft world-map geometry and world/local scene transition design.

## Recommended next ChatGPT action

Review `CT-P3-GEO-FOUNDATION-001`. If accepted, design and approve `CT-P3-GEO-DATA-002` for authoritative China province dataset integration. Do not import or render production province geography before approval.
