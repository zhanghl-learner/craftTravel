# P22-A R2b landscape reconstruction review

Task: `CT-P22A-R2B-SANDBOX-LANDSCAPE-001`

Starting baseline: `0b54598258cc027406ff76df333e439ae4041567`

Branch: `codex/p22a-sandbox-prototype`

Delivery state: **COMPLETE pending ChatGPT engineering review and independent user visual acceptance**

This is an isolated, dev-only artistic sandbox. It is not a real Temple of Heaven map, GIS scene, formal Beijing replacement, release or P22-B Runtime.

## 1. Baseline, reference and scope

R2a received static engineering acceptance and an independent visual score of 79/100; the developer self-score was 87/100. The user accepted R2a conditionally so its remaining landmark/foliage issues could be corrected during R2b. That conditional closure is not an unconditional visual acceptance.

The supplied reference was verified at both paths:

- `/Users/zhl/Downloads/CT-P22-ART-REFERENCE-V1.png`
- `/Users/zhl/Downloads/CT-P22-ART-REFERENCE-V1 (2).png`
- 1671×941 RGB PNG, 2,231,057 bytes, SHA-256 `32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9`.

The image was opened and used only as direction: a single high-angle cozy stylized garden, Temple on the right-middle side, curved paths/stone ring, water/waterfall and bridge on the left, clustered trees and flowers, warm sunlight. It is not a texture, backdrop, historical evidence or real site plan.

The R1 and R2a previews, their files and all old tests were kept unchanged. R2b adds `sandbox-landscape-preview.html`, `src/sandbox/landscape/**`, derived assets under `src/sandbox/assets/landscape/`, one Blender derivation script, new unit/E2E tests and review documents. The default production build does not include the new entry.

## 2. Coordinate, elevation and traversal plan

All coordinates are artistic Three.js world X/Z with +Y up. The front of the Temple faces +Z. Values are sampled from the same deterministic grid used by the rendered triangles:

| Region | Authored location / elevation | Role and constraint |
| --- | --- | --- |
| Continuous terrain | 104×104 footprint, 88×88 cells, seed `20261214` | One indexed heightfield; rear peaks and playable land are one surface, not separate platforms. |
| Temple pad | centre `(5, -5)`, height `2.4`, plaza radius `11.7`, blend to `16.0` | Circular plaza around the landmark, flat under the asset. Collision radius `7.35`; no walking through the base. |
| Mounted Temple | origin `(5, 2.455, -5)` | Derived GLB ground origin; +Z front stairs align to the main path/plaza. |
| Traveler spawn | `(3.1, 27.5)`, main-path surface ≈`1.08` | Foreground-right route, always on the same surface sampler. |
| Main path | `(2.8,31) → (3.1,27.5) → (4.2,23.2) → (6.5,19.2) → (8.9,15.4) → (9.4,10.8) → (8.0,6.5) → (5.2,2.4)` | Curving warm stone route to plaza; control height `1.0 → 2.39`, half-width ≈`1.85–2.15`. |
| Branch to bridge | `(8.9,15.4) → (5.7,15.15) → (2.0,14.9) → (-2.3,14.8)` | Walkable branch from main path to east bridge head. |
| Bridge | center `(-5,14.8)`, length `5.4`, deck width `1.96`, bank `1.65`, crest `2.35` | Parabolic stone deck; `bridgeHeight(x)` is both mesh and walk function. Bridge surface wins over underlying water. |
| West bridge route | `(-7.7,14.8) → (-11.2,15.8) → (-14.4,18.4) → (-16.5,22.0)` | Walkable opposite-bank garden/lookout and return route. Walk clearance overlaps both bridge heads. |
| Upper waterfall / creek | Around `(-15.2,-20.2) → (-13.4,-11.45) → (-13.1,-8.9) → (-12.7,-3.7)` | High rock shelf and two cascading sheets descending into the pond. Ends taper to avoid a rectangular cut. |
| Pond / lower stream | Around `(-11.2,4.6) → (-10.8,8.5) → (-8.3,12.2) → (-5,14.8) → (-4.2,18.2) → (-7,22.2) → (-11,27)` | Continuous sculpted water ribbon; riverbed is lower than the water surface. Narrowed at the bridge. |
| Playable bounds | X `[-31,32]`, Z `[-19,32]`, traveler radius `0.42` | Boundary, water, cliffs, large tree/rock trunks, lanterns and Temple footprint reject movement. |

### Five visual zones

1. **Rear woodland/ridge:** continuous heights rise behind the playable land; pines and mixed broadleaf bands stage depth. Distant peaks are part of the single terrain heightfield.
2. **Waterfall and creek:** left-rear high rock shelf, two waterfall sheets, foam, turquoise creek and bank stones.
3. **Core landmark:** original refined Temple on a circular paver plaza, right-middle in the default frame.
4. **Water garden:** left foreground pond with rocks, clusters, lily pads and two original simplified lotus flowers; branch and bridge connect both banks.
5. **Entrance route:** foreground-right curved stone path, traveler, grasses/flowers/rocks and stone lanterns. The path bends to the plaza with a clear branch to the bridge.

`createLandscapeGrid`, `sampleLandscapeTerrain`, `landscapeSurfaceAt`, `bridgeHeight`, `waterAt`, `createLandscapePlan` and `stepLandscapeMovement` are the single authoritative definition used by geometry, clicks, keyboard, collision and unit tests. A malformed/truncated type gives finite safe values rather than silently selecting water or a second map.

## 3. Local asset correction and provenance

### Temple derivative

The original R2a `.blend` and GLB stay byte-identical. `tools/art/blender/build_landscape_assets.py` imports the R2a GLB and derives:

- `src/sandbox/assets/landscape/temple-of-heaven-landscape.glb`, 2,640,904 bytes.
- Hall and its drums are stretched **10%** from Z=`1.56`; upper eaves are lifted to the transformed drum seats; roof radii are tightened **4%**; roof Z scales are `1.04/1.06/1.07/1.04`.
- Base, stairs, rail posts and ground origin are not globally stretched.
- Bounds become Blender X `[-7.04,7.04]`, Y `[-7.065,7.04]`, Z `[0,10.612]`; size `14.08×14.105×10.612`.
- It still exports exactly **58,936 triangles** and real nodes `TempleAsset → base/hall/roofLower/roofMiddle/roofUpper/finial`. The six groups are transformed only for the 3.4s construction preview and settle back to exact zero offset/scale one.

Blender −Y front converts to Three +Z. The `.blend` step/rail origin remains at ground center. A future collision can use radius about `7.4`; R2b uses `7.35` with player clearance in `landscapeSurfaceAt`.

### Environment LOD derivatives and runtime color

The twelve R2a Quaternius CC0 GLBs are unchanged. The derivation script keeps each source's shared materials/maps in one self-contained GLB with `lod0`, `lod1` and `lod2` meshes:

| Runtime GLB | lod0 / lod1 / lod2 triangles | Bytes |
| --- | --- | ---: |
| `broadleaf-1.glb` | 6,265 / 2,130 / 626 | 1,446,596 |
| `broadleaf-2.glb` | 3,505 / 1,191 / 350 | 1,149,884 |
| `broadleaf-3.glb` | 10,104 / 3,435 / 1,010 | 2,103,436 |
| `pine-1.glb` | 3,947 / 1,341 / 421 | 1,120,564 |
| `flower-tree.glb` | 10,089 / 3,430 / 1,008 | 2,066,672 |
| `shrub-common.glb` | 900 / 306 / 90 | 153,152 |
| `shrub-flowering.glb` | 1,368 / 465 / 136 | 441,964 |
| `flower-3-group.glb` | 755 / 255 / 75 | 466,968 |
| `flower-4-group.glb` | 1,690 / 574 / 169 | 520,612 |
| `grass-tall.glb` | 326 / 110 / 32 | 62,000 |
| `rock-medium-1.glb` | 342 / 116 / 34 | 383,964 |
| `rock-medium-3.glb` | 522 / 177 / 52 | 395,544 |

The 13 R2b runtime GLBs requested by the page total **12,952,260 bytes (12.35 MiB)**, within the R2b 15 MiB runtime budget. Source maps remain at 512px or less and are embedded without external URIs. The historical R2a assets and `.blend` remain in Git as prior evidence (`11,944,868 bytes`) but are not requested by the R2b page. No new `.blend` duplicate is committed; the original editable source and deterministic derivation script reproduce the derived GLB.

Three.js material adaptation happens after real GLTFLoader parsing:

- GLTFLoader owns base-color sRGB and normal/roughness data color spaces; the code does not re-decode or double-gamma textures.
- Pink `TwistedTree_3` leaf material receives a warmer color multiplier and restrained emissive fill so the browser reads as soft bright pink under ACES, rather than dark wine-red.
- Lime/clear/woodland broadleaf, teal pine and neutral-warm rocks keep distinguishable matte families.
- The renderer uses `SRGBColorSpace`, ACES exposure `1.12`, a warm DirectionalLight and Hemisphere fill. No HDRI, bloom, GTAO, DOF or extra pass is enabled.

License/provenance remains the R2a official Quaternius Standard CC0 package (104,088,529 bytes, SHA-256 `298f6732b872e4cf7b30e6e7abf9641c7f6dc6b326df37ac089533ed7e3d58c9`), with `QUATERNIUS_LICENSE.txt` and `THIRD_PARTY_NOTICES.md`. No new download or third-party asset was added.

## 4. Runtime scene, instancing and ownership

`src/sandbox/landscape/assets.ts` loads each of the 13 local GLBs once using existing Three.js 0.187 `GLTFLoader`. Shared geometry/material/texture Sets are disposed once. `world.ts` extracts real `lod0/1/2` primitives and creates separate InstancedMeshes per asset, LOD and spatial band.

Default plan counts: **49 trees, 18 shrubs, 23 flowers, 26 grass clumps, 9 rocks and 6 stone lanterns**. At view size 36 the instances select `2 / 34 / 89` high/mid/far LODs; raw submitted foliage/rock geometry is about 87,500 triangles. LOD uses view-size thresholds with hysteresis, so zoom can step in/out without per-frame oscillation. Instancing reduces draw submissions but does not reduce raw triangle counts in the budget accounting.

Generated world resources include one indexed terrain mesh (15,488 triangles), textured curved path ribbons, a ring plaza, a closed arched bridge body/deck, 2 rail tubes per side, instanced posts, water/shallow ribbons, animated waterfall/foam, 8 lily pads, 2 lotuses, tree contact-shadow instances, six lanterns, Q-version traveler and the derived Temple. All procedural CanvasTextures, geometries and materials live in one `ResourceBag`; the GLB bundle has a separate Set-based one-time disposer.

There is one `WebGLRenderer`/canvas/RAF/ResizeObserver and one input listener set. Water ripple/cascade offsets, foam opacity, LOD, movement, gait, camera follow and the six-group build all use the same RAF. Hidden documents cancel it; disposal stops it and releases resources. Loading failure shows a visible alert; late loads after disposal are rejected/disposed and never insert a canvas.

## 5. Camera, light and actual visual review

Default single camera: orthographic, yaw `-24°`, pitch `41°`, view size `36`, target starts near the authored overview and follows the traveler at weight `0.04`. Drag rotates yaw and pitch `34–64°`; wheel changes view size `18–52`; reset restores `-24°/41°/36`. This is one high-angle camera, not a second/third-person camera.

Lighting: warm `#ffe1ad` DirectionalLight energy `2.75`, Hemisphere sky `#fff8df` / ground `#6e8e61` energy `1.9`, one 2048 PCF-soft shadow map, ACES exposure `1.12`, DPR cap `1.5`, light fog near/far `68/150`, no post pipeline.

Two visual revision cycles followed the first runnable real frame:

1. **Composition/material correction.** Multi-column terrain-conforming path geometry removed the terrain poke-through; bridge mesh Z and top winding were corrected so it actually crossed the stream and could be raycast; water normals became uniform to remove triangle seams; fog moved from 48–108 to 68–150; camera pitch/view/follow were recalibrated; hero/mid LODs were balanced; pink-tree runtime fill was brightened. This cut the earlier 207k-triangle draft below budget.
2. **Five-zone polish.** Added original lily pads/lotus, lowered default near foliage to far LOD with zoom hysteresis, added continuous rear height peaks/color transition in the same terrain grid, tapered both water endpoints and kept bridge clearances walkable. No third art expansion followed.

Actual pixels were opened and checked for overview, UI, front/side/back/close, bridge/traveler, returned main path, construction mid/complete, 1024 and DPR2. The scene now reads as a real stylized garden rather than an asset board. Remaining subjective limitations: rear foliage density is lower than the concept; distant hills are a soft low-poly field rather than dramatic mountain peaks; waterfall foam is deliberately simple; broadleaf geometry remains more textured than the smooth painted crown in the concept; no clouds/sky panorama. These are visible limitations, not hidden acceptance.

Suggested self-review, not user signoff:

| Dimension | Score | Reason |
| --- | ---: | --- |
| Overall game art | 21/25 | Coherent clean miniature palette and readable three-dimensional forms; background less lush than reference. |
| Composition / richness | 20/25 | Five zones, landmark prominence, clear winding route/bridge and clustered plants; upper rear scene still comparatively open. |
| Landmark | 14/15 | Taller red hall, visible painted drums, curved three-tier roof, gold finial and layered stone terraces read from multiple angles. |
| Terrain / water | 13/15 | Continuous sampled terrain, pond/creek/two cascades and real bridge; distant peaks and waterfall are stylized/simple. |
| Vegetation / unity | 8/10 | Multiple silhouettes/colors, brighter pink and natural clustering; some sparse background areas remain. |
| Light / material | 9/10 | Warm sun, matte separation and soft contact shadows; no expensive effect stack. |
| **Total** | **85/100** | Meets the suggested numeric threshold, but user/ChatGPT must inspect real pixels before acceptance. |

## 6. Performance and evidence

Host: Mac16,12 Apple M4, 24 GiB, macOS 15.6 arm64. All browser measurements below intentionally run Chromium 160.0.8195.19 with SwiftShader/ANGLE software WebGL; they do not establish the M4 hardware 60 FPS target.

The renderer retains `info.autoReset=true`; captured `renderer.info.render` includes actually rendered main + shadow passes (no extra composer/effect pass).

| Captured state (1440×900 DPR1 unless noted) | Draw calls | Rendered triangles incl. shadows | Geom. | Textures | Budget |
| --- | ---: | ---: | ---: | ---: | --- |
| Default | 152 | 186,678 | 118 | 33 | 250 / 200,000 PASS |
| Rotated side | 152 | 186,678 | 118 | 33 | PASS |
| Rotated back | 152 | 186,678 | 118 | 33 | PASS |
| Zoom near / LOD switch | 152 | 186,678 | 118 | 33 | PASS |
| Bridge + traveler | 152 | 186,678 | 118 | 33 | PASS |
| Water-bank keyboard stop | 152 | 186,678 | 118 | 33 | PASS |
| Construction mid | 139 | 175,302 | 118 | 33 | PASS |
| Construction complete | 152 | 186,678 | 118 | 33 | PASS |
| 1024×768 DPR1 | 152 | 186,678 | 118 | 33 | PASS |
| 1024×768 CSS / DPR2 hardware request | 152 | 186,678 | 118 | 33 | Effective DPR 1.5; backing 1536×1152 |

At view size 36 the plan selects `2 / 34 / 89` lod0/lod1/lod2 instances: 49 trees, 18 shrubs, 23 flowers, 26 grass clumps, 9 rocks and 6 lanterns = 131 instanced entries plus 6 lantern assemblies. Raw selected foliage/rock geometry sum is 87,544 triangles before terrain/temple/water/path/bridge/traveler and before the actual shadow pass. Actual `renderer.info` values above are the budget authority.

Fresh browser contexts fully loaded the 13 local GLBs in **2,483–2,565 ms** under software Chromium during the final full suite (warm-local/file-cache/server conditions; not a network/CDN or cold-device guarantee). A 10-second static RAF observation recorded 54 intervals, median **183.4 ms**, p95 **200.0 ms** (~5.4 software fps). This is SwiftShader CPU rendering, not Apple M4 hardware FPS. Sustained 30-second hardware walking, hardware FPS, GPU memory/heap and OS-level profiling remain unverified for R2c/manual hardware validation.

Review assets are ignored under `/Users/zhl/Documents/ChatGPT/craftTravel/frames/p22a-r2b-review/`:

- `contact-overview.png` — concept, R1 old, R2a asset benchmark and current R2b real Three.js, plus UI/close/bridge.
- `contact-assets-fix.png` — same-camera/light Blender Temple A/B; pink-tree Three.js adaptation context is explicitly labelled as not a same-camera comparison.
- `contact-exploration.png` — default, rotated side/back, near, construction mid/complete, returned path, 1024 and DPR2.
- `reference.png`, `blender/{temple,flower}-ab-{old,new}.png`, and `browser/*.png` originals.
- `review-manifest.json` records every image's absolute path, size, SHA-256, dimensions, camera/seed/renderer and delivery commit.

## 7. Automated verification

All commands below ran on the final freeze manifest `/tmp/p22a-r2b-source-freeze.sha256`: 266 entries, manifest SHA-256 `0ed8c06f830ca8b0f9f4572ac857a32174d4eddb73e8beb3c46de0e1260600d7`. `shasum -a 256 -c` matched before, between and after both complete browser runs. Docs/context changed afterward only.

- `npm ci`: exit 0, 219 packages; existing ESLint deprecation warning, install reports zero vulnerabilities.
- `node patches/papercraft/verify.mjs`: forward/reverse identical; six vendor files unchanged.
- `npm run typecheck`, `npm run lint`: exit 0.
- `npm run test`: **382/382 across 46 files** (374 previous unchanged + 8 new R2b pure tests).
- `npm run build`: exit 0. Production build remains byte-identical to `0b54598` / main baseline: **18 resources, 1,293,137 bytes, 390,863 bytes per-resource Node default gzip; count/byte/gzip delta 0 / 0 / 0**. Existing shared-chunk warning remains. No R2b entry or asset enters production.
- `npm run test:e2e -- --list`: **77 tests / 19 files** (72 previous unchanged + 5 new R2b cases).
- Final targeted R2b browser spec: **5/5**, **3.4m**, zero retries; `/tmp/p22a-r2b-targeted-final.log`. It includes the 2.2m real route crossing the bridge to the west bank and returning.
- Full Chromium run 1: **77/77**, **22.3m**, zero retries; `/tmp/p22a-r2b-full-1.log`, results/report under `/tmp/p22a-r2b-full-1-{results,report}/`.
- Full Chromium run 2: **77/77**, **22.6m**, zero retries; `/tmp/p22a-r2b-full-2.log`, results/report under `/tmp/p22a-r2b-full-2-{results,report}/`.
- Full and production-only `npm audit --json`: exit 0, zero findings at every severity.
- `git diff --check`, protected paths, dependencies/configs, R1/R2a entries/assets/tests: zero diff.

The new browser cases prove real local GLTFLoader content, one canvas/RAF/observer, no external runtime requests or storage writes, six actual Temple groups, default/rotation/near/1024/DPR2 budgets, actual mouse+keyboard movement, water-click rejection, walkable bridge height and continuous return, keyboard bank stop at `blocked=water`, real-time construction mid/complete exact settle, repeated unmount/remount resource counts, visible missing-GLB alert and late-load no-ghost cleanup. No old threshold, test, worker, retry or runner config was changed. The new path test has its own bounded 180s timeout to account for software rendering; it does not alter Vite/Playwright global timeout.

## 8. Manual acceptance and next gate

```bash
npm run dev -- --host 127.0.0.1 --port 4186 --strictPort
# open http://127.0.0.1:4186/sandbox-landscape-preview.html
```

Manual steps:

1. Open the normal UI and verify the loading status disappears, one canvas renders, and the title/controls do not hide the main building.
2. Reset to default and compare the clean 1600×900 frame with the reference: landmark prominence, three eaves/painted bands, pond/waterfall/bridge, trees and path.
3. Drag to the side/back and zoom near; inspect water endpoints, bridge, tree grounding and no floating/obvious z-fighting.
4. Walk the main path to the plaza, then the branch and bridge to the west bank and back using real clicks; try clicking water and walking into the bank; confirm blocked feedback and grounded feet.
5. Preview construction and inspect real intermediate/final frames.
6. Review `contact-overview.png`, `contact-assets-fix.png` and `contact-exploration.png` before determining acceptance.

Do not start R2c or P22-B automatically. User visual acceptance of these real Three.js frames is the next decision.
