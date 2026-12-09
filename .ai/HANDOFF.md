# Latest Handoff

- Updated: 2026-12-09
- Task starting baseline: `55052529d31553b50871f7936dc53b7f1a64251c`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P2-CITY-ARCH-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## What changed

Established the first CityDefinition boundary, validated Beijing data through a thin registry, and extracted the Beijing paper-world composition from the top-level scene. The top-level scene now selects Beijing, invokes its builder, and obtains Temple runtime handles through `temple-of-heaven` while retaining application runtime behavior.

## City architecture

- Data contract: render-independent TypeScript interfaces with stable IDs, optional `geo`, separate `scenePosition`, mechanism identity, and radii.
- Registry: eager and intentionally thin; no plugins, asynchronous loading, or dependency injection.
- Beijing data: `beijing`, `temple-of-heaven`, `{ x: -11.5, z: -13 }`, `historical-construction`, discovery radius 18, interaction radius 13.
- Beijing scene: palette, harness configuration, ground/road, trees/shrubs/lanterns, Temple volumes/sign, hero visual and artistic start.
- Orchestrator: lifecycle, reveal timing, movement, pointer input, persistence, events, debug API, and frame updates.
- Geography: not populated because the repository has no recorded authoritative coordinate source.

## Files changed

- `src/cities/types.ts`
- `src/cities/index.ts`
- `src/cities/beijing/data.ts`
- `src/cities/beijing/scene.js`
- `src/papercraft/scene.js`
- `tests/cityDefinition.test.ts`
- `AGENTS.md`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/HANDOFF.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`

## Tests executed

- `npm run typecheck`
- `npm run test`
- `npm run lint`
- `npm run build`

All commands passed again after task resumption on 2026-12-09. Vitest reported three files and twenty passing tests: four proximity, seven Landmark lifecycle, and nine CityDefinition tests. Vite built 43 modules in 749 ms and produced a 1,089.43 kB minified / 314.69 kB gzip main JavaScript chunk with the existing non-blocking chunk-size warning. `git diff --check` also passed.

## Browser verification

- Initial render: Beijing road, ground, vegetation, lanterns, hero, and foundation rendered correctly.
- First discovery: three tiers descended in the existing sequence, the sign completed last, lifecycle reached `DISCOVERED + REVEALED`, and the existing storage key was written.
- Persistence reload: Temple restored settled without replaying the first reveal.
- Leave/revisit: Discovery remained durable, Temple remained built, and no reveal replay occurred.
- Movement: pointer destination steering and keyboard movement passed; the final `KeyW` check moved the traveler 5.296 paper units.
- Landmark card: opened on first completion, reload, and revisit.
- Debug: `cityId === 'beijing'` and `landmarkId === 'temple-of-heaven'`.
- Console/page errors: none observed.
- Visual frames: overview, mid-reveal, settled, and walking inspected; mid-reveal and settled captures visually match their pre-refactor references.

## Behavior compatibility

No user-facing change is intended. Camera, lighting, paper materials, composition, reveal timing, movement, interaction radii, CustomEvents, landmark card, lifecycle semantics, and `crafttravel:temple-built-v11` were preserved.

## Issues resolved or mitigated

- ISSUE-001 is mitigated: Beijing scene composition no longer lives in the top-level runtime scene.
- ISSUE-003 is resolved for the P2 foundation: CityDefinition, validation, registry, and Beijing data now exist.
- ISSUE-011 records the missing authoritative geography source.

## Remaining issues

- The top-level scene still combines multiple runtime concerns; a complete City Runtime does not exist.
- Landmark content remains hardcoded in React.
- Persistence remains the prototype single-landmark key.
- Presence has no true streaming/unloading.
- Browser/visual regression is still not committed as an automated test suite.
- The bundle-size warning remains open.

## Pending discussions

- DISC-003 and DISC-004 are partially resolved by this foundation.
- DISC-008 has a foundation but the full City Runtime/factory API remains pending.
- DISC-005 nationwide coordinates, DISC-006 pathfinding, and DISC-007 persistence schema remain pending.

## Recommended next ChatGPT action

Review `CT-P2-CITY-ARCH-001`. If accepted, choose the next highest-priority architecture/product dependency. Do not start nationwide-map implementation without user/ChatGPT approval.
