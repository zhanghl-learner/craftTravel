# Current Codex task

- Task: `CT-P22A-R2A-ASSET-BENCHMARK-001`
- Starting baseline: `672f3c4addd77e08c182a4ef94fd8b5a49e6d605` on `codex/p22a-sandbox-prototype`; stable main stayed `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.
- Status: **COMPLETE pending ChatGPT engineering review and user asset/visual acceptance**.

## Delivered

- Native Blender 5.3.1 source/export/render scripts under `tools/art/blender/`, editable `temple-of-heaven.blend`, final `temple-of-heaven.glb` (58,936 triangles, six semantic nodes), and 12 selected transformed official Quaternius CC0 GLBs. Selected files and `.blend` total 11,944,868 bytes, within the 15 MiB target.
- `asset-manifest.json`, GLB structural inspector, 4 new unit tests and separate `sandbox-assets-preview.html` viewer with real local GLTFLoader, three modes, drag/zoom/reset, one canvas/RAF/observer, exact resource dedupe/disposal, failure alert and late-async guards.
- Actual asset/browser evidence in ignored `frames/p22a-r2a-review/`: contact-temple/assets/groups plus all Blender and browser original frames. Reference/tool/package/license records, two revision cycles, 87/100 self-assessment and residual differences are in `docs/SANDBOX_ASSET_BENCHMARK.md`.

## Verification

- Final freeze: 240 files, `/tmp/p22a-r2a-source-freeze.sha256`, hash `cbbc34581023555f7a6cebb99b406183ef90d4c43a7e08d33b81710a77a9aa99`; identical across both full runs.
- `npm ci`, Papercraft verify, typecheck, lint, build, dual audit and protected/diff checks pass.
- **374/374** unit across 45 files; **72 tests / 18 files** in browser suite. Targeted asset spec **4/4** in 29.7s; full runs **72/72 × 2**, **19.2m / 18.9m**, zero retries.
- Production build unchanged: 18 resources / 1,293,137 B / 390,863 gzip, delta 0.
- Software Chromium board 96 draws / 197,268 renderer triangles incl. passes, owned 48 geometries/35 materials/25 textures, remount exact; no hardware GPU/FPS claim.

## Not started / remaining

R2b landscape, R2c camera/exploration, P22-B Runtime/Lease, formal Progress/Guide/hotspot/copy migration and production replacement are not implemented. `ISSUE-021` remains OPEN; old product/geography/third-city statuses are unchanged. User must inspect the contact sheets and confirm the asset direction before any R2b work.
