# P23-A2.2 Paper Rock V1.0 engineering and visual review

Task `CT-P23A2-2-PAPER-ROCK-001`. Starting commit `c920b612b8ba604bba3ae255a7c855ac57ece10a` was clean and equal to fetched `origin/codex/p23-paper-world`; starting `origin/main` was `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, P22 was `fdea7d783ca3782d67ad7f55be299fac1e7f07e8`. Work is confined to the P23 branch and an independent preview. **Paper Rock V1.0 is PENDING_REVIEW and is not frozen.** The user independently accepted Paper Vegetation V1.1 at 86/100; its source, Paper Environment Material V1.1 and projected LOD algorithm are now frozen. No A2.3/A2.4, formal product import or P22 continuation is included.

## Source, craft and sizes

`tools/art/blender/p23/rock_v1/build.py` authors 115 editable, named, closed cardstock components in `src/p23/assets/rock-v1/rock_v1.blend`. Each folded relief sheet has two printed sides, physical cut edge, finite thickness and a grounded lower boundary. The cliff adds independently cut, slightly offset strata; layer contact and overlap are intentional. Export combines each semantic root into one draw mesh, yielding seven variants × three LODs, one shared nonmetallic rough material, one embedded original 512² atlas. Blender uses metres/Z-up; exported GLB is Y-up with stable ground pivots. `rockA/B/C` are low wide/leaning/irregular road or shore pieces; `cliffA/B` are gentle/steep cut walls; `ridgeA/B` are calm/multiple peak background silhouettes. Design height ranges are 0.52–1.12 m, 2.70–4.02 m and 4.90–6.70 m respectively; exact source bounds and palette hex values are in the manifest. The assets are isolated samples, not continuous terrain or a product world.

The three G1 classes were authored and reviewed in fixed native Blender Workbench views before finishing the other four variants. The early wall laminae read as scattered dark shards; the final source uses lower relief strips and a middle-tone printed reverse. Native G1 images and original Three.js views are indexed in the local ignored evidence folder. Plain mode still shows physical relief and layers. The cliff strips may still read overly geometric at close range, which independent art review should judge.

## Asset and LOD measurements

| Kind | LOD0 / cap | LOD1 / cap | LOD2 / cap | Four-angle minimum IoU LOD1 / LOD2 |
|---|---:|---:|---:|---:|
| rockA | 260 / 600 | 108 / 240 | 72 / 80 | .871 / .587 |
| rockB | 260 / 600 | 132 / 240 | 56 / 80 | .958 / .717 |
| rockC | 260 / 600 | 132 / 240 | 56 / 80 | .855 / .586 |
| cliffA | 672 / 1800 | 288 / 700 | 204 / 240 | .786 / .604 |
| cliffB | 672 / 1800 | 288 / 700 | 204 / 240 | .773 / .676 |
| ridgeA | 500 / 3000 | 272 / 1200 | 208 / 400 | .767 / .719 |
| ridgeB | 500 / 3000 | 240 / 1200 | 240 / 400 | .747 / .767 |

The 21-root GLB is **722,520 B**, SHA-256 `8124d74fbd20d9b0a8c8efa3eb2caf4f197de65be4985fa5f46d5673e3e60944`; atlas SHA-256 `9fafa71a79d26226b7f64b68ee817f68018143b60095509764fcdefedf40618b`. Two isolated Blender 5.3.1 rebuilds reproduced both byte hashes. The editable `.blend` is not claimed byte reproducible; both builds and the delivered source matched the same 115-object semantic digest `1567912eb52f7f24aa8a54ffc1490a1af81a7118c2a2644013508211e4d643e0`, with closed/manifold components, positive face area and in-range UVs. The inspector verified root identities, one material/image, decoded UV range, bounds/pivots, LOD height/order, GLB size and budgets; five injected failures for missing root, excess triangles, wrong material, bad UV and floating anchor were rejected.

The 0/45/90/135° fixed orthographic masks give 84 LOD comparison rows. Recommended LOD1 targets (width/height within 10%, area 75–125%, IoU≥.70) pass across all variants. LOD2 minimum IoU for rockA/C (.587/.586) is below the suggested .60, minimum width ratios for cliffA/B (.789/.750) are below the suggested .85, and rockA/cliffA minimum area ratios (.587/.608) are below the suggested .65. These are diagnostic departures, not hard budget failures. Their far shape is simplified and can appear narrower on some angles; judge the full `contact-lod` and zoom video. Measurement definitions and all raw rows remain in `silhouette.json`; thresholds were not changed.

## Isolated browser preview

Open `p23-rock-v1-preview.html` with the dev server. The viewer supports all seven individual kinds, forced LOD0/1/2 and Auto, Game/Plain/Neutral, game/close/front/back/side views, orbit and wheel zoom. Auto reuses the **unchanged** frozen V1.1 projected CSS-pixel function (160/70 px and ±10 px hysteresis). Each asset's own source bounds drive classification. Rock GLB loads first; the frozen vegetation GLB loads only for mixed/Temple modes and frozen Temple GLB only for the Temple comparator. The 70-rock pressure layout has ten of each kind; the mixed layout has those 70 plus 25 of each frozen vegetation kind. The Temple comparator adds the frozen building. All are deterministic authored diagnostics; they are not approved world terrain. Each variant/LOD is batched in `InstancedMesh`, and the instance owns scene resources and all asynchronous loads.

At 1440×900 DPR1 in Chromium SwiftShader, fixed capture observed:

| Scene | Visible rock / plants | Active buckets | Draws | Full render triangles including shadow |
|---|---:|---:|---:|---:|
| 70 rock, forced LOD0 | 70 / 0 | 7 | 15 | 62,492 |
| 70 rock, Auto | 70 / 0 | 7 | 15 | 22,092 |
| 70 rock, forced LOD2 | 70 / 0 | 7 | 15 | 20,812 |
| Mixed Auto | 70 / 100 | 11 | 23 | 44,292 |
| Temple comparator Auto | 70 / 100 | 11 plus Temple | 35 | 176,724 |

At initial Auto zoom .32, rockA/B/C and cliffA/B use LOD2, ridgeA/B LOD1. The zoom trace changes cliff/ridge buckets while all 70 IDs and transforms remain stable. The independently recommended 100-draw/200k-triangle rock pressure target passes. Mixed and Temple figures are reported separately; no combined budget was invented. The Temple comparator includes the complete frozen building and exceeds its *standalone* 150k-triangle landmark budget; that standalone budget is not a mixed-world cap.

## Verification and evidence

`tests/p23RockLod.test.ts` checks projected size, zoom, CSS viewport height, invalid input, thresholds and hysteresis against the frozen algorithm. `tests/e2e/p23Rock.e2e.ts` checks all kinds/LODs, actual wheel-driven Auto buckets, 70 and 170 unique stable instances, 10 mount/dispose cycles, late load and 404. A separate instrumented 10-cycle check observed 22 geometry, 3 material, 1 texture and 21 instance disposals per cycle, with zero duplicate disposal, canvas, connected listener, observer, pending RAF or WebGL error after each cycle. The asset inspector and negative checks run independently of the browser. Typecheck, lint, 45-file/**364/364** Vitest, one complete zero-retry **68/68** Chromium E2E run (16.5 min), production build and Papercraft forward/reverse verification passed; both npm audits reported zero vulnerabilities. The pre-existing Vite >500 kB chunk warning remains. A separate `git archive` of the starting commit was installed with its lockfile and built using the same local toolchain: official candidate/baseline `dist` paths and SHA-256 values match **18/18**, with zero P23 previews/assets in formal output. The existing 100-file Temple freeze index has zero mismatches; V1.1 GLB/atlas retain their recorded SHA values; all 12 Art Direction reference images match the source ZIP manifest and the ZIP retains its original SHA.

The uncontended M4 ANGLE Metal check used 1440×900/DPR2, at least 60 warm-up frames and 30 seconds of continuous orbit/zoom per mode, with no screenshots during sampling:

| Mode | FPS | P50 / P95 ms | Max draws / full triangles | Errors |
|---|---:|---:|---:|---:|
| 70 rock Auto | 59.993 | 16.7 / 16.8 | 15 / 22,092 | 0 |
| Mixed Auto | 59.992 | 16.7 / 16.7 | 23 / 44,292 | 0 |
| Temple comparator Auto | 59.993 | 16.7 / 16.7 | 35 / 176,724 | 0 |

The renderer string is `ANGLE (Apple, ANGLE Metal Renderer: Apple M4, Unspecified Version)` in all three JSON reports. These are isolated preview measurements and cannot establish complete production city GPU/memory performance. An initial hardware invocation overlapped the final typecheck attempt and was deliberately interrupted; only the subsequent uncontended three-mode run is reported.

Real Three.js fixed-frame PNGs (57), four PNG/JPEG contact sheets, zoom/orbit WebM, three native Blender sample closeups, 84-row silhouette JSON, scripts, metrics and four phase checkpoints are under ignored `frames/p23a2-2-review/` after capture-server shutdown. The capture script uses fixed 1440×900/DPR1 camera/light presets; the hardware script uses 1440×900/DPR2 with at least 60 warm-up frames and 30 seconds of orbit/zoom without screenshot calls. `capture.json` records per-frame buckets, camera, draw calls, complete triangles, page errors and external requests. `evidence-index.json` carries SHA-256 per local evidence file. The viewer's isolated local requests showed zero external URLs or page errors across all 57 captures.

## Provisional visual self-assessment

Codex self-score **79/100**: paper construction 24/30, direction 20/25, natural form 14/20, game readability 13/15, material/light 8/10. The source has genuine closed cardstock layers, warm muted print and differentiated coarse silhouettes; cliff strips are still too straight and ridge peaks somewhat regular. This score is a provisional engineering handoff, below the independent 85-point acceptance line, and **does not approve or freeze** Paper Rock V1.0. Review `contact-craft`, `contact-lod`, `contact-material`, `contact-stress`, the raw PNGs and both videos before making an art decision.
