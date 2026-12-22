# Roadmap

2026-12-22: `CT-P22B4A-CULTURAL-GUIDE-INTEGRATION-001` is ENGINEERING
COMPLETE pending independent visual/video review. The explicit Beijing
sandbox can open the existing Temple Reader after completed/restored or
session-unsaved discovery. One existing Guide owner pauses/resumes the scene;
three chapters and source evidence are retained. 397 unit, two frozen
110/110 browser rounds and four M4 Metal budget cells passed. Full npm audit
was blocked by registry failures; production-only audit passed. ISSUE-021
OPEN; B4B/C and main merge not started. See
`docs/SANDBOX_CULTURAL_GUIDE_INTEGRATION.md`.


2026-12-21: `CT-P22B3-LANDMARK-PROGRESS-INTEGRATION-001` is ENGINEERING
COMPLETE pending independent visual/video review. Explicit Beijing sandbox
Temple uses real player proximity and the existing construction timeline,
marks shared Progress only on completion, and restores in sandbox/paper/Desk.
396 unit and two frozen 106/106 browser rounds passed; M4 Metal budgets pass.
ISSUE-021 remains OPEN for other content-domain migration. B4/main merge have
not started. See `docs/SANDBOX_LANDMARK_PROGRESS.md`.


2026-12-20: `CT-P22B2-BEIJING-SANDBOX-INTEGRATION-001` is ENGINEERING COMPLETE
pending independent ChatGPT visual/video review. B1 R1 was independently
accepted per B2 intake. Beijing now has an explicit sandbox preview URL and
return path while default paper Beijing, Guangzhou, Desk, World/Journey remain
as before. Two frozen 102/102 browser rounds, 387/387 unit and four formal
entry M4 Metal 30 s budget cells passed; production requests confirm default
paths load zero sandbox chunks/GLBs. The sandbox preview has no Progress,
Journal, Guide, hotspot or discovery migration. ISSUE-021 remains OPEN; B3 is
not started and main is not merged. See `docs/BEIJING_SANDBOX_INTEGRATION.md`.

2026-12-20: `CT-P22B1-R1-REGRESSION-STABILITY-001` is ENGINEERING COMPLETE
pending independent ChatGPT visual review. Original B0/B1 targeted comparison
reproduced the Summer label race on B0; two test-only sync fixes and a real
late-GLB Adapter completion proof passed two frozen 91/91 full regressions.
Production dist remains byte-identical to B0. B1 stays dev-only; ISSUE-021
OPEN, B2 has not started. See `docs/SANDBOX_SCENEHOST_ADAPTER.md`.

2026-12-19: B0 R1 is ACCEPTED after independent visual review (per B1 task
intake). B1 isolated SceneHost adapter Gate is BLOCKED by the explicit legacy
timing-failure stop condition: final freeze one 91/91 and two 90/91 full runs.
The adapter does not enter the formal product. ISSUE-021 remains OPEN;
B2 has not started. See `docs/SANDBOX_SCENEHOST_ADAPTER.md`.

2026-12-19: B0 R1 engineering gates complete on isolated sandbox. Two frozen
85/85 regressions and M4 Metal/visual capture passed; one earlier 83/85 round
is preserved as a timing-stability risk. Independent ChatGPT visual review
remains pending. P22-A ACCEPTED; ISSUE-021 OPEN; B1 not started.

2026-12-18: P22-A is ACCEPTED and Sandbox Art V1.0 remains accepted (85/100).
`CT-P22B0-R1-LIFECYCLE-VISUAL-CLOSEOUT` is the active, isolated B0 acceptance repair
after ChatGPT marked the prior B0 candidate REWORK_REQUIRED. Two frozen full
regressions, fresh M4/visual evidence and independent visual sign-off remain the
closeout gates. ISSUE-021 stays OPEN and B1/formal integration has not started.
Older status entries below are historical.

R2c (2026-12-16): exploration/performance polish complete pending review; M4 sustained60FPS,
two complete77/77 regressions pass. P22-B gated.

Sandbox Art V1.0 Gate 4b (2026-12-16): two independent 77/77 full regressions pass on frozen
`06fefdc`, production unchanged, status COMPLETE pending ChatGPT engineering review. R2c not
started.

P22-A R2b-R2 (2026-12-16): Blender-authored paired trees, irregular cliffs and continuous
ridges replace R1 defects; Gate 4a passes (384 unit, targeted 5/5), self-score 84 pending
visual review. Gate 4b/R2c/P22-B remain gated.

## Phase 0 — implementation and context closeout complete; awaiting product/architecture sign-off

- [x] Environment and empty-repository audit
- [x] Install and inspect Papercraft 0.7.0
- [x] Record paper specification and architecture
- [x] Initialize dependencies
- [x] Build interactive Beijing paper test card
- [x] Verify click/WASD movement and one-time landmark construction
- [x] Run typecheck, unit tests, lint, and production build
- [x] Capture and inspect browser preview

Current implementation acceptance: a real browser renders the scene; the paper traveler moves; the Temple of Heaven performs its one-time staged construction on first approach; its information card opens on click; the built state persists locally.

Repository history records successful typecheck, unit tests, lint, production build, and browser review. Phase 0 remains awaiting product/architecture sign-off. The one-time falling construction is a Phase 0 choice, not the final lifecycle for all future landmarks.

## Later phases

Phase 1 national map; Phase 2 travel; Phase 3 proximity and premium cities; Phase 4 guide and journal. Do not begin these until the Phase 0 visual review is accepted.

## 2026-12-13 — Actual P-task delivery track (distinct from macro Phases)

The Phase sections above are historical scope/vision records, not a claim that production nationwide-map work is approved or complete. Current implemented flagship scenes remain Beijing (Temple of Heaven and Summer Palace) and Guangzhou (Canton Tower). World Map and regional journeys are synthetic debug prototypes; Production Geography remains BLOCKED pending P13 official written evidence.

- P20-A through P20-F: local Journal foundation, text/photo UI, PNG artwork, Landmark integration and bounded ZIP backup/restore delivered and accepted by ChatGPT. P20-F acceptance was static; testing/screenshot evidence came from Codex, not an independent ChatGPT rerun.
- P21-A: this task delivers optional renderer-independent cultural Guide data, validators/queries, three Landmarks × three chapters and editorial evidence. No new interface or runtime state.
- P21-B/C/D: staged direction confirmed (generic paper Guide UI, 3D detail associations, cultural/visual closeout), but their detailed design and implementation await separate acceptance/tasks. They are not implemented by P21-A.
- P22: dual-city Landmark expansion awaits design; no new Landmark is approved in this iteration.
- Third city: deferred. P23 remains a historical proposal and is not an approved task. No automatic next iteration.

P21-B audit update (2026-12-13): BLOCKED on ISSUE-017. Native modal/input capture does not stop a pre-existing scene movement destination. No reader UI shipped; scene/modal suspension or an explicit acceptance revision requires ChatGPT decision. P21-A remains accepted; later tasks and geography gates unchanged.

P21-B0 (2026-12-13): scene suspension feasibility BLOCKED. Four dual-city auto-loop diagnostics freeze state during pause but prove retained motion after release. No production capability/reader delivered. ISSUE-017 requires a separately approved supported reset API or explicit policy change; see SCENE_SUSPENSION.md. No later iteration started.

P21-B1 (2026-12-13): explicitly approved controlled Papercraft lifecycle extension COMPLETE pending ChatGPT acceptance after274unit, two35/35 zero-retry browser runs, build/types/lint and zero-finding audits. Exact MIT source/original bytes verified, independent reversible patch retained and vendor unchanged. Lower-level city suspension/resume now has a supported capability; SceneHost lease ownership and actual P21-B reader integration require separate tasks. ISSUE-017 remains partially mitigated, geography/third-city/later-task gates unchanged.

P21-B2 (2026-12-13): B1 accepted through ChatGPT static engineering review using Codex evidence. Generation-bound SceneHost access/independent leases and a synchronous app transition binding are complete pending ChatGPT acceptance after311unit and consecutive40/40 browser suites (11.3/11.4m, zero retries), type/lint/build/audits/patch checks. Actual Reader UI, consumer cleanup/focus/scroll and hotspot work are not implemented. ISSUE-017 remains partially mitigated; geography/third-city/other roadmap gates unchanged.

P21-B R1 (2026-12-13, original B resumed): A/B1/B2 statically accepted, B0 diagnosis accepted. Actual generic Reader implemented over unchanged Guide data/Lease runtime, with guarded entries, full chapters/observations/evidence, modal/focus/scroll and transition-safe consumer sessions. COMPLETE pending ChatGPT acceptance after335unit and consecutive45/45E2E (12.4/12.8m, retries0), type/lint/build/audits/patch checks; exact evidence in HANDOFF/TASK. No hotspots or later iteration; national-map/geography/third-city gates unchanged.

P21-C (2026-12-13): six approved real-card observations and existing Reader targeting are implemented; final gate/regression/acceptance tracked in HANDOFF/TASK. R1 static engineering ACCEPTED, independent visual pending. ISSUE-017 original blocker RESOLVED within verified R1 scope. No model/camera/persistence/route change; no P21-D/P22/third-city/geography work.

P21-C closeout: COMPLETE pending ChatGPT review, Gates0–3 passed.355/355unit(41files), types/lint/build/audits0/patch/protected checks; consecutive51/51E2E15.2/15.4m,zero retries on identical frozen source/tests. Six real targets confirmed; both runs root/target residuals0 and max per-event anchor error.309679CSSpx. Aggregate bundle+12687bytes/+5630gzip; original shared warning retained. Final logs/screens/JSON and diagnostic failures in HANDOFF. Independent manual visual acceptance pending; no next task.

P21-D (2026-12-14): cultural experience polish and closeout COMPLETE pending ChatGPT engineering review and independent visual acceptance. Real-App audit fixed 44px hotspot/Reader targets, paper interaction/focus hierarchy, safe focus fallback after genuine label removal, four scoped contrast gaps and one optional-label hint without touching frozen runtime/scene/content. Guide evidence re-read current:9/9 chapters and9/9 cultural observations verified,6/6 papercraft code-checked; old-card ISSUE-016 and Journal scroll ISSUE-020 remain for separate work.357unit and consecutive59/59E2E(15.1/15.2m,zero retries) pass; bundle+1490bytes/+387gzip. Independent visual acceptance and release/content gates remain pending; no main merge, P22, third city or geography work.

P22-A (2026-12-14): isolated low-poly Beijing sandbox visual prototype COMPLETE pending ChatGPT engineering/visual review. `sandbox-preview.html` + `src/sandbox/**` provide original procedural Temple/garden/terrain/traveler, click/key movement, bounds/collision, camera controls and local build preview; formal product/build/runtime/dependencies are untouched (production build byte-identical, delta 0). Research/licensing and P22-B compatibility are documented; no external code/assets adopted.365unit and consecutive66/66E2E(17.2/17.6m,zero retries) pass. Independent visual acceptance pending; ISSUE-021 records P22-B Runtime/Lease/content/hotspot work. No P22-B onward, main merge, geography or third city.

P22-A R1 (2026-12-14): isolated sandbox art-quality rework COMPLETE pending ChatGPT engineering review and independent user visual acceptance. Curved triple roofs with tile ribs, detailed hall/stone terraces/traveler, smooth procedural terrain/paving/materials and three vegetation silhouettes remain under the original draw/triangle budgets. 370/370 unit and consecutive 68/68 Chromium suites pass on one frozen source; production build remains byte-identical and no external asset/dependency was added. P22-B and all later migration tasks remain unstarted.

P22-A R2a (2026-12-16): isolated asset-benchmark COMPLETE pending ChatGPT engineering review and user asset/visual acceptance. Original Blender 5.3.1 Temple and 12 selected official CC0 Quaternius environment GLBs are reproducible from native scripts, stored under the isolated 15 MiB asset budget with a standalone local-GLTF viewer, and verified in Blender plus real Chromium. The 72-case suite passed twice (19.2/18.9m, zero retries) on one 240-file source/test freeze; production build stayed byte-identical. R2b/R2c, P22-B and all formal-product changes remain unstarted.

P22-A R2b (2026-12-16): isolated five-zone walkable stylized landscape COMPLETE pending ChatGPT engineering review and independent user visual acceptance. Locally refined Temple, shared-texture LOD vegetation, continuous terrain, paths/plaza, creek/pond/waterfalls, walkable arched bridge, instancing, construction/camera/movement/resource lifecycles and real browser evidence ship under the 15 MiB runtime budget. 382 unit / 77 browser tests pass; consecutive 77/77 runs 22.3/22.6m, zero retries, production build byte-identical. R2c/P22-B onward remain unstarted.

P22-A R2b-R1 (2026-12-16): scene art-direction rework passed Gate4a and is **REWORK_REQUIRED pending independent visual review**. The isolated real Three.js page now has a 27° hero composition, layered valley/mountain read, unified crowns, curved two-level falls and collidable moss rock shelves. Four contacts/originals are under `frames/p22a-r2b-r1-review/`; targeted5/5 and383unit pass with production output unchanged. Codex self-score78; Gate4b/R2c/P22-B remain gated.
