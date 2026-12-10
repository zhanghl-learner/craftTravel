# Current Codex task

- Task ID: `CT-P5-SCENE-TRANSITION-001`
- Name: World Map ↔ City Local Scene Lifecycle + Transition Prototype
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `2fd288d4e7bb2796545dca8746583430b930569d`

## Scope delivered

- Added pure TravelSceneState and explicit `FAST_TRAVEL` / unavailable `WALK` intent vocabulary.
- Added a thin SceneHost with dispose-before-mount, idempotent disposal, and stale async load protection.
- Converted synthetic World Map and Beijing from import side effects to explicit mount/dispose scene modules.
- Added an owned listener-capture adapter so the upstream harness remains unchanged while runtime listeners are removable.
- Added the prototype-only World Map ↔ Beijing debug transition with a matte paper cover/reveal, request lock, and recovery attempt.
- Preserved default Beijing, dynamic code splitting, Temple persistence key, scene events, pointer/keyboard input, and selection-only region semantics.
- Added 8 unit tests and completed two-round-trip browser acceptance.

## Explicitly not implemented

- Production fast-travel UX, inter-city WALK, pathfinding, route graph, city selector, SceneManager/plugin framework, deep links, or history routing.
- Production China/province geography, real province/capital data, or fixture-region-to-Beijing mapping.
- Multi-city runtime, asset manifests, or generalized city fallback policy.

## Verification status

- `npm run typecheck`: passed.
- `npm run test`: passed; 87 tests across 13 files (79 previous, 8 new).
- `npm run lint`: passed.
- `npm run build`: passed; separate World Map and Beijing dynamic chunks remain.
- Browser verification: default Beijing, World Map boot, WALK disabled, transition lock, two complete round trips, one canvas, single input events, Temple persistence, restored discovery, and no serious console/WebGL errors passed.
- Final command suite and Git checks are recorded in `.ai/HANDOFF.md` after delivery.
