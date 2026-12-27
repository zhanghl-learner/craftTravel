# P23-A2.1 R1 · Paper Vegetation V1.1 candidate

Task `CT-P23A2-1-R1-VEGETATION-ART-CLOSEOUT-001`. Starting baseline `ccef900ff155de778cbfd6ed038af6aa71cfdd00`, clean and equal to fetched `origin/codex/p23-paper-world`; `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. The user's independent V1.0 art score is **78/100**, below the 85 gate. This task is the separately authorized repair. Status: **PENDING_REVIEW**; only independent scoring can accept or freeze V1.1. A2.2 and formal product integration remain paused.

## Scope and construction

The V1.1 Blender source, 512×512 environment atlas, GLB, manifest and dev-only viewer live beside V1.0. The pine function and all three decoded GLB geometry streams (position, normal, UV and indices) match V1.0 exactly. The broadleaf now uses six lower, layered persistent crown lobes; the blossom uses three branched petal rosettes with crossed folded cards, not a recoloured broadleaf; the shrub has a low wide cluster and a 40-triangle far form with one upright leaf and one broad low folded canopy. Every card has physical front, back and edge faces, one shared matte texture/material and stable ground pivot. The shrub's near supports are simplified crossed cards; no functional slot is claimed. No historical V1.0, frozen Temple/reference, product runtime, dependency or Vite build-entry file changed.

The independent V1.1 preview is `p23-vegetation-v1-1-preview.html`; V1.0 remains available for same-camera comparison. Four species × three LODs form twelve named roots. Exact exported triangle counts:

| Species | LOD0 / cap | LOD1 / cap | LOD2 / cap |
|---|---:|---:|---:|
| pine | 440 / 1200 | 240 / 400 | 96 / 100 |
| broadleaf | 752 / 1800 | 380 / 600 | 136 / 150 |
| blossom | 548 / 2000 | 380 / 700 | 172 / 180 |
| shrub | 288 / 400 | 128 / 150 | 40 / 40 |

The GLB is 600,492 B (2 MiB cap), SHA-256 `1fc53e4a125ef0b18c2ef8b6d5076742b61b371300e64eae536758fa712dd133`. The atlas SHA-256 is `8e84464b9f96c344667b09f1276e0e33ca5b0a395dbe4e9462af903d6a15a9d7`. Two independent Blender 5.3.1 rebuilds emitted these exact GLB/atlas hashes and the same 151-object semantic source SHA-256 `1ba9b23ec6c228d845689743bb9e3bd10d4ae86691f908a82318b1979277e95d`; `.blend` bytes are not claimed deterministic. All generated source cards passed the closed-edge/manifold assertion. The inspector passed missing-root, excess-triangle, wrong-child, floating-anchor and collapsed-LOD negative cases. The frozen inventory still matches 100 tracked files, 12 reference images and the source ZIP.

## Orthographic Auto LOD

The preview computes each asset's projected bounding rectangle using glTF bounds, camera right/up axes, orthographic view height, zoom, plant scale and viewport **CSS** height. Device pixel ratio is excluded from LOD selection. Near/far thresholds are 160/70 CSS px, each with 10 px hysteresis; invalid input safely chooses LOD2. A fast jump can select the final bucket in one update. Manual LOD0/1/2 modes remain. The preview retains a single material/texture, InstancedMesh buckets, one canvas/RAF/ResizeObserver owner, abortable loading and idempotent disposal. Projected pixels, camera zoom/position, bucket counts and per-plant assignments are exposed only on this isolated preview's dataset for verification.

The fixed-camera browser test proved zoom changes actual buckets while all 100 unique plant IDs and transforms remain constant. One initial test used insufficient outward wheel travel and timed out at zoom 0.712 versus the test's below-0.612 target; changing the wheel travel from 1600 to 3000 made the targeted case pass. This was a test action correction, with no product or threshold change. A first silhouette run classified glTF UV bands upside down; the measurement shader was corrected before final reporting. Those diagnostic failures are retained in local logs.

## Four-angle silhouette diagnosis

Silhouettes were rendered from the same 512² orthographic camera at 0°, 45°, 90° and 135°, game-like pitch, identical light-free white mask. The crown mask excludes trunk/ground/shadow through printed atlas bands; the whole-plant mask is reported separately in `silhouette.json`. The table uses the **worst angle**, never an average, against LOD0. Width/height/area ratios and all per-angle values remain in the JSON.

| Crown | LOD1 worst IoU | LOD2 worst IoU |
|---|---:|---:|
| pine | 0.892 | 0.835 |
| broadleaf | 0.938 | 0.836 |
| blossom | 0.929 | 0.749 |
| shrub | 0.664 | 0.602 |

The suggested diagnostic IoU goals (LOD1 ≥0.70, LOD2 ≥0.60) are **not hard acceptance gates**. Shrub LOD1 remains below its goal at one or more angles because it removes low overlapping leaves. The revised LOD2 passes the IoU suggestion narrowly, but its max projected width ratio is 1.184 (above the suggested 1.15 bound) at one angle, and its broad low canopy can read flatter than LOD0 at manually forced game scale. Under the 40-triangle cap it uses one upright and one horizontal closed folded card; its far crown area ratio is 1.046–1.280 across angles. The continuous video and fixed LOD sheet should be judged visually. No threshold or budget was weakened to hide this result.

## Evidence and validation

The four unretouched browser contact sheets are `contact-craft.jpg`, `contact-lod.jpg`, `contact-material.jpg`, `contact-stress.jpg` in the ignored `frames/p23a2-1-r1-review/` evidence directory after capture. Same-purpose V1.0 sheets remain in `frames/p23a2-1-review/`. Raw 32 PNG frames, four PNG sheets, two continuous WebM captures, zoom trace, silhouette metrics and hardware/resource reports remain local. The Temple V2.2 appears only as a read-only comparator in the isolated preview. Full evidence index records paths and SHA-256.

Observed final validation:

- `npm run typecheck`, `npm run lint`, `npm test` (**44 files/361 tests**), `npm run build`, Papercraft forward/reverse patch verification, `npm audit` and `npm audit --omit=dev` (both **0** vulnerabilities), inspector/five negative cases, exact frozen inventory and `git diff --check` passed. The first unprivileged Vitest command could not write Vite's temporary config cache (`EPERM`); approved workspace execution passed. The inherited Vite >500 kB chunk warning remains.
- The **final** complete Chromium run passed **64/64 in 16.3 min**, one worker, zero retries. An earlier 64/64 run preceded the last shrub art change and is retained as history, not used as final evidence. The independent final V1.1 targeted browser run passed 3/3 (actual zoom bucket changes, unique 100 plants, manual/Auto, 404 and ten mount/dispose cycles).
- Fixed 100-plant final screenshots: all LOD0 9 draws/101,412 full-pass triangles; Auto 11 draws/65,180; all LOD2 9 draws/22,212; close Auto 9 draws/93,412. All stay below 100 draws/200,000 triangles, including the shadow pass. The 10-cycle resource instrument recorded each cycle's 13 geometry, 3 material, 1 texture and 12 instance disposals, no duplicate disposal, and zero canvas/RAF/observer/listener leftovers or WebGL errors.
- Final M4 ANGLE Metal Chromium, 1440×900/DPR2, at least 60 warm-up frames, separate 30.010 s rotation/zoom with no screenshots: **59.979 FPS**, P50/P95 16.7 ms, max 13 draws/70,876 full-pass triangles, WebGL error 0 and no page errors. This is isolated preview performance, not a full city measurement.
- Archived `origin/main` independently installed and built from the identical `package.json`/lockfile. Its formal `dist` and the final candidate's `dist` had **18/18 identical file paths, byte sizes and SHA-256**, with no P23 artifact. A separate production preview loaded Desk/Beijing/Guangzhou at 0/1/1 canvases, zero page errors and zero P23 requests.

The final JPEG pairs, raw PNGs, `orbit-lod-continuous.webm`, `zoom-crossing.webm`, `zoom-trace.json`, `silhouette.json`, `metal-metrics.json`, lifecycle trace, test/build/audit logs and SHA-index are in ignored `frames/p23a2-1-r1-review/`. Initial capture attempts after a device measurement hit one Chromium launch timeout and one screenshot timeout; a clean third capture completed all 32 frames, with no changed asset or rendering thresholds. The early wheel-distance and silhouette-UV diagnostic corrections are described above. Independent visual acceptance is open; the shrub LOD1 silhouette and flattened far appearance are the main review risks.
