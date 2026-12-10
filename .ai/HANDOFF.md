# Latest Handoff

- Updated: 2026-12-10
- Task starting baseline: `2fd288d4e7bb2796545dca8746583430b930569d`
- Branch: `main`
- Delivery state: Committed and pushed to `origin/main`
- Task: `CT-P5-SCENE-TRANSITION-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## Scene lifecycle foundation

- `src/runtime/sceneTypes.ts` defines the small `SceneModule.mount(context) -> MountedScene.dispose()` contract.
- `SceneHost` owns only the active instance, disposes before replacement, makes disposal idempotent, and rejects stale asynchronous loads.
- Both World Map and Beijing now mount explicitly instead of executing at import time.
- A CraftTravel-owned listener scope captures the harness's synchronous `window`, `document`, and canvas registrations without changing the upstream-aligned harness.
- Scene disposal stops `renderer.setAnimationLoop`, removes captured and scene-owned listeners, removes matching `window.__craftTravel` / `window.__papercraft` references, calls `renderer.dispose()`, and removes the canvas.
- The stable Three.js mount target is `#scene-root`, separate from React's `#root`.

## Travel state and transition

- React owns `ACTIVE WORLD_MAP`, `TRANSITIONING`, and `ACTIVE CITY_LOCAL(beijing)` application state.
- `FAST_TRAVEL` and `WALK` are distinct intents; only validated Beijing FAST_TRAVEL is executable.
- WALK remains disabled in code and UI with explanatory copy.
- The transition is a 320 ms cover plus 350 ms reveal using a cream/kraft DOM paper sheet with fibre, crease, and leading-edge shadow.
- Duplicate transition requests are locked. Mount failure is visible and attempts to remount the previous scene.
- `crafttravel:region-select` retains selection-only semantics.
- The World Map control is explicitly `DEBUG TRANSITION / NOT GEOGRAPHICALLY LINKED TO FIXTURE REGION`; no fixture is mapped to Beijing.
- `/` remains the normal Beijing entry with no prototype controls. `/?scene=world-map-test` enables the round-trip prototype. In-app switching does not alter URL/history.

## Browser verification

Observed in an isolated Chrome/SwiftShader session against local Vite on 2026-12-10:

- World Map boot: one canvas, `world-map-1`, synthetic warnings, debug control, WALK disabled, no selection.
- Transition lock: three rapid Enter requests produced only `beijing-1`; two rapid Return requests produced only `world-map-2`.
- Two complete round trips produced `world-map-1 → beijing-1 → world-map-2 → beijing-2 → world-map-3`.
- Every settled checkpoint had exactly one `#scene-root canvas` and only the active scene debug surface.
- World Map selection reset on remount. One programmatic region selection dispatched exactly one event before and after switching.
- A city pointer click after switching produced one destination.
- Default `/` had one Beijing canvas, no transition controls, and KeyW moved the hero 0.821 paper units.
- Temple first discovery reached `BUILT / DISCOVERED + REVEALED`, wrote `crafttravel:temple-built-v11 = built`, and `beijing-2` restored `BUILT / DISCOVERED + REVEALED` without replay.
- No serious JavaScript exception, WebGL context warning, or `Too many active WebGL contexts` message was observed in the completed run.
- Visual frames inspected: Beijing after transition, final synthetic World Map after two round trips, and the fully covered paper transition state. The cover was cream/matte with subtle fibre and a central crease, with no black screen, spinner, or neon loader.

The headless renderer emitted only expected environment/performance warnings (Canvas2D readback, SwiftShader readback, and autoplay-gated audio); none indicated lifecycle accumulation.

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 87 tests across 13 files.
  - previous tests: 79
  - new SceneHost tests: 3
  - new travel-scene-state tests: 5
- `npm run lint`: passed.
- `npm run build`: passed; final run transformed 55 modules in 1.39 s.
- `git diff --check`: passed after final context edits.
- Build output: index 205.98 kB / 66.29 kB gzip; shared harness/lifecycle adapter 870.43 kB / 241.75 kB gzip; World Map scene 7.10 kB / 3.20 kB gzip; Beijing scene 16.76 kB / 7.47 kB gzip; runtime loader 1.80 kB / 0.87 kB gzip.
- World Map and Beijing remain separate dynamic scene chunks. The existing shared-chunk warning remains.

## Files changed

- `AGENTS.md`
- `src/runtime/sceneTypes.ts`
- `src/runtime/eventListenerScope.ts`
- `src/runtime/sceneHost.ts`
- `src/runtime/sceneLoader.ts`
- `src/runtime/travelSceneState.ts`
- `src/main.tsx`
- `src/app/App.tsx`
- `src/styles.css`
- `src/papercraft/scene.js`
- `src/papercraft/scene.d.ts`
- `src/world-map/scene.js`
- `src/world-map/scene.d.ts`
- `src/vite-env.d.ts`
- `tests/sceneHost.test.ts`
- `tests/travelSceneState.test.ts`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/HANDOFF.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`

No geography, Beijing composition, Landmark, harness implementation, vendor, dependency, or package file changed.

## Remaining issues and pending decisions

- WALK and cross-city pathfinding remain intentionally unavailable; route graph, blockers, game-time compression, and travel UX require product/architecture approval.
- This is a lifecycle debug transition, not production teleport UX or a formal city selector.
- Multi-city runtime, asset manifests, asynchronous city-loading policy, and production fallbacks remain pending.
- Production geography authorization, publication/compliance review, and authoritative capital coordinates remain separate blockers.
- Scene-owned geometry/material/texture disposal is intentionally conservative because Papercraft resource ownership is shared/unclear; renderer, loop, listeners, debug references, and canvas are cleaned and repeated runtime behavior is stable.

## Recommended next ChatGPT action

Review `CT-P5-SCENE-TRANSITION-001`. If accepted, decide whether the next priority is travel/pathfinding architecture, production geography authorization, or capital geography sourcing. Do not implement inter-city WALK until its route architecture is approved.
