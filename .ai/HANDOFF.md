# Latest handoff

Task: `CT-P22A-SANDBOX-VISUAL-PROTOTYPE-001`
Starting baseline: `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd` (clean/fetched `origin/main`).
Branch: `codex/p22a-sandbox-prototype`.
Delivery state: **COMPLETE pending ChatGPT engineering/visual review**; independent manual visual acceptance is still pending. Final commit SHA, remote equality and clean state must be read from terminal Git commands; this file does not self-reference its delivery commit.

## Current implementation

- Added dev-only `sandbox-preview.html` and `src/sandbox/**`; formal `index.html`, main, App, CSS, SceneHost, scene loader, Papercraft/harness/vendor, patches, cities/content/hotspots/Progress/Journal/navigation, dependencies and test config are unchanged.
- `docs/SANDBOX_STYLE_RESEARCH.md` records exact GitHub commits, licenses, dependencies, actual files read and no-copy adoption decisions. `docs/SANDBOX_RUNTIME_COMPATIBILITY.md` records unimplemented P22-B requirements. `docs/SANDBOX_VISUAL_PROTOTYPE.md` records design, controls, parameters, screenshots, performance, defects and manual checklist.
- `mountPrototype(container)` creates one WebGLRenderer/canvas/RAF/ResizeObserver and owns geometries/materials through `ResourceBag`. `dispose()` is idempotent and releases listeners, observer, RAF, renderer/context, scene resources and canvas. Preview state is mirrored into an explicit DOM attribute, not a product debug global.
- Original procedural low-poly scene: deterministic 104×104 terrain grid (seed `20261214`, 64 cells), terrain-conforming path and entrance plaza, semantic solid Temple groups `base`, `hall`, `roofLower`, `roofMiddle`, `roofUpper`, `finial`, Q-version traveler, instanced broadleaf/pine trees, shrubs, rocks and stone lanterns.
- Orthographic camera: default yaw −32°, pitch 50°, viewSize 42; clamps pitch 44–58° and viewSize 22–50; drag rotation, wheel zoom, reset and mild player follow. Ground clicks are CSS-rect raycasts; building clicks are rejected. WASD/arrows use camera-relative intent and cancel a click destination. Walk bounds and one simple Temple circle obstacle are explicit prototype simplifications, not a NavMesh.
- Local 3.4s grouped build preview (`base→hall→roofLower→roofMiddle→roofUpper→finial`) is repeatable, never scales from zero, completes instantly under reduced motion, and writes no Progress/storage. No P22-B Runtime, Lease/suspension, Guide/hotspot mapping or production replacement is implemented.

## Visual review and evidence

- Initial real Chromium render exposed four defects: terrain poked through path edges, oversized roof overhang hid the red hall/colonnade, terrain colour facets were too noisy, and visible status exposed engineering counters.
- Pass 1 fixed the conforming multi-column road ribbon, calm terrain variation, smaller three-tier roofs with exposed red columns/hall and cleaner status copy.
- Pass 2 added the missing 12-sided entrance stone plaza with matching walkable height, moved the title plate to the upper-right, and reduced minimum viewSize to 22 for a readable traveler close-up. No further model/terrain/material rework followed.
- Final frames actually inspected: 1440 overview, temple/traveler close-ups, walking path, rotated side, build mid/complete, collision, 1024 overview/close, DPR2 overview/close, 375 controls. 375 covers only control usability, not mobile 3D.
- Evidence: `/tmp/p22a-r1/`…`/tmp/p22a-r4/` visual iterations; final Playwright images/JSON under `/tmp/p22a-full-1-results/` and `/tmp/p22a-full-2-results/`, clean-name copies in `/tmp/p22a-visual-evidence/`, manifest `/tmp/p22a-evidence-manifest.json`, and HTML reports `/tmp/p22a-full-1-report/` and `/tmp/p22a-full-2-report/`.

## Third-party research

- Diorama / Diorama Worlds inspected at exact commit `be15bd8d6b4bc91beda65bd45ca832c1155c4220`: README, MIT license, Worlds `SKILL.md`, `package.json`, art-direction reference and observatory example. Its own Three/esbuild/Playwright/pngjs stack was not adopted; only framing, matte lighting, absolute-time and ownership-review principles informed original code.
- Low-poly skill inspected at exact commit `9eae28dd67b146e7a0471bad382b170f76b16935`: README, MIT license, `SKILL.md` and procedural script read-only. No script, factory or dependency was copied/installed.
- Kenney City Kit Suburban (40 assets) and Nature Kit (330 assets) asset pages explicitly state CC0 on 2026-12-14; no package was downloaded/adopted because original procedural geometry was sufficient.
- No third-party code/assets entered the repository; `THIRD_PARTY_NOTICES.md` unchanged.

## Verification

- `npm ci`: exit 0, 219 packages; existing ESLint deprecation warning retained.
- `node patches/papercraft/verify.mjs`: exit 0; forward/reverse identical; six vendor hashes unchanged; harness `737c3d9091a0e2f908ef485a3417663bac630177bc8e3ee1f459e1482522678b`, patch `2cc0dbd3bacbeedc714642a62367f631422fc6d2740bbdba18c457468682a720`.
- `npm run typecheck`, `npm run lint`, `npm run build`: exit 0. Production build is byte-identical to starting `ac516fb`: 18 resources, 1,293,137 bytes / 390,863 bytes per-resource Node gzip, delta **0 / 0**. Original >500kB shared-chunk warning remains.
- `npm run test`: **365/365** across 43 files (357 prior tests unchanged + 8 new sandbox pure tests).
- `npm run test:e2e -- --list`: **66 tests / 16 files** (59 prior + 7 new sandbox cases).
- Targeted sandbox spec on final source: **7/7**, 55.3s, zero retries. Log: `/tmp/p22a-targeted-2.log`.
- Full run 1: **66/66**, **17.2m**, exit 0, zero retries. `/tmp/p22a-full-1.log`, `/tmp/p22a-full-1-results/`, `/tmp/p22a-full-1-report/`.
- Full run 2: **66/66**, **17.6m**, exit 0, zero retries on identical frozen source/tests. `/tmp/p22a-full-2.log`, `/tmp/p22a-full-2-results/`, `/tmp/p22a-full-2-report/`.
- 206-file source/test/config freeze `/tmp/p22a-source-freeze.sha256` matched before, between and after both full runs. Only docs/context changed afterward.
- `npm audit --json` and `npm audit --omit=dev --json`: exit 0, zero findings in every severity. `/tmp/p22a-audit.json`, `/tmp/p22a-audit-production.json`.
- Production build baseline comparison: `/tmp/p22a-bundle.json`, exact equality. Protected paths and all older tests: zero diff; final `git diff --check`/staged scope checks are reported in terminal delivery.

## Performance

- Default 1440×900 DPR1: **123 draw calls**, **19,820 rendered triangles**, 60 geometries, 3 textures, shadow map 2048; DPR cap 2.
- Mid-construction sample: 109 draw calls / 18,932 triangles at the captured time (approximately 105–109 / 18.5k–18.9k depending on visible groups/camera).
- DPR2 at CSS 1024×768: canvas backing 2048×1536, pixelRatio 2; CSS click geometry remained aligned.
- Independent RAF observation over ~10s in headless Chromium 160.0.8195.19 + SwiftShader/ANGLE software WebGL:
  - Run 1: 175 intervals / 10.066s; median 50.1ms, p95 66.7ms, max 66.8ms.
  - Run 2: 172 intervals / 10.050s; median 66.5ms, p95 66.7ms, max 66.8ms.
- These are software-rendering observations, not hardware FPS, painted-frame latency or GPU/heap guarantees.

## Failures and corrections retained

- Initial new pure tests had three failures: one shrub anchor sat inside the path clearance and reduced the intended count, `KeyD` produced negative-zero on the z component, and the yaw normalization assertion expected −180 instead of the implemented +180 convention. The path anchor was moved, zero normalization was made explicit, and the convention assertion was corrected; no old test/config was changed.
- Visual corrections are listed above; initial iteration images are retained under `/tmp/p22a-r1/`, pass 1 under `/tmp/p22a-r2/`, intermediate plaza under `/tmp/p22a-r3/`, final under `/tmp/p22a-r4/` and final automated artifacts under `/tmp/p22a-full-*-results/`.

## Boundaries and remaining issues

- P22-A is a dev-only visual prototype, not a production build entry, formal Beijing replacement or release. P22-B Runtime, P22-C Beijing, P22-D Guangzhou, P22-E UI unification, P22-F cutover/retirement and P22 landmark expansion were not started.
- `ISSUE-021` records the missing formal runtime adapter/Lease/suspension, Progress/Guide/hotspot mapping and content-copy re-review. Semantic prototype groups are not existing anchor keys; P21 papercraft descriptions still describe the old paper visuals.
- Existing issues are unchanged: production geography BLOCKED, third city DEFERRED, ISSUE-014/015 partially mitigated, ISSUE-016/018/019/020 open, ISSUE-017 resolved only for the recorded old-product R1 scope, ISSUE-009 applies only to the audited baseline.
- No real OS blur/hidden, audio, GPU/heap, physical-device FPS or production rollback test is claimed.

## Delivery

One scoped commit on `codex/p22a-sandbox-prototype` with message `feat: add isolated cozy sandbox visual prototype`; push only that branch and verify remote equality/clean. Do not merge `main` in this task. Actual commit SHA and remote state are read from terminal Git commands after commit.
