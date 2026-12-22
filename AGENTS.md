# CraftTravel agent guide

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

## P22-A isolated sandbox visual exception

The user-confirmed P22-A direction allows a separate Beijing Temple visual prototype to explore a cozy miniature low-poly style with solid geometry, continuous sculpted terrain, matte materials and a different lighting setup. This exception is strictly limited to `sandbox-preview.html`, `src/sandbox/**`, sandbox-only tests and sandbox documentation. It does not change the rules above for the formal CraftTravel product, official `src/app/**`, `src/cities/**`, Papercraft runtime, `src/content/**`, Progress, Journal, navigation or existing assets. No harness/vendor change, production entry integration, new engine, runtime network request or external asset is authorized by this exception.

## P22-A R2a isolated asset-benchmark exception

The user-approved `CT-P22A-R2A-ASSET-BENCHMARK-001` allows license-verified, selected CC0 environment GLBs and an original Blender-authored Temple benchmark under `src/sandbox/assets/`, their reproducible generators under `tools/art/`, and the independent `sandbox-assets-preview.html` / `src/sandbox/asset-review/**` viewer. This is asset review only: it does not authorize R2b landscape reconstruction, R2c camera/exploration changes, P22-B Runtime/Host integration, formal-product imports, production-build entry changes or external runtime requests. All original product, Papercraft, dependency, configuration and old-test protections remain in force.

## P22-A R2b isolated landscape exception

The user-approved `CT-P22A-R2B-SANDBOX-LANDSCAPE-001` permits a separate `sandbox-landscape-preview.html` and `src/sandbox/landscape/**` real-time single-camera landscape prototype, its derived Temple/LOD GLBs under `src/sandbox/assets/landscape/`, native Blender derivation tools, new sandbox-only tests and documentation. It may reuse existing sandbox visual/movement helpers without altering their old behavior. It does not authorize official app/scene/runtime integration, second cameras, R2c polish, P22-B/C/D/E/F, production asset loading, dependency/config changes or replacement of the formal papercraft product. Old R1/R2a previews, historical assets and tests remain protected.

## P22-B0 isolated landscape lifecycle

`CT-P22B0-SANDBOX-LIFECYCLE-001` permits a per-instance, type-only-compatible
`CityInteractionLifecycle` pause/resume capability only in `mountLandscape` under
`src/sandbox/landscape/`, with sandbox-only tests/docs. It adds no Lease, Host, formal Runtime,
production entry, storage or public debug writer and does not authorize B1 or later migration.

## P22-B2 controlled Beijing sandbox product entry

`CT-P22B2-BEIJING-SANDBOX-INTEGRATION-001` explicitly permits the existing Beijing
city to opt into its sandbox runtime through `?city=beijing&runtime=sandbox`, the
minimal Beijing/Travel Desk entry and return controls, and an instance-owned
readiness and quality bridge. Missing `runtime` remains the complete Papercraft
product. Keep the sandbox dynamically imported, with one SceneHost owner and no
Progress, Journal, Guide, hotspot or discovery writes in the sandbox. This
exception does not authorize art/asset/LOD, Papercraft/vendor, SceneHost/Lease,
city/content definition, storage schema, global debug writer, dependency or
test configuration changes. B3 and later migration still need separate approval.

## Quality and current status

### P22-B3 formal sandbox discovery boundary

The approved `CT-P22B3-LANDMARK-PROGRESS-INTEGRATION-001` permits only the
explicit Beijing sandbox product variant to inject the existing Progress
repository into an instance-owned Temple discovery controller. Real player
proximity within the 11.7-unit plaza radius starts the existing 3.4-second
six-group construction; only completion marks `temple-of-heaven`. A restored
discovery starts fully built. Activation follows SceneHost readiness and
current-instance acceptance. Isolated previews and B0/B1 adapter mounts stay
full/replayable without Progress writes. This does not authorize B4, Guide,
hotspots, Journal, schema/store, art/assets, SceneHost/Lease or debug writers.

### P22-B4A Beijing sandbox cultural Guide boundary

`CT-P22B4A-CULTURAL-GUIDE-INTEGRATION-001` permits the explicit Beijing
sandbox product variant to open the existing Temple cultural Guide after
completed or restored discovery. Reuse the single GuideSessionOwner, existing
SceneSuspensionLease, Guide content and Reader with sandbox-specific context
copy. The opener rechecks the current ready instance, generation, completed
landmark and Progress/session-unsaved eligibility. The Reader is user-initiated
and does not create discovery or Journal writes. This approval does not include
three-dimensional hotspots, Journal integration, new cultural facts,
art/assets, Progress/Host/Lease contracts, other cities or B4B/C.


- Do not claim a test or visual check passed unless it was executed.
- While Vite serves browser tests, write Playwright output and HTML reports outside the served repository tree, then copy evidence into ignored `frames/` after the server stops. Vite can reload pages when trace artifacts appear under its root; keep fixed ports, timeouts, retries and assertions unchanged when isolating output.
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
