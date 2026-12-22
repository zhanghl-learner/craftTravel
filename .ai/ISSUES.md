# Known issues and risks

B4A closeout (2026-12-22): The explicit Beijing sandbox Temple Reader passed
engineering, browser, performance and local visual capture gates. ISSUE-021
remains OPEN for B4B 3D hotspots, B4C Journal and broader content migration.
The Reader permits a finished unsaved session to read but does not turn it
into persisted discovery. No cross-tab live sync or OS background/resume was
verified. Independent visual/video acceptance is pending. Full `npm audit`
was blocked by registry HTTP 400, timeout and DNS failure; production-only
audit succeeded with zero findings. Existing >500 kB Three chunk warning and
hardcoded E2E port remain.


B3 closeout (2026-12-21): B2 visual/video was ACCEPTED per B3 intake. Formal
Beijing sandbox Temple discovery and shared Progress V1 passed engineering
gates; ISSUE-021 remains OPEN for Guide, hotspots, Journal, other landmarks,
content and broader migration. Storage failure/future-version sessions can
finish visually without persisting the main Progress document; the existing
best-effort Temple legacy marker may still be written. Cross-tab live sync,
actual OS background/resume and independent visual/video approval remain
outside observed B3 evidence. Existing >500 kB Three chunk warning and
hardcoded E2E port remain.


B2 closeout (2026-12-20): B1 adapter and its independent visual review are
ACCEPTED per the approved B2 task. ISSUE-021 remains OPEN for the deferred
Progress, Guide, hotspot, Journal, content and discovery migration. Its older
statements that no adapter or production entry exists describe historical
P22-A/B0 snapshots; B2 now adds only the explicit Beijing sandbox preview.
The 30 s readiness deadline, failure recovery, default lazy-load isolation and
real-hardware budget passed the final B2 engineering gates (HANDOFF). The
preview still has no Progress/Guide/hotspot/Journal migration; it is not a
complete Beijing replacement. Independent dynamic visual/video review and
actual OS background/resume remain unverified. The existing >500 kB Three.js
bundle warning and hardcoded E2E 4184 port remain. No B3 work is implied.

P22-B0 note: isolated landscape lifecycle capability is implemented and browser-verified.
The follow-up found a reentrant RAF cancellation issue in the original candidate. The
generation guard passes the targeted reproduction and both revised full suites.
Hardware and visual evidence is recorded in HANDOFF.
ISSUE-021 remains OPEN: no SceneHost adapter, Lease/token ownership, formal migration or
production integration exists.

Current ISSUE-022 status (V3): **ACCEPTED FOR THIS STAGE** at Art V1.0 independent85/100;
remaining art debt non-blocking. Historic REWORK_REQUIRED text is retained only as history.
ISSUE-021 remains OPEN (sandbox is dev-only; no formal SceneHost/Runtime/Lease/Progress/Guide/
hotspot integration). Software-WebGL legacy RAF timing sensitivity remains a V2 test risk.

ISSUE-022 current status: Art V1.0 was user/ChatGPT accepted at 85/100 and Gate 4b statically
accepted; remaining water/light/landscape richness is non-blocking art debt. Older
REWORK_REQUIRED entries are historical. R2c-R1 spatial LOD is implemented, but final M4 matrix
after the last shadow-budget adjustment remains pending; ISSUE-021 stays OPEN.

R2c note: click targets now clear after 0.35s without progress; standard/high quality and
explicit InstancedMesh disposal are verified. Real M4 Metal sustained exploration measured
60 FPS (three 30s samples, P95 16.7ms). Advisory 180 draws not reached (233), while hard
budgets pass. ISSUE-021 OPEN; P22-B not started.

ISSUE-022 Gate 4b note (2026-12-16): user accepted R2b-R2 Art V1.0 and ChatGPT independently
scored 85/100. Gate 4b completed two full 77/77 runs and production/freeze protection. The
previous art rework issue is accepted for this stage; water/light/landscape richness beyond
the accepted direction is non-blocking art debt. ISSUE-021 remains OPEN and R2c is unstarted.

ISSUE-022 R2b-R2 note: old twig protrusion, regular cone mountains and pillar cliffs are
replaced and locally verified. Independent visual score/sign-off remains pending, so
ISSUE-022 stays REWORK_REQUIRED/pending review; ISSUE-021 and historical risks unchanged.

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

## ISSUE-021 — Sandbox visual prototype is dev-only and has no formal runtime/content mapping

- Status: OPEN by design; P22-B prerequisite, not a regression or release blocker for the formal paper product.
- Evidence: `sandbox-preview.html` is reachable in Vite dev and is intentionally absent from the production build. `mountPrototype` has a local mounted/disposed handle with one renderer/canvas/RAF and preview-only construction; it does not expose `MountedScene.instanceId`, `CityInteractionLifecycle.suspend/resume`, SceneHost ownership/Leases, transition hiding or Reader input coordination.
- Content boundary: semantic groups `base/hall/roofLower/roofMiddle/roofUpper/finial` are stable prototype names, not P21 anchor keys. Six papercraft observations and their source copy still describe paper construction, and old `tier-wall`/`upper-roof` anchor points target paper meshes. No hotspot, Guide or content record was changed.
- Impact: The prototype is suitable only for visual review at `/sandbox-preview.html`; it is not a production replacement. 375×667 covers only the control/instruction surface, not mobile 3D.
- Current action: P22-B must separately design and prove the runtime adapter, pause/resume semantics, camera/input ownership, storage isolation and content/anchor migration. No automatic next task is authorized.

B1 intake (2026-12-19): B0 R1 has independent visual acceptance. B1 adds only an
isolated SceneHost adapter Gate and tests; it does not add a production loader,
route, content/Progress/Guide/hotspot mapping or migration. ISSUE-021 remains OPEN.
The B0 historical 83/85 timing failure and controlled-visibility limit remain.

B1 stop (2026-12-19): on the unchanged final 91-case freeze, one complete
round passed and two rounds failed distinct existing timing assertions
(`cityLifecycle.e2e.ts` Beijing construction delta 1.5666 vs >1.6;
`culturalExperiencePolish.e2e.ts` Summer hotspot count 1 vs 2). The B0
historical timing risk may have risen; causation by B1 is unproven because
the adapter is dev-only and the failing formal code was unchanged. Preserve
traces and request a separate baseline/stability decision before B1 acceptance.

B1 R1 closeout (2026-12-20): old Summer one-label failure reproduced twice on
detached B0, including an output-isolated A/B sample; Beijing's old B1 trace
showed a one-second polling gap before its 15 s deadline but its targeted B0/B1
samples did not reproduce the timeout. The two original cases retain their
thresholds and timeout after test-only synchronization fixes. A/B attribution
is limited by small samples and the first B1 comparison's Vite artifact reloads;
that run is retained only as historical evidence. A B0 full diagnostic 84/85
failed solely because an unchanged sandbox test hardcodes port 4184 while the
separate B0 server used 4185. Two final 91/91 candidate runs with output
outside Vite root passed; this closes the R1 engineering regression gate, not
the dev-only product boundary. ISSUE-021 remains OPEN; independent visual review
is pending, and B2 is unstarted.

R1 boundary note (2026-12-18): the isolated B0 lifecycle is undergoing the approved
`CT-P22B0-R1-LIFECYCLE-VISUAL-CLOSEOUT` acceptance repair. Its test isolation,
held-key quarantine and fail-closed paths do not create a SceneHost/Lease adapter,
formal Progress/Guide/hotspot mapping or product entry. ISSUE-021 stays OPEN;
independent B0 visual review is still pending.

P22-A closeout note: production build is byte-identical to `ac516fb`, and formal protected paths/product tests remain unchanged. Existing ISSUE-008/014/015/016/017/018/019/020 statuses are unchanged by the isolated sandbox work.

R1 art-quality note (2026-12-14): ISSUE-021 remains OPEN by design. R1 improves the isolated prototype and adds owned local procedural textures, but does not add SceneHost/Lease/suspension, Progress writes, Guide/hotspot anchors, formal input coordination or migration. The final default 187 draw calls remains below the approved200 budget; actual user visual acceptance and all production integration remain outstanding.

R2a asset note (2026-12-15): ISSUE-021 remains OPEN. The new Blender Temple and selected CC0 Quaternius GLBs live only in the isolated asset reviewer; its six semantic nodes are not P21 anchors and the viewer is not a Runtime/Lease implementation. Asset delivery is under15MiB and the production build is unchanged, but user acceptance, R2b scene reconstruction, R2c camera/exploration and all formal migration remain outstanding.

R2b landscape note (2026-12-16): ISSUE-021 remains OPEN. The new walkable landscape uses its own surface/collision/ownership rules and derived runtime GLBs, not SceneHost/Lease/Progress/Guide/hotspot contracts. Software-WebGL budgets pass, but hardware M4 60/30 FPS sustained exploration remains unmeasured; rear hills/forest density and waterfall detail remain visual residuals. R2c/P22-B onward and formal replacement are not implemented.

## ISSUE-022 — Sandbox Art V1.0

- Current status: **ACCEPTED FOR THIS STAGE**. The user signed off R2b-R2 Sandbox Art V1.0;
  ChatGPT's independent score is 85/100, and Gate 4b was statically accepted.
- Current action: Keep Art V1.0 frozen. Remaining water/light/landscape richness beyond the
  accepted direction is non-blocking art debt. Do not reopen the earlier art rework implicitly.
- History: R2b-R1 previously scored 78/100 in Codex self-review and was not accepted at that
  stage; its real evidence remains in `frames/p22a-r2b-r1-review/` and
  `docs/SANDBOX_SCENE_ART_DIRECTION_REVIEW.md`. Later R2b-R2 repairs and acceptance superseded
  that status.
- Boundary: Art acceptance is not final P22-A acceptance. ISSUE-021 remains OPEN.
