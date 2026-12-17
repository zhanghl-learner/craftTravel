# Latest handoff

R2c-R1 in progress on baseline22deaf0: spatial per-tree LOD implemented with deterministic
projection/player/DPR decisions, in-place active compaction, hysteresis and shadow-safe culling.
Art/formal boundaries unchanged. Unit385, targeted route and complete77/77×2 pass. M4 DPR2
samples hit60FPS but pre-final shadow subset had254 draws; final state243 draws needs repeat
30s matrix. Status PENDING_HARDWARE_REVIEW. Evidence `frames/p22a-r2c-r1-review/`.

Task `CT-P22A-R2C-SANDBOX-EXPLORATION-POLISH-001`; starting baseline
`e04cf5e9426a31d5ff655bf0a377f85213c947ab`.

Status: **R2c COMPLETE pending ChatGPT engineering and independent interaction/performance review.**

- Added 0.35s no-progress destination cancellation with velocity cleanup; invalid clicks clear
  old targets, real progress resets the timer, keyboard takeover unchanged.
- Session-only standard/high quality: standard DPR1.5/shadow2.4; high DPR2/shadow3.2. DPR2
  browser check proves 1536×1152→2048×1536 on the same canvas and back.
- All root InstancedMesh buffers now explicitly dispose before shared resources.
- Real Metal M4 30s×3: static/moving/near all1801 frames,60.0FPS, P9516.7ms, P9916.8ms,
  >25ms zero. Draws default233, near227; triangles145,797/186,564. Advisory180 misses;
  hard budgets pass. Evidence `frames/p22a-r2c-review/performance-m4.json`.
- Final source freeze c8970ebb…efb3 unchanged through both full runs. Targeted5/5 in2.9m;
  complete77/77 in22.0m and77/77 in22.3m, zero retries. Unit384/384 and all base checks pass.
  Production per-file matches e04 baseline18files/1,293,137bytes.
- Report: `docs/SANDBOX_EXPLORATION_POLISH_REVIEW.md`. Logs/reports/results under
  `frames/p22a-r2c-review/`.

Only sandbox source/tests/docs changed. ISSUE-021 OPEN; P22-B/Runtime/product migration not
started. No main merge.
