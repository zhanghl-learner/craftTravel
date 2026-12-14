# P22-A R1 sandbox art-quality review

Task: `CT-P22A-R1-SANDBOX-ART-QUALITY-001`

Task baseline and P22-A original delivery: `0064ef15416d37ede7d507a5842a3c3b196e0a75`

Branch: `codex/p22a-sandbox-prototype`

Delivery state: **COMPLETE pending ChatGPT engineering review and user visual acceptance**

This review covers only the isolated `sandbox-preview.html` prototype. It is not a production Beijing replacement, release, P22-B Runtime adapter or P22-C/D migration.

## Gate 0 — baseline and reproduced defects

The worktree was clean on the isolated branch at `0064ef1`; fetched `origin/main` remained `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. The P22-A prototype was run from its own Vite server and captured in an isolated Playwright Chromium context on Darwin 24.6.0 arm64, Chromium 160.0.8195.19, with seed `20261214`. The baseline used the original camera and lighting and retained the normal preview UI.

Baseline screenshots were taken from 22:49 CST on 2026-12-14 at 1440×900 (default, Temple close, side, back, traveler close, construction mid), 1024×768, and 1024×768 CSS/DPR2. The originals and machine-readable state remain in `/tmp/p22a-r1-baseline/`; durable copies are in `frames/p22a-r1-review/`.

Actual inspection confirmed the user's reported direction was not met:

- Terrain was a high-contrast field of flat triangle facets rather than calm continuous grass.
- The single-colour ribbon path and plain entrance disk did not read as stone paving.
- Three low-sided cylinder/conical roof stacks looked like simple geometry; roof curvature, tile rhythm, eave depth, lattice doors and layered stone rails were not readable.
- Two repeated tree silhouettes, sparse ground cover and the plain traveler made the scene read as an engineering mock-up.
- The existing movement, camera, grouped construction and lifecycle contracts were sound; their math and ownership were not used as visual evidence.

## Reference and asset decision

The exact-commit research and license record from P22-A was reused without reloading whole repositories or installing a skill. Diorama Worlds (`be15bd8d6b4bc91beda65bd45ca832c1155c4220`, MIT) and Generate Low-Poly Model (`9eae28dd67b146e7a0471bad382b170f76b16935`, MIT) remained method-only references. Kenney City/Nature asset pages remained CC0 references only; no package was downloaded. No external code, model, texture, font, audio or AI-generated image entered the repository, and `THIRD_PARTY_NOTICES.md` is unchanged.

All R1 detail is original procedural Three.js geometry and locally generated `CanvasTexture` data. Texture canvases are owned by `ResourceBag` and disposed with the prototype.

## Two evidenced rework passes

### Pass 1 — complete art reconstruction

Changes:

- Rebuilt the three Temple roofs as 48-segment `LatheGeometry` surfaces from curved, flattening profiles with upturned eaves, dark undersides and eave bands. Each tier has 24 instanced tile ribs. Stable `roofLower/roofMiddle/roofUpper` groups and the construction contract remain unchanged.
- Added column bases/capitals, lattice doors, window frames, painted teal bands, simplified bracket arms, a clearer red hall band and a layered lotus/bead/neck/spire gold finial.
- Rebuilt the three stone terraces with 32-segment profiles, masonry texture, inter-tier stone lines, instanced balusters, split ring rails, platform divisions and broad front steps without expanding the safe walking footprint.
- Replaced the facet-coloured terrain with one shared-vertex indexed mesh, smooth normals, UVs and vertex colours. Added locally generated grass, paver, plaza stone, subdued roof/wood/stone canvas textures instead of a flat-colour ribbon.
- Added 18 broadleaf trees, 12 pines and 12 ornamental gold/rose/jade trees; 20 shrubs, 12 rocks, 4 stone lanterns, 34 flower clusters and 52 grass-tuft clusters. Repeated parts use shared geometry/material and instancing. Clusters remain outside the Temple clearance and visible path.
- Rebuilt the traveler as a rounded original Q-version character with layered coat, scarf, pockets/buttons, cap brim/crown, readable face/hair, rounded backpack with straps/pockets/rolled mat, cuffs, limbs and shoe soles. Named groups, origin and `applyGait` are retained.
- Retuned matte lighting to Hemisphere 1.46 / Directional 2.52 / ACES exposure 1.06, retaining one shadow light, a 2048 map and DPR ≤ 2.

Defect found in the first real screenshot: a repeated circular grass-dapple texture made the ground look spotted, and the added shadow casters reached 247 draw calls, above the existing ≤200 budget. These were corrected in pass 2.

### Pass 2 — visible polish within the existing budget

- Replaced the conspicuous repeating grass circles with low-contrast fine fibre variation and kept large-scale colour variation in vertex colours.
- Removed shadow casting from decorative small-object meshes that did not contribute readable grounding; kept it on major volumes. The final default render dropped to 187 draw calls without reducing the established ≤200 draw-call, ≤150k triangle, single-light, 2048-shadow or DPR limits.
- Kept the curved roofs, tile ribs, stone rails, paving, three vegetation silhouettes and rebuilt traveler; no further code pass was made after the second inspection.

## Evidence and actual visual self-check

The default/after run was captured at 22:58 CST on 2026-12-14 under the baseline camera conditions. `/tmp/p22a-r1-pass2/` keeps the original captures (its filenames retain the capture tool's `BEFORE-` prefix), and `/tmp/p22a-r1-baseline/` keeps the actual baseline.

Durable upload-ready files are under `/Users/zhl/Documents/ChatGPT/craftTravel/frames/p22a-r1-review/`:

- `contact-01.png` — 2,073,914 bytes; overview, Temple close, side; BEFORE/AFTER columns.
- `contact-02.png` — 2,073,641 bytes; back, traveler close, construction mid; BEFORE/AFTER columns.
- `AFTER-overview.png` (961,023), `AFTER-temple-close.png` (956,268), `AFTER-side.png` (917,105), `AFTER-back.png` (974,436), `AFTER-traveler-close.png` (942,507), `AFTER-construction-mid.png` (949,592).
- `AFTER-1024-overview.png` (631,577), `AFTER-DPR2-overview.png` (1,852,382), `AFTER-1440-character-detail.png` (918,737).
- Matching `BEFORE-*` originals, `manifest.json` and `inventory.json`.

The reviewer actually opened both contact sheets and the full-resolution character-detail frame. The inspection is Codex self-review, not independent user acceptance.

| Dimension | Observed result | Self-check |
| --- | --- | --- |
| Landmark silhouette | Three curved blue roofs, 24 radial ribs per tier, dark eave layers, red columns, lattice doors, three stone tiers/rails/steps and gold finial are discernible from default/close/side/back. | PASS pending user |
| Composition | Entrance plaza and paver path lead to the raised Temple; open lawn separates foreground, landmark and tree groups; continuous terrain fills the frame. | PASS pending user |
| Material and light | Grass, matte wood, stone paving, blue tiles and three foliage colour families read separately; warm sun with soft contact shadows; no visible blowout or glossy plastic in checked frames. | PASS pending user |
| Ground and vegetation | Stone slab pattern and plaza rings are readable; broadleaf/pine/ornamental silhouettes differ; flower/grass clusters gather around edges without blocking the main path. | PASS pending user |
| Traveler | Default view locates the traveler on the path; widened character-detail view shows rounded cap/face/coat, backpack and grounded feet. | PASS pending user |
| Multi-angle stability | Side/back remain complete; 1024 and DPR2 stay readable; construction mid-frame shows a real partial Temple stage; no exposed platform underside, flashing or obvious interpenetration in the checked frames. | PASS pending user |

Residual subjective limits: the prototype remains stylised low-poly, not a high-detail asset pipeline; the planted landscape is denser than the original but still intentionally open; there are no people other than the traveler, water feature, weather, post-processing or animated foliage. These are visible choices for user review, not concealed claims of realism.

## Resource budgets and performance

Final Chromium measurements at 1440×900 DPR1:

| State | Draw calls | Triangles | Geometries | Textures |
| --- | ---: | ---: | ---: | ---: |
| Default complete | 187 | 73,960 | 120 | 9 |
| Character-detail pitch | 178 | 72,828 | 120 | 9 |
| Mid-construction capture | 162 | 60,924 | 120 | 9 |
| Original P22-A default | 123 | 19,820 | 60 | 3 |

All states remain below the original ≤200 draw-call and ≤150,000 rendered-triangle budgets. One 2048 shadow map and DPR ≤ 2 remain unchanged. Unmount/remount reproduced 187 / 73,960 / 120 / 9 exactly in the dedicated lifecycle case.

Two final full-suite samples observed the local RAF for about 10.07s in headless Chromium/SwiftShader software WebGL at 1440×900 DPR1:

- Run 1: 114 frames, median 83.4ms, p95 100.0ms.
- Run 2: 115 frames, median 83.3ms, p95 100.1ms.

These are software-rendering observations only. They are not hardware FPS, painted-frame latency, GPU-memory or physical-device stability claims.

## Engineering verification

All final checks below were executed after freezing 213 source/test/config files in `/tmp/p22a-r1-source-freeze.sha256` (manifest SHA-256 `8e4106360b735b441a77ecce58f170f16d7ddb123ba6b7424881d3183d897701`); rechecks before, between and after both complete browser runs remained identical.

- `npm ci`: exit 0, 219 packages installed; existing ESLint deprecation warning.
- `node patches/papercraft/verify.mjs`: forward/reverse identical; six vendor files unchanged.
- `npm run typecheck`, `npm run lint`: exit 0.
- `npm run test`: **370/370**, 44 files (365 prior tests plus 5 new R1 pure cases).
- `npm run build`: exit 0. Production output matches `ac516fb`/`0064ef1`: 18 resources, 1,293,137 bytes, 390,863 bytes using per-resource Node default gzip, delta **0 / 0**. The original large-shared-chunk warning remains.
- `npm run test:e2e -- --list`: 68 tests / 17 files.
- Targeted sandbox specs: **9/9**, 1.9m, zero retries; default/back/detail budgets and texture/geometry remount lifecycle pass.
- Complete Chromium run 1: **68/68**, **18.0m**, zero retries. `/tmp/p22a-r1-full-1.log`, `/tmp/p22a-r1-full-1-results/`, `/tmp/p22a-r1-full-1-report/`.
- Complete Chromium run 2: **68/68**, **17.4m**, zero retries. `/tmp/p22a-r1-full-2.log`, `/tmp/p22a-r1-full-2-results/`, `/tmp/p22a-r1-full-2-report/`.
- Full and production-only `npm audit --json`: exit 0, zero findings.
- `git diff --check`: clean.

The original P22-A 8 unit / 7 E2E cases, formal product sources, dependencies, build/test configuration and protected paths have zero diff. The nested production build does not include `sandbox-preview.html`.

## Delivery and remaining boundary

P22-A R1 is a scoped change to six existing sandbox scene files, one new local texture helper, two new sandbox-only R1 tests and documentation/context. No external asset was adopted.

P22-B Runtime, P22-C Beijing migration, P22-D Guangzhou migration, P22-E UI unification, P22-F cutover/retirement and later landmark expansion are not started. `ISSUE-021` remains open: no SceneHost/Lease/suspension, Progress, Guide/hotspot or papercraft-copy mapping is implemented. Existing product issue and geography statuses are unchanged.

User visual acceptance is still required. Once the user views the live prototype or the contact sheets, P22-B planning may be considered only through a separately approved task.
