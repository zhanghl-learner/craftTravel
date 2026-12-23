# P23-A1 R2-A · Paper Craft Lab review

Status: **ENGINEERING CANDIDATE / PENDING INDEPENDENT VISUAL REVIEW**. R1 craft samples scored 60/100 in the independent visual review: their roof still read as a plastic panel and their door as wood-like rods. R2-A builds foundational paper operations only. It does not revise those landmark coupons or create the full Temple.

## Source and construction

`tools/art/blender/p23/paper_lab/build.py` generates editable `src/p23/assets/paper-lab/paper_lab_v2.blend`, export `paper_lab_v2.glb`, one 512×512 original atlas, and `manifest.json`. Blender 5.3.1, metres, seed 2302, original CraftTravel procedural work. The source `.blend` retains 13 editable mesh objects under four semantic roots. Source outlines, fold positions, removed cutout cells, slot dimensions and component IDs are retained in object properties/manifest. The GLB joins only seven layer cards at export; its `sourceComponentIds` extra maps back to editable source objects.

- **Folded Sheet:** one connected 0.042 m sheet with a 2D rectangular blank and actual dihedral folds at x=-1.05 (mountain), -.25 (valley), .60 (mountain). Blue and ivory face segments share vertices; the opposite face and warm cut edge remain visible.
- **Layered Card:** seven separate ivory cut cards, each 0.040 m thick, stepped at 0.072 m pitch. The GLB draw batch preserves the original seven objects in `.blend`.
- **Cutout Sheet:** one red 0.045 m card with five genuine through openings, including a central stepped diamond. Removed grid cells create continuous paper-side walls, rather than dark printed holes.
- **Tab & Slot:** two static arrangements under one root. Both contain a 0.36×0.24 m open slot and a 0.23 m wide, 0.038 m thick folded tongue; one is inserted, one raised apart. There is no interaction animation.

All faces use actual thin geometry. The shared Paper Material V2 atlas contains original low-frequency pulp, restrained fine fibre and sparse flecks. The atlas is sRGB base colour, one embedded image in the GLB, UV-band selected; no normal/roughness map, metalness or runtime network resource. Six palette bands use ivory `#F2E8D5`, mineral blue `#365E8D`, cinnabar `#B34D40`, pine teal `#38694F`, ginkgo gold `#D5A44D` and core `#E6D8BD`. GLB uses standard PBR, metallic 0 and roughness .98. The separate preview uses the unchanged R1 atlas for `material=v1`, repacked in memory to the same six UV slots; `material=plain` removes texture on identical geometry. No frozen R1 file is changed.

## Rebuild and inspect

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --python tools/art/blender/p23/paper_lab/build.py
/Applications/Blender.app/Contents/MacOS/Blender --background --python tools/art/blender/p23/paper_lab/inspect.py
npm run dev -- --host 127.0.0.1 --port 4190 --strictPort
node tools/art/blender/p23/paper_lab/browser-check.mjs
```

Open `/p23-paper-lab-preview.html?view=game`. `part=foldedSheet|layeredCard|cutoutSheet|tabAndSlot` isolates a root; `view=close|front|back|side` gives fixed cameras; `material=v1|plain` and `neutral` give same-geometry diagnostics. The viewer owns one renderer, camera, RAF, resize observer and model per mount; it aborts late loads and disposes shared textures once. Key light is `#fff1db` at (-7,13,9), intensity 3, with `#e2e0d4` ambient intensity 2, 1024 PCF shadow, orthographic camera, DPR cap 2. `neutral` uses white key/ambient and disables shadows. There is no postprocessing.

## Observed checks and evidence

Final inspector passed: **436,216 B GLB**, SHA-256 `6440e1af0c83d0d215f2889e5ee9749191c9a88627622aab389d0e651a5e007d`; 4 roots, 7 export meshes, 5 used materials, 1 embedded 512×512 image, **6,368 model triangles**. All 13 editable source meshes have closed manifold edges, positive face area, valid material indices and UVs. Blender ray checks passed through the central cutout and slot. Two rebuilds produced byte-identical GLB and PNG; Blender's `.blend` serialization changed its byte hash between rebuilds despite the same source geometry, and the manifest records the final file hash. The texture source PNG is 233,885 B; full hashes are in the manifest.

Chromium SwiftShader 1600×900, DPR1: combined view **41 draw calls / 12,748 triangles including shadow**, one canvas, zero page errors and zero remote requests. This meets local R2-A limits (1 MiB, 10,000 model triangles, 30,000 pass triangles, 60 draws); it is not M4 Metal or full Temple performance. Repeated 10 mount/dispose cycles, immediate double-dispose before load completion, forced GLB 404 error state and unchanged V1 preview loading passed. Targeted typecheck, lint, Blender inspector, `git diff --check` passed. Local `npm run build` passed after retry with write permission; the first sandboxed attempt could not create `dist` (EPERM). Its 18 production resources contain no P23 Paper Lab entry or asset; the pre-existing shared chunk size warning remains. No full Vitest or canonical E2E suite was run at this visual gate.

Ignored evidence is in `frames/p23a1-r2-review/`: 17 actual browser PNGs (`all-*`, `fold-*`, `layer-*`, `cut-*`, `tab-*`), `browser-metrics.json`, `contact-paper-lab.jpg` (61,557 B) and `contact-material-diagnostic.jpg` (52,284 B). The latter compares frozen R1 atlas, V2 atlas and no texture under one geometry/camera/light, plus reverse/neutral views. Contact images are only navigation aids; inspect raw PNGs for edges and texture. All captures are actual Three.js GLB renders, not concept art.

## Pending decision

The user and ChatGPT must judge whether the four paper operations read as cardstock at both close and game scale. Geometry checks cannot determine visual acceptance. This lab is deliberately abstract and may need art tuning before its rules transfer to a roof or door. R2-B, full Temple A2, Gate B, P23-A2+ and P22 follow-ups remain **BLOCKED** until their respective approvals. The V1 Temple and R1 assets retain their original hashes; no formal product entry was changed.
