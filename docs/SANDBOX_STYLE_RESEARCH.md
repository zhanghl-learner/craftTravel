# P22-A sandbox style and third-party research

Review date: **2026-12-14** (Asia/Shanghai)
Scope: read-only research before implementing `CT-P22A-SANDBOX-VISUAL-PROTOTYPE-001`; reused without expansion for `CT-P22A-R1-SANDBOX-ART-QUALITY-001`.

No third-party code, model, texture, audio, font or asset was copied into the repository. The prototype uses original procedural geometry and materials. `THIRD_PARTY_NOTICES.md` therefore needs no new entry for P22-A.

## Access and verification method

GitHub repository metadata and files were read through the GitHub Contents API pinned to the exact commit SHAs below. Direct `raw.githubusercontent.com` requests initially failed with TLS connection reset (`curl` exit 35); no certificate/TLS verification was disabled. The API reads at the same exact refs succeeded. Kenney asset-specific pages were read with normal HTTPS. No installer, npm package, shell script or model-generation service from a candidate was executed, and no project data was uploaded.

## Diorama / Diorama Worlds

- Repository: `https://github.com/educlopez/diorama`
- Exact inspected commit: `be15bd8d6b4bc91beda65bd45ca832c1155c4220` (2026-12-11)
- Files actually read at that ref: `README.md`, `LICENSE`, `skills/diorama-worlds/SKILL.md`, `skills/diorama-worlds/package.json`, `skills/diorama-worlds/references/art-direction.md`, `skills/diorama-worlds/examples/observatory.js`
- Repository license: MIT, Copyright (c) 2026 Eduardo Calvo.
- Declared stack/dependencies for the relevant `diorama-worlds` skill: private package `1.4.0`; runtime `three@0.186.1`; development `esbuild@0.28.2`, `playwright@1.64.1`, `pngjs@7.0.0`. The README also describes other independent skill renderers (SVG/Pixel/Dither); they are not one shared engine.
- Asset license boundary: the repository is MIT; the Worlds skill states that generated HTML bundles Three.js (MIT), with a separate `THIRD_PARTY_NOTICES.txt`. No bundled textures/images or renderer code were copied into CraftTravel.
- Decision: **method reference only; no code/dependency adoption**.
- Ideas used without copying files: fixed/limited orthographic framing, matte miniature lighting with readable contact shadows, a small curated palette, deterministic `tick` from absolute time, resource ownership that disposes shared handles once, limiting noise on large ground planes, and reviewing actual browser screenshots rather than treating checks as art approval. `observatory.js` was read as an implementation example of one shared clock, grounded actors, grouped geometry and explicit contact checks; its subject/code were not transferred.
- Rejected integration: its complete Worlds renderer, build pipeline, play controls and dependencies would replace/duplicate CraftTravel's engine and violate the no-new-dependency/small-isolated-page scope. The toy-town subject and generated examples were not used as CraftTravel content.

## Generate Low-Poly Model skill

- Repository: `https://github.com/Shellishack/3d-web-game-dev-skills`
- Exact inspected commit: `9eae28dd67b146e7a0471bad382b170f76b16935` (2026-06-07)
- Files actually read at that ref: root `README.md`, `LICENSE`, `generate-low-poly-model/SKILL.md`, and `generate-low-poly-model/scripts/procedural-low-poly-models.js` (32,994 bytes). The script was inspected read-only and was not installed, executed, imported, or copied.
- License: MIT, Copyright (c) 2026 Shellishack.
- Decision: **design-principle reference only; no file adoption**.
- Ideas used: named semantic groups, bottom-centred model origin, low radial segment counts, `flatShading`, explicit `computeVertexNormals`/bounds, seeded deterministic generation, shared geometry/materials and instancing.
- Rejected inclusion: the bundled factories target generic animals/people/props and GLB export, while P22-A needs an original Temple, continuous terrain, collision-aware traveler and in-browser prototype. Copying generic factories would add unused code and weaken the bespoke silhouette.

## Kenney City Kit Suburban

- Page: `https://kenney.nl/assets/city-kit-suburban`
- Read date: 2026-12-14.
- Asset-specific statement on the page: package contains **40 assets**, free download, **CC0 License** linking to `https://creativecommons.org/publicdomain/zero/1.0/`.
- Access detail: the page exposes a donation/signed-download flow. No download request was initiated and no asset package was retrieved.
- Decision: **not adopted**. CC0 is clear at the asset-page level, but P22-A needs only a small self-authored Temple/garden ensemble and no external package. If a later task adopts any Kenney file, it must pin the package version, file hashes and retain the asset-level CC0 notice.

## Kenney Nature Kit

- Page: `https://kenney.nl/assets/nature-kit`
- Read date: 2026-12-14.
- Asset-specific statement on the page: package contains **330 assets**, free download, **CC0 License** linking to `https://creativecommons.org/publicdomain/zero/1.0/`.
- Access detail: no download request was initiated and no asset package was retrieved.
- Decision: **not adopted**. Procedural instanced trees, shrubs and rocks already meet the prototype's scale and reuse goals without external meshes or textures.

## Tiny Glade and Townscaper

These names were used only as high-level visual-direction references supplied by the task: calm miniature scale, continuous inviting ground, restrained lighting and an uncluttered composition. No repository/source, proprietary asset, code, logo, UI layout or screenshot from either game was downloaded or copied into CraftTravel.

## File-level provenance of the delivered sandbox

All implementation files below are original work authored for this task. The listed references are conceptual inputs, not copied source files.

| Delivered path | Purpose | External files consulted |
| --- | --- | --- |
| `sandbox-preview.html`, `src/sandbox/preview/main.ts`, `src/sandbox/preview/style.css` | Isolated preview page, visible controls, DOM-only state mirror | Diorama Worlds positioning/QA principles; no external UI code |
| `src/sandbox/scene/terrain.ts`, `environment.ts`, `palette.ts` | Deterministic height grid, path/entrance geometry, instanced vegetation and rocks | Low-poly modeling principles; no external geometry or textures |
| `src/sandbox/scene/temple.ts`, `traveler.ts` | Original procedural Temple and Q-version traveler | P21 cultural outline scope and low-poly primitives; no Kenney/Diorama assets |
| `src/sandbox/scene/camera.ts`, `construction.ts`, `createPrototype.ts`, `resources.ts` | Orthographic controls, grouped local build timeline, ownership and loop | Diorama Worlds fixed framing/absolute-time/resource ideas; implemented independently |
| `src/sandbox/interaction/movement.ts` | Camera-relative input, bounds, path grounding and simple circle collision | Project-original; no third-party movement framework |

## Conclusion

The recommended path in the task—native Three.js with original procedural geometry—was kept. Research informed composition, faceting, deterministic generation, resource ownership and verification discipline, while avoiding third-party runtime code and assets.

## R1 reuse decision

The R1 art-quality pass did not reopen or expand the source survey: the exact commits and asset-page findings above remain the applicable license record. It applied the already-approved methods more fully—curved lathe profiles, instancing, smooth/shared terrain normals, local `CanvasTexture` generation and evidence-based screenshot review—without downloading Kenney files or executing third-party scripts. All new roof, stone, paving, grass/wood canvas textures and geometry are authored locally and disposed through the existing sandbox `ResourceBag`. No external file or dependency was added, so `THIRD_PARTY_NOTICES.md` remains unchanged. R1's complete before/after evidence and implementation record are in `docs/SANDBOX_ART_QUALITY_REVIEW.md`.

## R2a — Blender and Quaternius asset benchmark

The R2a task reopened research only for the approved asset route; earlier MIT/CC0 references remain historical and are not treated as downloaded assets.

- `mattjamo/bpy_skill` at `3be7e5fafb9aca1e308c9f7152c5a01887ae3ef8` was verified as Apache-2.0. `SKILL.md`, `LICENSE`, `scripts/blender_run.py`, and four modeling/export/material/preview references were read through the GitHub Contents API at that exact commit. Guidance only: Blender 5.3 was introspected directly, and our original scripts under `tools/art/blender/` call native `bpy`; no skill installer, bridge or copied script was executed.
- The proposed `Olioli4/blender2three-skills` repository returned 404 and remains unverified; no claim or code is derived from a search index.
- Quaternius Stylized Nature MegaKit **Standard** was downloaded through its official free itch flow on 2026-12-15. The archive is 104,088,529 bytes and SHA-256 `298f6732b872e4cf7b30e6e7abf9641c7f6dc6b326df37ac089533ed7e3d58c9`. The package's actual `License_Standard.txt` states CC0 1.0 and “Models by @Quaternius”.
- The current general Quaternius license page displays QAL v1.0 with a no-standalone-redistribution clause; it states updated licenses are non-retroactive. The July 2024 Standard archive's pack-specific CC0 file and the official pack/itch page agree, so only the selected CC0 subset is included and the package license is preserved in `src/sandbox/assets/QUATERNIUS_LICENSE.txt`. No other mirror, paid tier, alternate format or unused asset was committed.
- Twelve environment models were imported with Blender, normalized to category heights, bottom-centred, transformed to self-contained GLBs, reduced to 512 maps and graded to a lime/fresh/woodland/teal/pink palette. A pink flowering variant is derived from the naturally red `TwistedTree_3`, not misrepresented as a separate original species. The original package is kept only at `/tmp`; final repository storage is 8.61 MB of selected environment GLBs.
- The Temple is original Blender-authored geometry generated by `tools/art/blender/build_temple.py`; no external model or R1 mesh is copied. Two screenshot/evidence-driven refinement cycles are recorded in `docs/SANDBOX_ASSET_BENCHMARK.md`.

`THIRD_PARTY_NOTICES.md` now carries the Quaternius CC0 attribution/record for the selected sandbox-only assets. No external asset enters a production entry or runtime network path.

## R2b local correction and reuse

R2b performed no new source survey or download. It reuses the exact official CC0 archive/record above and the verified native Blender 5.3.1 plus read-only Apache-2.0 bpy skill guidance. `tools/art/blender/build_landscape_assets.py` derives runtime files from the already accepted R2a GLBs: the Temple hall/drums are stretched 10% and roof radii tightened 4% without touching steps or global proportions; each environment asset is exported as `lod0/1/2` geometry sharing the same embedded 512 textures. Original R2a files stay unchanged. Browser-only material adaptation brightens pink foliage without changing license or source provenance. No external code, asset, HDRI, model-generation service or dependency enters the repository. The full visual/technical account is in `docs/SANDBOX_LANDSCAPE_REVIEW.md`.
