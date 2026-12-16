# Third-party notices

## Papercraft

CraftTravel uses the runtime plumbing from
[`xikhar/papercraft`](https://github.com/xikhar/papercraft), commit
`30e9aaff8aa244e2237f3ea8921952dcd2e8cda8` (version 0.7.0):

- `src/vendor/papercraft/lib/`
- `src/papercraft/harness.js`: controlled local lifecycle extension, documented as `0.7.0+crafttravel.1`; it is no longer byte-identical upstream.

Only `src/vendor/papercraft/lib/` remains unmodified. The exact upstream harness
was independently fetched and matched before extension on 2026-12-13.
The independent patch, verified original Git blob, hashes and offline
reconstruction instructions are in [PAPERCRAFT_EXTENSION.md](docs/PAPERCRAFT_EXTENSION.md)
and `patches/papercraft/`. No upstream version or dependency version was upgraded.

Papercraft is Copyright (c) 2026 Shikhar and distributed under the MIT License.
The complete verified copyright, permission and warranty notice is preserved
verbatim in [patches/papercraft/LICENSE](patches/papercraft/LICENSE).
Its example countryside scene is not included or reused. CraftTravel's Beijing
scene, silhouettes, prints, palette, UI, and character are original code.

## Other dependencies

React, Three.js, Vite, Vitest, TypeScript, and ESLint retain their respective
licenses. Exact versions are recorded in `package-lock.json` after installation.

## Quaternius — P22-A R2a sandbox benchmark only

The isolated asset benchmark under `src/sandbox/assets/` includes transformed
versions of 12 selected models from the **Stylized Nature MegaKit Standard**
free package by Quaternius, downloaded from its official itch distribution on
2026-12-15. The official package archive is
`Stylized Nature MegaKit[Standard].zip` (104,088,529 bytes, SHA-256
`298f6732b872e4cf7b30e6e7abf9641c7f6dc6b326df37ac089533ed7e3d58c9`);
the unpacked `License_Standard.txt` states **CC0 1.0 Universal**.

Only the manifest-selected subset is included; the original package, unused
models, alternate engines/formats and 2K/4K source textures are not committed.
The package-level CC0 statement is preserved in
[`src/sandbox/assets/QUATERNIUS_LICENSE.txt`](src/sandbox/assets/QUATERNIUS_LICENSE.txt).
The files remain isolated to the dev-only asset reviewer and are not imported
by the formal CraftTravel product.

R2b additionally contains transformed game-runtime derivatives under
`src/sandbox/assets/landscape/`: the same CC0 Quaternius models normalized into
three LODs with shared 512px maps and sandbox palette adjustments. They remain
isolated to the dev-only landscape prototype and carry the same source and CC0
record; the original package is still not redistributed.

## R2b-R2 original natural kit

The three files under `src/sandbox/assets/landscape/natural/` are original procedural
geometry generated locally by
`tools/art/blender/build_natural_environment_assets.py` with Blender 5.3.1. They contain
no downloaded textures, models, fonts or external URIs. Tree proportions and the existing
Quaternius/CC0 environment direction remain project-authored; cliff and ridge meshes are
original. Exact output bytes and SHA-256 values are recorded beside the assets in
`natural-assets.manifest.json`. They are loaded only by the isolated sandbox.
