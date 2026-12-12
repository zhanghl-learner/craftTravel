# Latest handoff

Updated: 2026-12-12
Task: `CT-P11-NAV-HISTORY-001`
Starting baseline: `ba44ce8c7d227e65005d7e94883697ca82523eed` on `main`
Status: Implementation complete; verification details below.

## Navigation model

Pure `src/navigation/productLocation.ts` parses Desk and registered City Local URLs. `src/navigation/browserHistory.ts` handles native push, replace, and popstate. `TravelSceneState` remains runtime authority; SceneHost mounts cities and disposes for Desk. A single pending target follows the final URL during rapid Back/Forward.

## Canonical URLs and boot

`/` boots Beijing, `?view=desk` boots the Desk with zero canvases, and `?city=beijing` / `?city=guangzhou` boot their scenes directly. Invalid city/view queries replace to `?view=desk`. `?scene=world-map-test` retains debug precedence and does not enter product history until the user opens the Desk.

## Verification

Typecheck, lint, and build passed; 180 tests across 25 files passed. Vite still warns about the pre-existing shared harness chunk. Headless Chrome preview verified `/` Beijing (one canvas), Desk (zero), Guangzhou (one), Back twice, Forward twice, rapid Back twice, direct Desk/Guangzhou URLs, invalid city replacement to Desk, and debug query precedence (one canvas). No page exceptions were captured. Progress restoration and duplicate input listeners were not explicitly rechecked in this P11 browser run.

## Remaining decisions

Future default landing policy, account-aware last location, long-term route syntax, and navigation analytics. Geography, WALK routes, and progress schema are unchanged. No next development task started.
