# P23-A1 R2-B · paper-first landmark coupons

Status: **ENGINEERING CANDIDATE / PENDING INDEPENDENT VISUAL REVIEW**. The user conditionally accepted R2-A at **84/100** (fold 18, layer 19, cutout 18, insert 14, material 15; each /20). This task transfers those paper operations to three independent architectural coupons. It does not build a complete Temple or enter the product.

## Source and scope

Starting baseline `1c675cc0ac174fd6015ae45ffed7539299db59ea`, clean and equal to fetched `origin/codex/p23-paper-world`. Original Art Direction V2 reference light/original hash pairs (six) matched its manifest. Blender **5.3.1** script `tools/art/blender/p23/landmark_coupons/build.py` uses the frozen 512² Paper Material V2 PNG (`55afcf49af20340db45b929c6bdb2a4fe300376b3ab5d3ffe1268ce1c4172904`), metres, original procedural geometry, no downloaded assets. It writes the editable 35-mesh `.blend`, a 13-mesh export `.glb`, and `manifest.json` under `src/p23/assets/landmark-coupons/`. The GLB is **426,060 B**, SHA-256 `cde5bc29c0e7d16b3a48775fc2cbc29e0a10866bfdd720131c76d7dac6084da4`; 4,068 model triangles, one embedded frozen atlas, one shared metallic-0/roughness-.98 material. The final `.blend` hash is in the manifest. Two rebuilds produced identical GLB bytes; `.blend` serialization hashes varied. Export-only grouping keeps the roof sectors and door tab as separate nodes for possible future animation.

- Roof: three adjacent 26° radial paper sectors retain the R1 five-point profile, with a mountain crease, separate cut edges, six thin overlapping tile layers and three thin gold edge strips per sector. The 78° coupon is intentionally incomplete.
- Door: one red sheet has 12 open apertures and a genuine open slot. Thin folded columns and a teal fascia frame it. A separate 0.23 m tongue passes through a 0.42 × 0.28 m slot and folds **51.8°** out of plane; assembled and separated static arrangements are visible in the viewer. This is a construction proof, not an animated joint.
- Stair: the R1 three-tier, four-tread/70° footprint is retained. Four laminated ivory cards per tier show real gaps and cut sides. Railings are thin open cut cards. The top horizontal faces remain ivory, including neutral light.

All geometry uses thin cardstock faces/backs and closed cut edges, with UV bands selecting the frozen R2-A palette. There is no normal map or new texture variant. The Blender inspector verifies 35 editable closed manifold meshes, positive face areas, finite glTF accessors/UVs/material indices, open aperture and slot ray paths, noncoplanar tab and ivory horizontal podium. The roof is a supported-free coupon for craft review, so its floating shadow is expected in this isolated viewer.

## Reproduce and inspect

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python tools/art/blender/p23/landmark_coupons/build.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python tools/art/blender/p23/landmark_coupons/inspect.py
npm run dev -- --host 127.0.0.1 --port 4190 --strictPort
node tools/art/blender/p23/landmark_coupons/browser-check.mjs
```

Open `/p23-landmark-coupons-preview.html`. Query options: `part=roof|door|stair`, `view=game|close|front|back|side|seam|tab|tabSide`, `compare=r1`, `assembly=separated`, `material=plain`, `neutral`, and `clean`. Fixed `game` camera position is (13,16,14) aimed at each part target; the orthographic camera spans 16 units vertically before zoom .94 (×1.38 for a selected part). The same camera, key `#fff1db` at (-7,13,9), ambient `#e2e0d4`, exposure/default tone and background apply to R1/R2-B/plain. `neutral` uses white light without shadows. The tab views are inspection closeups, not game-scale evidence. The one renderer/camera/RAF/ResizeObserver and scene/model resources are owned by each mount.

## Measured verification

- Blender build and inspector passed; GLB hash was stable across two rebuilds. Existing V1/R1/R2-A assets and frozen atlas were not edited.
- `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check` passed. A first sandboxed build hit EPERM deleting `dist`; the authorized local rerun passed. Production `dist` contains **18/18 files byte-identical** to the frozen R2-A baseline, no P23 coupon entry or model. The existing >500 kB chunk warning remains.
- Chromium headless SwiftShader, 1600 × 900, DPR1: 26 recorded comparison/diagnostic views including three tab closeups, one canvas and no page errors or remote requests. Combined view measured **27 draws / 8,148 triangles including shadow**; model **4,068 triangles**. Roof **11/564**, door **11/4,300**, stair **7/3,308** draws/pass triangles. This is below the local 1 MiB / 10k model triangles / 30k pass triangles / 60 draws targets. No M4 Metal or complete-building performance claim.
- Resource regression: pre-fix R2-A plain lost the original map reference and R2-A V1 reused a CanvasTexture across materials, producing two dispose calls for one UUID. The minimal `src/p23/paperLab/preview.ts` fix records original/replacement textures and releases a deduplicated set. After fix: new V2 10 cycles, new plain/R1 and old Lab V2/plain/V1 two cycles each; all loaded texture UUIDs disposed exactly once, final original-page canvas count one, zero page errors/remote requests. New viewer also passed GLB 404, immediate late-load disposal and repeated disposal. In 10 new cycles the instrumented observer disconnected 11 times (including late case), no mounted listeners remained, and only the original page RAF was pending. These are targeted ownership observations, not a GPU/heap leak proof.

The ignored `frames/p23a1-r2b-review/` directory contains 26 original 1600 × 900 PNGs and `browser-metrics.json` for all 26 views. Playwright wrote evidence to `/private/tmp` while Vite served, then the files were copied to `frames/` after the server stopped. `contact-landmark-coupons.jpg` compares R1/R2 roof, door and stair plus game scale; `contact-craft-diagnostic.jpg` indexes seam/side/back, assembled/separated tab, plain and neutral views. Contacts are navigation aids; raw PNGs are unretouched browser renders. `door-tab-side.png` demonstrates the out-of-plane fold; `roof-seam.png` and `door-back.png` expose edges and openings. Screenshot evidence corresponds to this final R2-B source candidate.

## Independent review and open risks

ChatGPT should score the six R1 dimensions from the actual images, especially whether the three roof sectors read distinctly at game scale, the door reads as Chinese paper architecture rather than a stencil, the tab/slot assembly reads as real folded paper, and the ivory stair remains legible under neutral light. The V2/plain distinction is subtle at game scale, and the light stair can lose contrast. Geometry and automated checks do not settle those art judgments. Status remains **PENDING_REVIEW**; full Temple A2, Gate B and other gates remain unstarted.

### Evidence inventory

All filenames below are relative to ignored `frames/p23a1-r2b-review/`. Every PNG is 1600×900, DPR1; byte counts are the original screenshot files. All 26 are in `browser-metrics.json`, captured at the final camera presets with a ready-state check. The contact sheets are unretouched screenshot composites, 1440×900 and 1920×900 respectively. Evidence is local to the R2-B delivery source commit; its exact SHA is recorded by Git after commit, not hard-coded in this review.

```text
all-close.png           254855   all-game.png             132873
roof-back.png            40639   roof-close.png           145851
roof-front.png           97808   roof-game.png             85361
roof-r1-close.png       134680   roof-r1-game.png          79097
roof-seam.png           170439   roof-side.png             91460
door-back.png            89845   door-close.png           174633
door-front.png          145324   door-game.png             92209
door-plain.png          168350   door-r1-close.png        148190
door-separated.png      177233   door-side.png             66731
stair-close.png         138355   stair-game.png            81128
stair-neutral.png        54959   stair-r1-close.png       135577
stair-side.png           90016   door-tab-assembled.png   335425
door-tab-separated.png  340951   door-tab-side.png         88150
contact-landmark-coupons.jpg 61468
contact-craft-diagnostic.jpg 90603
```
