# Latest handoff

Task: `CT-P22A-R2A-ASSET-BENCHMARK-001`

Starting baseline: `672f3c4addd77e08c182a4ef94fd8b5a49e6d605` on the isolated R1 branch; stable `main` / `origin/main` stayed `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.

Branch: `codex/p22a-sandbox-prototype`

Delivery state: **COMPLETE pending ChatGPT engineering review and user asset/visual acceptance**

## Delivered

- Original native `bpy` generator `tools/art/blender/build_temple.py`, read-only `inspect_temple.py`, official-source selection converter `convert_quaternius.py`, final-GLB board renderer and ignored contact-sheet composer. Blender 5.3.1 at `/Applications/Blender.app/Contents/MacOS/Blender` performed actual generation, rendering and native glTF export.
- Editable `src/sandbox/assets/temple-of-heaven.blend` (729,140 B) and final GLB `temple-of-heaven.glb` (2,607,904 B, 58,936 triangles, 28 meshes, 15 matte materials, no textures/external URI). Blender/glTF bounds are 14.08×14.105×9.95, grounded at origin with front on Blender −Y / Three +Z; six real semantic nodes are `base`, `hall`, `roofLower`, `roofMiddle`, `roofUpper`, `finial`.
- Twelve selected transformed environment GLBs and `asset-manifest.json` from Quaternius Stylized Nature MegaKit Standard: 3 broadleaf, 1 pine, 1 pink flowering-tree variant, 2 shrubs, 2 flowers, 1 grass, 2 rocks. All 13 GLBs plus `.blend` total **11,944,868 bytes**, below 15 MiB; environment GLBs alone total 8,608,668 bytes. File-level hashes and sources are in `asset-manifest.json`/`docs/SANDBOX_ASSET_BENCHMARK.md`.
- `src/sandbox/assets/glbInspection.ts` and 4 structural tests validate self-contained GLBs, finite world-transformed bounds, triangle/material/texture counts, six semantic nodes, texture sizes, total budget and malformed input.
- Separate dev-only `sandbox-assets-preview.html` + `src/sandbox/asset-review/**`: one existing Three.js `WebGLRenderer`/GLTFLoader, orthographic drag/zoom/reset, board/Temple/environment modes, one RAF/observer, Set-deduplicated geometry/material/texture disposal, visible failure alert and late-load checks after disposal. No Host/Lease, Runtime, storage, network request or production import.
- `THIRD_PARTY_NOTICES.md` and `src/sandbox/assets/QUATERNIUS_LICENSE.txt` retain the actual CC0 package license; no full archive, unused/paid model or full-resolution atlas enters Git.

## Provenance and visual evidence

- Reference `/Users/zhl/Downloads/CT-P22-ART-REFERENCE-V1.png`: 1671×941 PNG, 2,231,057 bytes, SHA-256 `32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9`; inspected and used only as artistic direction.
- Quaternius official free archive: `Stylized Nature MegaKit[Standard].zip`, 104,088,529 bytes, SHA-256 `298f6732b872e4cf7b30e6e7abf9641c7f6dc6b326df37ac089533ed7e3d58c9`; `unzip -t` passed and package `License_Standard.txt` states CC0 1.0. General later QAL wording and the pack-specific CC0 resolution are documented.
- Skill research: `mattjamo/bpy_skill` exact commit `3be7e5fafb9aca1e308c9f7152c5a01887ae3ef8`, Apache-2.0, read-only reference. Second proposed repo returned 404 and was not assumed verified. No third-party script installed/executed.
- Two evidenced revisions: Temple captures `/tmp/p22a-r2a-blender-renders/` → `-pass1/` → `-pass2/` → `-final/`; environment palette/size iterations in `/tmp/p22a-r2a-quaternius/`, with final browser probes under ignored frames. Remaining differences from concept: simpler ornamental motifs, textured Quaternius foliage and no R2b water/mountain/bridge landscape.
- Upload-ready ignored directory `/Users/zhl/Documents/ChatGPT/craftTravel/frames/p22a-r2a-review/`: `contact-temple.png` (concept/R1/R2a plus front/side/back/close), `contact-assets.png` (reference, Blender board, browser environment, mixed/DPR2), `contact-groups.png`, all clean-name Blender/browser originals and JSON measurements. Codex opened the sheets and representative full images; user acceptance remains pending.
- Suggested asset-level self-assessment: 87/100 (style 21/25, Temple 22/25, environment unity 17/20, material/light 13/15, angles/groups 14/15); this is self-review, not ACCEPTED.

## Verification

- Final source/test/config freeze: `/tmp/p22a-r2a-source-freeze.sha256`, 240 entries, hash `cbbc34581023555f7a6cebb99b406183ef90d4c43a7e08d33b81710a77a9aa99`; matched before, between and after both complete browser runs.
- `npm ci` exit 0 (219 packages, existing ESLint deprecation warning); offline Papercraft reconstruction identical, six vendor files unchanged; typecheck/lint/build pass.
- Unit: **374/374**, 45 files (370 prior unchanged + 4 new). E2E list: **72 tests / 18 files** (68 prior unchanged + 4 new).
- Final targeted asset spec: **4/4**, 29.7s, zero retries, `/tmp/p22a-r2a-targeted-final3.log`.
- Full run 1: **72/72**, **19.2m**, zero retries; `/tmp/p22a-r2a-final-full-1.log`, results/report archived under `/tmp/p22a-r2a-final-full-1-{results,report}/`.
- Full run 2: **72/72**, **18.9m**, zero retries; `/tmp/p22a-r2a-final-full-2.log`, results/report archived under `/tmp/p22a-r2a-final-full-2-{results,report}/`.
- Production build byte-identical to baseline: 18 resources, 1,293,137 bytes / 390,863 gzip, delta 0/0/0. Full and production audits have zero findings; `git diff --check`, protected paths/old sandbox tests zero diff.

## Browser measurements

- Host: Mac16,12 Apple M4, 24 GiB, macOS 15.6 arm64. Browser measurements intentionally used Chromium 160.0.8195.19 + ANGLE/Vulkan SwiftShader; no hardware M4 FPS claim.
- 1440×900 DPR1: board 96 draw calls / 197,268 renderer triangles (includes shadow pass) / 49 geometries / 28 renderer textures; Temple-only 57 / 117,968; environment-only 40 / 79,396. Raw GLB sums differ and are recorded separately.
- Viewer-owned resources before renderer/shadow accounting: 48 geometries, 35 materials, 25 textures. Dispose→0, remount reproduces all counts. 1024×768 DPR2 gives 2048×1536 backing store.
- Local 13-GLB load: 161.9ms in the final full run under the captured software environment; cache-dependent, not a network/hardware guarantee. No hardware GPU/heap/FPS test.

## Remaining boundary

- R2a asset review is complete pending user visual acceptance and ChatGPT engineering review; it is not full-scene acceptance or a production release.
- R2b terrain/water/treescape reconstruction, R2c single-camera/exploration polish, P22-B Runtime/Lease, formal Progress/Guide/hotspot/anchor/copy migration and production replacement were not started.
- `ISSUE-021` remains OPEN. Existing issue statuses remain: geography BLOCKED, third city DEFERRED, ISSUE-014/015 partially mitigated, ISSUE-016/018/019/020 open, ISSUE-017 resolved only in recorded old-product scope, ISSUE-009 scoped to audited baseline.
- Delivery is one scoped commit on `codex/p22a-sandbox-prototype`, pushed only to that branch and verified equal/clean; do not merge `main`.
