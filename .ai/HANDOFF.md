# Latest Handoff

- Updated: 2026-12-12
- Task starting baseline: `e0edd39373df70b9e8b72b5d8ab9ff679ee06fbb`
- Branch: `main`
- Delivery state: Implementation and acceptance complete; commit/push state must be read from Git
- Task: `CT-P9-SECOND-CITY-001`
- Status: Completed

The live repository HEAD must be read from Git or GitHub; this file does not store a self-referential final HEAD.

## Cities and runtime loading

- The production registry contains `beijing` and `guangzhou`; CityDefinition schema did not change.
- Guangzhou owns `src/cities/guangzhou/data.ts` and an independent `scene.js` dynamic chunk. Unknown CITY_LOCAL IDs throw instead of falling back to Beijing.
- `/` remains Beijing. The synthetic World Map exposes separate non-geographic Beijing and Guangzhou FAST_TRAVEL controls plus the unchanged Synthetic Journey control.
- React city labels and transition destinations resolve from CityDefinition names; the guide and initial status are city-generic.
- City runtimes defer their initial status event until the newly selected City UI is mounted, preventing a stale generic hint after in-app transitions.
- Global Landmark ID uniqueness is now a durable constraint.

## Guangzhou scene and Canton Tower

- `canton-tower` uses artistic `scenePosition { x: -8, z: -10 }`, discovery radius 20, interaction radius 11, and no `geo`.
- The scene uses a Pearl River paper ribbon, pale promenade, abstract modern skyline, restrained subtropical greenery, muted cyan/pearl white/warm grey stock, and a small vermilion accent.
- The same traveler identity supports WASD, arrows, and click-to-ground direct steering inside a Guangzhou-specific walk area.
- `vertical-assembly` keeps the generic Discovery/Presence/Reveal states. Lower frame, narrowing waist, upper frame, crown/antenna, and sign rise on hinged creases over a renderer-local sequence; it continues after leaving range.
- Progress is marked only after `REVEAL_COMPLETED`. A discovered tower mounts directly `DISCOVERED + REVEALED` without replay.

## Content and progress

- `src/content/guangzhou.ts` supplies the Canton Tower summary, architecture, waterfront, paper-mechanism sections, postmark, details, and stable travel-information note.
- The existing generic React card renders both Temple and Canton Tower; there is no Guangzhou-specific card JSX.
- Canton Tower writes only `crafttravel:progress`; no feature-specific/legacy key was added.
- Browser acceptance observed both `canton-tower` and `temple-of-heaven` in the same V1 document, with independent revealed restore in Guangzhou and Beijing.

## Browser acceptance

Observed in isolated headless Chrome/SwiftShader against local Vite preview on 2026-12-12:

- World Map showed Beijing, Guangzhou, and Synthetic Journey debug controls with non-geographic warnings and one canvas.
- Guangzhou mounted as `guangzhou-1` with `cityId=guangzhou`, `landmarkId=canton-tower`, correct labels, generic guide copy, one canvas, and no Beijing guide leakage.
- KeyD moved the traveler 0.684 paper units; a real ground click moved it 0.936 units.
- Canton Tower changed `RESTING -> REVEALING -> REVEALED`; resting, mid-assembly, and settled frames were captured and inspected.
- A real scene click opened the generic Canton Tower card with architecture, waterfront, and paper-reveal sections.
- After Canton discovery, localStorage contained only `crafttravel:progress`. After Temple discovery, only the V1 document plus the historical Temple compatibility key existed.
- World Map -> Guangzhou -> World Map -> Beijing -> World Map -> Guangzhou -> World Map -> Beijing retained one canvas at every checkpoint. `guangzhou-2` and `beijing-2` both mounted already revealed.
- Synthetic Journey still mounted as `regional-journey-1` with one canvas.
- Captured page errors: none. Captured console errors: none.
- Captures: `/tmp/crafttravel-p9-world-map.png`, `/tmp/crafttravel-p9-guangzhou-resting.png`, `/tmp/crafttravel-p9-guangzhou-mid.png`, `/tmp/crafttravel-p9-guangzhou-revealed.png`, `/tmp/crafttravel-p9-canton-card.png`.

## Tests and build

- `npm run typecheck`: passed.
- `npm run test`: passed; 171 tests across 23 files (162 previous, 9 new).
- `npm run lint`: passed.
- `npm run build`: passed; 74 modules transformed in 1.55 s on the final run.
- `git diff --check`: passed before documentation closeout and must be rerun before commit.
- Outputs: index 214.37 kB / 69.03 kB gzip; runtime 3.54 kB / 1.40 kB gzip; World Map 7.10 kB / 3.20 kB gzip; Regional Journey 9.05 kB / 4.17 kB gzip; synthetic Journey/domain 9.24 kB / 3.21 kB gzip; Guangzhou 13.65 kB / 6.23 kB gzip; Beijing 15.87 kB / 7.21 kB gzip; shared harness 870.44 kB / 241.68 kB gzip.
- Existing non-blocking shared-chunk warning remains.

## Files changed

- `AGENTS.md`
- `src/cities/guangzhou/data.ts`
- `src/cities/guangzhou/scene.js`
- `src/cities/guangzhou/scene.d.ts`
- `src/cities/index.ts`
- `src/content/guangzhou.ts`
- `src/content/registry.ts`
- `src/landmarks/lifecycle.ts`
- `src/runtime/sceneLoader.ts`
- `src/papercraft/scene.js`
- `src/app/App.tsx`
- `src/vite-env.d.ts`
- `tests/cityDefinition.test.ts`
- `tests/landmarkLifecycle.test.ts`
- `tests/contentDefinition.test.ts`
- `tests/progressSchema.test.ts`
- `tests/progressStore.test.ts`
- `tests/sceneLoader.test.ts`
- `tests/travelSceneState.test.ts`
- `.ai/ARCHITECTURE.md`
- `.ai/DECISIONS.md`
- `.ai/DISCUSSIONS.md`
- `.ai/ISSUES.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`
- `.ai/HANDOFF.md`

Dependencies changed: No. Harness/vendor/geography/travel graph/progress schema changed: No.

## Remaining multi-city decisions

- Production city selection/navigation and deep-link/history policy.
- Asset manifests, async production content loading, large city-registry scaling, and fallback UX.
- Authoritative city/Landmark geography and production China-map placement.
- Production travel-content authoring, citation provenance, and localization.
- Whether repeated city-runtime code eventually justifies a small shared helper; no general factory is currently warranted.

## Recommended next ChatGPT action

Review `CT-P9-SECOND-CITY-001`. If accepted, decide whether the next priority is production city selection/navigation, authoritative geography sourcing, or production travel-content authoring. Do not add real Beijing–Guangzhou WALK routes or production China-map placement until provenance/geography decisions are approved.

## CT-P10-CITY-NAV-001 delivery (2026-12-12)

Starting baseline: `b007632d2fdf6e7c3309fa6fd1509e1d6b364727` on `main`.

Delivered the React-only Travel Desk and registry/Progress-derived cards, `TRAVEL_DESK` FAST_TRAVEL lifecycle transitions, City Local “旅行目的地” navigation, and an explicit SceneLoader boundary. Entering the desk disposes the active SceneHost (zero canvases); city scenes mount one canvas. `/` remains Beijing and `/?scene=world-map-test` remains synthetic debug-only.

Observed verification: typecheck, lint, 177 Vitest tests across 24 files, and build (76 modules) passed. Preview acceptance observed zero-canvas desk rendering, Guangzhou entry, desk return, Beijing restore, and preserved World Map debug controls; no page or console errors were captured. The existing Vite shared-harness chunk warning remains.

Updated `AGENTS.md`, `.ai/PROGRESS.md`, `.ai/TASK.md`, and this handoff. The P7 baseline correction is recorded as `4c2e0d9795bfa5585d1318fbb61f93bb151b2f9c`; other historical baselines are unchanged. Pending: URL/history/deep-link policy, startup/last-location policy, authoritative geography/production map placement, and account/cloud persistence. No next task started.
