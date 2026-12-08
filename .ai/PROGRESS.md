# Engineering progress

Updated: 2026-12-08
Phase 0 implementation baseline: `714f82c384933334eb6cda8949b1a92c5817b324`
CT-P0-CLOSEOUT-001 task starting baseline: `714f82c384933334eb6cda8949b1a92c5817b324`
CT-P0-CLOSEOUT-002 task starting baseline: `5be43c169ed4f0b8660b20e9d7f2e0253a66214c`

## Implemented

- Original Beijing local papercraft scene with printed paper ground, vermilion road, trees, shrubs, stone lanterns, colored shadows, depth of field, and paper edges.
- Multi-card traveler with front/profile body, head, hat, backpack, arms, legs, gait swing, and restrained body bob.
- Click-to-ground destination and direct steering.
- WASD and arrow-key movement through the harness.
- Temple of Heaven stable landmark ID: `temple-of-heaven`.
- One-time landmark construction: `UNBUILT → BUILDING → BUILT`.
- Construction trigger at 18 paper units; three tiers descend, followed by the sign.
- Persistent built state through `crafttravel:temple-built-v11`.
- Landmark interpretation card with architecture and history content.
- DOM CustomEvent bridge between React and scene.
- Generic proximity hysteresis logic and four Vitest tests.

## Historically verified

`docs/DEV_LOG.md` records successful typecheck, tests, lint, production build, and browser preview during Phase 0 iterations. It also records visual checks of superseded V-fold, book, insert, and reversible-fold prototypes. Those historical checks are not proof of current runtime behavior unless re-run.

## Not re-verified in current task

- Browser interaction and visual regression: not required for the documentation-only closeout.
- Runtime FPS, memory, clipping diagnostics, and mobile behavior.

## Verification for CT-P0-CLOSEOUT-001

Observed on 2026-12-08:

- `npm run typecheck`: passed.
- `npm run test`: passed; one test file and four tests.
- `npm run lint`: passed.
- `npm run build`: passed; 38 modules transformed in 882 ms.
- Main JavaScript output: 1,085.87 kB minified / 313.09 kB gzip; Vite emitted a non-blocking chunk-size warning.
- Browser interaction/visual regression: not performed because this task changed documentation and AI context only.

## Context consistency patch — CT-P0-CLOSEOUT-002

- Reconciled README and formal Phase 0 documentation with the current one-time construction lifecycle and persistent built state.
- Corrected HANDOFF Git semantics to record task starting baseline and delivery state.
- Changed no runtime behavior; Phase 1 remains not started.

Observed on 2026-12-08:

- `npm run typecheck`: passed.
- `npm run test`: passed; one test file and four tests.
- `npm run lint`: passed.
- `npm run build`: passed; 38 modules transformed in 873 ms.
- Main JavaScript output: 1,085.87 kB minified / 313.09 kB gzip; Vite emitted its existing non-blocking chunk-size warning.
- Browser interaction/visual regression: not performed because this was a documentation/context-only task.

## Not implemented

- Nationwide/provincial map and GIS projection.
- Multiple cities and City Runtime.
- City selection, teleport, inter-city walking, route graph, or pathfinding.
- Structured city/landmark data packages and validation.
- Travel journal, stamps, photo upload, real-world check-in, account, backend, or database.
- Sound system and production persistence schema.

## Deferred

- Landmark reveal-language decision.
- Unified landmark lifecycle.
- Scene decomposition and city-data architecture.
- Phase 1 planning and implementation.
