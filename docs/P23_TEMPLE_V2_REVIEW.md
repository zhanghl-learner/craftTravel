# P23 A2 · Paper Temple V2 review package

Task `CT-P23A1-A2-PAPER-TEMPLE-V2-001`. Starting branch `codex/p23-paper-world` at `abff8b262408e420007bc068dec46e37fffa9292`. User independently scored R2-B R1 **86/100**, above the 85-point gate, and authorized only A2.1–A2.3. This package is **ENGINEERING COMPLETE / PENDING INDEPENDENT VISUAL REVIEW**. Gate B, animation, terrain, environment, product integration and P22 remain locked.

## Sources, proportions, and boundaries

The twelve frozen Art Direction V2 original/light reference images matched their manifest hashes. `A-LANDMARK` governs silhouette, `V4-DETAIL` the craft finish and `V4-GAME` game-scale readability. The frozen V2.1 512² paper atlas SHA-256 is `b1b64a8c2cebc3e8568a589ba613207b251089d6302d250002e6536c0c401342`; V1 and prior R1 assets/scripts/viewers remain untouched. This is a newly built, static and independent landmark, not a formal app entry.

The whitebox was reviewed in game/front/side/back fixed views before the paper finish. The first internal whitebox exposed missing tier connector drums; both whitebox and final geometry now include them. The final structural pass added two pierced paper railing rings with cardinal stair gaps. The full silhouette has exactly three separated blue eaves, a circular red hall, gold finial and three annular ivory podium tiers. Same-camera V1 and V2 images are in the evidence folder.

| Element | Diameter / span | Y extent in glTF metres | Blender pivot (x,y,z) |
| --- | ---: | ---: | --- |
| Base | 12.09 m | 0.04–1.07 | 0,0,0 |
| Hall | 7.14 m | 0.82–3.52 | 0,0,0.80 |
| Lower roof | 8.90 m | 3.14–4.15 | 0,0,3.20 |
| Middle roof | 7.06 m | 3.90–5.75 | 0,0,4.85 |
| Upper roof | 5.36 m | 5.58–7.39 | 0,0,6.36 |
| Finial | 0.96 m | 7.26–8.17 | 0,0,7.32 |

Blender source is Z-up/front −Y, metre scale, origin at base centre; glTF is Y-up/front +Z. Six unique stable semantic roots are `base`, `hall`, `roofLower`, `roofMiddle`, `roofUpper`, `finial`. The `.blend` retains 683 individually editable closed paper meshes. Export-only joining occurs within each semantic root; the GLB has six meshes, one per root. Current mesh transforms are identity; the manifest records future hinge pivots but does not implement motion.

## Craft and asset checks

Three roofs use 36 five-point, noncoplanarly folded sectors each, layered tile strips, warm paper cores and restrained gold collars. Maximum measured outer seam gap is 1.84/1.45/1.10 mm for lower/middle/upper. The hall has 24 differentiated bays, folded columns, teal/gold beam, **136 assembled through-window rays individually checked**, and four open horizontal paper slots crossed by folded noncoplanar tabs. The base has 12 ivory laminated annular cards, four 5-step cardinal approaches, pierced railing cards and exposed paper edges. The finial uses independent matte gold paper cards. Inspector checks finite group bounds, positive face areas, source manifold edges, normals, UV bands/material index, paper thickness, roof closure, holes and tabs, and no external GLB URI. The frozen atlas is embedded once; PBR metallic 0 / roughness .98. Neutral light uses shadow-free diagnostic lighting; warm view retains the normal shadow pass.

Final editable source: `src/p23/assets/temple-v2/temple_v2.blend`; whitebox source and both GLBs/manifests sit beside it. Final GLB **3,284,248 B** / SHA-256 `f1dcc6232cabe7fcd6f9df49ad954294db71c16f7df3d24c0abb77e14388fb06`, **60,296 model triangles**, one material and one embedded 512² atlas. Two consecutive builds per phase yielded identical whitebox GLB SHA `453918abf4d8f9c0d28373d4c8b34cfdf4d66f6bb80562152154de3e3ced5a10` and identical final GLB SHA. Delivered `.blend` hashes are in their manifests; Blender serialization is not claimed byte-deterministic. No generated PNG is part of the asset rebuild, so no PNG rebuild determinism is claimed.

Verified original full-building suggestions: GLB ≤5 MiB, model ≤100k triangles, shadow-inclusive frame ≤150k triangles, ≤150 draw calls, texture ≤2048, DPR≤2. The final warm frame at 1600×900/DPR1 uses **13 draws / 120,604 triangles** including shadow and board (renderer.info). V1 same-camera uses 141 draws / 36,988 triangles, 18,488 model triangles and 938,796 B. V2 retains denser physical craft while staying within the original suggested budgets. `renderer.info` is read after a complete rendered frame; the viewer does not call `renderer.info.reset()` manually.

## Executed verification

| Check | Observed result |
| --- | --- |
| Blender 5.3.1 build twice/phase and inspector | PASS: hashes repeat; 683 closed source meshes, six GLB roots, 136/136 window rays, 4/4 slots, 36 sectors per roof |
| `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check` | PASS; pre-existing large shared chunk warning retained. First sandbox build hit EPERM deleting old `dist`; authorized rerun passed. |
| Independent `git archive` starting baseline production build | PASS: candidate and baseline have **18/18 identical file SHA-256**, no P23 entry/assets |
| Chromium SwiftShader browser capture | PASS: final 19 fixed views plus final whitebox 5, one canvas, no page errors or external requests |
| New viewer lifecycle | PASS: V2 10 cycles; Plain, whitebox and V1 2 cycles each; 404 visible; immediate late/double dispose; texture UUID once; see `browser-check.json` |
| M4 ANGLE Metal, 1440×900 DPR2, 30 s rotation/zoom | V1 59.98 FPS, P50/P95/P99 16.7/16.7/16.8 ms, 141 draws/36,988 triangles. V2 clean second run 59.99 FPS, 16.7/16.7/16.8 ms, 13 draws/120,604 triangles. The first V2 run captured screenshots during sampling and read 57.69 FPS; retained as `metal-first-metrics.json`, not hidden. |
| Blender native Workbench render | PASS: `blender-native-v2.png` generated from the delivered editable `.blend` |
| Full Gate B Vitest/E2E/audits | NOT RUN; outside this authorized static visual gate |

The dev-only `p23-temple-v2-preview.html` offers V1/whitebox/V2, seven fixed views, group isolation, orbit/zoom and warm/neutral/V2.1/Plain comparison. It owns one canvas/renderer/RAF/ResizeObserver, releases shared geometry/material/texture by identity, handles late loads and visible 404, and issues no runtime external requests.

## Visual evidence and open judgment

Ignored local folder `frames/p23a1-a2-review/` contains original 1600×900 browser PNGs, native Blender PNG, 8 equal-angle orbit PNGs, continuous local WebM, JSON metrics and two light contacts. Review `contact-temple-v2-overview.jpg` (V1/V2 game, close, front, back, side) and `contact-temple-v2-craft.jpg` (roof, hall, base, neutral, plain, groups), then raw frames for seams, joins, rear and game-scale paper readability. Contacts are 1440 px wide and under 200 KiB each. The screenshots are real renders, not concept references. Internal self-assessment: recognisable and structurally complete, with risk that the pale base rail/core and regular bay pattern feel too fine at distant game scale. No independent score or acceptance is claimed. The six-dimension 85/100 art gate and blocking visual criteria remain for ChatGPT/user review.
