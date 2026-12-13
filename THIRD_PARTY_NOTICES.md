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
