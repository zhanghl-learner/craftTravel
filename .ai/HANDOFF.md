# Latest handoff

Task: `CT-P22A-R2B-SANDBOX-LANDSCAPE-001`

Starting baseline: `0b54598258cc027406ff76df333e439ae4041567` on `codex/p22a-sandbox-prototype`; stable `main` / `origin/main` remained `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.

Delivery state: **COMPLETE pending ChatGPT engineering review and independent user visual acceptance**

## Implementation

- Added dev-only `sandbox-landscape-preview.html` and `src/sandbox/landscape/{plan,assets,world,createLandscape,main,style}`. It provides one continuous deterministic 104×104 heightfield, circular Temple plaza/main road/branch/bridge route, creek/pond/two cascades/waterfall foam/lily pads/lotuses, real arched walkable stone bridge, five visual landscape zones, 49 trees/18 shrubs/23 flowers/26 grass/9 rocks/6 stone lanterns, GLTFLoader instancing and lod0/1/2 hysteresis, original R1 Q traveler, single orthographic camera, real click/WASD movement, water/obstacle/cliff/boundary blocking, exact shared-surface grounding and real-time 3.4s six-group Temple preview.
- `plan.ts` is the sole geometry/surface authority for visible terrain, `waterAt`, `bridgeHeight`, `landscapeSurfaceAt`, click eligibility, keyboard substeps and tests. Bridge surface overrides riverbed only on the deck; bank radius is enforced; destinations stop at water instead of entering. The complete main→plaza→branch→bridge→west-bank→return route is browser-tested with real input.
- `tools/art/blender/build_landscape_assets.py` derives a locally corrected Temple (`hall/drums +10%`, lifted eaves, roof radius −4%, new height 10.612) while preserving exact six nodes/58,936 triangles, plus shared-texture lod0/1/2 environment GLBs. Historical R2a assets stay byte-identical. Runtime GLBs total **12,952,260 bytes** (<15 MiB); no new download/dependency/asset was added.
- `assets.ts` uses existing Three.js 0.187 GLTFLoader/color spaces, adapts the pink tree in browser material space, and exposes Set-owned geometries/materials/textures. `world.ts` owns procedural textures/geometry in one ResourceBag; async cancellation, visible failure, idempotent dispose and remount exact counts are tested. One renderer/canvas/RAF/ResizeObserver/input set; no formal Runtime/Host/Lease/Progress/Guide/hotspot/product integration.

## Visual evidence

- Reference was opened and verified at 1671×941, 2,231,057 bytes, SHA-256 `32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9`; ignored copy `frames/p22a-r2b-review/reference.png`.
- Two actual-browser revision cycles corrected path terrain poke-through, bridge placement/winding/raycast, water seams/normals/endpoints, fog/framing, pink foliage brightness, LOD/budget, shoreline/lilies, continuity of rear heights and skyline/terrain color. The final scene was inspected at 1600×900, 1440×900 default/UI/side/back/near/temple/bridge/construction/return, 1024×768 and DPR2.
- Ignored `/Users/zhl/Documents/ChatGPT/craftTravel/frames/p22a-r2b-review/` includes `contact-overview.png`, `contact-assets-fix.png`, `contact-exploration.png`, `reference.png`, Blender same-camera/light Temple/flower A/B originals, and all clean-name real browser PNGs. `review-manifest.json` records sizes/hashes/dimensions/capture metadata/delivery commit.
- Conservative self-score is **85/100** (game art21, composition20, landmark14, terrain/water13, vegetation8, light/material9). User acceptance remains pending. Residual subjective gaps: rear tree belt less dense than concept, distant hills soft rather than dramatic, waterfall/foam simple, broadleaf more textured than smooth painted concept, no clouds/sky panorama.

## Verification

- Final freeze `/tmp/p22a-r2b-source-freeze.sha256`: **266 entries**, hash `0ed8c06f830ca8b0f9f4572ac857a32174d4eddb73e8beb3c46de0e1260600d7`; identical before/between/after both complete runs.
- `npm ci` exit0 (219 packages, existing ESLint deprecation/zero audit); patch forward/reverse identical, six vendor files unchanged; typecheck/lint/build/dual audit/diff/protected checks pass.
- Unit **382/382 across46 files** (374 old unchanged +8 new). E2E list **77 tests/19 files** (72 old unchanged +5 new).
- Final R2b targeted spec **5/5**, **3.4m**, zero retries: `/tmp/p22a-r2b-targeted-final.log`.
- Full run1 **77/77**, **22.3m**, zero retries: `/tmp/p22a-r2b-full-1.log`, `/tmp/p22a-r2b-full-1-{results,report}/`.
- Full run2 **77/77**, **22.6m**, zero retries: `/tmp/p22a-r2b-full-2.log`, `/tmp/p22a-r2b-full-2-{results,report}/`.
- Production build equals baseline **18 resources /1,293,137 bytes /390,863 gzip**, delta0. Large shared-chunk warning remains ISSUE-008.

## Performance

- Host Mac16,12 Apple M4/24GiB/macOS15.6 arm64. Browser evidence intentionally uses Chromium160.0.8195.19 + SwiftShader/ANGLE software WebGL.
- `renderer.info.autoReset=true`; counts include main+shadow, no extra pass. Default/side/back/near/bridge/water-bank/1024/DPR2: **152 draws /186,678 renderer triangles /118 geometries /33 textures**, one2048 shadow map, DPR cap1.5. Construction mid:139/175,302; completed152/186,678. DPR2 request produces effectiveDPR1.5 and1536×1152 backing at1024×768 CSS.
- At view size36 LOD instances=2/34/89 high/mid/far; raw instanced foliage/rock submission87,544 triangles. Scene totals49 trees/18 shrubs/23 flowers/26 grass/9 rocks/6 lanterns=131 vegetation+lantern instances plus six lantern assemblies.
- Fresh-context local full load2,483–2,565ms; 10s static software RAF54 intervals, median183.4ms, p95200ms. Cold-device/network and Apple M4 hardware FPS are not established; 30s sustained hardware walking remains for R2c/manual validation.

## Remaining boundary

- R2b is COMPLETE pending ChatGPT engineering and user visual acceptance, not ACCEPTED/release. R2c camera/exploration polish, P22-B Runtime/Lease, formal content/hotspot/papercraft-copy migration and product replacement are not started.
- `ISSUE-021` remains OPEN. Existing issue/geography/third-city statuses unchanged. No main merge.
- Delivery is one scoped commit on `codex/p22a-sandbox-prototype`, pushed only to that branch and verified equal/clean. User should inspect real Three.js `contact-overview.png` and `contact-exploration.png` before approving R2c.
