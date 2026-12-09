# Latest Handoff

- Updated: 2026-12-09
- Task starting baseline: `6ea7502edc6d6b35301b212e68afa5d75ebe6165`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P4-WORLD-MAP-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## Prototype entry and data status

- Default `/`: Beijing `CITY_LOCAL`, unchanged in intent.
- Prototype `/?scene=world-map-test`: synthetic `WORLD_MAP` renderer test.
- Production geography integrated: No.
- Runtime data is the static `synthetic-world-map-processed` fixture with Fixture North/South only.
- The overlay prominently states `SYNTHETIC GEOGRAPHY` and `NOT PRODUCTION CHINA MAP`.
- No real boundary, province name, capital coordinate, external data, API key, or provider call was added.

## World-map architecture

```text
ProcessedProvinceDataset
  → render descriptors / THREE.Shape holes
  → one logical Region Group per region
  → thick die-cut paper mesh per Polygon
  → hover / single selection
```

- Geography remains renderer-independent; `src/geography/**` was not changed.
- MultiPolygon child meshes carry and resolve the same stable region ID.
- Holes use real shape paths and expose the printed paper board below.
- Region cards are matte 0.26-unit extrusions with printed fibre, cut edge, thickness, and coloured contact/cast shadows.
- Hover uses damped group translation only; it never scales or rebuilds geometry.
- Selection emits `crafttravel:region-select`; it never teleports or enters a city.
- Scene modules are dynamically imported, so the debug scene is isolated from the default Beijing scene chunk.

## Browser visual verification

Observed in the in-app browser against the local Vite server:

- Default Beijing: existing Beijing UI and canvas loaded; no prototype warning and no console errors.
- World-map overview: both synthetic logical regions and the detached island fully entered the frame.
- Synthetic warning: both required English warning lines were visible; no China/real-province product label appeared.
- Hole: the neutral paper board was clearly visible through Fixture North's inner ring.
- MultiPolygon: Fixture South main polygon and detached island rendered separately with one shared visual state.
- Hover: moving to Fixture South raised the main polygon and detached island together without selection or scale/gloss effects.
- Selection: North/South switched exclusively; clicking the detached island selected `fixture-south`; clicking empty board cleared selection.
- Console errors: none observed in either entry.

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 79 tests across 11 files.
  - existing tests: 64
  - new world-map tests: 15
- `npm run lint`: passed.
- `npm run build`: passed; 51 modules transformed in 1.65 s.
- `git diff --check`: passed.
- Final split build: index 201.79 kB / 64.85 kB gzip; shared harness 869.71 kB / 241.46 kB gzip; world-map scene 6.63 kB / 2.98 kB gzip; Beijing scene 18.06 kB / 7.93 kB gzip. Existing shared-chunk warning remains.

## Files changed

- `src/travel/sceneMode.ts`
- `src/world-map/syntheticProcessedDataset.ts`
- `src/world-map/geometry.ts`
- `src/world-map/interaction.ts`
- `src/world-map/scene.js`
- `src/world-map/scene.d.ts`
- `src/papercraft/scene.d.ts`
- `src/main.tsx`
- `src/app/App.tsx`
- `src/styles.css`
- `src/vite-env.d.ts`
- `tests/sceneMode.test.ts`
- `tests/worldMapGeometry.test.ts`
- `tests/worldMapInteraction.test.ts`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/HANDOFF.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`

No geography foundation, Beijing composition, Landmark, vendor, harness implementation, dependency, or package file changed.

## Remaining blockers

- Authorized production province provider/dataset/version and redistribution terms.
- China-map publication/compliance review and approved processed production asset.
- Authoritative capital geography.
- Product design for the future `WORLD_MAP ↔ CITY_LOCAL` transition.

## Recommended next ChatGPT action

Review `CT-P4-WORLD-MAP-001`. If accepted, choose among production geography authorization/intake, capital geography sourcing, or `WORLD_MAP ↔ CITY_LOCAL` transition design. Do not promote the synthetic prototype to the production entry.
