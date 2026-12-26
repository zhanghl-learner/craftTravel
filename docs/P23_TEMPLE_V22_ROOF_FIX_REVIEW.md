# P23 A2 R2 · Temple V2.2 roof visual repair

Task `CT-P23A1-A2-R2-ROOF-VISUAL-FIX-001`. Started clean on `codex/p23-paper-world` at `030dd0f34b1fef7b79d0cb513557326d797aa96d`, equal to fetched origin; `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. The independent V2.1 visual score was **83/100**, below the 85-point gate. The user approved option C: repair the white radial bars on the three roofs only. **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW**. No art score or Gate B acceptance is claimed.

## Reproduced cause and minimal change

The V2.1 roof has 324 closed folded tile cards. Each card's top uses the blue atlas band, its underside uses the ivory band, and its narrow cut edges use the warm-grey core band. The roof slope exposes parts of the large ivory undersides through the radial tile gaps. Evaluated Blender normals of those faces point downward; the decoded GLB gives the same geometry. This is a back-face material/UV assignment error, not insufficient tile clearance or an exposed narrow core edge.

Reproduction used the V2.1 game/close/neutral/Plain camera and lights with reversible diagnostic GLBs, including a single lower-roof sector and its neighbour. In the same 178,161-pixel roof mask, V2.1 had 11,763 pale pixels. Recoloring only cut edges blue left 11,638; recoloring only tile backs blue left 33; removing tiles left zero. Recoloring just adjacent lower sectors 30/31 removed 1,347 local pale pixels. Pair-isolation captures of structure, tiles and core, material role/normal checks, and source scripts are retained. These counts diagnose the defect; they are not an art score.

V2.2 changes only the **648 roof tile underside polygons** from ivory atlas band 0 to existing mineral-blue band 1, with the matching UV V offset. The 1,944 tile cut-edge polygons remain warm-grey paper core. No tile vertex, thickness, overlap, clearance, roof silhouette, roof transform, lighting, camera, atlas pixel, or renderer-quality setting changes. The fix was first checked on two adjacent sectors, then applied to all 36 sectors in each of three tiers. The generator opens the hashed frozen V2.1 `.blend` and emits a separate editable V2.2 `.blend`, GLB and manifest. V1/V2/V2.1 remain byte-identical. The first generator attempt rejected upper-roof backs because its normal-Z cutoff was too strict (`−0.8` versus actual approximately `−0.748`); changing the diagnostic cutoff to `−0.65` resolved it without changing geometry. Blender can print a traceback yet exit zero, so build logs were checked explicitly. The same-source GLB SHA matched on two completed builds; `.blend` serialization hashes differed, and byte determinism for `.blend` is not claimed.

## Geometry, freeze and budget evidence

`compare_frozen.py` compares every base, hall and finial source mesh (geometry, topology, transforms, roles, UVs and properties) and canonical decoded GLB triangles including positions, normals, UVs and material. All three frozen groups match V2.1. All three roof groups have identical decoded geometry/topology, with only the intended finish change. The frozen embedded atlas SHA is `b1b64a8c2cebc3e8568a589ba613207b251089d6302d250002e6536c0c401342`. All twelve original/light art reference SHA values matched their manifest. Old tracked assets and formal product files have no diff.

| Check | V2.2 observed | Limit |
| --- | ---: | ---: |
| GLB / model triangles | 3,603,488 B / 66,216 | ≤5 MiB / ≤100,000 |
| Shadow-inclusive frame | 13 draws / 132,444 triangles | ≤150 / ≤150,000 |
| Closed source meshes / export roots | 705 / six unique stable roots | six roots |
| Hall openings / connector slots | 44/44 clear / 4/4 | unchanged |
| Lower/middle/upper max actual seam | .922 / .727 / .551 mm | ≤2.5 mm |
| Lower/middle/upper minimum tile clearance | 6.419 / 6.436 / 6.576 mm | ≥2 mm |

The seam checker measures every adjacent pair including wrap on both evaluated source and decoded GLB; legal radial overlap stays 105 mm. Its existing 25 mm seam-shift negative case and new 30 mm tile-layer downshift negative case both fail as intended (the latter measures −23.581 mm clearance). Twelve ivory tier cards, four five-step stairs, two railing rings and the 44 openings are unchanged. Candidate GLB SHA is `039f8cc3d8a16207d4e8c4eddda6159a792f836d079dc8e130ed55788c9d1693`; delivered `.blend` hash is in its manifest.

## Runtime and build checks executed

Blender 5.3.1 build, inspector, frozen-group comparison, source/export seam check with negatives, and native Workbench render passed. Chromium SwiftShader captured 33 fixed real Three.js views (V2/V2.1/V2.2 game/close, V2.2 front/back/side, three roof details, neutral/Plain and auxiliary comparisons), eight equally spaced V2.2 orbit frames and a continuous WebM; captures reported one canvas, zero page errors and zero external requests. At the fixed game camera, diagnostic pale-pixel counts fell from V2.1 **11,763 to 33** (neutral 10,800 to 3; Plain 12,334 to 134). The eight paired orbit structure masks yielded 0–121 pale pixels each, without a large radial streak by this threshold. These pixel measurements supplement the raw images/video and do not replace independent visual review.

The browser lifecycle check passed 10 V2.2 mount/dispose cycles and two each for V2.1, V2, V1, Plain and whitebox, plus visible 404, immediate/late/double disposal, texture-UUID release exactly once, observer disconnect, zero active listeners and one expected host RAF. A first Chromium launch failed at the macOS process sandbox; the authorized local rerun passed. `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check` passed; the first build hit EPERM cleaning old `dist`, and its authorized rerun passed. The existing Vite large-chunk warning remains. An independent `git archive` of the starting SHA built under the same locked dependencies and yielded **18/18 SHA-identical formal `dist` files**. No new P23 preview is included in that output.

M4 ANGLE Metal (`ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)`), 1440×900 DPR2, ≥60 warm-up frames, independent 30-second rotations/zooms without screenshots: V2 **60.00 FPS / P95 16.8 ms**; V2.1 **59.99 FPS / P95 16.8 ms**; V2.2 **59.97 FPS / P50 16.7 / P95 16.7 ms**, 13 max draws and 132,444 max shadow-inclusive triangles. These are isolated single-building previews, not a whole-product performance claim.

## Review package and open gate

Ignored local evidence: `frames/p23a1-a2-r2-review/`. It contains raw 1600×900 PNGs, orbit video, native Blender PNG, diagnostic pair-isolation and material variants, JSON logs, baseline build comparison, reference hashes and `evidence-index.json` with SHA values and capture conditions. Two lightweight contact sheets for independent ChatGPT/user review are `contact-temple-v22-overview.jpg` and `contact-temple-v22-craft.jpg`; inspect the raw frames or video for fine edges and motion. The images are actual renders with labels, not retouched art. Capture output stayed outside Vite's served tree until the server stopped.

Independent art scoring ≥85/100 and confirmation that the roof bars are visually gone are still required. The pale hall/base and overall three-roof craft impression remain matters for that review despite their prior acceptance. Full Vitest/E2E/audits, Gate B, environment, terrain, animation, formal integration and P22-B4B/C were not run or started.
