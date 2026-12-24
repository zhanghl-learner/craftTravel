# P23-A1 R2-B R1 · local paper architecture refinement

Status: **ENGINEERING CANDIDATE / PENDING INDEPENDENT VISUAL REVIEW**. The user approved direction A after R2-B scored **79/100** (material 17/25, craft 19/20, roof 17/20, door 10/15, stair 8/10, unity 8/10). This task refines only independent roof, door and stair coupons. It does not build a complete Temple or change the formal product.

## Baseline and frozen sources

Worktree `craftTravel-p23`, branch `codex/p23-paper-world`; starting clean HEAD and fetched origin both `3914b461f9b524094b451c9dde4d9d0e35d11383`. Fetched origin/main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd` and P22 `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. All 12 original/light Art Direction V2 reference files matched the frozen manifest. The existing V1, R1, R2-A, R2-B assets and V2 atlas are unmodified; V2 PNG SHA-256 remains `55afcf49af20340db45b929c6bdb2a4fe300376b3ab5d3ffe1268ce1c4172904`.

`tools/art/blender/p23/architecture_r1/build.py` (Blender 5.3.1, original procedural work, metres) derives an editable 63-mesh `architecture_r1.blend`, an 18-mesh export-only `architecture_r1.glb` and a separate 512² `paper_material_v2_1_512.png` under `src/p23/assets/architecture-r1/`. The source components stay separate; only static door ornaments and repeated roof/stair details are joined for export. The door tab and each roof sector retain semantic nodes. Source atlas is read-only, no external download or runtime request. Manifest records source/derived hashes and geometry facts.

- **Door:** the one continuous red sheet keeps all 12 actual apertures; four folded paper posts make three bays. Folded red cheeks, a sill, dark-green and gold laminated lintel/frieze and a shallow die-cut cornice give the top a paper architectural role. The 0.23 m tongue still passes through the 0.42 × 0.28 m real slot, folds 51.8° out of plane, and is gold rather than an exposed blue flag. The independent `craft` cutaway hides only decorative front cards in the viewer; assembled, separated and side views expose the actual joint. The rear of the aperture sheet is red, with visible ivory cut edges.
- **Stair:** the R2-B three tiers, four front treads, 70° fan and 12 separate laminated cards are unchanged. Horizontal faces stay ivory. V2.1 darkens only the warm cut-paper core; `light=neutralBaseline` retains the old overbright white setup and `light=neutralFixed` uses lower white light to expose layering without a dark drawn outline.
- **Roof:** the three adjacent 26° sectors and five-point R1 profile stay. The mountain rib increases from .037 to .058 m, tile lift from .052 to .074 m; paper thickness, seams and thin gold edge remain. This is still a 78° unsupported craft coupon, not a 360° roof.
- **Material:** V2.1 keeps the six V2 palette bands, metallic 0 and roughness .98. Deterministic low-frequency pulp, restrained row fibres and a warmer-grey core are derived into a new PNG. No normal map, glossy coating or postprocessing. Candidate UVs use bounded band interiors instead of the older `%1` mapping that could cross a seam on large arcs/high cornice faces. The inspector checks every UV lies within its intended band.

## Commands and actual checks

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python tools/art/blender/p23/architecture_r1/build.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python tools/art/blender/p23/architecture_r1/inspect.py
npm run dev -- --host 127.0.0.1 --port 4190 --strictPort
node tools/art/blender/p23/architecture_r1/browser-check.mjs
npm run typecheck
npm run lint
npm run build
git diff --check
```

The final GLB is **598,932 B**, SHA-256 `bc87e88aa0fa1fb847e6da055b9c695602f4dc749b81a51f15cce6aba96aeaf4`, **4,468 model triangles**, 18 export meshes, one embedded V2.1 atlas; atlas SHA-256 `b1b64a8c2cebc3e8568a589ba613207b251089d6302d250002e6536c0c401342`. Final editable `.blend` SHA is in the manifest; Blender serialized differing `.blend` bytes on repeats. Two consecutive final rebuilds had identical GLB and PNG SHA. Inspector passed 63 closed manifold source meshes, valid UV bands/material indices/finite glTF accessors, open window and slot rays, noncoplanar tab and 12 ivory-faced stair cards.

Typecheck, lint and production build passed. An independent `git archive` of baseline `3914b46` built in `/private/tmp/p23r1-baseline`; candidate build produced **18/18 byte-identical** production files (added/removed/changed: 0/0/0). Existing >500 kB chunk warning remains. No full Vitest/canonical E2E/Gate B was run.

Chromium headless **SwiftShader**, 1600×900/DPR1: 28 fixed screenshots with one canvas, zero page errors and external requests. Combined candidate **37 draws / 8,948 full-pass triangles** (R2-B: 27/8,148); door candidate **21/5,100**. Static export batching kept draw growth below the first unbatched candidate's 59. These are software-rendered local coupon numbers, not M4 Metal or complete-building P95. Lifecycle checks passed: candidate 10 mounts/disposals, candidate V2 and Plain two each, historical R2-B/R1 and Paper Lab V2/Plain/V1 two each, forced 404, immediate/late and repeated disposal. All observed loaded texture UUIDs disposed once; 11 observer disconnects including late case, one original-page RAF and zero retained listeners after candidate cycles. This is targeted ownership evidence, not proof of zero GPU/heap leaks.

## Browser review evidence

Open `/p23-architecture-preview.html`. `version=r1|r2b` selects history; omitted version selects candidate. `part=roof|door|stair`, `view=game|close|front|back|side|seam|tab|tabSide`, `material=v2|v21|plain`, `assembly=separated`, `craft`, and `light=neutralBaseline|neutralFixed` provide diagnostics. All material comparisons use the same candidate geometry, camera, lighting and exposure. Game camera: orthographic, position `(13,16,14)`, zoom `.94` (×1.38 for an isolated part), target at the part. Normal key `#fff1db` at `(-7,13,9)` intensity 3 and ambient `#e2e0d4` intensity 2; corrected neutral white key 1.55 / ambient 1.45; fixed baseline neutral white key 2.3 / ambient 2.4. Renderer is sRGB, default tone mapping, no exposure or postprocessing overrides.

Ignored local evidence `frames/p23a1-r2b-r1-review/` contains 28 original 1600×900 PNGs, five 1600×900 roof orbit frames, `browser-metrics.json`, `contact-architecture-refinement.jpg` (1260×780, 56,843 B) and `contact-craft-material-diagnostic.jpg` (1680×780, 96,853 B). Playwright wrote files outside the served tree, then copied them after Vite stopped. The contacts index unaltered browser renders; inspect `door-close.png` (204,700 B), `door-game.png` (107,852 B), `door-tab-side.png` (224,058 B), `roof-seam.png` (174,156 B), `stair-neutral-fixed.png` (84,497 B), and `material-v21.png` (204,700 B) for original detail. The five orbit frames show the same live coupon while the camera rotates; no page error was observed, but a five-frame check cannot rule out every motion artifact. Evidence belongs to the final candidate source; delivery commit is read from Git.

## Self-review and unresolved visual judgment

**Material:** V2.1 is more visible than the prior V2/Plain comparison at close range, while the game-scale difference is still restrained; reviewer should decide if it meets the natural-paper threshold. **Craft:** real holes, closed thin sheets and the noncoplanar tab remain, with verified UV band margins. **Roof:** rib and tile boundaries read a little more strongly, but the unsupported coupon and full-Temple silhouette remain untested. **Door:** three framed bays and a decorated cornice read more architectural than the red stencil, though the flat rear and repeated square apertures may still feel simplified. **Stair:** fixed neutral light reveals layers better than the retained overbright baseline, but the small game view remains pale. **Unity:** colours and matte finish now align across pieces, subject to independent scoring. No Codex score or ACCEPTED status is assigned; ChatGPT must decide the six-dimensional ≥85 visual gate and all hard criteria before any complete Temple or Gate B work.
