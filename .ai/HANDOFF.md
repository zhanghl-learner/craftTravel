# Latest handoff

Task: `CT-P22A-R2B-R1-SCENE-ART-DIRECTION-001`

Starting baseline: `925744ff50ed29fd3a6f36c235814f58f228c052` on
`codex/p22a-sandbox-prototype`; stable main/origin/main is
`ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.

Delivery state: **Gate 4a COMPLETE; REWORK_REQUIRED pending independent visual review;
Gate 4b intentionally not run**

## Delivered

- Added local `artDirection.ts` and integrated it into the existing R2b page/world. It owns
  instanced round broadleaf/blossom/pine crowns, low-poly ground blooms, far conifer belt, real
  cone mountains and grass-capped waterfall rock shelves through the existing ResourceBag.
- Camera default/reset is yaw 4°, pitch 27°, view 36 and target near (-1.3, 5.0, -3.3). The same
  OrthographicCamera retains drag, 18–52 wheel zoom, movement follow, reset and projected click.
- `plan.ts` opens the far non-walkable terrain into a valley floor, adds authored tree groups
  (68 trees total), exports eleven rock-garden anchors as ordinary obstacles, and keeps nine
  base rocks. The bridge shore probe was moved clear of one rock without changing the water
  rejection semantic.
- `world.ts` supplies curved two-level waterfall meshes, landing rings/spray, calmer animated
  water, visible lilies, softer paving, terrain/rock/grass/material changes and read/write
  shadow control. Covered hi-poly bark and tiny ground meshes use lower source detail while all
  instances/counts and real LOD selection remain.
- No GLB, Blender file, CC0 provenance, dependency or formal-product asset changed. Runtime GLB
  total remains 12,952,260 bytes. R1/R2a previews and historical assets are untouched.

## Evidence and review

- Reference hash verified: `32988eb...a32a9`; pixels were not used in scene content.
- `frames/p22a-r2b-r1-review/` is ignored and contains four contact sheets, reference copy,
  manifest, performance JSON, all original browser PNGs and the required clean 1600×900 hero
  `browser/overview-clean-1600x900.png`.
- `docs/SANDBOX_SCENE_ART_DIRECTION_REVIEW.md` records the camera A/B, actual changes, hashes,
  sample table, verification and honest gaps.
- Codex self-score **78/100**, below suggested 85. Main residuals: broad simplified hills,
  geometric pale mountains, pillarlike rock shelves, somewhat uniform crowns with some twigs,
  subtle water highlights and residual diorama-board depth. Status is REWORK_REQUIRED, not
  accepted. Independent reviewers should inspect the real full-res images before deciding the
  next bounded correction.

## Verification

- Gate 4a: npm ci, Papercraft forward/reverse verify, final typecheck/lint/build, dual audit and
  diff check exit 0. Unit **383/383 in 46 files**. E2E inventory **77/19**, config untouched.
- Final targeted `sandboxLandscape.e2e.ts`: **5/5 in 3.0m, zero retries**; two earlier
  diagnostic failures were fixed and the full final spec rerun. Logs:
  `/tmp/p22a-r2b-r1-gate4a/`.
- The targeted spec exercises real clicks/WASD main→plaza→branch→bridge→west-bank→return,
  water/rock collision, exact grounding, real-time construction and settle, zoom/rotation,
  DPR cap, budgets and failure/late/unmount resource behavior.
- Final production build per-file SHA-256 equals a temporary build of baseline `925744ff`:
  **18 files / 1,293,137 bytes**. Protected paths/R1/R2a assets/dependencies have zero diff.
- Software Chromium ten-snapshot maxima: default 164 draws/184,985 triangles; near 120/164,448;
  far and rotation 164/184,075; construction mid 161/182,363; complete and bridge
  164/184,985; DPR2 request gives effective 1.5 and 1536×1152. 10s static software rAF sample:
  67 intervals, median 150.0ms, p95 166.6ms. No hardware FPS claim.

## Boundary

Gate 4b two full-run E2E cycles, R2c, P22-B Runtime/Lease, formal content/hotspot migration and
product replacement are not started. ISSUE-021 remains OPEN; new ISSUE-022 records the visual
rework state. A scoped commit and push only to `codex/p22a-sandbox-prototype` are authorized;
main merge and force-push are not. Existing work must be preserved.
