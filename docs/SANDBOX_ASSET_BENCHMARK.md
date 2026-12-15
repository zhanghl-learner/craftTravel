# P22-A R2a stylized sandbox asset benchmark

Task: `CT-P22A-R2A-ASSET-BENCHMARK-001`

Starting baseline: `672f3c4addd77e08c182a4ef94fd8b5a49e6d605` on `codex/p22a-sandbox-prototype`

Stable main at start: `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`

Delivery state: **COMPLETE pending ChatGPT engineering review and user asset/visual acceptance**

This is an asset-level benchmark. It does not implement R2b terrain/water reconstruction, R2c single-camera exploration, P22-B Runtime or any formal-product replacement.

## 1. Confirmed direction and reference

The user-confirmed direction is a single high-angle orthographic composition, a medium-detail cozy stylized miniature, a custom Blender Temple of Heaven and selected Quaternius environment assets. The cancelled third-person/two-camera direction is not implemented.

The supplied concept image is kept outside Git at `/Users/zhl/Downloads/CT-P22-ART-REFERENCE-V1.png`; an ignored review copy is `frames/p22a-r2a-review/reference.png`.

- Format/size: PNG, 1671×941, 8-bit RGB, 2,231,057 bytes.
- SHA-256: `32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9`.
- Source/use: user-confirmed AI concept image, visual direction only. It is not a texture, game asset, historical drawing, survey or claim about the real Temple layout.
- Observed direction: three curved blue roofs, vermilion hall, restrained painted frieze, warm stone terraces/rails, rounded tree crowns, pink flowering trees, conifers, clustered flowers/rocks, yellow-green ground, turquoise water, bridge/falls, warm light and clean contact shadows. The water/garden landscape remains R2b scope and is not implemented here.

## 2. Tool and skill verification

Actual native tool:

- Executable: `/Applications/Blender.app/Contents/MacOS/Blender`
- Version: Blender 5.3.1, build date 2026-12-08, commit date 2026-12-07.
- Headless probe: Python API reported `BPY_VERSION 5.3.1`; `bpy.ops.export_scene.gltf` was present and exported a real probe GLB with the native Khronos Blender I/O exporter.
- Render engine available under factory startup: `BLENDER_EEVEE`; EEVEE Fast GI was disabled for the asset boards to avoid ghosting.

Read-only skill research:

- `mattjamo/bpy_skill` at exact commit `3be7e5fafb9aca1e308c9f7152c5a01887ae3ef8`, Apache-2.0. Files actually read at that ref: `SKILL.md`, `LICENSE`, `scripts/blender_run.py`, `references/modeling.md`, `references/export.md`, `references/materials-render.md`, `references/verify-and-preview.md`. Its guidance on headless bpy, live API introspection, glTF export enum values, explicit preview lighting, pixel inspection and intentional mesh topology informed this task. No repository script, installer or bridge was executed or copied.
- `Olioli4/blender2three-skills` returned GitHub API 404 and was not accessible at the attempted official repository URL. It was not treated as verified and no content was assumed from search indexes.
- Implementation and export use our own `tools/art/blender/*.py` and native Blender APIs only. No MCP, AI image service, external API, system package or plugin was added.

## 3. Environment asset selection and license

Source: [Quaternius Stylized Nature MegaKit](https://quaternius.com/packs/stylizednaturemegakit), official [itch distribution](https://quaternius.itch.io/stylized-nature-megakit), downloaded through the normal free flow on 2026-12-15.

- File: `Stylized Nature MegaKit[Standard].zip`.
- Size: 104,088,529 bytes.
- SHA-256: `298f6732b872e4cf7b30e6e7abf9641c7f6dc6b326df37ac089533ed7e3d58c9`.
- Package date/version shown by the official page/distribution: July 2024, Standard free edition, 68 of 116 models.
- Archive integrity: `unzip -t` passed.
- Actual package `License_Standard.txt`: **CC0 1.0 Universal**, “Models by @Quaternius”. A preserved copy is `src/sandbox/assets/QUATERNIUS_LICENSE.txt`.

The current general Quaternius site also displays QAL v1.0, whose no-standalone-redistribution clause could conflict with republishing source models. The downloaded July 2024 Standard archive contains its own explicit CC0 license, the official pack page and product page also state CC0, and the QAL page states later license changes are not retroactive. This pack-specific CC0 record governs the selected files. No paid Pro/Source files, login-protected assets, other mirrors, Kenney fallback or full original package are included.

### Transformation and selection

`tools/art/blender/convert_quaternius.py` imports only selected official `glTF/` files with Blender, joins their native mesh, removes unused variants, applies neutral transforms, normalizes each category to a common height, grounds its bottom at Z=0 and center XZ=0, downscales embedded maps to 512, grades leaf atlases to the confirmed lime/fresh/woodland/pine/pink palette, and exports a self-contained GLB. The pink tree is derived from the naturally red-leaved `TwistedTree_3`; its leaf atlas is recolored while alpha cutout remains intact. No default `CommonTree` is mislabeled as a real flowering species.

| Delivered GLB | Role / height | Source | Triangles | Textures | Bytes |
| --- | --- | --- | ---: | ---: | ---: |
| `broadleaf-1.glb` | Lime broadleaf / 5.4 | `CommonTree_1.gltf` | 6,265 | 3 @ 512 | 1,182,980 |
| `broadleaf-2.glb` | Fresh broadleaf / 5.0 | `CommonTree_3.gltf` | 3,505 | 3 @ 512 | 997,052 |
| `broadleaf-3.glb` | Woodland broadleaf / 5.7 | `TwistedTree_5.gltf` | 10,104 | 3 @ 512 | 1,640,668 |
| `pine-1.glb` | Teal conifer / 6.6 | `Pine_1.gltf` | 3,947 | 3 @ 512 | 951,852 |
| `flower-tree.glb` | Warm pink flowering-tree variant / 5.4 | `TwistedTree_3.gltf` | 10,089 | 3 @ 512 | 1,606,576 |
| `shrub-common.glb` | Round shrub / 1.45 | `Bush_Common.gltf` | 900 | 1 @ 512 | 116,356 |
| `shrub-flowering.glb` | Flowering shrub / 1.55 | `Bush_Common_Flowers.gltf` | 1,368 | 2 @ ≤512 | 381,656 |
| `flower-3-group.glb` | Pink flower group / 0.85 | `Flower_3_Group.gltf` | 755 | 2 @ ≤512 | 445,124 |
| `flower-4-group.glb` | Pale flower group / 0.82 | `Flower_4_Group.gltf` | 1,690 | 2 @ ≤512 | 479,224 |
| `grass-tall.glb` | Tall grass clump / 0.78 | `Grass_Common_Tall.gltf` | 326 | 1 @ 512 | 50,384 |
| `rock-medium-1.glb` | Rounded rock / 1.35 | `Rock_Medium_1.gltf` | 342 | 1 @ 512 | 374,556 |
| `rock-medium-3.glb` | Rounded rock / 1.10 | `Rock_Medium_3.gltf` | 522 | 1 @ 512 | 381,396 |

The selected environment GLBs total **8,608,668 bytes**. All original PNG buffers were 2048/1024/1008; 512 was chosen because the selected assets are medium-detail miniature layers, while retaining alpha silhouettes and normal maps. This is an explicit quality/size tradeoff, not a claim that full-resolution source maps were preserved.

## 4. Original Blender Temple of Heaven

`tools/art/blender/build_temple.py` creates the model from scratch with `bpy`; it does not import or convert R1 Three.js geometry. `inspect_temple.py` opens the saved blend read-only and checks hierarchy, finite coordinates, UVs, materials and mesh edges.

- Editable source: `src/sandbox/assets/temple-of-heaven.blend` (729,140 bytes).
- Runtime GLB: `src/sandbox/assets/temple-of-heaven.glb` (2,607,904 bytes, SHA-256 `f8497c76990a59702fd4b9ea681650e4fe8decbd32d86f7d1225a6f7e9a8723f`).
- Geometry: **58,936 triangles**, 69,745 indexed/exported position entries, 28 mesh objects, 15 matte materials, no image textures and no external URI.
- Blender bounds: X `[-7.04, 7.04]`, Y `[-7.065, 7.04]`, Z `[0, 9.95]`; size `14.08 × 14.105 × 9.95` artistic units, ground centred at X=Y=0.
- Axis: authored in Blender Z-up; Blender simplifies axes are retained, and the native glTF exporter converts to Y-up. The front/stairs face Blender −Y, which becomes glTF/Three +Z; origin remains at ground center, up is +Y after import.
- Suggested future collision placeholder: circle radius about **7.35**, from the 7.04 outer rail/base radius plus small traveler clearance. This is only an R2b recommendation; R2A did not change the existing sandbox movement/collision math.

Actual named asset hierarchy:

`TempleAsset` → `base`, `hall`, `roofLower`, `roofMiddle`, `roofUpper`, `finial` → grouped meshes.

The six child nodes are real Blender empties and glTF nodes; separate visibility and transform are proven in `contact-groups.png`.

Art construction:

- `base`: three 56-sided warm-ivory terraces, shaded rims/foot/mid-stone lines, three rail rings with repeated posts/caps, open stair front and six beveled treads/risers with stair posts and side cheeks.
- `hall`: red drum, gold foot, twelve vermilion columns with bases/caps, twelve deep lattice panels with gold frames, simplified teal/gold/red friezes and bracket blocks.
- `roofLower/Middle/Upper`: 56/52/48-segment curved lathed shells with darkened undersides, deep-blue fascia/inner collars, restrained gold piping and 36/32/32 darker blue radial tile ribs. Colored drum bands sit visibly between all three eaves.
- `finial`: layered gold lotus/neck/bulb/ring/crown/top bead/spire.
- Palette/materials are deliberately matte; no glossy metallic or photographic texture, bloom, HDRI, GTAO or post stack was added.

Topology review found zero loose edges, finite coordinates and UV layers on all 28 meshes. The 2,600 boundary/non-manifold edge records are intentional open decorative ribbon/shell edges (predominantly tile-rib sheets), not multi-face internal non-manifold defects; the double-sided materials and actual front/side/back/close renders show no missing-face cracks. The model is a grouped game-art assembly rather than a single watertight 3D-print mesh.

## 5. Two evidence-based asset revision cycles

1. **Initial Temple self-check → pass 1.** Initial Blender captures (`/tmp/p22a-r2a-blender-renders/`) showed framed/cropped crown/base, weak stone separation, pale roof spokes, and upper decorative bands hidden by broad eaves. Pass 1 increased warm stone/gold contrast, deepened blue ribs, and opened vertical roof spacing; captures are in `/tmp/p22a-r2a-blender-pass1/`.
2. **Pass 1 review → pass 2/final.** Bands were still occluded because their radius sat too far under the next roof, and exported geometry reached 97,336 triangles. Pass 2 moved decorative drums to the actual visible eave seat, darkened ribs again, reduced small-part bevel segments from two to one and preserved curved roof/terrace segments. `/tmp/p22a-r2a-blender-pass2/` and `/tmp/p22a-r2a-blender-final/` record the final 58,936-triangle model; the latter is the frozen evidence set.

Environment review likewise rejected direct full-resolution PNG conversion: the first selected GLBs were roughly 60 MB and source colors were overly dark/red. The accepted conversion downsamples to 512, preserves alpha/normal maps, applies the confirmed pastel leaf palette, and replaces the sparse/dark flower candidate with the fuller naturally red-leaved TwistedTree_3. Final environment GLBs are 8.61 MB and all 13 assets plus the `.blend` total **11,944,868 bytes**, below the 15 MiB target. No further asset expansion is made after these two evidenced cycles.

## 6. Independent browser viewer and measurements

Entry: `/sandbox-assets-preview.html` → `src/sandbox/asset-review/main.ts` and `createReview.ts`.

- One orthographic `WebGLRenderer`, one canvas, one RAF and one ResizeObserver; no product debug global or runtime network requests.
- Local same-origin GLBs only, through existing Three.js 0.187 `GLTFLoader`; no new npm dependency or AssetLoader framework.
- Modes: same-scale board, Temple only, environment only. Drag rotates, wheel zooms, reset restores fixed high-angle view.
- Geometry/material/textures are collected in Sets and disposed once; unmount removes listeners/observer/RAF/canvas/renderer. Late completed loads check disposal before insertion; partial failure removes loaded resources and exposes a visible alert. Remount button is available after disposal/error.
- The viewer does not use SceneHost/Host Lease and makes no Progress/Journal/storage write.

Host inspected: `Mac16,12`, Apple M4, 24 GiB memory, macOS 15.6 arm64. The actual browser measurements below intentionally used software WebGL, Playwright Chromium 160.0.8195.19, renderer `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device ...))`; no hardware-GPU/M4 FPS measurement was made.

| State | Draw calls | Renderer triangles incl. passes | Geometries | Textures | Notes |
| --- | ---: | ---: | ---: | ---: | --- |
| Board (13 assets) | 96 | 197,268 | 49 | 28 | Retains shadow-map pass; all 13 loaded |
| Temple only | 57 | 117,968 | 49 | 28 | Raw GLB is 58,936 triangles |
| Environment only | 40 | 79,396 | 49 | 28 | 12 selected GLBs |

Viewer-owned before renderer/shadows: 48 geometries, 35 materials and 25 textures. Unmount drops all to zero; remount reproduces the same owned/render counts. These renderer counters include ground and real-time shadow passes and are not presented as GPU memory or as R2b scene budgets. The future R2b target remains ≤250 draw calls / ≤200k rendered triangles and is not claimed here.

Local load completion observed: **161.9 ms** in the final full-suite run for 13 GLBs under the captured software environment (cache/OS state dependent, not a network or hardware guarantee). DPR2 at CSS 1024×768 produces a 2048×1536 backing store. No hardware FPS, heap, mobile 3D or OS-level profiling claim is made.

## 7. Visual evidence and self-check

Upload-ready ignored files live in `/Users/zhl/Documents/ChatGPT/craftTravel/frames/p22a-r2a-review/`:

- `contact-temple.png` (1,519,281 bytes): concept / R1 browser / R2a Blender direction comparison, plus R2a front/side/back/close. Different cameras/renderers are explicitly labelled and not compared as equal-condition performance.
- `contact-assets.png` (1,109,313 bytes): concept, same-lighting/same-scale environment board, real browser environment, Blender mixed board, browser board, DPR2.
- `contact-groups.png` (1,132,127 bytes): six real semantic-node isolation renders plus exploded/assembled checks.
- `browser/browser-overview.png`, `browser-close.png`, `browser-side.png`, `browser-back.png`, `board-overview-1440.png`, `board-overview-1024.png`, `board-overview-dpr2.png`, `environment-overview-1440.png`.
- `blender/temple-{front,side,back,overview-45,close,exploded}.png`, six `group-*.png`, `asset-environment-board.png`, `asset-mixed-board.png`.

Codex actually opened and inspected the final Blender front/side/back/overview/close/exploded frames, all six group isolation frames, both Blender boards, the browser overview/close/side/back/environment/1024/DPR2 frames, and all three composed contact sheets. This is self-review, not independent user sign-off.

Suggested asset-level self-assessment (not acceptance): style consistency 21/25, core Temple 22/25, environment unity 17/20, material/light 13/15, angles/semantic groups 14/15 = **87/100**, with both priority dimensions above 20. The visible residual differences are that the concept has richer painted ornament and smooth cartoon foliage, while the assets use restrained low-poly geometry, lightly textured Quaternius leaves, simplified motifs and no R2b water/mountain/bridge landscape. These are transparent choices for user review rather than claims of exact concept replication.

## 8. Verification recorded for final delivery

All checks below were executed on the final source/test/config. The 240-entry freeze manifest is `/tmp/p22a-r2a-source-freeze.sha256`, manifest SHA-256 `cbbc34581023555f7a6cebb99b406183ef90d4c43a7e08d33b81710a77a9aa99`; `shasum -a 256 -c` matched before, between and after both complete browser runs.

- `npm ci`: exit 0, 219 packages; existing ESLint deprecation warning and zero audit findings reported by install.
- `node patches/papercraft/verify.mjs`: forward/reverse identical, six vendor files unchanged.
- `npm run typecheck`, `npm run lint`: exit 0.
- `npm run test`: **374/374 across 45 files** (370 previous + 4 new R2a structural tests).
- `npm run build`: exit 0. Production output remains byte-for-byte equal to `ac516fb`/`672f3c4`: 18 resources, **1,293,137 bytes**, **390,863 bytes** using per-resource Node default gzip; count/byte/gzip delta **0 / 0 / 0**. Existing large shared-chunk warning remains; no new asset enters the production entry.
- `npm run test:e2e -- --list`: **72 tests / 18 files** (68 previous + 4 new R2a browser cases).
- New targeted spec after final code changes: **4/4**, 29.7s, zero retries; log `/tmp/p22a-r2a-targeted-final3.log`.
- Complete Chromium run 1: **72/72**, **19.2m**, zero retries. `/tmp/p22a-r2a-final-full-1.log`, `/tmp/p22a-r2a-final-full-1-results/`, `/tmp/p22a-r2a-final-full-1-report/`.
- Complete Chromium run 2: **72/72**, **18.9m**, zero retries. `/tmp/p22a-r2a-final-full-2.log`, `/tmp/p22a-r2a-final-full-2-results/`, `/tmp/p22a-r2a-final-full-2-report/`.
- Full and production-only `npm audit --json`: exit 0, zero findings at every severity (`/tmp/p22a-r2a-audit*.json`).
- `git diff --check` and protected-scope checks: clean. Formal product sources, old P22-A/R1 tests, dependencies/configuration, original sandbox behavior and vendor/patch paths have zero diff.

The browser suite covers the real local GLB load, drag/zoom/reset and mode switching, 1440/1024/DPR2 layouts, unmount/remount exact resource counts, storage non-modification, missing-file alert, and a delayed load that completes after disposal without a late scene insertion or canvas. No test threshold, worker, retry or configuration was changed.

## 9. Reproduction and manual acceptance

```bash
# Rebuild the editable Temple source, final GLB and Blender evidence
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
  --python tools/art/blender/build_temple.py -- \
  --render-dir /tmp/p22a-r2a-blender-final

# Rebuild selected environment GLBs from the official extracted glTF folder
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
  --python tools/art/blender/convert_quaternius.py -- \
  --source-dir /tmp/p22a-r2a-quaternius/extracted/glTF \
  --report /tmp/p22a-r2a-quaternius/conversion-report.json

# Re-render the same-scale boards from final GLBs
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
  --python tools/art/blender/render_asset_board.py -- \
  --render-dir /tmp/p22a-r2a-blender-final

npm run dev -- --host 127.0.0.1 --port 4186 --strictPort
# open http://127.0.0.1:4186/sandbox-assets-preview.html
```

Manual acceptance: inspect `contact-temple.png` for the six-node landmark and all three angles; inspect `contact-assets.png` for the lime/fresh/woodland tree family, teal pine, pink flowering variant, shrubs/flowers/grass/rocks and coherent material values; run the viewer to rotate/zoom all three modes; confirm whether this medium-detail direction is accepted before approving R2b. Missing files or late unmount must show/leave zero canvases, not a blank success state.

## 10. Boundaries and decision needed

- P22-A R1 remains engineering-accepted and visually rejected; R2a supplies the new asset direction but is not yet ACCEPTED.
- R2b terrain/water/treescape reconstruction, R2c single-camera/exploration polish, P22-B Runtime/Lease, formal Progress/Guide/hotspot/papercraft-copy migration and production replacement are not implemented.
- `ISSUE-021` remains OPEN. Existing issue/geography/third-city statuses are unchanged.
- User decision needed: accept the asset direction/style shown in the contact sheets, request a specific bounded correction, or approve a different asset-production route before any R2b work.
