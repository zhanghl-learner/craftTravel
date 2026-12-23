# P23-A1 paper Temple benchmark — Gate A candidate

Branch `codex/p23-paper-world` in the independent `craftTravel-p23` worktree
started from clean main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.
P22 development was left untouched. Status: **PENDING INDEPENDENT VISUAL
REVIEW**. No Gate B full regression or subsequent P23/P22 work has begun.

## Rebuild and inspect

Use Blender 5.3.1 at `/Applications/Blender.app/Contents/MacOS/Blender`:

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python tools/art/blender/p23/build_temple.py
python3 tools/art/blender/p23/inspect_glb.py
npm run dev -- --host 127.0.0.1 --port 4190 --strictPort
```

Open `/p23-landmark-preview.html`. Query `?view=game|close|front|back|edge|groups`
sets fixed views; `?clean` hides diagnostics. Drag to orbit and scroll to zoom.
The model is seedless original procedural geometry, not a recoloured P22 GLB.
`.blend` is editable; GLB has stable `base`, `hall`, `roofLower`, `roofMiddle`,
`roofUpper`, `finial` roots, candidate pivots in extras and batched editable
submeshes. No folding animation is claimed. Units are metres: Blender Z up,
front -Y, origin centre of base; glTF/Three Y up, front +Z. Roof sheet
thickness is 0.042 m. Folded radial roof sectors, raised door lattice,
cut-edge eaves and stepped platform/rails are real geometry.

The GLB is **938,796 B** (SHA256
`b8365a556ee7c41467dd0dede3e93e03dadf1e9f7b34d33b7edb4c97775fcf5d`);
editable .blend SHA256
`8aef6ed3921f7693f143dfcd676745a14e0d5c72b4f1eed91c30ecf8b980c49f`.
Inspection: 50 nodes, 44 meshes, 15 materials, 18,488 triangles, finite
accessor bounds, normals and 60 UV samples; zero textures/external runtime
resources. Materials have metallic 0 and roughness at least .96. Source sRGB
swatches are converted to Blender linear values for GLB export; Three outputs
sRGB. The preview uses a cream background/bottom board, warm directional key,
ambient fill, 2048 shadow map and no postprocess/depth-of-field; fixed camera
is orthographic. DPR is capped at 2. The model's paper surface currently uses
flat colour with geometric fold shading; there is no fibre print texture.

## Gate A visual evidence and self-review

Ignored `frames/p23a1-landmark/` contains 1600×900 browser PNGs `game.png`,
`close.png`, `front.png`, `back.png`, `edge.png`, `groups.png`, plus actual
Blender `blender-workbench.png`. Contacts `contact-overview.jpg` and
`contact-details.jpg` are 39/40 kB, below the 200 kB review limit; raw PNGs
remain local. Early blank front/back captures were replaced after synchronizing
two rendered frames following model readiness. The browser shots are the real
GLB in the local preview, not concept art.

Self-review against A/V4-DETAIL/V4-GAME: three roof layers, red hall, steps,
cut edges and gold finial read clearly in game and close views. Panels have
real radial creases and thickness; the low contrast paper grain and more
intricate painted bands visible in the concept are absent. The relatively
flat printed finish may still read as low-poly at close range. This is the
specific independent visual judgment to request before further work.

## Measured local performance and pending gates

Apple M4 Chromium ANGLE Metal, 1440×900, DPR2, 30 s drag rotation and wheel
zoom: **60 FPS**, P95 **16.8 ms**, highest **141 draws / 36,988 triangles**
including the shadow pass; one canvas and zero page errors. Raw
`frames/p23a1-landmark/metal.json` records renderer and samples. Building
geometry 18,488 triangles and GLB 0.90 MiB are within A1 suggestions. The
draw count leaves only nine calls of headroom to the 150 suggestion.

Gate A local typecheck and lint passed after removing one unused import.
Gate B `npm ci`, unit/full E2E twice, Papercraft verifier, production build
byte comparison, audits, 10-mount lifecycle stress and old-city request
isolation are intentionally pending visual approval under the task order.
No production entry, route, city, persistence, P22 asset or dependency was
changed. Do not infer art acceptance or product integration from this sample.
