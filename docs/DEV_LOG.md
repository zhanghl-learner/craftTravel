# Development log

## 2026-12-29 — cliffA T0.1-D1 exact whitebox

Synced approved rejected R2a archive `40ab7a6` to the experimental branch, then built D1 strictly from the approved JSON. Saved `.blend` has eight closed editable modules and 148 opposing temporary seam pairs; exported 42,952-byte one-mesh GLB has 580 oriented triangles and a one-sided matte placeholder. Two independent GLB rebuilds matched SHA. Actual Blender and Three multiview, fixed-scale historical/context views, 360° orbit, 12 mutation rejects, four coplanar/piercing controls, and 30-second M4 Metal metrics are recorded in the D1 review. An initial BVH coplanar control exposed a false negative and was replaced by a direct triangle checker; the final saved-mesh check passed. Independent art acceptance remains pending; no material or later-phase work was started.

## 2026-12-28 — P23 R2a rejected-history archive

Preflight confirmed only the previously reviewed context changes and failed R2a experiments. Backed up 61 payload files (16,048,343 B) to `/Users/zhl/craftTravel-archives/P23/Paper-Rock-V3/R2a-rejected/`; ZIP CRC and isolated extraction/hash verification passed. Copied both original editable Blender sources, GLBs, atlases and manifests into a separate rejected-history asset path without changing their bytes or generator behavior. Archived scores V2.0 75/100, V2.1 76/100, R2a whitebox 68/100, all failed; D1 blueprint is design-approved only. Freeze, historical assets and formal product isolation were checked. No Blender rebuild, browser art/performance, full unit/E2E or D1 development was run. Detailed paths, hashes and scope are in `docs/P23_R2A_REJECTED_ARCHIVE.md` and HANDOFF.

## 2026-12-28 — P23-A2.2 G1 R2 Art-First V3 whitebox stop

Verified the three approved concept PNGs against the reference ZIP SHA256SUMS and attempted two isolated Blender whitebox reconstructions. The first showed thin front shelves on a tapered cliff and two pointed mountain cones; the second made layers genuinely closed and thicker, raised the rock shoulder and lowered ridge peaks, but the cliff still reads as applied horizontal bars and the mountain as two cones. Six-view neutral Workbench evidence and both experimental source assets are retained in ignored `frames/p23a2-2-r1-g1-r2-review/r2a/`. Per the R2a stop gate, R2b/R2c, final tests, commit and push were not performed. See `docs/P23_A2_2_R1_G1_R2_REVIEW.md` for hashes, measurements, exact omissions and the required structural redesign. No historical/frozen/product files changed.

## 2026-12-28 — P23-A2.2 G1 R1 V2.1 paper craft refinement

After independent V2.0 G1 review scored 75/100, direction B refined only rockA/cliffA/ridgeA LOD0 in separate versioned paths. Whitebox iteration rejected ladder and cake-like cliff constructions; the delivered wall and three closed physical cut folds, rock shoulder and continuous ridge shell remain editable Blender components. Versioned single atlas, Three.js three-version viewer, 75 final fixed frames, six contacts, three 360° videos and native structure views support independent review. Final two GLB/atlas/semantic rebuilds, eight negative cases, 364 Vitest tests, 74 zero-retry full Chromium E2E, type/lint/build/patch, two zero-finding audits, 18/18 official dist SHA comparison, ten release cycles and three uncontended M4 Metal 30-second runs passed. Detailed metrics and limitations are in `docs/P23_A2_2_R1_G1_R1_REVIEW.md` and HANDOFF. Engineering complete; art remains PENDING_REVIEW, with no G2/G3 or product integration.

## 2026-12-27 — P23-A2.2 R1-G1 volumetric paper rock candidate

The user's independent V1 rock score was 66/100; option C replaced only the G1 samples with separate rockA/cliffA/ridgeA LOD0 folded volumes. Five closed editable Blender components export as three grounded semantic roots, 556 total triangles and one 307,960 B GLB/atlas material. Two isolated builds match export bytes and source semantics. GLB/source inspectors and six injected invalid cases pass; fixed V1/V2 browser views, material/context contacts, 360° video, same-camera volume masks and ten lifecycle cycles are captured outside the served tree. The formal product dist remains 18/18 byte-identical to an archived baseline. Complete observed regression and performance results are in `docs/P23_A2_2_R1_G1_REVIEW.md` and HANDOFF. G1 is pending independent visual scoring; no G2/G3, freeze or product integration.

## 2026-12-27 — P23-A2.2 Paper Rock V1.0 candidate

The user independently accepted Paper Vegetation V1.1 at 86/100 and authorized a separate rock asset kit. G1 built fixed native samples for rock/cliff/ridge, then shortened and grounded the cliff laminae and printed the reverse in a middle tone after real-browser closeups showed floating dark shards. G2 produced seven differentiated variants, 21 LOD roots, 115 editable closed-card source objects, one original 512² atlas/material and a 722,520-byte GLB. Two isolated GLB/atlas rebuilds and 115-object semantic digests match; the inspector and five injected invalid exports pass. G3 provides the separate browser preview, frozen projected LOD reuse, instanced 70-rock and 170-item mixed/Temple scenes, 4 targeted browser cases and an instrumented 10-cycle no-leak check. G4 captured 57 fixed Three.js frames, four contact sheets, four-angle LOD diagnostics and continuous zoom/orbit video. Typecheck/lint, 364/364 Vitest, 68/68 zero-retry E2E, build, Papercraft patch verification, 18/18 official dist match, three uncontended M4 Metal measurements and two zero-finding audits passed. Exact figures and evidence are in HANDOFF and the review. This is an isolated candidate pending independent review, not a frozen asset or formal product integration.

2026-12-27 — `CT-P23A2-1-R1-VEGETATION-ART-CLOSEOUT-001`: After the user's independent V1.0 vegetation score of 78/100, built isolated V1.1 folded-card broadleaf, blossom and shrub LODs; kept pine decoded geometry identical. Added projected CSS-pixel Auto LOD, silhouette diagnostics, asset negative cases, isolated zoom/ownership browser tests and repeatable Blender rebuild evidence. Four-angle shrub silhouette still misses suggested IoU targets and awaits art review. Observed full verification and evidence paths are in `docs/P23_A2_1_R1_VEGETATION_REVIEW.md` and `.ai/HANDOFF.md`. No product/P22/A2.2 work.

## 2026-12-27 — P23-A2.1 Paper Vegetation V1.0

After P23-A1 87/100 acceptance, built four original paper plants × three LODs with one atlas/material and an isolated instanced viewer. Sparse close crowns and far silhouette were locally refined before final evidence. Blender source/GLB inspection and three negative cases, two isolated rebuilds, 32 fixed browser frames, continuous orbit video, ten mount/dispose cycles, M4 Metal 30 s, 358 Vitest and 61 E2E tests passed. Formal dist matched main 18/18; production Desk/Beijing/Guangzhou requested no P23 asset. Initial Vitest inspector-name discovery and audit timeout were corrected/retried. Independent visual gate remains open; far LOD shape is the main concern. See `docs/P23_A2_1_VEGETATION_REVIEW.md` and ignored `frames/p23a2-1-review/`.


## 2026-12-26 — P23-A1 Gate B final regression and Paper Landmark V1.0 candidate

The user's independent Temple V2.2 static art score of 87/100 enabled Gate B. Archived a SHA-indexed 100-file P23 source/runtime/asset inventory plus 12 reference hashes, verified two independent GLB rebuilds and editable-source semantics, and reran geometric/negative checks. Full `npm ci`, typecheck, lint, build, 357 Vitest tests, two separate 59/59 Playwright rounds, patch verification and both zero-vulnerability audits passed. Official main/candidate dist matched 18/18 SHA values; a production browser trace found no P23 asset request. Rechecked fixed and rotating/zooming browser views, ten mount/dispose cycles and M4 Metal 59.99 FPS/P95 16.7 ms. Initial diagnostic/environment failures and reruns are retained in the Gate B report. Engineering complete, final ChatGPT review pending; no later P23 gate or formal app integration. See `docs/P23_A1_GATE_B_REVIEW.md`.


## 2026-12-26 — P23-A1 A2 R2 roof visual repair

After V2.1 received an independent 83/100, a controlled V2.1 material/sector diagnostic traced the bright roof bars to ivory backs of folded tile cards. Built a separate V2.2 with blue backside atlas assignment; warm-grey physical cut edges and all geometry stay intact. Blender source/export freeze and seam checks, negative cases, native render, 33 fixed Chromium views, 8-frame orbit/WebM, 10-cycle ownership, M4 Metal, type/lint/build and 18/18 formal dist comparison passed. The fixed-view pale diagnostic count fell 11,763→33. Review evidence and both light contacts are under ignored `frames/p23a1-a2-r2-review/`. Independent visual scoring is pending; no Gate B or formal product integration. See `docs/P23_TEMPLE_V22_ROOF_FIX_REVIEW.md`.


## 2026-12-25 — P23-A1 A2 R1 Temple V2.1 art closeout

After the independent V2 visual score of 81/100, implemented user-approved option B in parallel paths. Four stair-aligned entrances, distinct secondary/window wall bays and folded red door leaves replace the uniform hall grid; ivory paper tiers and rails have stronger readable edges; continuous folded tile cards strengthen three blue roofs. A new evaluated-source/exported-GLB measurement corrected the old design-derived seam report and detected real V2 tile interpenetration, then verified V2.1 clearance with a 25 mm defect negative case. Six-root GLB and historical atlas are preserved. Targeted browser lifecycle, 24 fixed views, orbit video, native Blender render, M4 Metal, typecheck/lint/build and independent 18/18 production hash comparison passed. The candidate awaits independent visual scoring; no Gate B or product integration. See `docs/P23_TEMPLE_V21_ART_CLOSEOUT_REVIEW.md`.


## 2026-12-24 — P23-A1 A2 complete static Paper Temple V2

Following the user's independent 86/100 acceptance of R2-B R1, built an original full six-root Temple V2 with three closed folded roof tiers, pierced circular hall, three-tier ivory base with rails and stairs, and matte gold finial. Kept the accepted atlas and all historical product/art assets untouched. Blender inspector, deterministic GLB rebuild, 24 fixed browser views, 8 orbit frames/short video, native Blender frame, 10-cycle viewer ownership check, typecheck/lint/build and 18/18 production build hash comparison passed. M4 Metal clean 30 s V2 run measured 59.99 FPS/P95 16.7 ms, 13 draws/120,604 full-pass triangles. First screenshot-loaded V2 run was 57.69 FPS; both retained. Independent visual review remains pending; no Gate B or formal entry. See `docs/P23_TEMPLE_V2_REVIEW.md`.


## 2026-12-24 — P23-A1 R2-B R1 local architecture refinement

After the R2-B 79/100 visual rejection, direction A produced an independent three-bay door, stronger roof ribs, a V2.1 paper atlas and corrected neutral-light comparison. The frozen 12-card stair structure and historical assets remain. Blender/GLB inspection, repeated build hashes, 28 Chromium views, targeted lifecycle tests, typecheck/lint/build and independent 18-file production output comparison passed. The candidate awaits independent visual scoring; full Temple and Gate B remain stopped. See `docs/P23_R2B_R1_PAPER_ARCHITECTURE_REVIEW.md`.

## 2026-12-24 — P23-A1 R2-B architectural paper coupons

Following the user's conditional 84/100 acceptance of R2-A, built three isolated roof/door/stair paper craft coupons and a fixed-camera local viewer. Used the frozen V2 atlas; kept the formal app, V1/R1/R2-A assets and production output unchanged. Corrected R2-A viewer texture ownership after a real double-dispose/lost-reference reproduction. Blender inspector, typecheck, lint, production build and targeted SwiftShader lifecycle checks passed; 26 local raw screenshots and two contact sheets were retained. This is an engineering candidate pending independent visual review, not the complete Temple or Gate B. See `docs/P23_R2B_LANDMARK_COUPONS_REVIEW.md`.

## 2026-12-23 — P23-A1 independent paper Temple, visual Gate A

Main-based P23 worktree created without touching P22. Verified frozen V2 ZIP
manifest; generated original editable Blender source and 0.94 MB GLB with six
component roots. Built a separate local preview, captured actual browser and
Blender views and two compressed contact sheets. Fixed rotated rail placement,
opened up the three roof tiers, coloured the clerestory paper faces and
synchronized screenshot capture after initial visual inspection. GLB inspector
and M4 Metal 30 s budget check passed. Candidate awaits independent visual
approval before Gate B; paper grain/detail remain a visual concern.


## 2026-12-07 — Phase 0 start

- Confirmed empty Git repository; Node 22.20.0, npm 10.9.3, Git 2.39.5.
- Installed Papercraft 0.7.0 from `xikhar/papercraft` commit `30e9aaf` after the initial network operation exceeded the command observation window.
- Verified installed `SKILL.md` and `paperkit-3d.js` checksums against the Git checkout.
- Read the skill, README, required 3D/structure/material/character/process references, public exports, `popup-3d` harness, and capture workflow.
- Decision: preserve the upstream harness and runtime libraries; write an original Beijing scene without the countryside example.
- Initialized the React 19, TypeScript 5.9, Vite 7, Three.js 0.187, Vitest 4, and ESLint 9 toolchain with pinned versions.
- Built an original Beijing test card with printed terrain, a layered Temple of Heaven, a multi-card traveler, click/WASD movement, proximity hysteresis, landmark detail UI, and paper-specific lighting/material treatment.
- Verified the production scene in a real browser: click movement updates the paper ruler, approach unfolds the landmark in stages, clicking the open landmark presents its card, and leaving refolds it.
- Corrected a rear-layer overlap in the traveler and made keyboard-only distance/status updates independent from click destinations.
- `npm run typecheck`, `npm run test` (4 tests), `npm run lint`, and `npm run build` all pass.
- Known follow-ups: the main production chunk is about 1.08 MB minified (311 kB gzip), so later phases should split the Three.js scene; `npm audit` currently reports 10 transitive dependency findings and should be reviewed without applying a forced major-version rewrite.

## 2026-12-07 — folded landmark cover and richer interpretation

- Added a subject-specific reverse V-fold folio around the Temple of Heaven. It stands closed while dormant, rotates flat first on approach, then reveals the existing platform and three staged temple folds; departure plays the exact reverse sequence.
- Expanded the landmark card with architectural form, timber-column symbolism, a concise historical timeline, and a clearer explanation of the paper mechanism.
- Browser-verified the closed folio, approach transition, settled landmark, scrollable interpretation card, and reverse departure sequence; no new console warnings or errors were emitted.

## 2026-12-07 — pop-up book mechanism correction

- Replaced the upright V-fold screen with a physical two-sheet pop-up book: a static lower page, a top cover lying flat over the compressed landmark, and a far-edge book-spine hinge that opens to a broad display angle.
- The Temple of Heaven now remains folded between the sheets until the cover has opened, then rises from the lower page; departure compresses the landmark before closing the cover.
- Added a laminated spine tall enough to contain the compressed platform stack. Browser review confirmed that the closed red cover hides the inner landmark, the mid-rise exposes the flat inner page first, and the settled cover rests behind rather than intersecting the temple; no console warnings or errors were emitted.

## 2026-12-07 — compressed-layer containment and walking recovery

- An intermediate book-edge clipping approach prevented nested tiers from escaping the cover, but was rejected because it only hid geometry rather than modelling a physical fold.
- Removed the permanent circular collision zone around the landmark, inset click destinations by the traveler's foot radius, and added a no-progress timeout that cancels unreachable click navigation instead of leaving the traveler walking in place.

## 2026-12-07 — physical Temple of Heaven insert

- Removed the clipping planes, delayed visibility, and nested volumetric prism stack from the landmark mechanism.
- Rebuilt the Temple of Heaven as a real pop-up insert: a folding stone plinth, two printed architectural silhouette cards, and a slotted half-cross support. Every component exists from the first frame, lies physically flat between the lower page and raised cover when closed, and rises only through its hinge motion on approach.
- Browser-verified a clean closed cover with no temple fragments outside the folio, the fully erected architectural card and support after approach, successful arrival beside the landmark, and a clean console.

## 2026-12-07 — volumetric landmark restored at the spine

- Replaced the front-page silhouette insert with three linked ten-sided folded volumes, each carrying its own red hall wall and teal pyramidal roof. The opened landmark is once again a three-dimensional tiered building rather than a standee.
- Moved the shared building crease to the rear of the lower page beside the red cover. A forward-folding custom hinge turns the tiers' standing height into depth inside the book, keeping every physical panel under the closed cover without visibility or clipping tricks.
- Browser-verified both the clean closed cover and the settled three-dimensional landmark beside the red spine; proximity arrival and the surrounding page remain unobstructed.

## 2026-12-07 — one-time historical construction event

- Removed the book cover and reversible landmark folding lifecycle. The circular stone foundation is now a permanent part of the map, with three physical folded-volume construction bundles already lying on the site.
- Added three articulated historical builder dolls. On the first approach they walk in from separate directions while the lower hall, middle hall, upper roof, and named signpost rise in a staged eight-second hinge sequence.
- The completed Temple of Heaven and its `祈年殿` sign remain erected after the traveler leaves. Completion is persisted in local storage, so later visits and reloads keep the landmark in the world; distance is represented only by the existing depth-of-field blur.
- Updated the guide, status messages, and landmark structure description to match the construction interaction.

## 2026-12-07 — roadside block-drop construction

- Moved the Temple of Heaven plaza farther to the left of the vermilion road and relocated nearby shrubs and a stone lantern so the road remains visually and physically clear.
- Removed the rectangular raised platform entirely. The initial landmark site is now defined only by the concentric rings printed directly on the ground.
- Replaced the builder choreography with three complete volumetric paper tiers descending from above the camera in sequence. Each tier accelerates downward, makes a short damped paper bounce on contact, and remains stacked; the named sign unfolds after the final tier lands.
- Browser-verified the empty circular site, sequential completion, final roadside composition, and persisted completed state after reload.

## 2026-12-07 — tighter plaza and falling sign

- Tightened the printed plaza rings to the temple footprint so their outer edge remains visibly separate from the vermilion road; moved the sign closer to the landmark side of that gap.
- Shortened the three tier drops from roughly six seconds to under five seconds while preserving their order and damped contact bounce.
- Replaced the sign's hinge-rise ending with an upright sign descending from above, briefly overshooting below its ground position and settling as though inserted into the paper terrain.
## 2026-12-07 — landmark and scenery scale pass

- Reduced the complete Temple of Heaven construction to 78% while preserving the three-tier proportions and drop animation, leaving a clear printed-ring margin around the roof.
- Reduced trees, shrubs/hay-like ground pieces, and stone lanterns to 78% so the traveller remains the stable scale reference and paths feel less crowded.
- Kept the printed foundation rings and hero unchanged.

## 2026-12-07 — earlier build trigger and true scenery scaling

- Expanded the one-time construction trigger from 12 to 18 paper units so fast travel starts the sequence before the hero reaches the foundation rings.
- Reduced the environment baseline from 78% to 62% and removed the duplicated per-tree outline scaling that had made larger variants appear almost unchanged.
- Extended the approach progress range and updated the guide copy to describe the earlier trigger.


## 2026-12-13 — CT-P21A-CULTURAL-GUIDE-DATA-001

Starting baseline 306cedccf87e6079a937ee3f8f39c1b61a49729f. P20-F static ChatGPT acceptance is now recorded. Added a renderer-independent optional cultural Guide domain with pure real-calendar/source/identity/text validation and immutable Map queries. Production covers Temple, Summer Palace and Canton Tower in nine ordered chapters and fifteen observations. Four source records are retained; two primary-source alternatives are appended after actual paragraph reads. The editorial evidence table records inaccessible original pages and conservative replacements; no search snippet or generated legend substitutes for verified text. User UI, old content/evidence, scene behavior, Progress, Journal/Backup and dependencies remain unchanged. Typecheck, 268 Vitest cases, lint and build passed; complete browser/audit results are in .ai/HANDOFF.md. No P21-B/C/D or P22 work was started.

## 2026-12-13 — P21-B input audit stopped at architecture gate

CT-P21B-CULTURAL-GUIDE-UI-001 baseline 81b14c0ebdf27137b77b0d70108d205f86b06047. Native modal plus capture key barrier does not stop an existing destination; the actual scene step/harness steering persists. Diagnostic reproduced twice via actual model pointer input. No production UI or input-protocol change made. ISSUE-017 needs an approved suspension contract or explicit product acceptance revision. Typecheck/lint/targeted diagnostic passed; these are not Guide feature acceptance. Full suites/audits/build were not rerun after the stop condition.

## 2026-12-13 — P21-B0 scene suspension gate

CT-P21B0-SCENE-SUSPENSION-001, baseline 3481488396560b195d503c11a50e87a57b7c64ca: BLOCKED. Tested an instance-only animation registration wrapper and owned-intent cancellation in actual Beijing/GZ adapters. Four final Chromium diagnostics (49.7 s, zero retries) show exact pause state retention then 0.916560–1.348164 root displacement after resume with null destination. Public H lacks supported private-motion/input/camera reset. Initial 3/4 run had an approach-preparation timeout; corrected initial setup only. Temporary production integration reverted; src/vendor/config untouched. Original default blocker test migrated to historical documentation; opt-in reproduction retained outside default testDir. Typecheck/lint pass; full units/E2E/build/install/audits not executed at failed feasibility gate. Detailed evidence, unverified boundaries and undecided upstream/fork/semantic options in SCENE_SUSPENSION.md and HANDOFF. Stop; no Guide UI or later tasks.

## 2026-12-13 — P21-B1 controlled Papercraft lifecycle

Baseline dce97f9334e2433534203e4d0db7b984f45b52d0. Explicit permission for minimal harness lifecycle extension and one AGENTS protection-clause change; exact upstream 0.7.0 source/LICENSE independently retrieved and byte-verified. Added synchronous instance state/suspend/resume/dispose, real callback clock rebasing, private input/momentum clearing and deferred resize; shared typed city capability cancels owned intent. Vendor, dependencies, UI, navigation, Progress/Journal and all art/physics remain unchanged. Reversible offline patch verification passes; typecheck/lint/build/274unit and both zero-finding audits pass. Initial33-case full suite passed; expanded35 had one new synthetic-readiness test failure, fixed by waiting actual destination UI with original assertions/timeouts intact. A subsequent repeat was stopped to strengthen representative construction sampling from0.4 to1.6sim seconds; its own stale Vite was verified/cleaned after strict-port refusal. Final two full35-case results, numerical matrix, screenshots and limitations are in HANDOFF. No full reader/Host lease integration or later task started.

P21-B1 final closeout: COMPLETE pending ChatGPT acceptance. Final35/35 full Chromium suites passed twice (8.1/8.3m), zero retries;274/274unit and all required build/type/lint/list/audit/diff/reconstruction checks pass. Dual-city paused state differences and resumed root/target residuals are0; real simulation advances0.8001–1.0001s after release. Exact first callback dt0 despite2149.9ms raw gap. Two mid-construction mechanisms finish and write Progress once. Representative desktop/narrow frames inspected; genuine blur/visibility was not observed headless and remains manual; existing short audio tails/large shared bundle/synthetic hero clipping warnings remain disclosed. Git delivery evidence is in HANDOFF/terminal; no next task.

## 2026-12-13 — P21-B2 SceneHost suspension ownership

Starting baseline16af95fb9a814e10295091ba8b38b604394479c9; B1 accepted by ChatGPT static review using Codex test evidence. Added generation-bound frozen access/independent leases, synchronous state verification and reentry/fault handling; invalidate outgoing ownership before scene disposal without resume, retaining Host reuse/requestId/error semantics. Added app action binding with a live transitionLock callback rather than a stale rendered flag. No actual Reader consumer/hook/App UI or automatic suspension policy.37new unit cases cover failure/state/async/stale/reentry; five new real Host browser cases cover both cities, multiple owners/dialog/fresh input, replacement/pending loader, unsupported synthetic scenes and Summer mid-construction. Global test config/baseline tests and B1 protected scope unchanged.311unit/types/lint/build/audits pass; final full40case results and exact numeric/artifact data in HANDOFF. Early targeted4/4 then5/5 passed; Summer viewport finalized at1024×768 to reduce software rendering cost (narrow targeted1/1), with no behavior threshold change. Closeout added three regression cases that initially failed on metadata getter reentry/throw. Fixed Host publication checks/cleanup; all311units pass. A first cleanup implementation triggered no-unsafe-finally lint; corrected without disabling the rule. Preliminary full40 passed, a second run was deliberately interrupted for this fix; neither counts toward the final two corrected-source runs. Original asynchronous partial-DOM candidate contract remains outside this task. No next iteration.

B2 final closeout: COMPLETE pending ChatGPT acceptance. Corrected-source targeted5/5 (2.5m), consecutive full40/40 (11.3/11.4m, zero retries),311/311unit (38files), typecheck/lint/build/list/audits/diff/patch reconstruction pass. Both full runs retain274old unit/35old browser cases unchanged; all8 measured dual-city root/target residuals0, simulation advance0.8333–1.0333s after last release and>=800ms wall observation. Main240.49/77.53kB, shared871.45/241.98kB; total resource delta2595bytes/832gzip bytes against independent locked B1 build. Production Reader/history integration, genuine OS blur/audio/GPU profiling and pre-existing partial-DOM candidate race remain explicitly outside acceptance. No next task.

## 2026-12-13 — CT-P21B-CULTURAL-GUIDE-UI-001-R1 (original P21-B resumed)

Starting baseline e625699f31e3270695912ce2798237b5b7d1cad9; P21-A/B1/B2 statically accepted, B0 diagnosis accepted. Added actual generic paper Reader and guarded introduction-card entry for all3Guides/9chapters/15observations. Session/Host identities and live transition gate consume B2 without runtime changes; navigation hides without release until actual invalidation, normal close respects independent owners and failure results. Native modal/body scrolling/focus cleanup and reduced-motion/375×667 Reader layout supplement desktop/narrow3D tests. No content/source/data/navigation/Journal/scene/harness/dependency/config edits.335unit/39files/types/lint/build and audits0findings pass. Initial targeted2passed/3failed: native Tab focus left panel in two city cases and a new test used the wrong Desk button name. Fixed scoped Tab cycling and test selector; corrected/strengthened/final targeted5/5 runs pass. Added navigation-safe suppression of native automatic opener focus and verified all outgoing connected frames stay frozen/unfocused on the old entry. Exact two final full-suite results, screenshots, numbers and limitations in HANDOFF; no next task.

R1 final closeout:335/335unit (39files,311old unchanged), final phase-targeted5/5 (1.4m) and consecutive45/45 full suites (12.4/12.8m, zero retries,40old unchanged) all pass on identical frozen source/tests. Readonly phase-sampling refinement deliberately interrupted one preliminary full run after6passes (exit130), not counted. Both final Reader city pairs root/target residual0, simulation+0.8499–1.0333s after last release with>=800mswall observation. Each real navigation records3COVERING samples and1actual canvas-disconnected sample, clock/root/target unchanged and no old-entry focus. Main259.49/84.18kB vs240.49/77.53; shared871.45/241.98 unchanged, aggregate resource delta22480bytes/7497gzip bytes. Full/production audits0, offline patch reconstruction/diff checks pass. COMPLETE pending ChatGPT static/manual visual acceptance; limits remain in HANDOFF, no next task.

Supplemental final visual evidence: isolated actual-App Chromium captured all9chapter-source-expanded frames and link metadata under ignored test-results/reader-visual-review/; no pageerror/console.error. Representative expanded sources and desktop/narrow/375reader frames inspected. Temporary local4184 service stopped; no source/test change after the two final full runs.

## 2026-12-13 — CT-P21C-LANDMARK-HOTSPOTS-001

Baseline7566f9e8a6e9773144fbe093a6567c6daeb2ab4b, clean/equal origin/main at start. R1 statically accepted; independent manual visual acceptance pending. Original ISSUE-017 isolation blocker now RESOLVED within R1 scope. Six existing Guide observations map to real local surfaces, verified with actual mesh/world/camera ray evidence; post-render observer publishes scalar CSS anchors with full-scene occlusion, bounded frequency, diff suppression and owned disposal. React child overlay caches by generation/reading cycle and uses deterministic safe labels; all entries reuse unchanged R1 ownership and Reader, with valid initial target/body-only scroll/focus fallback and preserved card context. No model/fold/physics/camera/radius/content fact/schema/navigation/ownership/dependency change. Gate evidence, diagnostics, exact current tests and final delivery are in HANDOFF. No next task.

P21-C closeout: COMPLETE pending ChatGPT review, Gates0–3 passed.355/355unit(41files), types/lint/build/audits0/patch/protected checks; consecutive51/51E2E15.2/15.4m,zero retries on identical frozen source/tests. Six real targets confirmed; both runs root/target residuals0 and max per-event anchor error.309679CSSpx. Aggregate bundle+12687bytes/+5630gzip; original shared warning retained. Final logs/screens/JSON and diagnostic failures in HANDOFF. Independent manual visual acceptance pending; no next task.

## 2026-12-14 — CT-P21D-CULTURAL-EXPERIENCE-POLISH-001

Starting baseline `341994e2283c4dccaecff64fce4cba80281f5027`, clean/equal fetched `origin/main`. Executed in the user-requested transitional `codex/ds-dev` worktree; original main was not advanced. A real-App before/after audit at 1440×900, 1024×768, 375×667 reduced-motion and DPR2 found four in-scope presentation issues: 136×38 hotspot targets, Reader controls below 44px, weak hotspot interaction states, and four low-contrast helper colors. A Gate1 diagnostic also reproduced an intermittent focus loss when Summer Palace natural camera drift removed a focused label after Reader close; focus now hands off to the original card/Travel Destination fallback when the removed node has disconnected. No projection, occlusion, association, ownership, navigation, persistence, content or scene code changed.

Added two pure layout tests and eight real Chromium cases covering 136×44 DOM geometry, UI-collision/fold/resize, safe focus, two-city culture→Journal isolation, and all three 375 Readers with expanded sources/reduced motion. Current Guide evidence re-read with normal TLS: all four current sources returned HTTP 200, 9 chapters and 9 cultural observations verified, 6 papercraft observations code-checked. Old UNESCO 403/Guangzhou 404/Temple column-symbolism and Journal save-scroll remain separate open issues.

Final:357/357unit(42files), types/lint/build/patch/audits/protected checks pass; consecutive59/59 Chromium suites15.1m/15.2m,zero retries on identical frozen source/tests. Six release residual pairs remain0; max projection error≤0.309679CSSpx. 18-resource bundle+1490bytes/+387gzip; shared harness chunk unchanged. Status COMPLETE pending ChatGPT engineering review and independent visual acceptance; not release-ready. Evidence and manual checklist in `docs/P21_CULTURAL_EXPERIENCE_REVIEW.md`; source mapping in `docs/P21_CULTURAL_EVIDENCE_REVIEW.md`.
