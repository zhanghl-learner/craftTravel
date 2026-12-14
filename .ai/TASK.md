# Current Codex task

- Task: `CT-P22A-SANDBOX-VISUAL-PROTOTYPE-001`
- Starting baseline: `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`; clean/equal fetched `origin/main`.
- Working branch: `codex/p22a-sandbox-prototype`.
- Status: **COMPLETE pending ChatGPT engineering and visual review**; independent manual visual acceptance remains pending.

## Delivered

- Dev-only `/sandbox-preview.html` and isolated `src/sandbox/**` native Three.js prototype with cozy low-poly Temple/garden/terrain, semantic `base/hall/roofLower/roofMiddle/roofUpper/finial` groups, Q-style traveler, instanced vegetation, continuous terrain/path/entrance plaza.
- Orthographic drag/zoom/reset camera, real ground-click and WASD/arrow movement, bounds and simple Temple collision, local 3.4s build preview/replay and reduced-motion instant completion.
- One renderer/canvas/RAF/observer ownership and idempotent dispose/remount; preview controls include explicit unmount/remount checks; no formal Progress/Guide/hotspot/navigation integration or runtime network.
- Two evidenced visual refinement passes after initial real render; final frames inspected at 1440, 1024, DPR2 and 375 control-only layout.
- `docs/SANDBOX_VISUAL_PROTOTYPE.md`, `docs/SANDBOX_STYLE_RESEARCH.md`, `docs/SANDBOX_RUNTIME_COMPATIBILITY.md`; one local AGENTS experiment exception.

## Verification

- Final: `npm ci`, patch verifier, typecheck, lint, build, dual npm audit pass.
- **365/365** unit across 43 files; **66/66** Chromium twice (17.2m / 17.6m, zero retries); targeted sandbox 7/7 (55.3s); 206-file source/test freeze matched around both full runs.
- Production build is byte-identical to `ac516fb`: 18 resources, 1,293,137 bytes / 390,863 gzip, delta 0.
- Sandbox default: 123 draw calls / 19,820 triangles / 60 geometries / 3 textures / 2048 shadow map / DPR≤2; software-WebGL 10s RAF recorded in handoff.
- No existing test/config/dependency/protected product source changed.

## Not started / remaining

P22-B Runtime, P22-C Beijing, P22-D Guangzhou, P22-E UI unification, P22-F cutover/retirement, P22 expansion, formal hotspot/anchor/content migration and mobile 3D are not implemented. `ISSUE-021` records the adapter/Lease/suspension/content boundary; all prior issue/geography statuses remain. Do not merge `main`; push/verify the isolated development branch only.
