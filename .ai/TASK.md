# Current Codex task

- Task ID: `CT-P2-CITY-ARCH-001`
- Name: City Data Architecture + Beijing Scene Composition Extraction
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `55052529d31553b50871f7936dc53b7f1a64251c`

## Scope

- Establish a minimal render-independent CityDefinition contract and lightweight validation.
- Add the Beijing CityDefinition and a thin stable-ID city registry.
- Extract Beijing paper composition from the prototype runtime orchestrator.
- Preserve Temple lifecycle, timing, persistence, movement, interaction, React events, and visual output.
- Add CityDefinition unit coverage and browser-regression verification.

## Implemented architecture

- `src/cities/types.ts`: City/Landmark contracts and dependency-free validation.
- `src/cities/index.ts`: eager, thin registry keyed by stable city ID.
- `src/cities/beijing/data.ts`: declarative Beijing and Temple identity/domain data.
- `src/cities/beijing/scene.js`: Beijing palette, ground, road, vegetation, Temple geometry, scene layout, and traveler visual composition.
- `src/papercraft/scene.js`: harness selection, lifecycle, reveal orchestration, movement, pointer input, persistence, events, and debug API.

## Boundaries preserved

- `CityDefinition` contains no Three.js objects, Papercraft handles, DOM, storage, callbacks, or mutable runtime state.
- Geographic coordinates remain optional and are not populated because the repository has no recorded authoritative geography source.
- Artistic `scenePosition` remains a distinct local coordinate domain.
- Temple runtime handles are resolved from the Beijing scene result by `temple-of-heaven`.
- No generic landmark geometry factory, plugin system, City Runtime, new persistence schema, or second city was added.

## Verification

- `npm run typecheck`: passed.
- `npm run test`: passed; three files and twenty tests (4 proximity, 7 lifecycle, 9 city definition).
- `npm run lint`: passed.
- `npm run build`: passed; final resumed verification transformed 43 modules in 749 ms.
- Browser initial render, first discovery, reload, leave/revisit, pointer movement, keyboard movement, landmark card, stable debug IDs, and page errors: passed/no errors observed.
- Overview, mid-reveal, settled, and walking frames inspected. New mid-reveal and settled captures visually match their pre-refactor reference captures.
