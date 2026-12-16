# P22-A R2b-R2 natural environment polish

Task `CT-P22A-R2B-R2-NATURAL-ENVIRONMENT-POLISH-001` started from clean
`39a32cc2f359f0ff05e9ad53415ac393fca8913d`. Formal reference SHA-256
`32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9` was verified.
Gate 4a passed. Gate 4b was intentionally not run. Delivery remains
**REWORK_REQUIRED pending independent visual review**.

## Tree diagnosis and repair

R1 removed `Leaves_*` primitives by material-name prefix and covered the remaining
Quaternius geometry with independent crowns. The retained bark mesh contained the full
old branch hierarchy; opaque branch tips extended beyond the smaller crown blobs.
This occurred with complete LOD0 bark and persisted in side/back views after procedural
overdraw. It was geometry protrusion, not alpha fringes, texture colour space or depth
fighting. Isolated source/target evidence is in `frames/p22a-r2b-r2-review/contact-tree-fix.png`.

The five old tree requests are no longer made. One Blender-authored `cozy-trees.glb`
provides five complete trunk/canopy pairings (`broadleaf-1/2/3`, `flower-tree`, `pine-1`)
with paired `__lod0/__lod1/__lod2` nodes. Branch ends terminate inside authored crown
masses; no separate crown overlay exists. All instances and three-level LOD switching
remain, and each tree lod switches both trunk and canopy together.

## Original Blender natural kit

`tools/art/blender/build_natural_environment_assets.py`, Blender 5.3.1, seed 20261216:

| Runtime GLB | Contents | Bytes |
| --- | --- | ---: |
| `natural/cozy-trees.glb` | 5 complete trees × 3 LODs, 8 shared matte materials, no textures | 365,944 |
| `natural/natural-cliffs.glb` | 4 irregular reusable modules: shelf, shoulder, corner, moss block | 42,948 |
| `natural/natural-ridges.glb` | far/mid/near continuous asymmetric 3D ridge layers | 11,952 |

The manifest with output SHA-256 is
`src/sandbox/assets/landscape/natural/natural-assets.manifest.json`. Assets are original
geometry generated from the checked-in script; no new download, external URI, paid asset
or third-party runtime was added. Tree trunk/canopy topology derives from the project's
existing Quaternius CC0 direction, while cliffs and ridges are original. All old R1/R2a
GLBs and Blender scripts remain byte-identical historical files.

Runtime requests are temple + seven unchanged non-tree environment files + three natural
GLBs: **11 files, 5,485,952 bytes**, replacing the five former tree requests. The saved
figure is below the 15 MiB ceiling and excludes unrequested historical files.

## Integration and rendering

- Four cliff modules are instanced by module/material; 11 authored collision anchors
  flank the two falls. Visual scale and collision envelope both use the plan radius
  (15% larger than the earlier columns), and every walkable intrusion remains governed by
  `landscapeSurfaceAt`.
- Three real ridge meshes replace nine regular cones and remain outside walk bounds.
- Tree-free crown overdraw, regular mountain cones and regular cliff regrowth were removed
  from the active composition. Tree contact discs and complete-tree shadows remain.
- Cascade material is tinted teal with visible strands; foam is less opaque and less stark.
  Grass, hemisphere light, sun and exposure were modestly cooled to reduce fluorescent
  yellow-green while keeping warm readable Temple lighting.
- Camera, target, seed, Temple GLB/semantic nodes/position/scale, paths, bridge, water
  authority, movement and 3.4-second construction are unchanged. No pass was added.

## Evidence and self-score

All ignored evidence is under `frames/p22a-r2b-r2-review/`: five contact sheets, original
browser PNGs, three clearly labelled Blender Workbench previews, baseline/reference copies
and `performance-software.json`. The required clean original is
`browser/overview-clean-1600x900.png`; normal UI is
`browser/overview-ui-1440x900.png`.

Codex self-score **84/100**: overall style 21/25, composition 21/25, landmark 14/15,
landscape 13/15, vegetation 8/10, light/material 7/10. Tree crown variety is still more
geometric than the painted reference; the orthographic garden retains a diorama-board
quality; water depth is expressed mainly through tone/strands/sparse rings; distant hills
are deliberately quiet. These are visible quality gaps, not hidden by the hard-defect
repair.

## Verification

Chromium SwiftShader software, ten real snapshots per state:

| State | Max draws | Max triangles |
| --- | ---: | ---: |
| default 1600×900 | 233 | 145,797 |
| near view 18 | 194 | 182,086 |
| far view 52 | 205 | 135,651 |
| rotated | 205 | 135,651 |
| construction midpoint | 202 | 133,939 |
| construction complete | 205 | 135,651 |

One canvas/renderer/RAF/observer remains; DPR cap 1.5 and one 2048 shadow map are unchanged.
Gate 4a: npm ci, Papercraft forward/reverse identity, typecheck, lint and build exit 0;
unit **384/384 in 46 files**; inventory **77/19** unchanged; targeted landscape spec
**5/5 in 2.9m, zero retries**; both audits zero findings. Production build matches a clean
temporary build of `39a32cc` per file: 18 files / 1,293,137 bytes. Logs are under
`/tmp/p22a-r2b-r2-gate4a/`.

Gate 4b, R2c and P22-B remain unexecuted. ISSUE-022 is not closed by developer self-score.
