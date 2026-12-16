# Current Codex task

- Task: `CT-P22A-R2B-SANDBOX-LANDSCAPE-001`
- Starting baseline: `0b54598258cc027406ff76df333e439ae4041567` on `codex/p22a-sandbox-prototype`; stable main stayed `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.
- Status: **COMPLETE pending ChatGPT engineering review and independent user visual acceptance**.

## Delivered

- Isolated `sandbox-landscape-preview.html` + `src/sandbox/landscape/**`: continuous 104×104 deterministic heightfield, Temple/plaza, curved main and branch paths, creek/pond/two cascades/lilies, walkable arched bridge, five visual zones, instanced 49 trees/18 shrubs/23 flowers/26 grass/9 rocks/6 lanterns, LOD hysteresis, Q traveler, single orthographic camera, real click/WASD movement, grounded surface sampling, water/obstacle/boundary blocking, real-time 3.4s construction, hidden/dispose/failure/late-load cleanup.
- Native `build_landscape_assets.py` derives a locally taller Temple and shared-texture lod0/1/2 environment GLBs without changing the R2a files. The 13 runtime GLBs total 12,952,260 bytes, below 15 MiB; license/provenance remains the official Quaternius Standard CC0 archive already recorded.
- `docs/SANDBOX_LANDSCAPE_REVIEW.md` records coordinate plan, asset derivation, two visual revisions, camera/light, self-score 85/100, residual limitations and manual acceptance. Ignored `frames/p22a-r2b-review/` contains contact-overview/assets-fix/exploration and all original images.

## Verification

- Final 266-file freeze: `/tmp/p22a-r2b-source-freeze.sha256`, hash `0ed8c06f830ca8b0f9f4572ac857a32174d4eddb73e8beb3c46de0e1260600d7`.
- `npm ci`, patch verify, typecheck, lint, dual audit, protected/diff checks pass.
- **382/382** unit across 46 files; **77 tests / 19 files** in browser suite. Targeted R2b **5/5** in 3.4m; full runs **77/77 × 2**, **22.3m / 22.6m**, zero retries.
- Production build byte-identical: 18 resources / 1,293,137 B / 390,863 gzip, delta 0.
- Software Chromium default/views 152 draws / 186,678 triangles incl. shadows, construction mid 139 / 175,302; LOD 2/34/89; local load 2.48–2.56s; static software RAF median 183.4ms / p95 200ms. No hardware M4 FPS claim.

## Not started / remaining

R2c camera/exploration polish, P22-B Runtime/Lease, formal Progress/Guide/hotspot/copy migration and production replacement are not implemented. `ISSUE-021` remains OPEN; formal geography/third-city/old issue statuses are unchanged. User must inspect real Three.js contact sheets before acceptance or R2c planning.
