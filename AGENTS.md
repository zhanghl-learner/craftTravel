# CraftTravel agent guide

## P23 R2a rejected-history archive boundary

`CT-P23-R2A-D1-ARCHIVE-001` authorizes one local-only commit archiving the failed V3 R2a whitebox experiments and accurate context. Independent scores: Paper Rock V2.0 75/100 failed, V2.1 76/100 failed, V3 R2a whitebox 68/100 failed. The two original experiments, scripts and evidence remain unaltered; eight copied core files live only under `src/p23/assets/rock-v3-rejected-r2a-history/`, with complete evidence backed up outside the worktree. This archive is not a V3 art freeze or D1 geometry authority. T0.1-D1 is approved as a design direction but D1 modeling still requires a separate start instruction and an updated Git baseline. No remote push, R2b/R2c/G2/G3 or formal product import is authorized by this archive. See `docs/P23_R2A_REJECTED_ARCHIVE.md`.

## P23-A2.2 R2 Art-First V3 whitebox gate

The user's independent V2.1 Paper Rock score was **76/100**, below the 85-point gate. `CT-P23A2-2-R1-G1-R2-ART-FIRST-001` authorizes only a separate V3 rockA/cliffA/ridgeA LOD0 candidate using the verified A/B/C reference ZIP, with C construction primary. Two R2a neutral whitebox attempts remain **REWORK_REQUIRED**: cliff layers look applied and ridge folds still read as two cones. Per the task stop condition, R2b material, R2c engineering, full regression, commit/push and G2/G3 are stopped until the whitebox direction is corrected. Preserve all historical/frozen assets and formal product. See `docs/P23_A2_2_R1_G1_R2_REVIEW.md` and the local R2a checkpoint; keep DeepSeek 413 context short.

## P23-A2.2 R1-G1 R1 Paper Rock V2.1 candidate boundary

The user's independent V2.0 G1 visual score was **75/100**, below the 85-point art gate; the user selected direction B. `CT-P23A2-2-R1-G1-R1-PAPER-CRAFT-REFINEMENT-001` authorizes only separate rockA, cliffA and ridgeA **LOD0** V2.1 craft samples, their editable Blender source, asset checks, dev-only preview, evidence and review context. Preserve all V1/V2 rock, frozen Temple/vegetation/material, art references, product and P22. R1a whitebox, R1b material and R1c engineering are internal checkpoints, not independent art acceptance. V2.1 remains **PENDING_REVIEW** until independent scoring of at least 85/100 without blocking craft defects. Do not start G2/G3, other LODs/variants, water/bridge, terrain, animation or formal integration. Retain short DeepSeek 413 checkpoints and keep raw browser output outside the served tree until Vite stops. See `docs/P23_A2_2_R1_G1_R1_REVIEW.md`.

## P23-A2.2 R1-G1 volumetric rock boundary

The user's independent Paper Rock V1.0 visual score was 66/100. `CT-P23A2-2-R1-G1-VOLUMETRIC-CRAFT-001` authorizes option C geometry redesign for **rockA, cliffA and ridgeA LOD0 only** in separate V2 G1 asset, Blender authoring, viewer, test and review paths. Preserve V1, accepted Paper Vegetation V1.1, frozen Temple, original references and all formal product code/assets. G1 is a candidate pending independent 85-point art review, not a Paper Rock V2.0 freeze. Do not start G2/G3, other variants or LODs, terrain, water/bridge, animation, formal integration or P22. Keep raw browser evidence outside the Vite-served tree until the server stops; retain the DeepSeek 413 short-context checkpoints. See `docs/P23_A2_2_R1_G1_REVIEW.md`.

## P23-A2.1 R1 paper vegetation boundary

The user independently scored Paper Vegetation V1.0 at 78/100 and authorized `CT-P23A2-1-R1-VEGETATION-ART-CLOSEOUT-001` in the independent P23 worktree. V1.1 may change only its separate vegetation authoring/asset/viewer, isolated tests and evidence. Preserve all V1.0 files, the three pine geometry streams, frozen Temple/references, formal product and P22. Orthographic Auto LOD uses projected CSS pixels with hysteresis; diagnostic silhouette targets are reports, not a new acceptance rule. V1.1 remains **PENDING_REVIEW** until independent art scoring. No A2.2, formal integration or next phase follows automatically. See `docs/P23_A2_1_R1_VEGETATION_REVIEW.md`.

## P23-A1 Gate B final regression boundary

The user independently accepted the static Temple V2.2 art at 87/100 and authorized `CT-P23A1-GATE-B-FINAL-REGRESSION-001`. The frozen Paper Landmark V1.0 candidate remains in the independent P23 worktree with its original GLB, editable Blender source, atlas, art references and historical assets unchanged. Gate B engineering checks and the production specification are recorded in `docs/P23_A1_GATE_B_REVIEW.md` and `docs/P23_PAPER_LANDMARK_V1_0.md`. Engineering completion awaits final ChatGPT review; it does not authorize P23-A2 environment, A3 terrain, A4 animation, A5 scene, formal app integration or P22-B4B/C. Keep the existing DeepSeek 413 short-context and external-browser-output practices.

## P23 A2 R2 roof repair boundary

`CT-P23A1-A2-R2-ROOF-VISUAL-FIX-001` authorizes only a separate static Temple V2.2 roof backside material/UV repair in the independent P23 worktree. Keep V1/V2/V2.1, the V2.1 atlas, all 12 reference images, base/hall/finial, six roots, formal product and P22 frozen. The candidate and its dev-only viewer require independent visual review after engineering checks; the prior V2.1 score was 83/100 and did not pass. Gate B, environment, terrain, animation and formal integration remain outside this approval. See `docs/P23_TEMPLE_V22_ROOF_FIX_REVIEW.md`.

## Product

CraftTravel（纸间旅行）是一款以中国城市文化为主题的互动立体纸艺旅行 Web 应用。当前以北京和广州局部场景验证核心交互与多城市架构；世界地图和跨城旅途仍是 synthetic debug prototype。

## Stack and commands

- React + TypeScript + Vite：界面与应用外壳。
- Three.js + vendored Papercraft 0.7.0：场景、纸片结构、镜头、光影、行走。
- Vitest：纯逻辑测试。
- Commands: `npm run dev`, `npm run build`, `npm run preview`, `npm run typecheck`, `npm run test`, `npm run lint`.

## Architecture constraints

- React UI and Three.js scene stay separate. React communicates through DOM `crafttravel:*` events and the read-only `window.__craftTravel` debug surface.
- Keep `src/vendor/papercraft/lib/` identical to upstream. Protect `src/papercraft/harness.js` by default; explicitly approved minimal lifecycle extensions require a verified upstream baseline, independent patch, license/provenance record and regression tests (see `docs/PAPERCRAFT_EXTENSION.md`). All other behavior belongs in `src/papercraft/scene.js` or adapters.
- Never import Papercraft countryside example content into CraftTravel.
- New cities must be data-driven; core travel/rendering logic may not contain city-specific branches.
- Landmark IDs are globally unique across all registered cities; content and progress use those IDs directly.
- Multi-city loading stays an explicit thin `cityId -> dynamic import` map until real scale proves a broader runtime abstraction is necessary. Unknown city IDs must fail rather than fall back to Beijing.
- Geographic coordinates and artistic local scene positions are distinct data domains.
- Keep render-independent city and landmark definitions in `src/cities/`; they must not contain Three.js/Papercraft handles, DOM/storage access, animation callbacks, or mutable runtime state.
- Keep city-specific visual composition in `src/cities/<cityId>/scene.js`; the top-level `src/papercraft/scene.js` selects a city and resolves runtime handles by stable ASCII IDs.
- Travel Desk is a React product surface, not a Three.js SceneModule; entering it must dispose the active SceneHost and render with zero canvases.
- Travel Desk city cards derive from the CityDefinition registry and Progress V1 only. Do not add a second navigation/discovery store or infer geography from the desk.
- Product URLs represent only Travel Desk or a registered City Local location. Native browser history drives product navigation; synthetic debug scenes remain outside product URL state.
- Do not populate optional geographic coordinates without recording an authoritative source; never derive them from artistic `scenePosition` values.
- Runtime scene modules expose explicit `mount(context) -> instance` and idempotent `dispose()` lifecycles. `SceneHost` owns only the active instance; React owns travel/transition state.
- Region selection and travel intent are separate. `FAST_TRAVEL` and `WALK` remain distinct intents, and WALK must stay unavailable until cross-city routing is approved.
- Regional Travel Graph logic remains renderer-independent and separate from city-local movement. `distanceKm` is routing cost metadata; `paperLength` is artistic journey length and must not be used interchangeably.
- `REGIONAL_JOURNEY` is a distinct dynamically loaded scene. Pass its immutable `JourneySession` through a typed loader closure; do not add generic payload/service injection or progression ownership to `SceneHost`.
- Production `WALK` remains unavailable. Synthetic WALK prototypes must use an explicit debug action, a guided authored corridor, no persisted midway position, and no real route or fixture-region mapping.
- Journey encounters are not Landmarks. Keep `JourneyEncounter` independent from `LandmarkDefinition` and the Landmark lifecycle until real cross-domain requirements justify a shared abstraction.
- Player progress uses the single versioned `crafttravel:progress` document. Persist stable-ID domain facts only; never store scene, renderer, camera, transform, animation, or journey-midpoint state.
- New landmarks use `crafttravel:progress` only. The Temple key is migration/rollback compatibility and must not be copied for later landmarks.
- Scene code must use `src/progress/` rather than read or parse storage directly. The injected store remains pure/testable; the application runtime owns one authoritative repository snapshot to avoid lost sequential updates.
- Unknown future progress versions are read-only fallbacks and must never be overwritten by the V1 client. Corrupt or invalid V1 data may be replaced by a later valid mutation, and all storage IO remains best-effort.
- Keep display copy in render-independent, JSON-like `src/content/` definitions keyed by stable city and landmark IDs. React cards query the content registry and render generic sections; scenes continue to emit IDs only.
- Content definitions must not contain player progress, lifecycle/reveal state, renderer handles, React components, DOM nodes, or mutable runtime state. Structural definitions, display content, player progress, and scene geometry remain separate domains.

## Papercraft visual laws

- Everything visible in-world is matte cardstock with thickness; no glossy PBR surfaces.
- Upright rounded objects use slotted crosses; buildings use folded volumes; the hero is a multi-card 3D model.
- Pop-ups rotate around creases with restrained overshoot. Never substitute scale-from-zero.
- Use coloured shadows, a 24–32° macro lens, 40–55° camera pitch, and ground beyond every frame edge.
- Prints need 3+ value steps, contrasting motifs, paper fibre, cut edge, and contact shadow.

### P23-A2.1 paper vegetation scope

`CT-P23A2-1-PAPER-VEGETATION-001` authorized original four-species, three-LOD vegetation, a shared atlas, editable Blender source, independent dev preview and evidence on `codex/p23-paper-world`. P23-A1 Paper Landmark V1.0 was accepted at 87/100 and its 100 frozen files and 12 references remain protected. The subsequent V1.1 refinement was independently accepted at 86/100 and is frozen, including its Paper Environment Material V1.1 and projected CSS-pixel orthographic LOD algorithm. Preserve V1.0 and V1.1 assets, code, historical previews and references. See `docs/P23_A2_1_R1_VEGETATION_REVIEW.md` and DEC-043.

### P23-A2.2 isolated paper rock boundary

`CT-P23A2-2-PAPER-ROCK-001` authorizes only seven original paper rock variants with three LODs each, one independent material/atlas, editable Blender source, dev-only preview, tests and review evidence on `codex/p23-paper-world`. Reuse the frozen V1.1 LOD pure function without changing it. Keep all Temple, vegetation, reference and product files unchanged. Engineering delivery leaves Paper Rock V1.0 pending independent art and engineering review; it is not frozen. Water, bridge, unified review, continuous terrain, animation, formal product entry and P22 continuation remain outside this task.

### P23 A2 static Paper Temple V2 boundary

The user independently accepted R2-B R1 at 86/100 and authorized `CT-P23A1-A2-PAPER-TEMPLE-V2-001` on `codex/p23-paper-world`. The complete six-root Temple V2 is an independent static Blender/GLB and dev-only viewer candidate. Freeze historical art/reference assets and the V2.1 building atlas; do not import this model into the formal app. Engineering completion and local M4 evidence do not constitute independent visual acceptance. Gate B, terrain, environment, animation, product integration and P22-B4B remain locked pending a separate decision. See `docs/P23_TEMPLE_V2_REVIEW.md`.

### P23 A2 R1 Temple V2.1 art closeout boundary

The user independently scored Temple V2 at 81/100 and approved option B for `CT-P23A1-A2-R1-TEMPLE-ART-CLOSEOUT-001`. Temple V2.1 is a parallel, static architectural art candidate in `temple_v2_1`/`temple-v2-1`/`templeV21`, not a change to the frozen Paper Material V2.1 atlas or historical V1/V2 assets. Require actual evaluated-source and exported-GLB seam/overlap measurement with a defect negative case; design-radius calculations alone are insufficient. Preserve the six semantic roots, budgets, dev-only viewer, product build isolation and local evidence. Engineering completion does not imply independent visual acceptance. Do not start Gate B, terrain/environment, animation, formal app integration or P22-B4B without later approval. See `docs/P23_TEMPLE_V21_ART_CLOSEOUT_REVIEW.md`.

## Quality and current status

### P23 cliffA T0.1-D1 precise whitebox boundary

The user accepted the rejected R2a history archive at `40ab7a6`, authorized its normal push, and separately started `CT-P23A2-2-R1-G1-R2A-T0.1-D1-CLIFFA-001` on `codex/p23-paper-world`. D1 may add only an isolated cliffA LOD0 editable eight-module Blender source, exact approved-JSON runtime GLB, dev-only viewer, validators, tests and ignored review evidence. The original JSON coordinates, frozen 100-file manifest, 12 art references, old rock and vegetation/Temple assets, formal product, Papercraft, dependencies and build entry remain protected. D1 engineering evidence does not award the independent whitebox art score or freeze Paper Rock V3.0. Stop at ChatGPT's independent cliffA whitebox gate; R2b/R2c/G2/G3 need separate authorization. Preserve short checkpoint notes and local file-based hash/log checks under the DeepSeek 413 control. See `docs/P23_A2_2_R1_G1_R2A_T01_D1_REVIEW.md`.

### P23-A1 R2-B R1 paper architecture refinement gate

The user approved direction A after R2-B's independent 79/100 visual rejection and authorized `CT-P23A1-R2B-R1-PAPER-ARCHITECTURE-001` only. Keep all V1/R1/R2-A/R2-B assets, the V2 atlas, formal product and P22 frozen. The new architectural coupon and V2.1 material are independent candidates; the local build and review evidence do not constitute visual acceptance or a material freeze. Full Temple A2, Gate B and product integration require a later decision. See `docs/P23_R2B_R1_PAPER_ARCHITECTURE_REVIEW.md`.

### P23-A1 R2-B architectural coupon gate

The user conditionally accepted R2-A at 84/100 and authorized `CT-P23A1-R2B-PAPER-FIRST-LANDMARK-COUPONS-001` only on `codex/p23-paper-world`. This gate delivered independent roof/door/stair paper coupons and a dev-only viewer. Its independent visual score was 79/100, so the assets are retained as a frozen comparison baseline for the separate R1 refinement above. See `docs/P23_R2B_LANDMARK_COUPONS_REVIEW.md`.

### P23-A1 R2-A Paper Craft Lab gate

`CT-P23A1-R2-PAPER-FIRST-BENCHMARK-001` delivered four independent foundational paper craft coupons and Paper Material V2. Keep V1 Temple and R1 sample assets/behavior frozen. R1 visual review was 60/100; the user conditionally accepted R2-A at 84/100, permitting only the separate R2-B task above. See `docs/P23_PAPER_FIRST_REVIEW.md`.


### P23-A1 R1 local craft gate

`CT-P23A1-R1-PAPER-CRAFT-REFINEMENT-001` authorizes only independent roof, door and stair paper samples, shared material, local preview, diagnosis, targeted checks and review evidence on `codex/p23-paper-world`. Preserve the original V1 Temple. Gate A1 remains pending independent visual approval; do not begin the complete V2 (Gate A2), full Gate B or product integration from this candidate alone. See `docs/P23_R1_CRAFT_REVIEW.md`.


### P23-A1 independent paper landmark benchmark

`CT-P23A1-PAPER-LANDMARK-BENCHMARK-001` starts from main in an independent
`codex/p23-paper-world` worktree. Only a static original Temple GLB, editable
Blender source, dev-only preview, local tests/evidence and P23 documentation are
authorized. Art Direction V2.0 references are the visual target, not runtime
textures. P22-B4B/C, production routes, old city scenes and product domains
remain untouched. Gate A must stop for independent visual approval before
Gate B full regression or later P23 tasks.

- Do not claim a test or visual check passed unless it was executed.
- Validate every registered CityDefinition and add pure unit coverage when city identity, landmark identity, coordinates, mechanisms, or radii change.
- A city with multiple landmarks must keep lifecycle, proximity, reveal timing, hit resolution, and Progress writes independent by stable Landmark ID. Preserve existing debug aliases when extending a scene.
- Capture settled, mid-rise, close, and walking frames after meaningful visual changes.
- After lifecycle or transition changes, verify repeated scene switching leaves one canvas, one active debug surface, no duplicate input, and no accumulating WebGL contexts.
- Phase 0 is complete only when click movement, keyboard movement, one-time landmark construction, landmark click card, persistence, build, typecheck, unit tests, and a browser preview have all been verified.
- Current status is tracked in `docs/ROADMAP.md` and `docs/DEV_LOG.md`.

## AI collaboration workflow

ChatGPT owns product direction, architecture discussion, creative and interaction design, roadmap planning, acceptance criteria, and Codex task design. Codex owns approved implementation, debugging, verification, Git operations, and repository context maintenance. Product or architecture decisions that exceed an approved task must be recorded for discussion rather than implemented implicitly.

Before starting work:

1. Read `AGENTS.md`.
2. Read `.ai/HANDOFF.md`.
3. Read `.ai/TASK.md`.
4. Read `.ai/PROGRESS.md` and `.ai/ISSUES.md` when current state matters.
5. Read only the additional `.ai/`, `docs/`, and source files relevant to the task. Do not re-read the entire repository by default.

After completing work:

1. Run the verification required by the task and record only observed results.
2. Update `.ai/PROGRESS.md` if project state changed.
3. Update `.ai/DECISIONS.md` only for confirmed decisions; put proposals in `.ai/DISCUSSIONS.md`.
4. Update `.ai/ISSUES.md` for new risks or technical debt.
5. Update `.ai/HANDOFF.md` with Git state, changed files, tests, runtime verification, and pending decisions.
6. Update `.ai/TASK.md` with the final task status.

In `.ai/HANDOFF.md`, record the task starting baseline and delivery state instead of a self-referential “current HEAD.” Determine the live repository HEAD with `git log -1` or the remote repository.

The `.ai/` directory is the concise AI collaboration context. Formal product, art, and historical development records remain in `docs/`.
