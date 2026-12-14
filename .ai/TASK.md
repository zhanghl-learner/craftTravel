# Current Codex task

- Task: `CT-P22A-R1-SANDBOX-ART-QUALITY-001`
- Starting baseline: `0064ef15416d37ede7d507a5842a3c3b196e0a75` on isolated branch `codex/p22a-sandbox-prototype`; fetched `main`/`origin/main` remained `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.
- Status: **COMPLETE pending ChatGPT engineering review and independent user visual acceptance**.

## Delivered

- Reworked only the isolated sandbox art: curved lathed three-tier Temple roofs with instanced tile ribs, detailed red hall/doors/lattice/brackets/finial, three 32-segment stone terraces with rails/steps/masonry, shared-vertex smooth terrain and procedural grass, stone paving, three distinct tree silhouettes plus clustered flowers/grass/lanterns, and a rounded layered Q-version traveler.
- Kept the original seed, 104×104 terrain, movement/camera semantics, collision/path sampling, semantic Temple groups, 3.4s grouped construction, renderer ownership and preview storage/network isolation.
- Added one local procedural-texture helper and R1-only unit/browser coverage. No external asset/code/dependency or formal product file changed.
- `docs/SANDBOX_ART_QUALITY_REVIEW.md` records the real base/final frames, two rework passes, defects, provenance, performance, tests and residual limits. The upload-ready BEFORE/AFTER sheets are ignored under `frames/p22a-r1-review/`.

## Verification

- Final frozen source: `npm ci`, patch verifier, typecheck, lint, build and both npm audits pass; **370/370** unit across 44 files; 68 browser tests across 17 files.
- Targeted sandbox specs: **9/9**, 1.9m, zero retries. Complete Chromium suites: **68/68 × 2**, **18.0m / 17.4m**, zero retries on the same 213-file source/test/config freeze.
- Production build is byte-identical to the task baseline: 18 resources, 1,293,137 bytes / 390,863 gzip, delta 0.
- Final sandbox: 187 draw calls / 73,960 triangles / 120 geometries / 9 textures at default; 162 / 60,924 mid-construction; one 2048 shadow map and DPR ≤ 2. Remount reproduces every count. Software-WebGL ~10s RAF medians were 83.4/83.3ms, p95 100.0/100.1ms; this is not hardware FPS.

## Not started / remaining

P22-B Runtime, P22-C Beijing, P22-D Guangzhou, P22-E UI unification, P22-F cutover/retirement, formal hotspot/anchor/content migration and mobile 3D are not implemented. `ISSUE-021` remains open. The R1 result is not ACCEPTED until the user reviews the live page/contact sheets. Push only this isolated branch; do not merge `main`.
