# Latest Handoff

- Updated: 2026-12-11
- Task starting baseline: `0b788f8720cdb21d89dfd62df8883ece010438ea`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P8-CONTENT-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## Content schema and boundary

- `LandmarkContent` is a readonly, render-independent, JSON-like domain keyed by stable `cityId` and `landmarkId`.
- Required content is title, summary, and ordered sections with stable IDs. Optional postmark, details, and tips model only the existing interpretation-card needs.
- Content contains no Progress facts, lifecycle/reveal state, scene position, geometry, renderer handles, React components, DOM nodes, functions, or mutable runtime state.
- CityDefinition/LandmarkDefinition remain unchanged. Content association is by stable IDs rather than display names or a new `contentId` field.

## Registry and validation

- `createLandmarkContentRegistry(contents, context)` validates every definition, rejects duplicate Landmark IDs, resolves each city/landmark pair through an injected context, and returns a frozen lookup record.
- Production validation uses the existing CityDefinition registry once at module initialization. Tests inject a synthetic resolver without registering a fake production city.
- `getLandmarkContent(landmarkId)` is deterministic and returns `undefined` for unknown content; `listLandmarkContent()` exists for inspection/testing.
- Validation covers stable IDs, definition resolution, non-empty title/summary, unique stable section/detail IDs, non-empty section/detail/postmark/tip strings, and duplicate registry entries.

## Temple migration and React integration

- `src/content/beijing.ts` is the only formal source for the Temple card title, summary, architecture, timber/symbolism, history, postmark, paper-card details, and travel note.
- `CityLocalApp` stores `activeLandmarkId`, accepts any event ID with registered content, looks it up during render, and maps generic sections/details/tips.
- No `if landmarkId === 'temple-of-heaven'` or equivalent card branch remains. Unknown content does not open a card and no fake fallback content is generated.
- The `crafttravel:landmark` and `crafttravel:close-card` bridge is unchanged. Scene files were not modified.
- P7 progress/reveal behavior remains independent and unchanged.

## Browser acceptance

Observed in isolated Chrome/SwiftShader against local Vite on 2026-12-11:

- Empty progress loaded Temple as `UNDISCOVERED + RESTING`; approaching completed construction, and an actual scene click opened the registry-driven card.
- The card showed the original title/summary, the three ordered headings, both paper-card details, and the existing official-information travel note.
- Close removed the card and preserved the close event behavior; dispatching an unknown Landmark content ID opened no card.
- Reload restored Temple as `DISCOVERED + REVEALED / BUILT`; after approaching, the same registry content opened without construction replay.
- World Map loaded with one canvas and its Journey action. Journey loaded at progress zero with one canvas, completed, and returned to one World Map canvas.
- The card frame was captured and visually inspected; existing paper-card layout and visual hierarchy remained intact.
- Captured page/log errors: none.

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 162 tests across 23 files (154 previous, 8 new content tests).
- `npm run lint`: passed.
- `npm run build`: passed; final run transformed 71 modules in 1.61 s.
- `git diff --check`: passed after documentation closeout.
- Outputs: index 212.33 kB / 68.17 kB gzip; runtime 3.72 kB / 1.54 kB gzip; World Map 7.10 kB / 3.20 kB gzip; Regional Journey 9.02 kB / 4.15 kB gzip; synthetic Journey/domain 9.24 kB / 3.21 kB gzip; Beijing 16.80 kB / 7.49 kB gzip; shared harness 870.44 kB / 241.68 kB gzip.
- P7 comparison: index increased 2.08 kB minified / 0.78 kB gzip; Beijing and shared harness sizes were unchanged.
- Existing non-blocking shared-chunk warning remains.

## Files changed

- `AGENTS.md`
- `src/content/types.ts`
- `src/content/beijing.ts`
- `src/content/registry.ts`
- `src/app/App.tsx`
- `tests/contentDefinition.test.ts`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`
- `.ai/HANDOFF.md`

Dependencies changed: No.

## Remaining content decisions

- A second real CityDefinition/CityScene to validate production multi-city reuse.
- Whether and when to add CityContent or JourneyEncounterContent based on actual UI requirements.
- External content serialization/loading, schema versioning, and authoring workflow.
- Localization strategy and authoritative historical/travel citation provenance.
- Content update/version compatibility with future journal or offline features.

## Recommended next ChatGPT action

Review `CT-P8-CONTENT-001`. If accepted, design the second real CityDefinition/CityScene task before expanding toward production travel content.
