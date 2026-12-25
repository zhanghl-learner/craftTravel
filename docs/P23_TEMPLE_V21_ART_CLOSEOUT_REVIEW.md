# P23 A2 R1 · Temple V2.1 art closeout review

Task `CT-P23A1-A2-R1-TEMPLE-ART-CLOSEOUT-001`, branch `codex/p23-paper-world`, starting clean/equal to origin at `06a5dabf8a115b5a1f186fa73f3ee6df1aa2a5bb` on 2026-12-25. The user confirmed option B after the independent V2 art score **81/100** (22/25 proportions, 15/20 material, 16/20 roof, 12/15 hall, 8/10 base, 8/10 game/close consistency). This delivers only an independent Temple V2.1 static visual candidate. Status: **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW**. No new art score or final acceptance is claimed. Gate B, terrain/environment, animation, formal app integration and P22-B4B remain locked.

## Changed visual structure

- **Hall:** Retained the 24-bay circular building but aligned four main doorway bays to the four stair axes. Eight secondary bays have a single tall window; twelve wall bays have paired smaller windows. Four large door openings retain two folded red cardstock leaves each, with teal paper lintel and gold cut strip. Primary doorway posts use wider three-face folds. The 136 equally weighted V2 openings become **44 differentiated through openings** (12 main including upper transoms, 8 secondary, 24 paired wall). Every final opening was ray-tested through the assembled hall. Four existing real tab/slot assemblies remain. These are sheet panels and folded cards, not solid columns or texture-only fake apertures.
- **Base:** Kept the three ivory tiers, 12 annular laminated source cards, four five-step approaches and two die-cut railing rings. Added six narrow exposed core strips; raised rail paper height from .54 to .60 m and thickness from .028 to .045 m. The top card remains ivory. No dark V1 base material returns.
- **Roof:** Kept exactly three blue tiers, 36 structural sectors each, the same radii/heights, connecting clerestories, gold eaves and finial. Increased the structural mountain fold, then replaced the visually noisy split-card prototype with three continuous folded tile cards per sector. Actual radial tile overlap is 105 mm. Each tile is 10 mm cardstock, positioned close to its structural roof and separated from the next overlapping layer by at least 6.4 mm in the final evaluated/exported geometry. The first split-card prototype looked too jagged at game scale and was replaced before final evidence; an intermediate 14 mm tile / 8 mm offset also failed the new intersection check and was corrected. The frozen V2.1 **material** atlas and matte metallic 0 / roughness .98 rule remain unchanged; the building candidate is named Temple V2.1 independently of that atlas name.

The source in `src/p23/assets/temple-v2-1/` is a separate editable `.blend`, optimized GLB and manifest; generator/inspectors are in `tools/art/blender/p23/temple_v2_1/`. All 705 source paper meshes remain editable and closed. The export joins only within each of the six unchanged semantic roots (`base`, `hall`, `roofLower`, `roofMiddle`, `roofUpper`, `finial`) and stores the source component IDs in root-local export extras. Blender Z-up/front −Y, glTF Y-up/front +Z, metre units, base-centred origin, group transforms and future pivots remain stable. The dev-only `p23-temple-v2-1-preview.html` is independent of the historical V1/V2 viewers and uses the same camera, board, lights, background, exposure and DPR as its V2 comparison mode.

## Real mesh seam and overlap measurement

The historical V2 inspector's reported 1.84/1.45/1.10 mm roof gaps came from radius/angle design inputs, despite the prior review calling them measured. The new `seams.py` takes actual evaluated Blender mesh edges and independently round-trips the exported GLB into Blender to read its decoded vertices and world transforms. It checks **all 36 adjacent sector pairs per tier including pair 35→0**, ten paired top/core vertices per pair, adjacent edge angles, and every two tile overlaps per sector. Source/export positions matched with zero observed nearest-vertex residual. The predeclared hard limits are gap ≤2.5 mm (under 7% of the 36 mm structural sheet), edge angle ≤.05°, export vertex residual <.1 mm, tile overlap 70–140 mm and candidate layer clearance ≥2 mm. Limits were not relaxed after results.

| Tier | V2 actual max/p95 seam | V2 tile clearance | V2.1 actual max/p95 seam | V2.1 tile clearance |
| --- | ---: | ---: | ---: | ---: |
| Lower | .922 / .922 mm | −14.581 mm | .922 / .922 mm | +6.419 mm |
| Middle | .727 / .727 mm | −14.564 mm | .727 / .727 mm | +6.436 mm |
| Upper | .551 / .551 mm | −14.423 mm | .551 / .551 mm | +6.576 mm |

The old V2 negative tile clearance shows actual coplanar/interpenetrating radial tile layers; it is retained as a diagnostic baseline, not labelled a pass. V2.1 resolves it. Both versions' structural sector seams stay within the gap limit, with .012° positive angular separation. An in-memory 25 mm shifted endpoint produced a 25.908 mm measured gap and failed the same 2.5 mm threshold, proving the check can detect a defect. See `v2-actual-seams.json` and `v21-actual-seams.json` in the ignored evidence folder. Distinct legal radial tile overlap and illegal layer penetration are reported separately.

## Asset, budget and runtime results

| Metric | Historical V2 | Candidate V2.1 | Constraint |
| --- | ---: | ---: | ---: |
| GLB bytes | 3,284,248 | **3,603,488** | ≤5 MiB |
| Model triangles | 60,296 | **66,216** | ≤100,000 |
| Warm frame draws | 13 | **13** | ≤150 |
| Warm frame triangles, including shadow/board | 120,604 | **132,444** | ≤150,000 |
| Export meshes/materials/embedded atlas | 6 / 1 / 1 | **6 / 1 / 1** | six roots; 512² frozen atlas |
| Assembled openings | 136 | **44/44 rays clear** | all designed openings |
| Slots | 4 | **4/4 open; tabs noncoplanar/cross slot** | preserve four |

V2.1 GLB SHA-256 `9daa16f4ee4a5be7eafc9beee8bfb53264378833172f9b067638ed81f2d59f22`. Two consecutive same-source GLB builds gave this exact hash. Blender `.blend` serialization differed between builds (`8a88df60…` and final `6fc552b4…`); the delivered hash is in the manifest, and byte determinism is **not** claimed for `.blend`. The whitebox GLB is 1,672,204 B / SHA `c6958f21dbf7915031deba39632121c7165775cead7f258a82c7e8adf98ae1af`. The frozen atlas SHA is `b1b64a8c2cebc3e8568a589ba613207b251089d6302d250002e6536c0c401342`. All twelve frozen original/light art reference hashes matched their manifest; historical V1/V2/atlas hashes and tracked files stayed unchanged.

M4 ANGLE Metal, 1440×900 CSS px, DPR2, headless Chromium, after load and **at least 60 warm-up frames**, separate 30-second continuous rotation/zoom runs without screenshots: V2 **59.97 FPS** (1,800 sampled frames), P50/P95/P99 **16.7/16.7/16.8 ms**, 13 draws/120,604 triangles; V2.1 **59.99 FPS** (1,801 sampled frames), P50/P95/P99 **16.7/16.7/16.8 ms**, 13 draws/132,444 triangles. Actual renderer string for both: `ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)`. The earlier run without an explicit 60-frame warm-up is also retained as `metal-before-explicit-warmup.json`; its values were similar but are not used for the final result. These are single-building preview measurements, not full-scene performance guarantees. SwiftShader was used only for visual/function capture.

## Executed checks and evidence

| Check | Observed result |
| --- | --- |
| Blender 5.3.1 build/inspector | PASS: six roots, 705 closed source meshes, finite bounds, positive faces/normals, valid UV/material index, one embedded image/no external URI, 44 rays and four slots |
| Actual source and round-tripped GLB seams/overlap + negative case | PASS for V2.1; V2 tile penetration documented above |
| Chromium fixed-camera capture | PASS: 24 actual Three.js V2/V2.1/whitebox/detail/neutral/Plain views, one canvas, zero page errors/external requests |
| Viewer ownership | PASS: V2.1 10 mount/dispose cycles; Plain, V2, V1 and whitebox two cycles each; 404 visible; late/double dispose; every loaded texture UUID released once; 11 observer disconnects, zero remaining listeners, one expected host RAF |
| Native Blender evidence | PASS: `blender-native-v21.png` rendered from delivered editable source |
| M4 Metal | PASS: both clean independent 30-second samples above, candidate P95 ≤20 ms |
| `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check` | PASS; existing Vite large-chunk warning retained |
| Independent `git archive 06a5dab` baseline vs candidate production build | PASS: 18/18 official `dist` files SHA-256 identical; no P23 entry or asset in product bundle |
| Full Gate B Vitest/E2E/audits | **NOT RUN**, outside this task |

Evidence is ignored locally at `frames/p23a1-a2-r1-review/`. `contact-temple-v21-overview.jpg` pairs V2/V2.1 game and close views with candidate front/back; `contact-temple-v21-craft.jpg` shows hall, base, roof and neutral/Plain. Both are 1440 px wide and under 200 KiB. Raw 1600×900 PNGs, eight equal-angle orbit PNGs, continuous WebM, native Blender PNG, `evidence-index.json` (query/asset SHA/camera source per screenshot), browser/ownership/Metal JSON and production hash comparison remain beside them. Capture output was kept outside Vite's served tree and copied only after Vite stopped. These are rendered images, not concept art.

Visual acceptance is still independent. The dense repeated roof rhythm, regular circular bay grid and pale railing/core at distant game size may still need judgment against the art references. No score is inferred from engineering checks. Ask the user to upload the **overview** and **craft** contacts for the next independent six-dimension review; do not start Gate B automatically.
