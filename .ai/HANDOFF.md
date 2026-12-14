# Latest handoff

Task: `CT-P22A-R1-SANDBOX-ART-QUALITY-001`

Starting baseline: `0064ef15416d37ede7d507a5842a3c3b196e0a75` (original P22-A delivery); stable `main` / `origin/main` remained `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.

Branch: `codex/p22a-sandbox-prototype`

Delivery state: **COMPLETE pending ChatGPT engineering review and user visual acceptance**

## Implementation

- Reworked only `src/sandbox/scene/{createPrototype,environment,palette,temple,terrain,traveler}.ts` and added `src/sandbox/scene/proceduralTextures.ts`: curved 48-segment lathed triple roofs, per-tier instanced tile ribs, detailed red hall/lattice/brackets/finial, three 32-segment stone terraces with rails/steps/masonry, shared-vertex smooth terrain, procedural local grass/stone/wood/roof textures, three tree silhouettes plus clustered flowers/grass/lanterns, and a rounded Q-version traveler.
- Preserved the original seed `20261214`, 104×104 continuous footprint, visible-ground movement sampling, camera controls, collision/bounds, stable Temple groups, 3.4s construction contract, preview storage isolation, one renderer/RAF/observer and resource disposal.
- Added `tests/sandboxArtQuality.test.ts` (5 cases) and `tests/e2e/sandboxArtQuality.e2e.ts` (2 cases). Existing P22-A tests and all formal product files are unchanged.
- No third-party file/asset or dependency was added. `docs/SANDBOX_ART_QUALITY_REVIEW.md` records the reused exact-commit license research, two evidence-based passes, actual image inspection and residual limits.

## Visual evidence

- Real baseline reproduction: `/tmp/p22a-r1-baseline/`, captured 2026-12-14 22:49 CST under original camera/light/settings on Darwin 24.6.0 arm64, Chromium 160.0.8195.19, seed 20261214.
- Final second-pass captures: `/tmp/p22a-r1-pass2/`, captured 22:58 CST with the same 1440×900 default/close/side/back/traveler/build-mid views, 1024×768 and DPR2. The pass file prefix remains `BEFORE-` for capture-tool compatibility; `frames/p22a-r1-review/manifest.json` maps them explicitly as AFTER.
- Durable ignored upload files: `/Users/zhl/Documents/ChatGPT/craftTravel/frames/p22a-r1-review/contact-01.png` (2,073,914 bytes) and `contact-02.png` (2,073,641 bytes), plus named BEFORE/AFTER originals and `AFTER-1440-character-detail.png`. Both sheets and full-resolution detail were opened and inspected by Codex; this is not user sign-off.
- Baseline defects reproduced: triangle-mosaic ground, flat single-colour road/plaza, tapered stack roofs lacking curved eaves/tile rhythm, sparse two-type vegetation and crude traveler. Final self-check passes all task dimensions pending user, with residual stylised low-poly/open-garden choices documented.

## Verification

- Frozen source/test/config manifest: `/tmp/p22a-r1-source-freeze.sha256`, 213 entries; hash `8e4106360b735b441a77ecce58f170f16d7ddb123ba6b7424881d3183d897701`; matched before, between and after both full runs.
- `npm ci`: exit 0, 219 packages; pre-existing ESLint deprecation warning. Patch verifier forward/reverse identical, six vendor files unchanged.
- Typecheck/lint pass. Unit: **370/370**, 44 files. Build: production unchanged, 18 resources, **1,293,137 bytes / 390,863 gzip**, baseline delta 0 / 0; existing large-chunk warning remains.
- E2E list: 68 tests / 17 files. Final targeted sandbox: **9/9**, 1.9m, zero retries, `/tmp/p22a-r1-targeted.log`.
- Full run 1: **68/68**, **18.0m**, zero retries, `/tmp/p22a-r1-full-1.log`, results/report archived under `/tmp/p22a-r1-full-1-{results,report}/`.
- Full run 2: **68/68**, **17.4m**, zero retries, `/tmp/p22a-r1-full-2.log`, results/report archived under `/tmp/p22a-r1-full-2-{results,report}/`.
- Full and production-only npm audit: zero findings. Protected paths, dependencies/configs and all old P22-A tests: zero diff. Final `git diff --check` passes.

## Performance

- Default 1440×900 DPR1: **187 draw calls / 73,960 triangles / 120 geometries / 9 textures**, one 2048 shadow map, DPR cap 2.
- Detail pitch: 178 / 72,828 / 120 / 9. Mid-construction capture: 162 / 60,924 / 120 / 9. Unmount/remount reproduces default counts exactly.
- ~10.07s software-WebGL RAF in final full runs: 114 frames, median 83.4ms, p95 100.0ms; then 115 frames, median 83.3ms, p95 100.1ms. These are SwiftShader/ANGLE observations, not hardware FPS or GPU/heap guarantees.

## Remaining boundary

- R1 is dev-only and awaits actual user visual acceptance. Contact sheets are under the ignored project `frames/p22a-r1-review/`; live reproduction is `npm run dev -- --host 127.0.0.1 --port 4186 --strictPort`, then `/sandbox-preview.html`.
- P22-B Runtime/SceneHost Lease/suspension, P22-C/D/E/F migration, Progress/Guide/hotspot and papercraft-copy rebinding remain unimplemented (`ISSUE-021`). No mobile 3D, physical-device FPS, OS blur/audio or GPU-memory claim is added.
- Existing issues remain: geography BLOCKED; third city DEFERRED; ISSUE-014/015 partially mitigated; ISSUE-016/018/019/020 open; ISSUE-017 resolved only in its recorded old-product scope; ISSUE-009 scoped to the audited lockfile.
- Delivery is one scoped commit on `codex/p22a-sandbox-prototype`, pushed only to that branch and verified equal/clean. Do not merge `main`.
