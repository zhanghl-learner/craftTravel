# Development log

## 2026-12-22 — B4A Beijing sandbox cultural Guide

Starting clean/equal origin `9a1d28baa36a1d8d64810f5854a6eeee87634df4`;
B3 accepted by the B4A intake. The existing Temple Reader is available from
the formal sandbox card after completed/restored or current-session unsaved
discovery. App reuses one GuideSessionOwner and Lease, rechecks the committed
scene on click, and uses sandbox context copy to avoid promising 3D hotspots.
Normal close restores opener focus; navigation invalidates the session.
No art/assets, scene/Host/Lease, Progress/Journal, hotspot registry or
cultural facts changed. The final 264-path freeze passed 397 unit and two
consecutive 110/110 full E2E rounds (29.7/30.3 m); M4 Metal four-cell
30 s exploration met frame and geometry budgets. Production-only audit passed
with zero findings; full audit remained unavailable after registry failures.
Visual PNGs, contacts and real-operation video await independent review.
See HANDOFF and `docs/SANDBOX_CULTURAL_GUIDE_INTEGRATION.md`. ISSUE-021 OPEN;
no B4B/C or main merge.


## 2026-12-21 — B3 Temple discovery and shared Progress

Starting baseline `4db21221e492a35b4144e81df5e3839983b76a9f`, clean and
equal to origin on `codex/p22a-sandbox-prototype`; B2 visual/video accepted by
the B3 intake. Added a pure per-instance controller, explicit formal-only
repository injection, readiness/Host activation, actual player proximity,
existing six-group build-to-save lifecycle, restored completed pose, and
accessible saved/unsaved UI. Independent previews remain full/replayable.
No art/GLB, Progress schema/store, Host/Lease, Guide/Journal/hotspot or
Papercraft changes. `npm ci`, type/lint/build/patch/diff and zero-finding
audits pass; 396 unit and two unchanged-freeze 106/106 E2E rounds pass in
32.8/32.1 m. First exploratory full round caught a new test sampling a
pre-activation snapshot; corrected readiness, then both final rounds passed.
M4 Metal four-cell 30 s checks and real build/restore/exit video/screenshots
are under ignored `frames/p22b3-landmark-progress/`. Engineering complete,
independent visual/video review pending, ISSUE-021 open, B4 not started.


## 2026-12-20 — B2 opt-in Beijing sandbox integration

The accepted B1 sandbox Adapter now has a narrow formal product entry for
Beijing only. The default city remains complete Papercraft; explicit
`?city=beijing&runtime=sandbox` opens the limited Temple-area preview and
returns through the existing App/SceneHost transition. Per-instance readiness
waits for real mounted/lifecycle state with a 30 s deadline and safe rollback.
The dedicated UI exposes truthful scope, return/Desk navigation and
Standard/High quality without writing Progress or Journal.

An old paper landmark-card close button was briefly covered by the new entry;
the browser trace exposed the overlap, the entry moved to the top row, and the
old test plus both frozen full suites passed. The final 273-path manifest
`a52f8c4e28ccfb82b0dabec1cd8202a426d348f56f560f1daaa4b283c16be89a`
passed 387/387 unit and consecutive 102/102 E2E rounds (28.8/28.6 min).
Production network isolation was measured, and four 30 s M4 Metal matrix
cells met the frame/draw/triangle/asset budgets. Raw capture, transition
video, three contact sheets, limits and pending independent review are in
`docs/BEIJING_SANDBOX_INTEGRATION.md` and `.ai/HANDOFF.md`. ISSUE-021 remains
open; no B3 or main merge.

## 2026-12-18 — V3 final documentation closeout

Audited frozen34777d1 evidence without rerunning tests: protected manifest unchanged, V1
engineering accepted with independent final visual sign-off pending, V2 accepted with preserved
software timing failure/success sequence, production unchanged. V3 complete pending ChatGPT review;
P22-A pending review, P22-B not started.

2026-12-16 R2c: added stale-target cancellation, session quality switch, explicit instance
buffer disposal and blocked feedback. Real M4 Metal 30s×3 samples all60FPS/P9516.7ms; hard
budgets pass, advisory180 draws remains233. Final targeted5/5 and complete runs77/77 in22.0m/
22.3m; production per-file unchanged.

## 2026-12-16 — Gate 4b Sandbox Art V1.0 acceptance regression

User/ChatGPT accepted R2b-R2 at 85/100. Frozen all 319 tracked files (manifest hash
`46a6cb64...55e9`); two independent complete Chromium runs passed 77/77 in 21.8m and 22.1m,
zero retries, with identical freeze hashes. Unit384/384 and all base checks passed. Production
build matched clean `06fefdc` per file:18 files/1,293,137 bytes. Gate 4b complete pending
engineering review; no source/art/config changes, ISSUE-021 OPEN, R2c unstarted.

## 2026-12-16 — R2b-R2 natural environment polish

Confirmed R1 bark/branch protrusion root cause, added reproducible Blender 5.3.1 natural kit,
removed five old tree requests/regular cones/columns from active scene, retained frozen
Temple/camera/layout and verified Gate 4a. Runtime 11 files/5,485,952 bytes; default233 draws/
145,797 triangles; unit384, targeted5/5 in2.9m; production hashes unchanged. Self-score84,
REWORK_REQUIRED pending independent review; Gate 4b not run.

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

## 2026-12-14 — CT-P22A-SANDBOX-VISUAL-PROTOTYPE-001

Starting baseline `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`, clean/equal fetched `origin/main`; created isolated branch `codex/p22a-sandbox-prototype`. Added dev-only `sandbox-preview.html` and `src/sandbox/**` only: original procedural low-poly Temple/garden/traveler, continuous deterministic terrain, conforming path and entrance plaza, instanced foliage/rocks/lanterns, orthographic camera controls, click/WASD movement, bounds/simple circle collision and repeatable 3.4s grouped build preview. Formal product/build/runtime/dependencies/styles/tests remain untouched; the one AGENTS exception is locally scoped.

Read-only research covered Diorama Worlds at `be15bd8d6b4bc91beda65bd45ca832c1155c4220` (MIT; Three/esbuild/Playwright/pngjs not adopted), low-poly skill at `9eae28dd67b146e7a0471bad382b170f76b16935` (MIT; script not copied), and Kenney City/Nature asset pages (asset-level CC0; no package downloaded). No external code/assets entered the repository.

Actual Chromium rendering preceded two evidence-based refinement passes: initial road poke-through/terrain noise/excessive roof overhang/status clutter were corrected; the second pass added the entrance plaza, moved the title plate to avoid close-up overlap, and lowered min zoom to 22 for a traveler close-up. Final frames were inspected at 1440, 1024, DPR2 and 375 control-only layout. Initial pure-test failures (path-sitting shrub anchor, negative-zero normalization, yaw convention assertion) were corrected without changing old tests/config.

Final:365/365unit(43files), targeted sandbox7/7(55.3s), types/lint/build/patch/both audits pass; consecutive66/66 Chromium full runs17.2m/17.6m,zero retries on a matching206-file freeze; production build byte-identical18resources1293137bytes/390863gzip(delta0). Sandbox default123 draw calls/19820 triangles/60 geometries/3 textures/2048 shadow map/DPR≤2; ~10s software-WebGL RAF medians50.1/66.5ms,p9566.7/66.7ms. Status COMPLETE pending ChatGPT engineering/visual review; ISSUE-021 tracks unimplemented P22-B Runtime/Lease/content/hotspot work. No main merge or P22-B onward work.

## 2026-12-14 — CT-P22A-R1-SANDBOX-ART-QUALITY-001

Starting baseline `0064ef15416d37ede7d507a5842a3c3b196e0a75` on `codex/p22a-sandbox-prototype`; fetched main/remotes were clean and unchanged. Actual isolated Chromium baseline reproduced the reported mock-up character: triangle-mosaic grass, single-colour road, low-sided tapered roof stacks, sparse two-type vegetation and crude traveler. Two evidence-based passes then rebuilt the sandbox-only art with curved lathed roofs/tile ribs/eaves, detailed red hall/lattice/brackets and finial, three stone terraces with rails/steps/masonry, shared-vertex smooth terrain, local procedural stone/grass/wood/roof textures, three vegetation silhouettes/clustered flowers/grass/lanterns and a rounded layered Q-version traveler. The first pass exposed repeating grass circles and 247 draw calls; the second removed those circles and reduced decorative shadow casters. Camera/input/movement/collision/seed/groups/build timeline/storage isolation and formal product files were unchanged; no external asset or dependency was added.

Baseline/final originals remain in `/tmp/p22a-r1-baseline/` and `/tmp/p22a-r1-pass2/`; durable ignored contact sheets and named originals are in `frames/p22a-r1-review/`. Codex actually opened the sheets and full-resolution character detail. Final default is187 draw calls/73,960 triangles/120 geometries/9 textures; mid-build162/60,924/120/9; remount matches exact counts. Full and production build stayed byte-identical at18resources/1,293,137bytes/390,863gzip.

Final:370/370unit(44files), targeted sandbox9/9(1.9m), consecutive68/68 Chromium suites18.0m/17.4m zero retries on matching213-file freeze; npm ci/patch/type/lint/build/audits/diff pass. Status COMPLETE pending ChatGPT engineering review and actual user visual acceptance. P22-B and later tasks were not started.

## 2026-12-15/16 — CT-P22A-R2A-ASSET-BENCHMARK-001

Starting baseline `672f3c4addd77e08c182a4ef94fd8b5a49e6d605`; stable main stayed `ac516fb...`. Actual user concept reference (1671×941, SHA-256 `32988e...`) was inspected as direction only. Native Blender 5.3.1 headless Python/glTF export was verified; only read-only Apache-2.0 bpy-skill guidance was used, while the second proposed repository was inaccessible/404. No third-party script/tool/plugin was executed.

Official Quaternius Stylized Nature MegaKit Standard (104,088,529 bytes, SHA-256 `298f673...`) was downloaded through the normal free flow. Its unpacked `License_Standard.txt` states CC0 1.0, which resolves the pack-specific record despite the later general QAL wording. Only 12 selected glTF sources were transformed; no full package/paid tier/other format is in Git. An original bpy-generated Temple (58,936 triangles, 15 matte materials, six real semantic nodes) plus editable `.blend` and selected environment GLBs total11,944,868 bytes. New viewer uses existing Three GLTFLoader with one renderer, drag/zoom/modes, error + delayed-load guards and Set-deduplicated disposal; production entry is untouched.

Two evidenced asset revision cycles corrected roof/band visibility, contrast, washed stone/ribs, over-budget geometry, oversized textures and dark/sparse foliage variants. Final ignored review evidence in `frames/p22a-r2a-review/` includes three actual contact sheets, Blender fronts/sides/backs/close/groups/boards and real browser desktop/close/side/back/1024/DPR2 images. Codex inspected the images; user acceptance remains pending.

Final:374/374unit(45files), targeted4/4(29.7s), consecutive72/72 Chromium full suites19.2m/18.9m,zero retries on matching240-file freeze; npm ci/patch/type/lint/build/dual audit/diff/protected checks pass. Production build byte-identical18resources/1,293,137bytes/390,863gzip. Browser board96 draws/197,268 renderer triangles including passes, Temple57/117,968, environment40/79,396; owned48 geometries/35 materials/25 textures, remount exact. Local13-GLB load161.9ms in the final software-Chromium run; no hardware FPS claim. Status COMPLETE pending ChatGPT engineering review and user asset/visual acceptance. R2b/R2c/P22-B onward not started; ISSUE-021 remains OPEN.

## 2026-12-16 — CT-P22A-R2B-SANDBOX-LANDSCAPE-001

Starting baseline `0b54598258cc027406ff76df333e439ae4041567`; stable main unchanged. Reference PNG hash/size matched; native Blender 5.3.1 derived runtime GLBs without rewriting R2a history. Temple hall/drums lengthen10%, eaves lifted, roof radius tightened4%, six nodes retained, height10.612. Twelve Quaternius CC0 environment assets export as shared-texture lod0/1/2 GLBs; all13 runtime GLBs total12,952,260 bytes (<15MiB). No new download/dependency/asset source.

Added isolated `sandbox-landscape-preview.html` / `src/sandbox/landscape/**`: one deterministic indexed terrain and walkable surface, main plaza/branch/bridge paths, creek/pond/two cascades/lilies, warm stone bridge, instanced49 trees/18 shrubs/23 flowers/26 grass/9 rocks/6 lanterns with LOD hysteresis, Q traveler, locally refined six-group Temple, one orthographic camera and one renderer/RAF/observer/input set. Real clicks/keyboard traverse main road→plaza→branch→bridge→west bank→return, water rejects, bridge surface overrides water, feet match same sampler. Construction remains3.4s with exact settle; late/failure/resource cleanup tested.

Two evidence-based visual revisions fixed path poke-through, wrong bridge placement/winding, water seam/fog/overhead framing, pink foliage darkness, budget, water endpoints and added five-zone lilies/continuous rear height/color. Actual self-score85/100 is not acceptance; residual limits include soft distant hills, sparse rear trees and simple waterfall.

Final:382/382unit(46files), targeted5/5(3.4m), consecutive77/77 Chromium suites22.3m/22.6m zero retries on matching266-file freeze; npm ci/patch/type/lint/build/dual audit/diff/protected checks pass. Production build byte-identical18resources/1,293,137bytes/390,863gzip. Runtime default/side/back/near/bridge/bank/1024/DPR2 152 draws/186,678 triangles incl shadow; construction mid139/175,302; LOD instances2/34/89, submitted foliage/rock87,544; load2,483–2,565ms software. Static software RAF median183.4ms/p95200ms; no hardware M4 FPS claim. Status COMPLETE pending ChatGPT engineering review and independent visual acceptance; R2c and P22-B onward not started.

## 2026-12-16 — CT-P22A-R2B-R1-SCENE-ART-DIRECTION-001

Starting baseline `925744ff50ed29fd3a6f36c235814f58f228c052`; preserved two pre-existing edits. Hash-verified reference actually inspected. Real camera A/B selected yaw4°/pitch27°/view36 from the same orthographic camera. The art pass opens far non-walkable valley depth, adds real low-poly mountain forms and a far conifer belt, replaces pointed foliage submission with unified instanced crowns while retaining Quaternius trunks/collision, raises tree groups to68, makes the two waterfall drops curved with foam/rings/spray, adds eleven mossy collidable rock shelves, calmer animated blue-green water, visible lilies/blooms, softer paving and warm readable shadows.

Evolved through two bounded visual revision cycles after baseline. Codex inspected final clean/detail originals; four contact sheets and all raw PNGs, manifest and software performance JSON are in ignored `frames/p22a-r2b-r1-review/`. Final self-score78/100: local gains are real but idealized hills, geometric mountains, regular rock columns and somewhat uniform crowns remain. This is **REWORK_REQUIRED pending independent review**, not visual acceptance.

Gate4a final:383/383unit(46files), targeted5/5(3.0m,zero retries), npm ci/patch/type/lint/build/dual-audit/diff pass. Production per-file hashes equal baseline18files/1,293,137bytes. Ten-snapshot software maxima default164 draws/184,985 triangles; near120/164,448; far/rotated164/184,075; construction mid161/182,363; bridge/complete164/184,985; DPR2 request effective1.5 at1536×1152. 10s software rAF67 intervals median150ms/p95166.6ms; no hardware claim. Gate4b deliberately not run; R2c/P22-B not started.

## 2026-12-18 — CT-P22B0-SANDBOX-LIFECYCLE-001

The independent landscape handle exposes synchronous, per-instance pause and resume.
A real Chromium follow-up reproduced a reentrant frame ownership bug. Disposing
after an immediate resume left a pending callback when the previous frame cleared
the new handle. The generation guard fixes cancellation and the new regression
test verifies disposal removes that frame.

The revised candidate passed 385 unit tests, 5 targeted browser tests, and two full
82/82 runs in 23.9 and 25.0 minutes with zero retries. Production output matched
the 18-file baseline byte for byte. On Apple M4 Metal, four 31.88–31.90-second
movement samples ran at 59.10–59.32 FPS with P95 16.8ms and draws/triangles
within the hard budgets. Seven matched screenshot pairs showed no visible
regression in static review. [Lifecycle evidence](SANDBOX_LIFECYCLE_COMPATIBILITY.md).
