# Sandbox dynamic-tree draw-budget fix

Task started from `88e41da`; business source baseline was `4a2205b`. Art V1.0 remains
accepted and unchanged. V1 was FAIL because Metal M4 standard at 1024×768 CSS/device DPR2
measured 252 draws against the hard 250 ceiling.

Root cause: spatial tree LOD is per stable instance, but GPU batches were still split by
legacy `assetId:band`. The same variant therefore had duplicate complete-tree LOD buffers
across bands. `world.ts` now groups dynamic trees by `assetId` across the entire sandbox;
static shrubs, flowers, grass and rocks retain `assetId:band`. Stable IDs, matrices, paired
trunk/canopy LOD, hysteresis, culling, material and geometry are unchanged.

## Measured replay on Apple M4 Metal

Explicit `quality=standard|high` query and snapshot assertion were checked before sampling.
Each row is a 30-second rAF window with repeated whole-frame snapshots:

| State | Asserted quality | DPR/backing | FPS / P95 | Max draws / triangles |
| --- | --- | --- | --- | --- |
| 1024×768 device DPR2 | standard | 1.5 / 1536×1152 | 60.00 / 16.7ms | **215 / 153,473** |
| 1024×768 device DPR2 | high | 2 / 2048×1536 | 60.00 / 16.7ms | **196 / 169,249** |

The former failure is fixed with 35 draws of headroom; High genuinely selects DPR2. No tree,
shadow class, threshold, material or collider was removed. The old 252-draw record and invalid
High-labelled rows remain historical evidence. Broader 1440×900 final-source closure was not
repeated in this bounded fix stage.

## Targeted verification

typecheck, lint, unit **385/385 in 46 files**, build and `git diff --check` pass. E2E inventory
remains **77 tests in 19 files**. Targeted `sandboxLandscape` passed **5/5 in 2.9m**, including
real route, stale-target cancellation, construction, DPR quality switching and lifecycle.
Production `dist` remains per-file identical to the baseline: 18 files / 1,293,137 bytes.

Status: **DRAW_BUDGET_FIX_PASS_PENDING_V1**. This does not declare V1 or P22-A complete.
Because source changed, prior runtime matrices are historical; remaining V1 states, final
visual protection and V2/V3 were NOT_RUN. No complete two-round E2E was run, as required by the
bounded task. Evidence: `frames/p22a-final-verify-003/draw-budget-fix/`.
