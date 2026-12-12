# Current Codex task

- Task ID: `CT-P10-CITY-NAV-001`
- Name: Production City Selection + Travel Desk Foundation
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `b007632d2fdf6e7c3309fa6fd1509e1d6b364727`

## Delivered

- Added the React-only Travel Desk, derived from the CityDefinition registry and Progress V1 counts.
- Added `TRAVEL_DESK` lifecycle transitions using FAST_TRAVEL; entering the desk disposes the active Three.js scene and leaves zero canvases.
- Added City Local “旅行目的地” navigation while keeping the synthetic World Map debug route unchanged.
- Added registry/card/navigation/SceneHost tests and corrected the historical P7 baseline in PROGRESS.

## Verification

- `npm run typecheck`: passed.
- `npm run test`: passed; 177 tests across 24 files.
- `npm run lint`: passed.
- `npm run build`: passed; 76 modules transformed. Existing Vite shared-chunk warning remains.
- Browser preview: Travel Desk rendered with zero canvases; registry cards entered Guangzhou, returned to the desk, and restored Beijing; debug World Map route remained available. No captured page or console errors.

## Deferred

- URL/history/deep-link policy, real geographic city placement, production map data, and account/cloud persistence remain outside P10.
