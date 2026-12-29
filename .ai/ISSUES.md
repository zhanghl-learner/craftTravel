# Known issues and risks

P23 cliffA D1 (2026-12-29): Exact-coordinate engineering checks and final neutral six-view captures are available, but the shape's front ledges and overall paper-craft reading still require independent whitebox art scoring against the original V3 reference. D1 is not an accepted/frozen V3 asset. The 4.478-mm normalized minimum shell gap is inherited from the approved design and exact coordinate mapping, not a manufactured-board specification. The isolated 59.991-FPS M4 run does not certify 70-instance or mixed-load G3 performance. See `docs/P23_A2_2_R1_G1_R2A_T01_D1_REVIEW.md`.

P23 R2a archive (2026-12-28): The rejected V3 R2a whitebox independently scored **68/100**. T0.1-D1 has design approval but has not been built or visually accepted. The exact old scripts/assets are retained as history only; D1 must not use them as its geometry authority. Complete original evidence remains ignored locally and is separately backed up at `/Users/zhl/craftTravel-archives/P23/Paper-Rock-V3/R2a-rejected/` with a verified ZIP. This archival task tests integrity and isolation only, not D1 geometry, material or runtime. Update the D1 task's expected baseline to the real local archive commit before any explicit D1 start. See `docs/P23_R2A_REJECTED_ARCHIVE.md`.

P23-A2.2 G1 R2 (2026-12-28): **BLOCKED / REWORK_REQUIRED at Art-First V3 R2a whitebox**. Actual neutral Blender renders of two attempts still show physical cliff layers as three applied horizontal bars, the ridge as two low-poly cones rather than a broad mountain/valley fold, and a too-subtle rock shoulder. The geometry passes only preliminary export/budget checks; colors cannot resolve the structural mismatch. Stop before R2b/R2c/full regression/Git delivery under the approved task. Evidence, exact reference hashes, unrun checks and proposed structural target are in `docs/P23_A2_2_R1_G1_R2_REVIEW.md`. V2.1 remains historically rejected at 76/100; V3 R2a whitebox was subsequently independently scored 68/100 and failed; the archived candidate remains rejected.

P23-A2.2 R1-G1 R1 (2026-12-28): V2.0 G1 independently scored **75/100**, below the 85-point gate. V2.1 is an isolated engineering-complete candidate, **not** independently accepted or frozen. The cliff's broad front cut folds may still read as applied panels; its quieter back can weaken the layer story. The ridge remains at risk of reading as generic low-poly terrain, and rockA's local paper overlap is subtle at game size. The eight geometry negatives and volume masks cannot decide those visual questions. Isolated LOD0 M4 runs do not certify G3 70-instance/mixed product performance. Early long SwiftShader captures timed out; the final Metal captures completed in eight batches. Initial orbit/performance scripts selected historical V2, were corrected to V2.1 and rerun; invalid outputs were excluded. The existing Vite >500-kB chunk warning remains. Independent six-contact/three-video art review is required before any freeze or G2/G3. See `docs/P23_A2_2_R1_G1_R1_REVIEW.md`.

P23-A2.2 R1-G1 (2026-12-27): The independent V1 rock art score was **66/100**, so V1 remains historical rather than accepted. The separate V2 G1 rockA/cliffA/ridgeA LOD0 candidate has measurable 3D footprint and closed source/GLB components, but its cliff still reads as three grouped masses at some angles and the ridge folds may seem too regular. Top occupancy and silhouettes are diagnostics, not independent art acceptance. G1 awaits the user's ChatGPT review against the 85-point gate. G2 variants/LODs and G3 full-load/LOD certification have not run; isolated viewer performance cannot establish product city performance. An initial targeted E2E assertion incorrectly treated a local `blob:` URL as external; corrected rerun passed. First npm audits had sandbox DNS failure; approved network retries reported zero findings. Inherited Vite chunk-size warning persists. See `docs/P23_A2_2_R1_G1_REVIEW.md`.

P23-A2.2 (2026-12-27): Paper Rock V1.0 is an isolated candidate awaiting independent visual/engineering review. Four-angle diagnostic silhouette IoU for rockA/rockC LOD2 is about 0.587/0.586, below the suggested 0.60; cliffA/B LOD2 minimum projected widths are 0.789/0.750 of LOD0, below the suggested 0.85. These are diagnostic targets, not hard budget failures. The cliff layering still reads somewhat like applied horizontal cards at close range, and ridge peaks can read too regular at game distance. Codex self-scoring does not grant art acceptance. See `docs/P23_A2_2_ROCK_REVIEW.md`.

P23-A2.1 R1 acceptance update (2026-12-27): User independently accepted V1.1 at 86/100 and froze its assets/material/projected LOD. The shrub LOD1 IoU 0.664, far width ratio 1.184 and low canopy flatness remain nonblocking observations for A2.4, not a pending V1.1 acceptance gate. The historical candidate assessment below is retained as a dated record.

P23-A2.1 R1 (2026-12-27): V1.0 received an independent 78/100, below the 85-point art gate. The authorized V1.1 repair improves broadleaf/blossom silhouettes and orthographic Auto LOD but remains **PENDING_REVIEW**, not frozen. Four-angle crown-mask minimum IoU against LOD0 is shrub LOD1 0.664 (below the suggested 0.70), LOD2 0.602 (just above the suggested 0.60); far max projected width ratio 1.184 exceeds the suggested 1.15. Under the hard 40-triangle cap its low folded canopy can read flat at forced game scale; visual review remains necessary. These are diagnostic suggestions, not accepted exceptions or a license to relax the budget. A single isolated preview and device benchmark do not establish full city performance. See `docs/P23_A2_1_R1_VEGETATION_REVIEW.md`.

P23-A2.1 (2026-12-27): independent art review OPEN. Far broadleaf/blossom LOD retains folded paper volume but its pointed simplified silhouette differs visibly from dense LOD0; judge continuous transition video. Provisional Codex self-score 81/100 is below independent 85-point line and is not acceptance. One isolated M4 viewer result cannot establish integrated city GPU/memory behaviour. The first standalone inspector filename was discovered by Vitest and first production audit timed out; corrected/retried checks passed. Existing Vite large-chunk warning remains. See `docs/P23_A2_1_VEGETATION_REVIEW.md`.


P23-A1 Gate B (2026-12-26): engineering checks passed, final ChatGPT review remains OPEN. The user's accepted 87/100 static art review retained minor dark-blue roof seam rhythm, pale ivory base contrast and subtle game-scale fibre; no new art iteration is authorized by Gate B. Sparse orbit-video inspection and pixel masks are diagnostics, not a frame-by-frame proof of all motion. Single-building M4 figures do not establish integrated city-scene performance. `.blend` bytes differ across deterministic GLB rebuilds, while full editable-source semantics match. Production makes pre-existing Google Fonts network requests, but no P23 asset requests; main/candidate `dist` is 18/18 byte-identical. Existing Vite large-chunk warning remains. See `docs/P23_A1_GATE_B_REVIEW.md`.


P23-A1 A2 R2 (2026-12-26): independent V2.1 visual score 83/100 failed due in part to bright radial roof bars. V2.2 engineering diagnosis and backside finish repair eliminate the large pale-pixel pattern in fixed and orbit captures, but **independent art review remains OPEN**; an automated color threshold does not establish craft quality. The previously accepted hall/base are frozen. The V2.2 preview M4 result is a single-building measurement, not full-scene GPU/memory behavior. Full Gate B Vitest/E2E/audits were not run. See `docs/P23_TEMPLE_V22_ROOF_FIX_REVIEW.md`.


P23-A1 A2 R1 (2026-12-25): independent V2.1 visual review OPEN after prior V2 scored 81/100. Dense roof rhythm, repeated circular bay grid and pale ivory railing/core may still read weakly at game scale. The previous V2 review described 1.84/1.45/1.10 mm roof seam values as measured, but they came from radius/angle inputs; new evaluated-source/exported-GLB checks show actual maxima .922/.727/.551 mm and reveal V2 tile-layer penetration of 14.4–14.6 mm. V2.1 closes the tile intersection with 6.4+ mm measured clearance; the correction is documented without changing frozen V2 files. Single-building M4 results do not establish full-scene GPU/memory behavior. Gate B full tests/audits NOT RUN. See `docs/P23_TEMPLE_V21_ART_CLOSEOUT_REVIEW.md`.


P23-A1 A2 (2026-12-24): independent visual review OPEN. The pale ivory railing/core and repeated circular bay grid may be too fine or regular at game distance. Close-up isolated roof images cast diagnostic shadows without the supporting groups; judge whole-building images as well. First V2 Metal sample included screenshot overhead (57.69 FPS); clean 30 s repeat reached 59.99 FPS, both raw results retained. The local browser/Blender checks do not replace Gate B full tests, product GPU/memory profiling or final art scoring. See `docs/P23_TEMPLE_V2_REVIEW.md`.


P23-A1 R2-B R1 (2026-12-24): engineering passed, independent six-dimension visual review OPEN. Three-bay door has a decorated front but flat rear and repeated square apertures; roof improvement and V2.1 texture difference are subtle at game scale; distant ivory stair remains pale despite corrected neutral diagnostic lighting. The local 78° roof coupon and SwiftShader numbers cannot establish the complete Temple silhouette or M4 Metal performance. No V2.1 material freeze, full Gate B or product regression is claimed. See `docs/P23_R2B_R1_PAPER_ARCHITECTURE_REVIEW.md`.

P23-A1 R2-B (2026-12-24): independent six-dimension visual scoring remains OPEN. The isolated roof has no structural support and sector boundaries may be subtle at game scale; the door can read as a stencil rather than finished architecture, and the light stair can lose contrast. The tab/slot geometry and 51.8° noncoplanar fold passed inspection but visual credibility needs review. No complete Temple or M4 Metal benchmark was measured. R2-A preview texture disposal defect was fixed and targeted browser counts passed; this does not prove global GPU/heap leak freedom. See `docs/P23_R2B_LANDMARK_COUPONS_REVIEW.md`.

P23-A1 R2-A: R1's independent visual score was 60/100, so the previous roof and door remain rejected. The new abstract lab's cardstock impression at game scale is unapproved; its material comparison is a runtime repack of the frozen R1 atlas, not a rebuild of R1 geometry. Blender 5.3.1 saved different `.blend` bytes on repeated runs although GLB and PNG hashes matched; the current manifest hashes the delivered editable file. Hardware M4 performance and full-product regression are deferred by the visual gate.


P23-A1 R1: V1's brown base top is confirmed as a `ring()` face/material-index error. R1 corrects indexing in its independent arc coupon, while V1 remains intact for comparison. The coupons are not a complete six-group Temple; full silhouette, actual device performance and product isolation are unverified until approved later gates. Independent Gate A1 art review is pending.


P23-A1 Gate A: independent visual review is pending. The current geometric
paper model has no fibre texture/print; close inspection may still read as
faceted low-poly rather than handcrafted card. The old main product is not
integrated or replaced. Gate B production-build byte comparison, full tests,
audit and lifecycle stress are deferred until visual approval. The 141 draw
count leaves only 9 calls below the A1 preview suggestion of 150.


## ISSUE-015 — Local Journal recovery and photo privacy remain limited

- Status: PARTIALLY MITIGATED by P20-F complete Journal backup/restore within its supported budget.
- Evidence: Journal V1 stores original photo Blobs in browser IndexedDB. The Repository checks MIME, size and signature, and the photo UI additionally checks browser decoding. Original Blobs retain EXIF/GPS. P20-F adds complete Journal ZIP backup and non-destructive atomic restore for supported datasets, with original-byte and Chromium transaction evidence. ZIP is unencrypted; cloud sync and metadata sanitization remain absent.
- Impact: Browser data clearing, quota eviction or device loss can remove memories; any later share/export path could expose embedded metadata unless separately handled.
- Current action: P20-C presents local-only IndexedDB photo storage, metadata and loss risks in the Journal UI. The user must save and safeguard the ZIP; the 64 MiB archive/content and 8 MiB JSON budgets, photo pixel/format restrictions, future-version refusal and transaction verification deadline may reject larger datasets. No automatic recovery or privacy sanitization is promised.

## ISSUE-001 — `scene.js` owns too many responsibilities

- Status: Further mitigated by `CT-P5-SCENE-TRANSITION-001`
- Evidence: Beijing palette, ground, vegetation, Temple geometry, and local visual composition now live in `src/cities/beijing/scene.js`; `src/papercraft/scene.js` remains responsible for lifecycle/reveal orchestration, movement, persistence, events, and debug state.
- Remaining impact: Explicit mount/dispose and host ownership are now separate from Beijing orchestration, but the top-level Beijing scene still combines lifecycle, movement, persistence, events, and debug concerns; a complete City Runtime does not yet exist.

## ISSUE-002 — Proximity and construction lifecycles are semantically detached

- Status: Further mitigated by `CT-P9-SECOND-CITY-001`
- Evidence: Temple `historical-construction` and Canton Tower `vertical-assembly` both use the same durable Discovery/Presence/Reveal reducer while keeping renderer timelines local. Persistence occurs only after reveal completion and restore bypasses first-reveal animation.
- Remaining impact: Presence remains semantic-only; real asset streaming/unloading is not implemented.

## ISSUE-003 — City data is not extracted

- Status: Resolved for the current two-city foundation
- Resolution: Beijing/Temple and Guangzhou/Canton Tower use the same render-independent definitions, validation, stable-ID registry, optional geography boundary, and artistic positions without schema changes.
- Remaining scope: Large-registry loading, asset manifests, and production authoring workflow remain future work.

## ISSUE-004 — Landmark content is hardcoded in React

- Status: Resolved for the current Landmark content foundation by `CT-P8-CONTENT-001`
- Resolution: Temple and Canton Tower copy live in city content modules; React stores an active ID and renders both through the same generic registry path with no Guangzhou-specific JSX.
- P14: Source/evidence records and generic provenance display now cover the two current Landmarks. External loading, schema versioning, localization and time-sensitive travel content remain future decisions.

## ISSUE-005 — Persistence capability remains local-only

- Status: Mitigated by `CT-P7-PERSISTENCE-001`
- Evidence: `crafttravel:progress` V1 now validates and preserves Landmark discovery, Journey completion, and Encounter discovery through one best-effort repository; the Temple legacy key migrates without being deleted, and unknown future versions are protected from overwrite.
- Evidence added by P9: Temple and Canton Tower discoveries coexist and restore independently; Canton Tower adds no legacy or feature-specific key.
- Remaining impact: There is no midway Journey resume, timestamps, reset/import/export, account/cloud sync, server persistence, or multi-device conflict policy.

## ISSUE-006 — Movement is not pathfinding

- Status: Open
- Evidence: Beijing click movement is direct steering to a clamped raycast destination. Regional Journey now consumes a JourneyPlan and constrains the same direct movement to an authored paper corridor.
- Impact: The guided synthetic corridor prevents off-route wandering but is not NavMesh/pathfinding. Beijing local movement still has no reliable navigation around general blockers and rivers.

## ISSUE-007 — Automated coverage is narrow

- Status: Mitigated by `CT-P17-E2E-FOUNDATION-001`; remains open for broader device and performance coverage.
- Evidence: P17 adds isolated Playwright browser tests for direct links, history, canvas lifecycle, dual Beijing discovery, Progress V1 reload, genuine model pointer clicks, Desk counts, Guangzhou and the synthetic World Map. Vitest retains 190 pure logic tests across 28 files. The E2E runner captures page errors, console errors, unhandled rejections, failed screenshots, traces and runtime diagnostics.
- Remaining impact: Long-session memory/performance, mobile devices, visual quality across platforms, and all Journey flows are not covered by this first browser suite.

## ISSUE-008 — Main production chunk size

- Status: Open; re-verified 2026-12-12
- Evidence: P9 keeps index 214.37 kB / 69.03 kB gzip, Guangzhou 13.65 kB / 6.23 kB gzip, Beijing 15.87 kB / 7.21 kB gzip, World Map 7.10 kB / 3.20 kB gzip, Regional Journey 9.05 kB / 4.17 kB gzip, and shared harness 870.44 kB / 241.68 kB gzip. Vite still warns about the shared harness chunk.
- Impact: Future city growth requires code/asset splitting and performance budgets.
- Current action: Both cities, World Map, and Regional Journey remain separate dynamic chunks. Further shared-runtime splitting remains outside this task.

## ISSUE-009 — Locked development-tool dependency vulnerabilities

- Status: **RESOLVED for the audited dependency baseline** by P19-A and `CT-P19B-MODERATE-DEPENDENCY-FIX-001` on 2026-12-12. This status is scoped to the current lockfile and current advisory data.
- Evidence: P19-A updated Vite/Vitest/mocker and fixed the Critical/High findings. P19-B updated the sole direct lint dependency `typescript-eslint` 8.48.1 → 8.75.0, its matching `@typescript-eslint/*` children, and the affected nested `minimatch` 9.0.9 → **11.0.12**, above the common 11.0.8 fix floor. After normal `npm ci`, full and production-only `npm audit --json` both exited 0 with **zero Critical, High, Moderate or Low package nodes**. The seven previous Moderate nodes and two minimatch GHSA IDs are absent. See `docs/DEPENDENCY_SECURITY.md` for the before/after evidence.
- Compatibility: `npm ls --all` reported no dependency problems. ESLint Flat Config retained TypeScript, React Hooks and React Refresh rules; typecheck, 190 Vitest tests, lint, build and two 10/10 Playwright runs passed. No business, test or tooling-config file changed.
- Residual scope: Zero reported npm advisories does not establish absolute safety or cover future advisories, deployment configurations or unscanned artifacts. Re-audit after lockfile changes and when new advisories appear. Deployment builds still need dev dependencies for the Vite React plugin; external deployment environments were not inspected.

## ISSUE-010 — Documentation drift

- Status: Resolved
- Resolution: Resolved by `CT-P0-CLOSEOUT-002` on 2026-12-08.
- Evidence: README, product design, roadmap, test plan, and city development guide now distinguish the current one-time construction from historical folding prototypes and pending long-term reveal language.

## ISSUE-011 — Authoritative city and landmark geography is not sourced

- Status: BLOCKED / source authorization unresolved
- Evidence: No authoritative Beijing, Guangzhou, Temple, or Canton Tower coordinate source is recorded; their optional `geo` fields remain absent.
- Impact: Future nationwide projection and map placement cannot rely on CityDefinition geography yet.
- Current action: The geography foundation and province preprocessing pipeline support explicit CRS, provenance, MultiPolygon data, and dataset-derived bounds, but no authorized production province source or city/capital coordinates are integrated. Do not derive them from artistic `scenePosition`, polygon centroids, random repositories, or unknown-license data.
- P12 gate: Standard maps are references, not an identified GIS boundary license. Tianditu and official results require exact dataset/CRS plus written derivative, redistribution and commercial rights; a separate map-review path remains unresolved. See `docs/DATA_SOURCES.md`.
- P13: Inquiry package prepared in `docs/geography-inquiry/`; awaiting external written evidence. Status remains BLOCKED.

## ISSUE-012 — World Map renderer is synthetic-only

- Status: Open by design
- Evidence: `/?scene=world-map-test` consumes `synthetic-world-map-processed`, labels itself `SYNTHETIC GEOGRAPHY / NOT PRODUCTION CHINA MAP`, and contains only Fixture North/South.
- Impact: Renderer behavior is validated, but the prototype cannot represent or be published as a real China map.
- Current action: Keep the default entry on Beijing. Require authorized province data, derived-data permission, and compliance review before production promotion.
- P12: Synthetic renderer cannot be promoted until all production GEO-GATE conditions pass.

## ISSUE-013 — Production navigation history is not yet defined

- Status: Open; introduced by P10.
- Evidence: Travel Desk navigation is session-local React state with no URL, browser-history, deep-link, or last-location persistence.
- Impact: Reload/back/deep-link behavior is intentionally unspecified for future production use.
- Current action: Decide navigation policy before adding a router or persistence fields.
- P11 update: Mitigated by native product URL/history support. Future startup landing policy, account-aware restore, and route syntax remain open.

## ISSUE-014 — Summer Palace miniature needs a visual refinement pass

- Status: PARTIALLY MITIGATED by `CT-P16-SUMMER-VISUAL-001` on 2026-12-12.
- Evidence: Isolated software-WebGL captures at 1440×900 and 1024×768 show a larger printed lake, staggered hill folds, and two upright folded-volume pavilions at the completed and restored poses. The Summer site stays inside both initial frames after shifting the existing camera subject toward the midpoint of the two Beijing landmarks. The nearby pine and stray ground drift marks no longer overlap the garden ring. The mid-rise view separates lake, hill and pavilion phases; no visible clipping or z-fighting was observed in the captured views.
- Remaining impact: The far initial view is still small and intentionally softened by the macro depth-of-field lens; the paper site reads clearly only when approached. This is not yet a polished distant landmark silhouette, so the issue remains open for a later visual acceptance pass. Captures: `/private/tmp/crafttravel-p16-final-{initial,mid,revealed,restored}-{1440x900,1024x768}.png`.

P20-D note for ISSUE-015: Canvas PNG export is flattened artwork, not full Journal backup/recovery. Original stored photo metadata is untouched. ISSUE-015 remains OPEN; ISSUE-009 remains RESOLVED for audited baseline, ISSUE-014 PARTIALLY MITIGATED, and Production Geography BLOCKED pending P13 written evidence.

P20-F supersedes earlier historical statements that full Journal backup/recovery is absent: bounded ZIP recovery is now implemented and tested. ISSUE-015 remains only PARTIALLY MITIGATED because custody, unencrypted original metadata and unsupported/over-limit datasets remain risks.

P20-F ISSUE-009 re-audit: fflate 0.8.4 is now a pinned direct runtime dependency at its pre-existing locked version. Full and production-only audit both returned zero findings on 2026-12-13; status remains RESOLVED for this audited baseline.

## ISSUE-016 — Editorial sources may be inaccessible; old lookup edges remain

- Status: Open for later old-card/source maintenance; P21-A new Guide evidence is supported by accessible alternatives.
- P21-A 2026-12-13: old UNESCO Temple page could not be opened and system curl returned a JS/cookie challenge; old Guangzhou culture page failed web open and curl returned a 404 body. Search summaries were not used as supporting full text. Beijing parks bodies and official Arup Chinese PDF/Haizhu government maintenance page were actually read; new data uses those supported facts. See docs/CULTURAL_GUIDE_EVIDENCE.md for locators, failed attempts and conservative history coverage.
- Read-only audit also noted old object-registry lookup prototype keys and old Temple column-symbolism language. Those pre-existing APIs/copy are outside P21-A permission and were not changed or copied as evidence. New Guide uses a private Map plus source membership Set. A separate approved task is needed for old lookup/copy changes.
- No new history gap is concealed as a verified claim. ISSUE-008 stays OPEN (shared harness size); ISSUE-009 RESOLVED for audited baseline; ISSUE-014 and ISSUE-015 PARTIALLY MITIGATED. P20-F's 64 MiB/image limits, unencrypted original metadata and user-custody risk remain. Production Geography BLOCKED; third city deferred.

## ISSUE-017 — Cultural Guide cannot suspend an existing scene movement destination

- Status: RESOLVED for the original destination/Reader isolation blocker, following ChatGPT static R1 engineering acceptance. Independent manual visual acceptance and the explicitly unverified OS/audio/profiling boundaries remain separate. Historical diagnostic notes below are retained.
- Historical evidence: isolated Chromium diagnostic at commit 3481488:tests/e2e/culturalGuide.e2e.ts (now migrated to docs/SCENE_SUSPENSION.md). Real ground→Temple model pointer clicks leave an autonomous destination active after the card opens. A native modal, window-capture movement-key barrier and released key states still allow 5.3736 paper units of hero-root movement in 0.8 fixed seconds. This is not idle animation or a missing pointer overlay.
- Cause: Beijing/GZ step callbacks continue destination→api.steer; harness walking gives steering priority over keys. No existing UI pause contract stops this destination, residual movement, camera follow or construction. Native modal inertness and stopPropagation do not pause the animation loop.
- Historical B/B0 decision request is superseded by explicit P21-B1 permission for a controlled minimal harness extension. Lower-level control now exists; Host lease ownership/reader integration remain separate, unimplemented work. Production UI must not mutate debug handles.
- Diagnostic artifacts and exact positions/anchors are recorded in HANDOFF. Test passing means the blocker is reproducible, not that Guide isolation passed.

P21-B0 update for ISSUE-017 (2026-12-13): **OPEN / BLOCKED** after the approved owned-adapter feasibility gate. An instance-only loop wrapper freezes both real cities exactly, but release after destination/gesture cancellation still produces 0.916560–1.348164 root displacement in a 0.8 s wall-clock observation. H exposes no supported reset of private steering/velocity/keys/drag/camera state; no production feature delivered. The previous default culturalGuide.e2e.ts assertion is now historical documentation in docs/SCENE_SUSPENSION.md; new opt-in tests/diagnostics fixtures reproduce the automatic-loop blocker in both cities. Recommended upstream API extension, approved fork or semantic revision require a separate decision. Other issue/geography gates are unchanged.

P21-B1 update (2026-12-13): user explicitly approved the minimal local lifecycle extension after exact MIT/original-byte verification. H.start control and shared typed city adapter now clear private and owned intent without rollback/debug controls; targeted dual-city pause/resume and partial construction pass. Full final regression status is in HANDOFF. ISSUE-017 stays OPEN / PARTIALLY MITIGATED pending ChatGPT acceptance, Host ownership and real reader integration. Prior B0 failed-resume evidence remains historical, not a claim that the new control fails. ISSUE-008/016 OPEN, 014/015 PARTIALLY MITIGATED, geography BLOCKED and third city deferred.

## ISSUE-018 — Controlled Papercraft extension has a maintained patch boundary

- Status: OPEN maintenance constraint introduced by explicitly approved P21-B1, not a known runtime failure.
- Only the documented 0.7.0+crafttravel.1 lifecycle diff is approved. Future upstream upgrades or new harness behavior must reverify exact source/license, update the independent patch/hash manifest and pass reconstruction plus lifecycle/full regressions; vendor remains byte-identical. No automatic upstream sync or broader fork scope is authorized.
- Current evidence and offline checks are in docs/PAPERCRAFT_EXTENSION.md and patches/papercraft/. Reader ownership/integration remains ISSUE-017.

P21-B2 ISSUE-017 update: B1 accepted via static engineering review. Host generation-bound ownership and app-side synchronous transition gate are implemented; full task verification is in HANDOFF. Do not mark RESOLVED: actual Reader opening/closing, StrictMode consumer cleanup, navigation-driven hiding/focus/scroll/source links are not implemented or accepted. ISSUE-018 patch-maintenance boundary unchanged.

## ISSUE-019 — Pre-existing asynchronous candidate DOM boundary

- Status: OPEN separate architecture boundary, not a new browser-reproduced regression. Existing module.mount may allocate DOM before resolving its Promise; original Host disposes a superseded candidate only after it resolves. B2 intentionally preserves that loading/cleanup contract.
- Evidence: original/current SceneHost requestId gates and controlled deferred-mount unit cleanup tests. Real browser supersession is tested at deferred loader boundary, not a forced partially mounted DOM candidate. No ownership access exists before commit, and stale leases cannot affect a replacement. Fixing potential temporary overlapping canvases would require a separately approved loading/adapter contract; no such redesign was performed or claimed.

P21-B R1 update (2026-12-13): P21-A/B1/B2 statically accepted; B0 diagnosis accepted. Actual product Reader is implemented above the frozen Lease API, including modal focus/body scroll, independent chapter/observation sources, user-only acquire, session identity, normal-close release, StrictMode attachment replay guard and navigation hiding through Host invalidation. First real Tab-loop issue reproduced in both cities and repaired with scoped focus cycling; no input/scene/runtime workaround. Final test state is in HANDOFF. ISSUE-017 remains PARTIALLY MITIGATED until final R1 verification and ChatGPT acceptance; no claim of real OS blur, complete audio pause or GPU profiling.018/019/008/016 remain OPEN,014/015 PARTIALLY MITIGATED,009 applies only to audited baseline; Production Geography BLOCKED and third city deferred.

R1 final engineering evidence:335unit and consecutive45/45 full browser suites (12.4/12.8m, retries0) pass. Actual Reader opening/closing/reopen, two-city real-motion isolation/recovery, chapters/sources/focus/scroll, strict navigation hiding and retained old-state/canvas cleanup are now proven within the recorded browser scope. ISSUE-017 remains PARTIALLY MITIGATED pending ChatGPT R1 acceptance; engineering evidence supports closing the original destination-isolation blocker upon acceptance, not expanding OS/audio/GPU guarantees. Raw refusal/fault, rollback and actual owner-unmount coordination are controlled pure tests, not forced browser failures. All other issue/geography/third-city gates unchanged.

P21-C intake: ChatGPT has statically accepted R1. ISSUE-017 original destination/Reader isolation blocker is RESOLVED within R1's actual dual-city/modal/navigation evidence. Independent manual visual acceptance remains pending; OS blur/hidden, complete audio pause and GPU/heap checks are not added guarantees. ISSUE-018/019/008/016 OPEN,014/015 PARTIALLY MITIGATED,009 audited baseline only; production geography BLOCKED, third city DEFERRED.

P21-D ISSUE-014 note (2026-12-14): the three-landmark read-only audit confirmed Temple tiers/roof, Summer lake/hill/pavilions and Canton waist/assembly silhouettes are legible at normal approach and the true mid-rise frames separate their stages. At the 1440 initial overview Summer Palace is still small and softened by the approved macro-lens depth of field. P21-D made no camera/geometry/material change and did not close the distant-view portion. Status remains PARTIALLY MITIGATED / open.

P21-D ISSUE-016 note (2026-12-14): all four current Guide sources were re-read with normal TLS and returned HTTP 200; 9 chapters and 9 cultural observations verify, while 6 papercraft observations verify against project code. The old UNESCO page still returns 403 with a Cloudflare challenge, the old Guangzhou page still returns 404, and the old Temple card's column-symbolism wording is not supported by the current Beijing Parks body. The plain-object legacy source lookup also remains. No old content/source/API was edited; the release/content gap stays OPEN/P1.

## ISSUE-020 — Journal save retains the previous scroll position

- Status: OPEN, P2 usability; discovered during P21-D real-App audit on 2026-12-14.
- Evidence: baseline and after artifacts `/tmp/p21d-baseline-audit/journal-saved-1024.png` and `/tmp/p21d-after-audit/journal-saved-1024.png`. After saving a prefilled Journal entry, the shell remains at the scroll offset used to press Save, so the page header and save confirmation can be above the viewport while the saved card starts near the top edge.
- Impact: The entry is saved correctly and Progress remains unchanged; a keyboard/pointer user may need to scroll up to read confirmation or use the header return action.
- Current action: P21-D only allows Journal presentation/CSS changes, so component scroll-reset behavior was not changed. A separately approved Journal UI task should define focus/scroll restoration after save without changing schema, identity, backup or Progress behavior.

P21-D closeout gate: 357/357 unit and consecutive 59/59 Chromium full runs passed on identical source/tests, zero retries; types/lint/build/patch/audits/protected/old-test checks pass. ISSUE-017 remains RESOLVED within its recorded R1 scope; ISSUE-014/015 PARTIALLY MITIGATED; ISSUE-008/016/018/019/020 OPEN; ISSUE-009 RESOLVED only for this audited lockfile baseline; production geography BLOCKED; third city DEFERRED; P22 not started.
