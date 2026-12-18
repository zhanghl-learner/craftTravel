# AI collaboration roadmap

V3 documentation closeout (2026-12-18): evidence audit complete, V3 COMPLETE pending ChatGPT
review; P22-A PENDING_REVIEW, P22-B not started.

R2c (2026-12-16): COMPLETE pending engineering/interaction/performance review. M4 60FPS
evidenced; P22-B remains unstarted.

Gate 4b Art V1.0 (2026-12-16): COMPLETE pending ChatGPT engineering review. R2b-R2 accepted
at 85/100, two full 77/77 runs passed on one frozen source; R2c remains gated.

R2b-R2 (2026-12-16): natural environment polish Gate 4a complete, REWORK_REQUIRED pending
independent visual review. No Gate 4b/R2c/P22-B started.

## Phase 0 — Beijing paper-core validation

Status:

- Implementation complete according to repository history.
- Static takeover and source-fact reconciliation complete.
- Current-task typecheck, unit tests, lint, and production build passed on 2026-12-08.
- Current-task browser re-verification is not required because no business behavior changed.
- Product/architecture sign-off pending.
- Context normalization completed under task `CT-P0-CLOSEOUT-001`.

Phase 0 validates the original Beijing local paper scene, traveler movement, one-time landmark construction, landmark interpretation card, persistence, and the React/scene communication boundary.

## Later phases — high-level only

- Phase 1: nationwide paper-map foundation.
- Phase 2: city selection, walking/teleport travel, and travel control.
- Phase 3: reusable proximity, landmark, and premium-city systems.
- Phase 4: structured guide, discovery, and travel journal.

Phase 1 has not started. Detailed architecture and implementation plans require user + ChatGPT approval before Codex execution.

## 2026-12-13 — Actual P-task delivery track (distinct from macro Phases)

The Phase sections above are historical scope/vision records, not a claim that production nationwide-map work is approved or complete. Current implemented flagship scenes remain Beijing (Temple of Heaven and Summer Palace) and Guangzhou (Canton Tower). World Map and regional journeys are synthetic debug prototypes; Production Geography remains BLOCKED pending P13 official written evidence.

- P20-A through P20-F: local Journal foundation, text/photo UI, PNG artwork, Landmark integration and bounded ZIP backup/restore delivered and accepted by ChatGPT. P20-F acceptance was static; testing/screenshot evidence came from Codex, not an independent ChatGPT rerun.
- P21-A: this task delivers optional renderer-independent cultural Guide data, validators/queries, three Landmarks × three chapters and editorial evidence. No new interface or runtime state.
- P21-B/C/D: staged direction confirmed (generic paper Guide UI, 3D detail associations, cultural/visual closeout), but their detailed design and implementation await separate acceptance/tasks. They are not implemented by P21-A.
- P22: dual-city Landmark expansion awaits design; no new Landmark is approved in this iteration.
- Third city: deferred. P23 remains a historical proposal and is not an approved task. No automatic next iteration.

P21-B audit update (2026-12-13): BLOCKED on ISSUE-017. Native modal/input capture does not stop a pre-existing scene movement destination. No reader UI shipped; scene/modal suspension or an explicit acceptance revision requires ChatGPT decision. P21-A remains accepted; later tasks and geography gates unchanged.

P21-B0 update (2026-12-13): approved scene suspension feasibility task ended BLOCKED at gate 6.1. Instance clock freezing works; legal zero-residual resume cannot be guaranteed with current H API. No production capability or reader UI implemented; resolve ISSUE-017 API/semantics decision before P21-B. P21-A accepted, later tasks and geography gates unchanged.

P21-B1 (2026-12-13): explicitly approved controlled Papercraft lifecycle extension COMPLETE pending ChatGPT acceptance after274unit, two35/35 zero-retry browser runs, build/types/lint and zero-finding audits. Exact MIT source/original bytes verified, independent reversible patch retained and vendor unchanged. Lower-level city suspension/resume now has a supported capability; SceneHost lease ownership and actual P21-B reader integration require separate tasks. ISSUE-017 remains partially mitigated, geography/third-city/later-task gates unchanged.

P21-B2 (2026-12-13): B1 accepted through ChatGPT static engineering review using Codex evidence. Generation-bound SceneHost access/independent leases and a synchronous app transition binding are complete pending ChatGPT acceptance after311unit and consecutive40/40 browser suites (11.3/11.4m, zero retries), type/lint/build/audits/patch checks. Actual Reader UI, consumer cleanup/focus/scroll and hotspot work are not implemented. ISSUE-017 remains partially mitigated; geography/third-city/other roadmap gates unchanged.

P21-B R1 (2026-12-13, original B resumed): A/B1/B2 statically accepted, B0 diagnosis accepted. Actual generic Reader implemented over unchanged Guide data/Lease runtime, with guarded entries, full chapters/observations/evidence, modal/focus/scroll and transition-safe consumer sessions. COMPLETE pending ChatGPT acceptance after335unit and consecutive45/45E2E (12.4/12.8m, retries0), type/lint/build/audits/patch checks; exact evidence in HANDOFF/TASK. No hotspots or later iteration; national-map/geography/third-city gates unchanged.

P21-C (2026-12-13): six approved real-card observations and existing Reader targeting are implemented; final gate/regression/acceptance tracked in HANDOFF/TASK. R1 static engineering ACCEPTED, independent visual pending. ISSUE-017 original blocker RESOLVED within verified R1 scope. No model/camera/persistence/route change; no P21-D/P22/third-city/geography work.

P21-C closeout: COMPLETE pending ChatGPT review, Gates0–3 passed.355/355unit(41files), types/lint/build/audits0/patch/protected checks; consecutive51/51E2E15.2/15.4m,zero retries on identical frozen source/tests. Six real targets confirmed; both runs root/target residuals0 and max per-event anchor error.309679CSSpx. Aggregate bundle+12687bytes/+5630gzip; original shared warning retained. Final logs/screens/JSON and diagnostic failures in HANDOFF. Independent manual visual acceptance pending; no next task.

P21-D (2026-12-14): cultural experience polish and closeout COMPLETE pending ChatGPT engineering review and independent visual acceptance. Real-App audit fixed 44px hotspot/Reader targets, paper interaction/focus hierarchy, safe focus fallback after genuine label removal, four scoped contrast gaps and one optional-label hint without touching frozen runtime/scene/content. Guide evidence re-read current:9/9 chapters and9/9 cultural observations verified,6/6 papercraft code-checked; old-card ISSUE-016 and Journal scroll ISSUE-020 remain for separate work.357unit and consecutive59/59E2E(15.1/15.2m,zero retries) pass; bundle+1490bytes/+387gzip. Independent visual acceptance and release/content gates remain pending; no main merge, P22, third city or geography work.

P22-A (2026-12-14): isolated low-poly Beijing sandbox visual prototype COMPLETE pending ChatGPT engineering/visual review. `sandbox-preview.html` + `src/sandbox/**` provide original procedural Temple/garden/terrain/traveler, click/key movement, bounds/collision, camera controls and local build preview; formal product/build/runtime/dependencies are untouched (production build byte-identical, delta 0). Research/licensing and P22-B compatibility are documented; no external code/assets adopted.365unit and consecutive66/66E2E(17.2/17.6m,zero retries) pass. Independent visual acceptance pending; ISSUE-021 records P22-B Runtime/Lease/content/hotspot work. No P22-B onward, main merge, geography or third city.

P22-A R1 (2026-12-14): art-only rework COMPLETE pending ChatGPT engineering review and user visual acceptance. Curved triple roofs/instanced tile detail, layered stone terraces/rails, detailed hall/traveler, smooth paved terrain, procedural materials and three vegetation silhouettes now meet the approved existing budgets without external assets. 370unit and consecutive68/68E2E(18.0/17.4m,zero retries) pass; production build stays byte-identical. P22-B and later migrations remain unstarted.

P22-A R2a (2026-12-15): asset benchmark COMPLETE pending engineering/asset visual acceptance. Original Blender 5.3.1 Temple (58,936 triangles, six semantic nodes) and 12 license-verified Quaternius Environment GLBs are isolated under `src/sandbox/assets/`, with reproducible bpy tools, editable `.blend`, a separate local-GLTF viewer and actual Blender/browser evidence. No external asset enters production; R2b/C and P22-B remain unstarted.

P22-A R2b (2026-12-16): isolated five-zone walkable landscape COMPLETE pending ChatGPT engineering review and independent user visual acceptance. Locally refined Temple, shared-texture LOD vegetation, continuous terrain, paths/plaza, creek/pond/falls, walkable bridge, instancing, construction/camera/resource lifecycles and real browser evidence are delivered under the 15 MiB runtime budget. R2c, P22-B and formal migration remain unstarted.

P22-A R2b-R1 (2026-12-16): scene art-direction rework Gate 4a complete, **REWORK_REQUIRED pending independent visual review**. Single-camera composition, unified crowns, valley/mountain depth, curved falls and collidable rock shelves are evidenced in `frames/p22a-r2b-r1-review/`; 383 unit and final targeted 5/5 pass, production hashes unchanged. Self-score 78/100; Gate 4b/R2c/P22-B are gated and not started.

P22-B0 (2026-12-18) is COMPLETE pending ChatGPT review. P22-A was accepted with Art V1.0
at 85/100 and the software RAF timing risk retained. B0 delivers single-instance
landscape suspension and verifies it through two 82/82 browser runs and an M4 Metal
matrix. ISSUE-021 remains open for the separate integration work.
