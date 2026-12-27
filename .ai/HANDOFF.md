# Latest handoff

Task `CT-P23A2-2-PAPER-ROCK-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT REVIEW** (2026-12-27). Starting baseline `c920b612b8ba604bba3ae255a7c855ac57ece10a`, clean/equal to fetched `origin/codex/p23-paper-world`; worktree/branch `craftTravel-p23` / `codex/p23-paper-world`. At start `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Resolve the delivery commit from `git log -1` or remote, not from this file. No main/P22 merge, reset or force push.

User-confirmed decision DEC-043: Paper Vegetation V1.1 independently passed at **86/100** and its assets, Paper Environment Material V1.1 and projected CSS-pixel orthographic LOD are frozen. Its shrub LOD1 IoU .664, far width ratio 1.184 and flat far appearance remain nonblocking A2.4 observations. This task adds only an independent rock candidate: `tools/art/blender/p23/rock_v1/` generator, inspector/negative and semantic/silhouette/capture/resource/performance scripts; editable `.blend`, GLB, 512² atlas and manifest under `src/p23/assets/rock-v1/`; dev-only `p23-rock-v1-preview.html` and `src/p23/rockV1/`; one pure unit file and one four-case E2E file; `docs/P23_A2_2_ROCK_REVIEW.md`. AGENTS, concise AI state, roadmap and development log record the scope. No dependency, lockfile, Vite entry, frozen asset/algorithm or formal product code change.

Asset verification: seven kinds × three LODs, 21 semantic roots, 115 editable closed-card source objects, one GLB material/embedded atlas. GLB **722,520 B** SHA `8124d74fbd20d9b0a8c8efa3eb2caf4f197de65be4985fa5f46d5673e3e60944`; atlas SHA `9fafa71a79d26226b7f64b68ee817f68018143b60095509764fcdefedf40618b`. Two isolated rebuilds matched both byte hashes and the 115-object semantic digest `1567912eb52f7f24aa8a54ffc1490a1af81a7118c2a2644013508211e4d643e0`. Inspector per-kind LOD budgets, UV/pivots/material and five injected negative cases pass. The existing 100-file Temple freeze index, V1.1 GLB/atlas SHAs, 12 reference images and original ZIP SHA match. Four-angle masks identify LOD2 rockA/C IoU .587/.586 and cliffA/B minimum widths .789/.750 below suggested diagnostics; hard budgets remain met.

Final observed tests: `npm run typecheck`, `npm run lint`, `npm run test` **364/364** (45 files), `npm run build`, full Chromium `npm run test:e2e` **68/68** in 16.5 min with one worker/zero retries, `node patches/papercraft/verify.mjs` forward/reverse, `npm audit` and `npm audit --omit=dev` both zero findings, asset inspector/negative checks, editable-source semantic check and frozen inventory pass. Four targeted rock browser cases pass, including Auto zoom, unique 70/170 instances, 10 mount/dispose cycles, 404 and late callback. Instrumented cycles each disposed 22 geometries/3 materials/1 texture/21 instance meshes with no duplicate disposal or remaining canvas/RAF/observer/connected listener. An independent `git archive` of the starting SHA used `npm ci` and `npm run build`; candidate/baseline formal `dist` is **18/18 paths and SHA identical**, with no P23 assets. The inherited Vite >500 kB chunk warning remains.

Actual 1440×900 DPR1 Chromium capture: 70 rock LOD0 15 draws/62,492 full triangles; Auto 15/22,092; LOD2 15/20,812; mixed 170 items 23/44,292; Temple comparator 170 items plus frozen building 35/176,724. All 57 fixed captures had no page error or external request. M4 ANGLE Metal 1440×900 DPR2, ≥60 warm-up frames and 30 seconds screenshot-free movement each: stress **59.993 FPS/P95 16.8 ms**, mixed **59.992/16.7**, Temple **59.993/16.7**, zero WebGL/page errors. These isolated figures do not establish full production city performance. An initial hardware run overlapped typecheck and was interrupted; only the uncontended three-mode rerun counts. An initial typecheck failed on the new E2E file's static absolute import; dynamic Vite import fixed it, followed by complete final checks. A non-escalated verification attempt hit sibling-worktree cache EPERM; approved execution passed.

Ignored local visual evidence: `frames/p23a2-2-review/` with 57 raw Three PNGs, four JPEG/PNG sheets `contact-{craft,lod,material,stress}`, three native G1 closeups, `zoom-crossing.webm`, `orbit-lod-continuous.webm`, 84-row silhouette data, 30-second M4 JSON, resource/zoom/capture JSON, logs, four G1–G4 checkpoints and `evidence-index.json` SHA inventory. Full review and provisional Codex visual self-score **79/100** are in `docs/P23_A2_2_ROCK_REVIEW.md`; independent 85-point art acceptance remains open. The cliff strips and ridge rhythm need independent visual judgment. Rock V1.0 is not frozen; stop before A2.3/A2.4, terrain, animation, formal integration or P22 continuation. The DeepSeek 413 short-context checkpoint approach remains active.

---

Task `CT-P23A2-1-R1-VEGETATION-ART-CLOSEOUT-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-27). Starting baseline `ccef900ff155de778cbfd6ed038af6aa71cfdd00`, clean/equal to fetched `origin/codex/p23-paper-world`; `origin/main` `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. Worktree/branch: `craftTravel-p23` / `codex/p23-paper-world`. The user's independent V1.0 vegetation art score is 78/100, below 85; R1 was approved, but V1.1 is not yet art accepted. Resolve the delivery commit from Git, rather than a self-referential HEAD in this file. No A2.2 or product/P22 integration.

The separate V1.1 package adds original Blender authoring/asset, projected CSS-pixel orthographic Auto LOD (160/70px, 10px hysteresis), one isolated viewer, silhouette/capture/zoom/resource scripts and unit/E2E tests. Frozen V1.0, Temple, references and product code remain untouched. Final GLB **600,492 B**, SHA `1fc53e4a125ef0b18c2ef8b6d5076742b61b371300e64eae536758fa712dd133`; atlas SHA `8e84464b9f96c344667b09f1276e0e33ca5b0a395dbe4e9462af903d6a15a9d7`. Two independent GLB/atlas rebuilds and 151-object source semantic SHA `1ba9b23ec6c228d845689743bb9e3bd10d4ae86691f908a82318b1979277e95d` match. Pine decoded POSITION/NORMAL/UV/indices equal frozen V1.0, with a mutation negative. Asset inspector plus five negative cases pass; 12 roots, one material/atlas, all triangle/GLB budgets pass. Frozen 100 files, 12 references and ZIP match.

Final verification PASS: typecheck, lint, Vitest **361/361** in 44 files, one final complete Chromium **64/64** in 16.3 min with zero retries, build, Papercraft forward/reverse, both npm audits zero findings and diff check. The final targeted V1.1 browser run passed 3/3; 10 instrumented mount/dispose cycles released 13 geometry/3 material/1 texture/12 instance objects per cycle with no duplicate or lingering canvas/RAF/observer/listener. Formal `dist` versus independently installed/built `origin/main` is **18/18 SHA identical**; production Desk/Beijing/Guangzhou had 0/1/1 canvas, zero P23 requests and zero page errors. M4 ANGLE Metal 1440×900/DPR2, 60+ warm-up frames, screenshot-free 30.010 s movement: **59.979 FPS, P95 16.7 ms, max 13 draws/70,876 full-pass triangles**, zero WebGL/page errors. One isolated viewer benchmark is not full city performance.

Visual evidence: ignored `frames/p23a2-1-r1-review/` with SHA `evidence-index.json`, four final paired JPEG sheets `v1-contact-{craft,lod,material,stress}.jpg` and `contact-{craft,lod,material,stress}.jpg`, 32 final raw PNGs, `zoom-crossing.webm`, `orbit-lod-continuous.webm`, all-angle silhouette JSON, zoom time series, M4/resource/browser/build logs. Final crown IoU minima LOD1/2: pine .892/.835, broadleaf .938/.836, blossom .929/.749, shrub .664/.602. Shrub LOD1 misses the suggested .70 IoU; LOD2 max width ratio 1.184 exceeds the suggested 1.15 and its low canopy may read flat. These are diagnostics, not newly adopted hard gates. Independent visual scoring ≥85 is still required before freeze or A2.2. Full review: `docs/P23_A2_1_R1_VEGETATION_REVIEW.md`.

Recorded attempts: a first zoom E2E used too little outward wheel travel, corrected test action and targeted rerun passed; first silhouette mask used inverted glTF UV band, corrected before reporting; an unprivileged Vitest invocation hit temp-cache EPERM, approved execution passed; after the first M4 run two screenshot attempts hit Chromium launch/screenshot timeouts, a clean third capture completed all frames. An earlier 64/64 E2E and 59.968 FPS M4 sample preceded the final shrub change; only the final results above represent delivery. Inherited Vite >500 kB chunk warning remains. DeepSeek 413 checkpoint is copied into the ignored evidence folder; read this top note/current task and compact review, avoid binary/raw log dumps.

---

Task `CT-P23A2-1-PAPER-VEGETATION-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-27). `craftTravel-p23` / `codex/p23-paper-world` began clean at fetched `b27a388216cb6dd81e0475c33d604d5b7e3964eb`; `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Read delivered SHA from Git. User accepted P23-A1 at 87/100. No frozen Temple/reference or formal product file changed.

Added original Blender generator, semantic/asset check and browser evidence scripts under `tools/art/blender/p23/vegetation_v1/`; editable source, 659,112 B GLB and 512² atlas under `src/p23/assets/vegetation-v1/`; independent HTML/`src/p23/vegetationV1/` preview, one pure LOD test and two E2E tests. Four species × three LODs share one material/embedded atlas and InstancedMesh buckets. GLB SHA `381fa5a3e14533e8fcaf28aaf302a6314943c56a8b81386c297c20c774aad95d`, atlas SHA `73e4626636d9d0660b69189146f409430783d4cb00c2214efed5b937e60b6311`; two isolated rebuilds and 181-object semantic source SHA `72e6d7ff0650a580e7ed437d8d38c02094ef60f65fc21d2307b3ecbc2c12d8a7` matched. `.blend` bytes differed; delivered SHA is in manifest.

PASS: 100 frozen P23 files/12 references/ZIP; npm ci, typecheck, lint, build, Vitest **43 files/358 tests**, canonical Playwright **61/61** (59 existing +2), Papercraft forward/reverse, both audits zero vulnerabilities, asset inspector/negative cases, all editable card edges closed/manifold, diff check. Independent `origin/main` vs candidate formal dist **18/18 identical paths/bytes/SHA**; production Desk/Beijing/Guangzhou had 0/1/1 canvas, zero P23 requests and zero page errors. Isolated viewer: 32 fixed frames/four contacts/continuous orbit WebM, ten mount/dispose cycles, forced/auto LOD, 404 and late disposal. Instrumented 10-cycle UUID check found 13 geometries/3 materials/1 texture/12 instance buckets released per cycle with no duplicate disposals; canvas, RAF, observer and connected listeners returned to zero. M4 ANGLE Metal 1440×900 DPR2 30 s: 59.98 FPS/P95 16.7 ms, max 17 draws/32,636 full-pass triangles, WebGL error 0. Evidence: ignored `frames/p23a2-1-review/`.

First `npm test` failed suite discovery because standalone inspector was named `.test.mjs`; renamed to `inspect-check.mjs`, rerun 358/358. First production audit timed out; retry returned zero vulnerabilities. Existing Vite >500 kB chunk warning remains. Provisional visual self-score **81/100**, below independent 85 line; far broadleaf/blossom silhouette remains the review concern. No A2.2, formal integration or P22. DeepSeek 413 control: read top note/current task, use compact reports and 1–2 light contacts, leave raw media/logs local. See `docs/P23_A2_1_VEGETATION_REVIEW.md`.

---

Prior P23-A1 Gate B handoff follows.

Task `CT-P23A1-GATE-B-FINAL-REGRESSION-001`, **ENGINEERING COMPLETE / PENDING FINAL CHATGPT REVIEW** (2026-12-26). `craftTravel-p23` / `codex/p23-paper-world` started clean and equal to fetched origin at `62c193a2c363d69937b8900c1fcce27d48eaecd4`. At start `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Read delivery SHA from Git rather than this note. User independently accepted static V2.2 art at 87/100, authorizing Gate B. No frozen V2.2 asset or formal product source was edited.

B1 PASS: 100 Git-tracked P23 files and all 12 user-provided art references matched SHA/bytes; Temple V2/V2.1/V2.2 manifests checked. Two isolated Blender 5.3.1 rebuilds emitted the frozen GLB SHA `039f8cc3d8a16207d4e8c4eddda6159a792f836d079dc8e130ed55788c9d1693`; 705-mesh/six-root source semantics matched despite differing `.blend` serialization. Inspector, frozen source/decoded-GLB comparison, actual seams/clearance and both negative cases passed. New machine inventory `docs/P23_PAPER_LANDMARK_V1_0_FREEZE.json` and specification `docs/P23_PAPER_LANDMARK_V1_0.md` document provenance and the reusable paper workflow.

B2 PASS: `npm ci`, typecheck, lint, build, Vitest **42 files/357 tests**, Papercraft patch forward/reverse, both npm audits (zero vulnerabilities), and **two independent canonical E2E runs 59/59 each**, one worker/zero retries. B3 PASS: independently built main/candidate formal `dist` **18/18 exact path/byte/SHA matches**; Desk/Beijing/Guangzhou production preview made zero P23 requests and zero page errors. Its 23 Google Fonts requests are pre-existing in byte-identical main output. B4 PASS: 10 V2.2 mount/dispose cycles plus two each history/Plain/whitebox, 33 fixed screenshots, 8 orbit frames/masks and continuous orbit/zoom video; fixed pale diagnostic pixels 11,763→33, orbit 0–121; zero viewer errors/external requests/WebGL context losses. Fresh M4 ANGLE Metal 1440×900 DPR2, ≥60 warm-up frames and separate 30 s movement measured V2.2 **59.99 FPS/P95 16.7 ms**, 13 draws/132,444 full-pass triangles. The GLB is 3,603,488 B/66,216 model triangles. Full details and local evidence are in `docs/P23_A1_GATE_B_REVIEW.md` and ignored `frames/p23a1-gate-b-review/`.

Recorded first-attempt environment/diagnostic failures: unprivileged Playwright `--list` report-dir EPERM (no tests run); archived main build TS-cache EPERM via shared `node_modules` symlink (independent `npm ci` and rerun passed); first custom production-network assertion treated pre-existing Google Fonts requests as P23 failures (scoped assertion rerun passed). Original test thresholds and business code were unchanged. The prior Vite >500 kB chunk warning remains. Sparse video sampling cannot prove every intermediate frame; raw video is retained for final review. Known minor dark-blue seam, pale base and fibre visibility limits remain from the user's static review. Final ChatGPT acceptance is open; no P23-A2, terrain, animation, formal integration or P22-B4B/C began. DeepSeek 413 control: use only this top handoff/current task and brief reports, keep raw logs/binaries local.

---

Prior A2 R2 handoff follows for history.


Task `CT-P23A1-A2-R2-ROOF-VISUAL-FIX-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-26). `craftTravel-p23` / `codex/p23-paper-world` started clean at `030dd0f34b1fef7b79d0cb513557326d797aa96d`, equal to fetched origin. At start `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Read delivered SHA/remote state from Git, not this note. V2.1 scored 83/100 independently and failed the 85 gate; user approved option C only.

Root cause: 324 folded roof tiles used ivory on their broad backs, exposed through radial gaps; controlled V2.1 material isolation proved it was not the narrow core edge. Separate V2.2 edits only 648 backside polygon atlas indices/UVs to existing blue; 1,944 warm-grey cut edges, geometry, clearance, roof silhouette, base/hall/finial, six roots, atlas, references, older versions, formal app and P22 are unchanged. New paths: `tools/art/blender/p23/temple_v2_2/`, `src/p23/assets/temple-v2-2/`, `src/p23/templeV22/`, `p23-temple-v2-2-preview.html`, `docs/P23_TEMPLE_V22_ROOF_FIX_REVIEW.md`. Candidate GLB SHA `039f8cc3d8a16207d4e8c4eddda6159a792f836d079dc8e130ed55788c9d1693`, 3,603,488 B, 66,216 model triangles. Source and decoded-GLB frozen-group comparison passed; all 12 reference hashes passed. Two same-source GLB builds matched; `.blend` bytes differed. First roof-normal diagnostic assertion was too strict and was corrected; no geometry changed.

Executed PASS: Blender build/inspect/source+GLB seams and both negative cases/native render; 33 fixed Chromium views, 8 orbit frames/video, browser ownership 10 V2.2 + two each historical/Plain/whitebox, zero page errors/external requests, one canvas; M4 ANGLE Metal 30 s V2.2 59.97 FPS/P95 16.7 ms, 13 draws/132,444 full-pass triangles; `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`; independent archived-baseline formal dist 18/18 SHA-identical. The first browser launch and build encountered sandbox/EPERM restrictions; authorized reruns passed. Roof seam maxima .922/.727/.551 mm and minimum tile clearance 6.419/6.436/6.576 mm. Fixed game-view pale diagnostic pixels V2.1 11,763 → V2.2 33; not an art score. Full Gate B Vitest/E2E/audits **NOT RUN**.

Ignored evidence `frames/p23a1-a2-r2-review/`, including both lightweight overview/craft JPEG contacts, full PNGs, continuous WebM, root-cause variants, JSON checks and SHA-index. See the review document for measured limits and risks. Independent ≥85/100 art review and explicit user acceptance remain open. No Gate B, environment, terrain, animation, formal integration or P22-B4B/C started. Keep DeepSeek 413 controls: read only top context/current task, at most one or two lightweight contacts, and keep raw media/logs local.

---

Prior A2 R1 handoff follows for history.


Task `CT-P23A1-A2-R1-TEMPLE-ART-CLOSEOUT-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-25). `craftTravel-p23` / `codex/p23-paper-world` started clean at `06a5dabf8a115b5a1f186fa73f3ee6df1aa2a5bb`, equal to fetched origin. At start `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Read delivery SHA/remote state from Git; do not place a self-referential HEAD here. User chose option B after independent V2 visual **81/100 failed**. No main/P22 merge.

New parallel paths: `tools/art/blender/p23/temple_v2_1/` (build, source/export actual-seam inspector and negative test, browser/perf/capture scripts), `src/p23/assets/temple-v2-1/` (editable .blend, GLB, whitebox and manifests), `src/p23/templeV21/`, `p23-temple-v2-1-preview.html`, `docs/P23_TEMPLE_V21_ART_CLOSEOUT_REVIEW.md`. Historical V1/V2, frozen 512² V2.1 material atlas, product and P22 tracked files were not edited; all 12 reference image hashes and historical asset hashes matched. Candidate GLB **3,603,488 B**, SHA `9daa16f4ee4a5be7eafc9beee8bfb53264378833172f9b067638ed81f2d59f22`, 66,216 model tris, six meshes/roots, one embedded atlas; two same-source GLB hashes matched while `.blend` serialization varied.

Four cardinal main door bays, eight secondary single-window bays, twelve paired-window wall bays: 44/44 assembled openings and four actual slots pass. 705 closed editable source meshes; 12 ivory tier cards/four five-step stairs/two rail rings and three 36-sector blue roofs preserved. `seams.py` checked every adjacent pair including wrap on evaluated source and decoded exported GLB plus a 25 mm defect negative case. Actual V2 seam maxima .922/.727/.551 mm (old 1.84/1.45/1.10 mm were design-derived, not measured); V2 tile layers penetrated 14.4–14.6 mm. V2.1 keeps seam maxima and has 6.4+ mm tile clearance with 105 mm legal radial overlap.

Executed PASS: Blender build/inspector/seams/negative; `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`; baseline archive versus candidate formal `dist` **18/18 SHA-identical**, old chunk warning retained. Browser SwiftShader 24 fixed real Three.js views, 8 orbit frames/continuous WebM, zero page errors/external requests. V2.1 10 viewer mount/dispose cycles; V1/V2/Plain/whitebox 2 each; visible 404, late/double dispose, each texture UUID once, no active listeners, one expected RAF. Native Blender Workbench render PASS. M4 ANGLE Metal 1440×900 DPR2, at least 60 warm-up frames then separate 30 s rotation/zoom without screenshot: V2 59.97 FPS/P95 16.7 ms, 13 draws/120,604 full-pass tris; V2.1 59.99 FPS/P95 16.7 ms, 13 draws/132,444 tris. Prior non-explicit-warmup sample also retained. Full Gate B Vitest/E2E/audits **NOT RUN**.

Ignored evidence: `frames/p23a1-a2-r1-review/`, notably `contact-temple-v21-overview.jpg`, `contact-temple-v21-craft.jpg`, actual seam JSON, `evidence-index.json`, browser/Metal JSON and raw images/video. See the review document for commands, thresholds and visual risks. Dense roof rhythm and distant ivory contrast require independent visual judgment; no score or acceptance claimed. Gate B, environment, terrain, animation, formal app and P22-B4B remain locked. DeepSeek 413: read only this top section/task and at most two light contacts; keep raw binaries/logs local.

---

Prior A2 handoff follows for history.


Task `CT-P23A1-A2-PAPER-TEMPLE-V2-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-24). Worktree `craftTravel-p23`, branch `codex/p23-paper-world`, starting clean at `abff8b262408e420007bc068dec46e37fffa9292` equal to fetched origin. At start main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Read delivered commit SHA and remote equality from Git, not this note. User independently accepted R2-B R1 at 86/100; only A2.1–A2.3 was authorized. No main/P22 merge.

New `tools/art/blender/p23/temple_v2/` builds, inspects, renders and browser-checks an independent full Temple; `src/p23/assets/temple-v2/` holds editable whitebox/final Blender source, GLBs and manifests; `src/p23/templeV2/` and `p23-temple-v2-preview.html` are a dev-only viewer. Final GLB SHA `f1dcc6232cabe7fcd6f9df49ad954294db71c16f7df3d24c0abb77e14388fb06`, 3,284,248 B, 60,296 model triangles, six unique semantic roots, one frozen V2.1 atlas. All 12 reference image hashes matched the prior manifest. Old P23, formal product and P22 source/assets were not edited.

Observed: two same-source GLB rebuilds per whitebox/final matched; Blender inspector passed 683 closed editable meshes, 136/136 assembled apertures, four slots and three 36-sector roofs; typecheck/lint/build and diff-check passed. First sandbox build hit EPERM on old dist removal; authorized rerun passed. Independent archived-baseline vs candidate production dist was 18/18 SHA identical. Targeted Chromium SwiftShader capture: 19 final + 5 whitebox fixed views, 8 orbit frames, short WebM, one canvas, zero page errors/external requests. V2 10 mount/dispose cycles plus Plain/whitebox/V1 two each passed, all loaded texture UUIDs disposed once, no active listeners, one expected RAF, 11 ResizeObserver disconnects and visible 404. Native Blender Workbench PNG rendered. M4 ANGLE Metal 1440×900 DPR2 continuous 30 s V1: 59.98 FPS/P95 16.7 ms, 141 draws/36,988 full-pass tris; clean V2: 59.99 FPS/P95 16.7 ms, 13 draws/120,604 tris. First V2 sample included screenshot overhead and measured 57.69 FPS; both metrics retained. Pre-existing Vite large-chunk warning remains. Full Gate B Vitest/E2E/audits NOT RUN.

Ignored local review evidence: `frames/p23a1-a2-review/` with original PNGs, `blender-native-v2.png`, `v2-continuous-orbit.webm`, `contact-temple-v2-overview.jpg`, `contact-temple-v2-craft.jpg`, and JSON metrics. Details and visual risks in `docs/P23_TEMPLE_V2_REVIEW.md`. The pale base and regular window grid need independent art judgment; no self-awarded score. Gate B, terrain/environment, animation, formal product integration and P22-B4B remain locked. DeepSeek 413 context discipline stays: read only top task/handoff and one or two light contacts, no binary/long logs.

---

Prior R2-B R1 handoff follows for history.


Task `CT-P23A1-R2B-R1-PAPER-ARCHITECTURE-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-24). Independent `craftTravel-p23` worktree, `codex/p23-paper-world`, starting clean at `3914b461f9b524094b451c9dde4d9d0e35d11383` equal to fetched origin. At start main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Read delivery SHA from Git, not this note. R2-B visual 79/100 failed; the user approved direction A only. No main/P22 merge.

New `tools/art/blender/p23/architecture_r1/` builds/inspects independent door/roof/stair candidates. The editable 63-mesh `.blend`, 18-mesh GLB and separate V2.1 PNG/manifest are under `src/p23/assets/architecture-r1/`. GLB 598,932 B/SHA `bc87e88aa0fa1fb847e6da055b9c695602f4dc749b81a51f15cce6aba96aeaf4`, 4,468 model triangles; V2.1 atlas SHA `b1b64a8c2cebc3e8568a589ba613207b251089d6302d250002e6536c0c401342`. Historical assets/V2 atlas untouched. New dev-only `p23-architecture-preview.html` and `src/p23/architecture/` offer R1/R2-B/candidate and V2/V2.1/Plain fixed-camera comparison, craft cutaway, baseline/fixed neutral light. Source/inspector check UV bands, true apertures/slot, noncoplanar tab and 12 stair cards. See `docs/P23_R2B_R1_PAPER_ARCHITECTURE_REVIEW.md`.

Checks actually passed: 12 reference original/light hashes; two consecutive GLB/PNG rebuild hashes matched (`.blend` serialization varied); Blender inspector; typecheck/lint/build; independent baseline `git archive 3914b46` vs candidate production dist **18/18 SHA identical**; targeted browser check 10 candidate cycles plus two each for V2, Plain, R1/R2-B and Paper Lab V2/Plain/V1, texture UUID dispose once, 404/late/double dispose, single canvas, no retained listeners. Final Chromium SwiftShader 1600×900/DPR1: 28 fixed views, zero page errors/remote requests, combined 37 draws/8,948 full-pass triangles; 5 roof orbit frames. Evidence under ignored `frames/p23a1-r2b-r1-review/` after capturing outside served tree and stopping Vite; two contacts and `browser-metrics.json`. No full Vitest, canonical E2E, M4 Metal or full Temple benchmark. Existing large-chunk warning remains.

Independent art score remains pending. Door is more architectural but the flat rear/repeated apertures, subtle game-scale roof/material distinction and pale distant stair remain risks. No ACCEPTED status or V2.1 freeze claimed. Full Temple A2, Gate B, product entry and P22 remain stopped. DeepSeek 413: load short task/top context and at most 1–2 light contacts, not full PNGs or long logs.

---

Prior R2-B handoff follows for history.

Task `CT-P23A1-R2B-PAPER-FIRST-LANDMARK-COUPONS-001`, **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-24). Independent worktree `craftTravel-p23`, branch `codex/p23-paper-world`, starting clean at `1c675cc0ac174fd6015ae45ffed7539299db59ea` equal to fetched origin. At start origin/main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Obtain delivered SHA with Git, not this note. No main/P22 merge. User conditionally accepted R2-A at 84/100 (18/19/18/14/15), permitting R2-B only.

New `tools/art/blender/p23/landmark_coupons/` builds/checks three independent paper architectural coupons: 3-sector folded roof with thin tile layers, 12-hole door with genuine 51.8° folded tab through a slot, and 3-tier laminated ivory stair. `src/p23/assets/landmark-coupons/` holds editable 35-mesh `.blend`, 426,060-byte GLB (`cde5bc29c0e7d16b3a48775fc2cbc29e0a10866bfdd720131c76d7dac6084da4`) and manifest. One unchanged frozen R2-A atlas is embedded. `p23-landmark-coupons-preview.html` and `src/p23/landmarkCoupons/` provide fixed R1/V2/flat/neutral/game/close comparisons and an instance-owned viewer. `src/p23/paperLab/preview.ts` has only the proven original/replacement texture ownership and Set dedup fix. The production app, assets, lockfile and old preview visuals are unchanged. Details: `docs/P23_R2B_LANDMARK_COUPONS_REVIEW.md`.

Observed: Blender 5.3.1 inspector passed closed manifold/UV/material/slot/tab/ivory checks; two rebuilds gave identical GLB (the `.blend` hash varied). Typecheck/lint/build/diff-check pass. Build's 18 production files match the R2-A baseline SHA one by one; pre-existing large-chunk warning. First sandbox build hit EPERM on dist cleanup, authorized local rerun passed. Targeted Chromium SwiftShader 1600×900/DPR1: 26 measured views, 1 canvas, zero page errors/remote requests. Playwright output was written outside the served tree and copied back after Vite stopped. Combined 27 draws/8,148 pass triangles; 4,068 model triangles. New viewer 10 mount/dispose cycles and 2 each for plain/R1 plus old Lab V2/plain/V1 passed, loaded texture UUIDs released exactly once; 404/late/double-dispose exercised. No full Vitest, canonical E2E, M4 Metal or complete Temple benchmark was run at this local visual gate. Ignored raw evidence and two contacts: `frames/p23a1-r2b-review/` (`contact-landmark-coupons.jpg`, `contact-craft-diagnostic.jpg`, `browser-metrics.json`).

Visual review remains independent: roof sector readability, door stencil-like appearance, tab paper assembly, and light stair contrast require judgment from raw frames. No ACCEPTED score is claimed for R2-B. Full Temple A2, Gate B, product entry and later P23/P22 tasks remain blocked pending separate approval. Maintain DeepSeek 413 short context: load only this task, top context and 1–2 lightweight JPEGs, never full PNG/binary logs into the prompt.

---

Prior R2-A handoff follows for history.

Task `CT-P23A1-R2-PAPER-FIRST-BENCHMARK-001`, **Gate R2-A engineering candidate / PENDING INDEPENDENT VISUAL REVIEW** (2026-12-23). Existing independent worktree `craftTravel-p23`, branch `codex/p23-paper-world`, starting clean at `72e78a51e54139d5f6048890b43a653fbb30c605` equal to fetched origin. At start origin/main remained `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd` and P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Read delivery SHA from Git, not this handoff. No main/P22 merge, reset or force push.

R1 engineering delivered but independent visual scored 60/100, failed. R2-A creates only a separate Paper Craft Lab: four roots `foldedSheet`, `layeredCard`, `cutoutSheet`, `tabAndSlot`; one shared generated 512² Paper Material V2 atlas; editable `paper_lab_v2.blend`, `paper_lab_v2.glb`, source script/inspector, manifest, `p23-paper-lab-preview.html`, `src/p23/paperLab/` viewer and targeted browser check. Seven editable layer cards in the `.blend` become one export-only GLB draw group with source IDs in extras. Detailed source geometry, material rules and screenshot index: `docs/P23_PAPER_FIRST_REVIEW.md`. V1 Temple and R1 asset/script hashes were checked unchanged; formal product entry and dependencies unchanged.

Actual checks: Blender inspector pass (closed manifold/positive faces/UVs/material indices, genuine central cutout and slot, finite glTF bounds). GLB **436,216 B**, SHA-256 `6440e1af0c83d0d215f2889e5ee9749191c9a88627622aab389d0e651a5e007d`, 7 export meshes, 5 used materials, 6,368 model triangles, one embedded 512×512 texture. Two rebuilds gave identical GLB and PNG hashes; `.blend` bytes differed, with final hash in manifest. Typecheck/lint pass. Targeted Chromium SwiftShader: 17 raw views, 41 combined draws/12,748 pass triangles, 1 canvas, 0 page errors/remote requests; 10 repeated mount/dispose cycles, immediate late dispose, 404 message and old V1 preview load pass. `npm run build` succeeded after retry outside filesystem sandbox (initial `dist` mkdir EPERM); 18 production files, no P23 Lab entry or asset, existing large-chunk warning. No full Vitest/canonical E2E/M4 performance claim. Local ignored evidence `frames/p23a1-r2-review/`; contacts 61,557 and 52,284 B.

Independent visual judgment is pending; the lab's abstract forms and subtle paper texture may still need tuning. R2-B roof/door work, full Temple A2, Gate B regression, later P23 and P22 follow-ups remain blocked. Preserve DeepSeek 413 short-context control: inspect only relevant local files and light contact JPGs, not binaries/full logs. Do not start next gate without separate approval.

---

Prior R1 handoff follows for history.

Task `CT-P23A1-R1-PAPER-CRAFT-REFINEMENT-001` **Gate A1 candidate — PENDING INDEPENDENT VISUAL REVIEW** (2026-12-23). Independent worktree `craftTravel-p23`, branch `codex/p23-paper-world`, starting baseline `e5f128d415380ba3fa46756abc7a6140935ff80f` equal to fetched origin. At start origin/main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd` and P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Obtain delivery SHA with Git; do not use a self-referential handoff SHA. No main/P22 merge.

V1 diagnosis: horizontal upper base at two ray points has `cut edge umber` material because `ring()` interleaves faces before assigning an edge range at `2*n`; neutral-shadow render retains brown. V1 source/model untouched. New independent `roofSample`, `doorSample`, `stairSample`, shared generated fibre atlas, editable blend, GLB, manifest and isolated `p23-craft-preview.html` are described in `docs/P23_R1_CRAFT_REVIEW.md`. Only `src/p23/landmark/preview.ts` was extended for an opt-in sample URL/part/neutral setting; default V1 URL and shadow behavior remain. No formal product entry, dependency or lockfile edit.

Actual targeted checks: typecheck/lint/GLB inspector/git diff --check exit 0. Inspector reports 272,616-byte GLB SHA256 `dac5492b3c0208347e360a71d5e82282f8943dbae5d21a49660c431127c0947c`, 3 roots, 15 meshes, 11 materials, 1,740 model triangles, one 256×512 image. Chromium SwiftShader captured 13 fixed sample views, one canvas, zero page errors; combined max 42 draws/3,506 triangles including shadow. Ten sequential mount/dispose cycles passed; forced 404 displayed error; immediate double-dispose left no host nodes. Actual Blender Workbench render completed after allowing local Metal access. Contact JPGs are 38,565/37,605 B. Evidence is ignored under `frames/p23a1-r1-review/`; raw images remain local. These numbers are local coupon checks, not full Temple/M4 claims.

Gate A1 visual acceptance is still open, and the small roof sector may need tuning in the future six-group silhouette. Gate A2 complete V2, Gate B full regression/build comparison/audits, P23 A2+ and P22 follow-ups remain unstarted. The DeepSeek 413 short-context control stays in effect. Review the two contacts and originals, then request explicit Gate A1 approval before any A2 work.

---

Previous P23-A1 V1 handoff follows for historical context.

Task: `CT-P23A1-PAPER-LANDMARK-BENCHMARK-001`, **Gate A candidate — PENDING
INDEPENDENT VISUAL REVIEW** (2026-12-23). Independent worktree
`/Users/zhl/Documents/ChatGPT/craftTravel-p23`, branch `codex/p23-paper-world`,
started clean at main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.
P22 development branch stayed at `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`.
Obtain delivery HEAD from Git, not this text. No main/P22 merge or B4B/C.

Frozen V2 reference ZIP SHA256 `048783c57b2b439075728709909932b6b79dcf042c9f299bf6f577f975d49081`;
all six manifest original/light pairs matched. `A-LANDMARK` is the primary
silhouette, `V4-DETAIL` material/detail, `V4-GAME` game-view check. Blender
5.3.1 generated original `temple_paper_v1.blend` and 938,796-byte GLB from
`tools/art/blender/p23/build_temple.py`. Six roots: base, hall, roofLower,
roofMiddle, roofUpper, finial. Source/GLB SHA256: `8aef6ed3921f7693f143dfcd676745a14e0d5c72b4f1eed91c30ecf8b980c49f` /
`b8365a556ee7c41467dd0dede3e93e03dadf1e9f7b34d33b7edb4c97775fcf5d`.
Blender Z-up/front -Y maps to glTF Y-up/front +Z; geometry has 18,488
triangles, 15 matte materials, no textures/external resources. Six fixed
browser views and native Blender Workbench render are in ignored
`frames/p23a1-landmark/`; contacts `contact-overview.jpg` and
`contact-details.jpg` are below 200 kB each. Early blank front/back shots were
replaced after waiting two rendered frames.

Observed local checks: typecheck and lint PASS; lint initially found one
unused import, removed and rechecked; GLB inspector PASS;
browser six views 1 canvas, 0 page errors. M4 ANGLE Metal 1440×900 DPR2,
30 s rotation/zoom: 60 FPS, P95 16.8 ms, max 141 draws/36,988 triangles
including shadow pass. No full Gate B tests, build comparison, audits or
canonical E2E ran before independent visual approval. The model uses geometric
paper folds/edges but has no fibre print; roof silhouette/material finish
remain a visual review decision. See `docs/P23_LANDMARK_BENCHMARK.md`.

---

The P21-D handoff below is historical main context; P23 task supersedes it.

Task: `CT-P21D-CULTURAL-EXPERIENCE-POLISH-001`
Starting baseline: `341994e2283c4dccaecff64fce4cba80281f5027`; clean and equal to fetched `origin/main` at start.
Delivery state: **COMPLETE pending ChatGPT engineering review and independent visual acceptance**. Final commit SHA, branch/remote equality and clean state must be read from terminal `git log -1`, `git status --short --branch` and remote checks; this file does not claim a self-referential SHA.

The user requested temporary DeepSeek development in a linked worktree on branch `codex/ds-dev`. The original `craftTravel/main` checkout was never reset, rebased, overwritten or advanced. P21-C remains COMPLETE pending review; its original evidence is retained in Git history and `docs/DEV_LOG.md`.

## Current implementation

- Hotspot label box is now `136×44` CSS px in both `src/hotspots/layout.ts` and `src/app/guide/guide.css`; candidate offsets remain deterministic, viewport-margin bounded and collision-tested. Anchor coordinates, anchor association keys, full-scene depth/occlusion, projection quantization and 30Hz publication are unchanged.
- Hotspot visuals now use warm layered paper edge/shadow, hover/active states, an 8px anchor diamond and a 3px solid focus ring. No new animation loop, leader ray, visibility exception, shortcut or collection state exists.
- `LandmarkHotspots` keeps the existing generation/epoch snapshot and reader ownership contract. It now moves focus to the retained card entry or Travel Destination when a focused label is legitimately removed by a newer fresh snapshot (for example Summer Palace natural camera drift). It does not restore old markers, grant ownership, or steal focus while another element is active.
- Reader controls have a 44px minimum height; narrow chapter labels are 13px, footer status 11px, source summaries have extra hit padding, and the targeted observation combines the existing outline with a warm background. The 375×667 reduced-motion Reader stays within the viewport, scrolls body content and keeps long source links wrapped.
- Old-card, Travel Desk and Journal paper buttons share 40px minimum height, 11px labels and a solid 3px focus ring. Scoped contrast corrections raise old-card source copy to 5.39:1, status helper to 5.60:1, Desk ticket overline to 6.30:1 and Desk footer note to 4.85:1 against declared base colors. Textured/translucent composite pixels were not globally sampled.
- The guide adds one non-factual discoverability sentence describing paper labels as optional reading entries that do not constrain exploration.
- No Guide body/source/reviewedAt change, old-card fact edit, new dependency, runtime network call, navigation/history change, Progress/Journal/Backup/PNG/ZIP business-logic change, or scene/camera/geometry/material/physics change was made.

## Audit and content evidence

Baseline real-App matrix: `/tmp/p21d-baseline-audit/` (29 PNGs + `audit.json`); existing-test baseline: `/tmp/p21d-baseline-existing/`. Final same-condition matrix: `/tmp/p21d-after-audit/`; true automatic mid-rise frames: `/tmp/p21d-after-midrise/`. Images were actually inspected for representative baseline/after hotspots, all three 375 Readers, old card, Desk, Journal, DPR2 letterbox, settled views and all three true mid-rise frames.

Audit findings A01–A10 are recorded in `docs/P21_CULTURAL_EXPERIENCE_REVIEW.md`:

- Fixed: 38px hotspot target, ~32px Reader controls, weak hotspot states, Summer label focus loss to `body` during natural occlusion, and four low-contrast helper text pairs.
- Kept: Travel Desk/Reader/Journal/culture-memory chains, six real associations, DPR2 geometry and baseline ownership/timing behavior.
- Not changed within scope: Summer distant overview softness (`ISSUE-014`), Journal save scroll retention (`ISSUE-020`), and old-card editorial/source gaps (`ISSUE-016`).

Current source review on 2026-12-14 with normal TLS: Beijing Parks Temple HTTP 200, Beijing Parks Summer Palace HTTP 200, Arup Chinese PDF HTTP 200 (66 pages; printed page 27 extracted and rendered), Haizhu government HTTP 200. Guide result: 9/9 chapters and 9/9 cultural observations `VERIFIED_CURRENT`; 6/6 papercraft observations `PAPERCRAFT_CODE_CHECKED`. Old UNESCO URL remains 403/Cloudflare challenge, old Guangzhou URL remains 404, and old Temple column-symbolism wording lacks support in the current authoritative body. No old content was edited. Full table: `docs/P21_CULTURAL_EVIDENCE_REVIEW.md`.

## Executed verification

- Final `npm ci` exit 0 (219 packages, existing ESLint deprecation warning retained).
- `node patches/papercraft/verify.mjs` exit 0: forward/reverse identical; six vendor hashes unchanged; harness `737c3d9091a0e2f908ef485a3417663bac630177bc8e3ee1f459e1482522678b`, patch `2cc0dbd3bacbeedc714642a62367f631422fc6d2740bbdba18c457468682a720`.
- Final `npm run typecheck`, `npm run lint`, `npm run build`: exit 0. Original >500kB shared-chunk warning remains; no build config/dependency bypass.
- Final `npm run test`: **357/357** across 42 files (355 old unchanged + 2 new pure layout tests).
- `npm run test:e2e -- --list`: **59 tests across 15 files** (51 old + 8 new); list is discovery, not execution.
- New targeted P21-D spec: 8/8 passed before full runs. Log: `/tmp/p21d-targeted.log`.
- Full run 1: **59/59**, **15.1m**, exit 0, zero retries. `/tmp/p21d-full-1.log`, `/tmp/p21d-full-1-results/`, `/tmp/p21d-full-1-report/`.
- Full run 2: **59/59**, **15.2m**, exit 0, zero retries on identical frozen source/tests. `/tmp/p21d-full-2.log`, `/tmp/p21d-full-2-results/`, `/tmp/p21d-full-2-report/`.
- 189-file source/test/config SHA-256 manifest `/tmp/p21d-source-freeze.sha256` matched before, between and after both full runs. Only docs/context changed afterward.
- `npm audit --json` and `npm audit --omit=dev --json`: exit 0, zero findings in every severity. `/tmp/p21d-audit.json`, `/tmp/p21d-audit-production.json`.
- Protected paths and all old tests: zero diff. Final `git diff --check`/staged-scope checks are reported by the terminal delivery command.

## Performance and boundaries

Both final full runs kept all six release root/target residuals at `0`, with max anchor projection errors Temple `0.251212/0.253697`, Summer `0.308236/0.309679`, Canton `0.258582/0.260765` CSS px. Projection samples: Temple 70/72 (median 0.100/0.200ms, max 0.800/0.900ms); Summer 64/62 (median 0.200/0.100ms, max 0.900/0.900ms); Canton 74/73 (median 0.100/0.100ms, max 0.700/0.600ms). These are software-WebGL samples, not hardware FPS or painted-frame latency guarantees. Metrics: `/tmp/p21d-full-{1,2}-metrics.json`.

Independent starting-SHA archive build with the same locked `node_modules`: 18 resources `1,291,647 B / 390,476 B gzip` → `1,293,137 B / 390,863 B gzip`, delta **+1,490 B / +387 B gzip**. Main `250.86/80.93 kB` → `251.28/81.07 kB`; shared `871.46/241.99 kB` unchanged; CSS `28.39/7.41 kB` → `29.46/7.65 kB`. Details: `/tmp/p21d-bundle.json`.

No control was weakened. The first expanded targeted run had four test-sampling failures: dynamic `.first()` followed a reordered Summer marker, and the 375 assertion read the pre-media-query rect. Those were corrected in the new test by targeting stable hotspot IDs and polling the resized rect. A subsequent intermittent Summer failure exposed the real focus-loss race; it was fixed in `LandmarkHotspots` and verified by six diagnostic runs plus both final full suites. These failures are retained and are not counted as passes.

No claim is made for genuine OS blur/hidden, complete audio pause, physical-device performance, GPU/heap profiling or rollback/GPU failure. Independent visual acceptance remains pending. `ISSUE-017` original R1 scope stays RESOLVED; `ISSUE-014` and `ISSUE-015` stay PARTIALLY MITIGATED; `ISSUE-008/016/018/019/020` remain open as applicable; `ISSUE-009` remains RESOLVED for this audited lockfile baseline. Production Geography remains BLOCKED, third city DEFERRED, and P22 was not started.

## Delivery

Expected scoped delivery: one local commit on transitional branch `codex/ds-dev` with message `feat: polish dual-city cultural exploration experience`. Do not merge or push to `main` from this temporary DeepSeek worktree without the user's approval. The exact commit SHA, remote state and clean status are read from terminal Git commands after commit.
