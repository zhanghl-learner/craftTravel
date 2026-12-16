# P22-A R2b-R1 scene art-direction review

Task: `CT-P22A-R2B-R1-SCENE-ART-DIRECTION-001`

Starting baseline: `925744ff50ed29fd3a6f36c235814f58f228c052`

Branch: `codex/p22a-sandbox-prototype`

Status: **REWORK_REQUIRED pending independent visual review; Gate 4a passed; Gate 4b not run**

## Reference and diagnosis

The formal direction reference was opened and verified at 1671×941, 2,231,057 bytes,
SHA-256 `32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9`.
It remains art direction only: no pixels enter a texture, billboard, backdrop or captured frame.

The independent R2b review score was 66/100. The actual baseline reproduced its main causes: a
41° map-like view flattened the red Temple facade, water read as a flat cyan ribbon, cascades
were narrow white strips, foliage was sparse and pointed, terrain was an almost featureless
green field, and no readable distant silhouette supplied depth.

## Camera decision

Four real browser captures kept one `OrthographicCamera`, seed, crop order, viewport and view
size, changing only pitch from 41° to 25°, 30° and 35°. The original 41° obstructs the facade
with roofs and reads as a level editor. 25° exposes the most facade but compresses foreground
road and hills. 35° begins losing the facade again. The delivered default is **yaw 4°, pitch
27°, view 36**, with target near `(-1.3, 5.0, -3.3)` and the existing light follow offset.

The single camera still supports drag rotation, wheel zoom 18–52, reset, follow, and the same
world-to-screen click projection. Pitch constraints are 22–64°. Reset returns to 4°/27°/36.

## Delivered art changes

- Terrain remains the existing deterministic 104×104, 88×88-cell authority. Rear non-walkable
  land opens into a valley floor so warm grass, slope rock, a far conifer belt and real
  low-poly mountain meshes form separate depth layers. Roads, plaza, bridge, pond and authored
  walk corridor coordinates remain intact.
- Quaternius CC0 tree trunks and asset lineage remain. Original high-poly, pointed leaf
  submissions are replaced at runtime by shared instanced crowns: irregular three-lobe
  broadleaf masses, four-lobe blossom masses and three-tier pines. Crowns carry warm shadow
  casting; contact discs remain grounded. Added anchor groups raise the scene from 49 to 68
  trees without changing planting/collision authority.
- The waterfall is a curved multi-row mesh with a rounded fall face, animated strand texture,
  landing foam, ripple ring and low-poly spray. Eleven authored grass-capped rock shelves flank
  the two drops. They are exported through the plan and use the same obstacle query as trees
  and rocks, so they cannot be walked through.
- Water uses calmer blue-green shallow/surface tones, animated directional ripple texture,
  visible pads and lotuses. Paving is warmer and softer-edged. Small instanced shrub masses
  and flower blooms add readable near-ground color.
- Warm key light, cooler hemisphere fill, restrained exposure, longer fog range and real terrain
  and crown shadows replace the previous washed overhead look. Detail source levels for
  covered bark/shrub/flower/grass meshes are capped while counts, instances and real LOD
  selection remain. Broad shadows are disabled only in the extreme close window where they
  cannot be read, keeping the 18-view floor under budget.

No GLB, Blender source, CC0 provenance file, dependency or formal product asset changed. The
13 runtime GLBs remain **12,952,260 bytes**, below 15 MiB. `artDirection.ts` owns only local
procedural geometry/material resources through the existing `ResourceBag`.

## Actual evidence

Ignored evidence lives in `frames/p22a-r2b-r1-review/`.

- `contact-overview.png`: reference, R2b baseline, final clean hero and final detail.
- `contact-camera-ab.png`: real 41°/25°/30°/35° comparison and selected 27° view.
- `contact-landscape-detail.png`: facade, double waterfall/rock shelves, final hero and bridge.
- `contact-exploration.png`: UI, two rotations, near/far, return walk, construction mid/complete,
  1024×768, DPR2 and Temple close views.
- `browser/overview-clean-1600x900.png`: required final clean hero original.
- `browser/overview-ui-1440x900.png`: required normal UI original.
- `browser/`: all other original PNGs, including real test-route walking frames.
- `review-manifest.json`: capture parameters and render snapshots.
- `performance-software.json`: repeated state samples and frame-interval distribution.

Selected raw SHA-256 values:

| Evidence | SHA-256 |
| --- | --- |
| clean 1600×900 hero | `b8ec3bcc1c469bfcf9d9961257cc4f34d5ffb7c8452f75c9f43d54f1997ea70b` |
| UI 1440×900 | `02178de00239c61e5e84f38650d2b2aeee1d138d7a54c08c1d2a54e221114d30` |
| contact overview | `1d028dfcb539e6fe1a285f75e1274232670f99bd9f4051a28b2019c3d73058ad` |
| contact camera A/B | `0239bf4d69ea2e1d161c46e05cb2ba9b9b508aff81be7ecf567a6c8bd2674aaf` |

`tools/art/capture_scene_art_review.mjs` reproduces the controlled captures while the local
preview server is running. Contact sheets use only proportional scaling and labels.

## Observed performance

Chromium headless with SwiftShader/ANGLE software WebGL; this is not Apple M4 hardware data.
Each row sampled ten consecutive snapshots. The maximum observed whole-frame values, including
shadow and all passes, were:

| State | Effective view | Draw calls | Triangles |
| --- | ---: | ---: | ---: |
| default, DPR1 | 36 | 164 | 184,985 |
| near limit, DPR1 | 18 | 120 | 164,448 |
| far limit, DPR1 | 52 | 164 | 184,075 |
| drag rotation | 36 | 164 | 184,075 |
| construction midpoint | 36 | 161 | 182,363 |
| construction complete | 36 | 164 | 184,075 |
| on bridge after real clicks | 36 | 164 | 184,985 |
| 1024×768, device DPR2 request | 36 | 164 | 184,985 |

The DPR2 request produced effective DPR 1.5 and a 1536×1152 backing store. One 2048 shadow map
remains. A separate 10-second static software rAF sample recorded 67 intervals, median
150.0ms and p95 166.6ms. Hardware FPS is unverified.

## Gate 4a verification

- `npm ci`: exit 0, 219 packages, zero known vulnerabilities.
- Papercraft verify: exit 0; forward/reverse identical, six vendor files unchanged.
- `npm run typecheck`, `npm run lint`, `npm run build`: exit 0; existing large-chunk warning only.
- Unit: **383/383 across 46 files**, including the new rock-shelf surface/collision regression.
- E2E inventory: **77 tests / 19 files**; no runner, retry, worker or timeout config changed.
- Targeted R2b spec: **5/5 in 3.0m, zero retries** on final source. Two prior diagnostic runs
  exposed a moved-rock placement conflict; the final rock location clears the shore probe
  while retaining nine rocks, and the final complete spec was rerun.
- Both `npm audit --json` and `npm audit --omit=dev --json`: exit 0, zero findings.
- Final production build is byte-for-byte identical to a temporary build of `925744ff`:
  **18 files, 1,293,137 bytes**, per-file SHA-256 diff exit 0.
- Protected product/runtime/content/config/vendor/R1/R2a paths have zero diff. No binary asset
  was replaced or added. Logs are under `/tmp/p22a-r2b-r1-gate4a/`.

Gate 4a is complete. **Gate 4b's two complete E2E runs were deliberately not executed** and
remain gated on independent visual acceptance.

## Honest self-score and remaining gaps

Codex self-score: **78/100** (game style 19/25, composition/richness 19/25, landmark 13/15,
water/terrain 10.5/15, vegetation unity 8/10, light/material 7.5/10). It is below the suggested
85 threshold and is not acceptance.

The facade/roofs, double waterfall, pond/bridge relation and vegetation palette are materially
more readable. Remaining visible gaps are broad, simplified hills; pale geometric mountain
silhouettes; pillarlike rock shelves; slightly uniform rounded crowns with a few bare twigs;
subtle water highlights; and an orthographic composition that can still read more like a
curated diorama board than the reference's fuller illustrated depth. Two bounded revision
cycles were used; further work should target those named pixels rather than add quantity.

R2c, P22-B Runtime/Lease, formal content/hotspot migration, product replacement and all
two-round full E2E work remain unauthorized. ISSUE-021 remains OPEN.
