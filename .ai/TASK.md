# Current Codex task

- Task ID: `CT-P1-LIFECYCLE-001`
- Name: Landmark Reveal + Unified Lifecycle Foundation
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `9c095b6862e14f8e6e49eeeb485b85645100fe55`

## Scope

- Add a small, pure, testable Landmark lifecycle core.
- Separate Discovery, Presence, proximity input, Reveal, and reveal-mechanism identity.
- Integrate the existing Temple historical-construction visual controller without redesigning it.
- Preserve the existing localStorage key, React event bridge, landmark card, movement, and legacy debug compatibility.
- Add lifecycle unit tests and verify first discovery, persistence reload, and leave/revisit in a browser.

## Implemented model

- Discovery: `UNDISCOVERED | DISCOVERED`
- Presence: `UNLOADED | PRELOADED | ACTIVE`
- Reveal: `RESTING | REVEALING | REVEALED`
- Mechanism vocabulary: `historical-construction | popup-fold | layered-unfold`
- Implemented visual mechanism: `historical-construction` only
- Proximity: scene-owned distance/threshold input, not lifecycle state

## Allowed implementation

- A lightweight TypeScript lifecycle module and unit tests
- Minimal Temple integration in `src/papercraft/scene.js`
- Debug-surface extension and required `.ai/` context updates

## Explicitly not implemented

- City Runtime, City Data Schema, Scene/Landmark factories, or generalized persistence
- True asset streaming or unloading
- New reveal animations
- Nationwide map, GIS, travel routing, journal, account, or backend
- Papercraft harness/vendor changes or a large `scene.js` refactor

## Verification

- `npm run typecheck`: passed.
- `npm run test`: passed; two files and eleven tests.
- `npm run lint`: passed.
- `npm run build`: passed; 39 modules transformed in 918 ms.
- Browser scenario A: passed.
- Browser scenario B: passed.
- Browser scenario C: passed.
- Page/console errors: none observed.
- Mid-rise and settled visual frames: inspected; no regression observed.

## Completion summary

The lifecycle reducer is now the Temple's semantic state source. Its original tier/sign animation, timing, storage key, event bridge, and information-card behavior remain compatible. Discovery persists across reload, leaving, and revisiting. Phase 1 nationwide-map implementation has not started.
