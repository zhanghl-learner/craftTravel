# P23-A1 Gate B · final engineering regression

Task `CT-P23A1-GATE-B-FINAL-REGRESSION-001`. Started clean at `62c193a2c363d69937b8900c1fcce27d48eaecd4`, equal to `origin/codex/p23-paper-world` after fetch. `origin/main` `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`; P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. The user independently accepted the static Temple V2.2 art at **87/100** (85-point threshold) and authorized Gate B. **ENGINEERING COMPLETE / PENDING FINAL CHATGPT REVIEW.** This report records engineering evidence; final ChatGPT acceptance remains separate. No P23-A2, terrain, environment, animation or product integration is authorized here.

## Environment and frozen baseline

macOS 15.6 (24G84), Apple M4, Node 22.20.0, npm 10.9.3, Blender 5.3.1 (2026-12-08 build), Playwright 1.66.0 / Chromium 160.0.8195.19, Vite 7.3.8, Vitest 4.1.12. Dependencies installed with exact `npm ci` from the tracked lockfile; no package/config/old-test edit. Art ZIP `CT-P23-ART-DIRECTION-V2.zip` SHA `048783c57b2b439075728709909932b6b79dcf042c9f299bf6f577f975d49081`. Local extracted reference package has 12 files whose SHA and byte counts match its original manifest. `docs/P23_PAPER_LANDMARK_V1_0_FREEZE.json` indexes the 100 P23 tracked source/runtime/asset/preview files by path, bytes, SHA and source commit; it checks Temple V2/V2.1/V2.2 manifests and the frozen 512² V2.1 atlas. All were read directly from the starting Git tree and compared with the working files; no hash mismatch.

Two independent `git archive 62c193a` trees ran `Blender -b -t 4 --python tools/art/blender/p23/temple_v2_2/build.py`. Both emitted the frozen GLB SHA `039f8cc3d8a16207d4e8c4eddda6159a792f836d079dc8e130ed55788c9d1693` at 3,603,488 B. Both rebuilt editable `.blend` files differ in serialized bytes from each other and the frozen source, as previously observed; canonical 705-mesh geometry/topology, roles, UVs, material slots, transforms and six-root scene semantics matched all three, digest `198690a2092235fcdc76e74a40741dcadced893820427bd82de8141c84b2d4f2`. Frozen GLB/source comparison with V2.1 confirms only the intended roof finish differs; embedded atlas bytes are unchanged. The six unique roots, 44/44 true openings, four slots, 705 closed source meshes, 66,216 model triangles and one material/embedded image passed inspection.

Actual evaluated source and round-tripped GLB seam maxima were lower/middle/upper .922/.727/.551 mm, each ≤2.5 mm; minimum tile clearances +6.419/+6.436/+6.576 mm, each ≥2 mm, with legal 105 mm overlap. Both in-memory negatives were detected: 25 mm seam shift measured 25.908 mm, and 30 mm tile-layer downshift measured −23.581 mm clearance. Logs and machine JSON are in the local ignored Gate B evidence folder.

## Gate B2 regression

| Command | Exit | Observed result |
| --- | ---: | --- |
| `npm ci` | 0 | 219 packages installed; 220 audited; zero vulnerabilities |
| `npm run typecheck` | 0 | TypeScript project build passed |
| `npm run lint` | 0 | ESLint passed |
| `npm run build` | 0 | 18 formal output files; existing >500 kB chunk warning retained |
| `npm test` | 0 | Vitest 42/42 files, 357/357 tests passed; no skip/failure |
| `node patches/papercraft/verify.mjs` | 0 | Forward/reverse patch identical, six vendor files unchanged |
| `npm audit --audit-level=high` | 0 | Zero vulnerabilities at all reported severities |
| `npm audit --omit=dev --audit-level=high` | 0 | Zero production vulnerabilities |
| `npm run test:e2e` round 1 | 0 | 59/59 tests, 15 files, one worker/zero retries, 16.2 min |
| `npm run test:e2e` round 2 | 0 | 59/59 tests, 15 files, one worker/zero retries, 16.2 min |
| `git diff --check` | 0 | Final staged documentation and verification scripts checked |

The tracked test inventory and Playwright/package configuration have zero diff from `origin/main`; no test was deleted, skipped or changed. Both complete E2E runs used the unchanged 60 s test timeout, 15 s expectation timeout, one worker and zero retries. Their independent logs, HTML reports and output directories are preserved outside Vite's served tree. Port 4184 was unoccupied between runs; Vite was not reused. The initial unprivileged `--list` attempt encountered macOS EPERM creating the default report folder; it did not run tests and its inventory still listed 59. Full runs used an authorized local browser execution context and external report paths without changing canonical assertions or server settings.

## Gate B3 formal product isolation

The locked `origin/main` SHA `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd` was independently archived and built from the same lockfile. The first attempt used a shared `node_modules` symlink and failed TS5033/EPERM when TypeScript tried to write `.tmp` cache there. A fresh `npm ci` inside the archive and unchanged `npm run build` rerun passed. Candidate and main `dist` have exactly **18 identical paths, bytes and SHA256 hashes**; the per-file report is `production-dist-compare.json`. The previous >500 kB Vite chunk warning appears on both and no new warning was added. `git diff origin/main...62c193a -- src/app src/cities src/papercraft src/runtime src/progress src/journal src/content src/navigation package.json package-lock.json vite.config.ts tests playwright.config.ts` returned no file changes. No P23 marker or asset appears in the official output.

A real production preview visited Desk, Beijing and Guangzhou and recorded 62 requests: **zero P23 asset/path requests and zero page errors**. The first unprivileged preview launch hit EPERM creating Vite's temporary config; the authorized rerun started normally. There were 23 external Google Fonts CSS/WOFF2 requests (3/20). An initial new diagnostic script incorrectly asserted zero *all* external requests, so it exited 1 on those fonts. The script was narrowed to the stated P23-leakage requirement and reran successfully with the external requests still recorded in `product-network.json`; byte-identical main/candidate `dist` proves these fonts are pre-existing, not a P23 addition. Formal product routes, registry, Progress, Guide and Journal remain unchanged.

## Gate B4 dynamic browser and hardware

The strict-port development viewer on 127.0.0.1:4190 ran the **unchanged** V2.2 ownership script: ten candidate mount/dispose cycles, two each for V2.1, V2, V1, Plain and whitebox; actual 404, late/immediate/double dispose, each loaded texture UUID released once, 11 observer disconnects, zero active listeners, one expected RAF and one canvas all passed, with zero page errors/external requests. Fresh Chromium SwiftShader captures cover 26 main plus seven extra fixed views; all reported one canvas, zero errors/external requests. Eight 45° rotation frames, their structure-only roof masks and continuous WebM were captured, plus an independent continuous **80.72-second orbit/zoom WebM** and ten key PNGs. The latter reported zero WebGL context losses, page errors and external requests, one canvas, 13 draws/132,444 full-pass triangles. The viewer source and prior R2 media were not overwritten; external temporary copies of capture scripts changed only their output path.

Using the same 178,161-pixel structure-only blue roof mask and threshold as A2-R2, fixed game-view pale diagnostic pixels were V2.1 **11,763** versus V2.2 **33**; neutral 10,800→3 and Plain 12,334→134. Eight orbit masks yielded **0–121** pale pixels each. The two new lightweight contact sheets and sparse checks of the continuous video showed the large radial white bars absent in sampled views, with no obvious new missing face/material defect. Sparse visual sampling and the color count cannot prove every intermediate video frame free of flicker; raw WebM is retained for final review. The known mild dark-blue seam rhythm, pale base and weak game-scale fibre remain non-blocking visual notes from the user's 87/100 assessment.

Fresh M4 ANGLE Metal (`ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)`), 1440×900 DPR2, ≥60 warm-up frames followed by independent 30-second rotation/zoom runs without screenshots:

| Version | Frames / seconds | FPS | P50 / P95 ms | Max draws | Max full-pass triangles |
| --- | ---: | ---: | ---: | ---: | ---: |
| V2 | 1800 / 30.01 | 59.99 | 16.7 / 16.7 | 13 | 120,604 |
| V2.1 | 1801 / 30.02 | 59.99 | 16.7 / 16.8 | 13 | 132,444 |
| **V2.2** | **1800 / 30.00** | **59.99** | **16.7 / 16.7** | **13** | **132,444** |

Frozen V2.2 GLB is 3,603,488 B (≤5 MiB), model triangles 66,216 (≤100,000), max draws 13 (≤150), full-pass triangles 132,444 (≤150,000), P95 16.7 ms (≤20 ms). Software SwiftShader was used for visual/function capture only; hardware figures come from actual M4 Metal. This is isolated viewer performance, not an integrated city-scene guarantee.

## Logs, media and commands

Run commands: `python3 tools/art/blender/p23/gate_b/freeze_manifest.py ...`, two independent `Blender -b -t 4 --python tools/art/blender/p23/temple_v2_2/build.py`, frozen `inspect.py`, `compare_frozen.py`, `seams.py -- --asset temple-v2-2`, `semantic_compare.py` on three Blender sources; the B2 commands in the table; `npm run test:e2e -- --output=<separate external dir>` twice with only `PLAYWRIGHT_HTML_OUTPUT_DIR` changed; independent main/candidate `npm run build`; frozen V2.2 `browser-check.mjs`, capture/orbit/Metal scripts with output redirected outside the served tree. No worker, retry, timeout, camera, light, product or asset setting was changed. Recorded B2, E2E and B4 exit codes and elapsed seconds are in `command-status.tsv`; B1 Blender command exits were observed but their durations were not recorded. Complete logs, first-attempt failures, JSON, both HTML reports/results, raw PNG/WebM and a SHA evidence index are in ignored `frames/p23a1-gate-b-review/`. The testing server was stopped before copying media into `frames`.

## Gate outcome and remaining scope

**ENGINEERING COMPLETE / PENDING FINAL CHATGPT REVIEW.** All B1–B4 mandatory engineering gates passed on the frozen candidate. Known non-blocking visual limits from the user's 87/100 static review: subtle dark-blue seam rhythm, low contrast ivory base and faint fibre at game scale. Continuous dynamic evidence has been captured and checked as above; final ChatGPT engineering review is still required before Paper Landmark V1.0 can be called accepted. No formal CraftTravel product change or later P23/P22 gate has been made.
