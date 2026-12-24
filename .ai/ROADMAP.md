# AI collaboration roadmap

2026-12-24: R2-B's independent 79/100 visual score did not pass. Direction A local R2-B R1 architecture refinement is an engineering candidate pending independent visual scoring. The full Temple A2, Gate B, formal product integration and P22 follow-ups remain unstarted. See `docs/P23_R2B_R1_PAPER_ARCHITECTURE_REVIEW.md`.

2026-12-24 P23-A1 R2-A was conditionally accepted at 84/100. R2-B paper-first architectural coupons are an engineering candidate pending independent visual scoring. Complete Temple A2, Gate B, formal product integration and P22 follow-ups remain unstarted. See `docs/P23_R2B_LANDMARK_COUPONS_REVIEW.md`.

2026-12-23 P23-A1 R2-A Paper Craft Lab engineering candidate awaits independent visual review. R1 visual 60/100 failed; R2-B, full Temple A2 and Gate B are blocked. See `docs/P23_PAPER_FIRST_REVIEW.md`.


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
