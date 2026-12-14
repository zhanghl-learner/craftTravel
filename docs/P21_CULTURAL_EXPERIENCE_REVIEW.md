# P21-D cultural experience review and closeout

Task: `CT-P21D-CULTURAL-EXPERIENCE-POLISH-001`
Starting baseline: `341994e2283c4dccaecff64fce4cba80281f5027`
Review date: **2026-12-14** (Asia/Shanghai)
Delivery state: **COMPLETE pending ChatGPT engineering review and independent visual acceptance**. This is not a release approval, not completion of national geography, and not a start of P22.

The implementation was developed on the user-selected transitional branch `codex/ds-dev`. The original `main` checkout was not reset, rebased, overwritten, or advanced by this task.

## D1 — Baseline experience audit

The baseline was clean and equal to fetched `origin/main` at `341994e`. `npm ci`, the Papercraft verifier, typecheck, lint, build and all 355 existing Vitest cases passed before source edits. Existing real-App hotspot and Reader cases also passed (11/11), and an isolated full matrix captured 29 baseline screenshots plus numeric layout data under `/tmp/p21d-baseline-audit/`. Existing-test baseline artifacts are under `/tmp/p21d-baseline-existing/`.

| ID | Baseline / scope | Actual path and evidence | Observation | Severity | Decision / final evidence |
| --- | --- | --- | --- | --- | --- |
| A01 | Six hotspots at 1440×900 and Temple at 1024×768 / DPR1 | Seeded restored scene, real model proximity, screenshot + DOM rect; `/tmp/p21d-baseline-audit/` | Both labels fit with zero permanent-UI collisions, but each target was 136×38 CSS px, below the preferred 44px height. | P2 | Fixed to 136×44 in pure layout and CSS. Both final full runs: 0 collisions, all viewport-safe, resize/fold refresh passed. |
| A02 | Three Readers at 375×667 + reduced motion | Real App opened at 1024 then resized; `/tmp/p21d-baseline-audit/*-375.png` and `audit.json` | No horizontal overflow and body scrolled, but main controls were about 31.6–32px high. | P2 | Scoped Reader controls set to 44px minimum. Final full runs: all six controls per Guide are at least 44px. |
| A03 | Hotspot visual hierarchy and interaction states | Temple, Summer and Canton restored-scene screenshots before/after; `guide.css` | Baseline labels were readable but visually flatter than surrounding cardstock and had no dedicated hover/active state. | P2 | Added restrained layered edge/shadow, warm paper gradient, hover, active, diamond accent and clearer focus ring. No motion/collection semantics added. |
| A04 | Summer hotspot focus after Reader close during natural camera drift | Focus-event diagnostic reproduced in 6 isolated runs; final regression in `culturalExperiencePolish.e2e.ts` | A focused Summer label can become genuinely occluded after a fresh snapshot. The old code focused once and cleared its restoration flag; when the label was later removed, keyboard focus fell to `body`. | P1 accessibility | Fixed inside `LandmarkHotspots`: when a focused hotspot node is removed after commit, focus moves to the original card entry or Travel Destination fallback. Six diagnostic runs no longer ended on `body`; both 59-case runs passed the 800ms stability assertion. No projection/visibility relaxation. |
| A05 | Low-contrast small supporting copy | CSS colors and static sRGB contrast calculation | Baseline approximate ratios: old-card source note 4.17, status helper 4.23, Desk ticket overline 3.96, Desk footer note 3.63. | P2 | Darkened scoped colors: 5.39, 5.60, 6.30 and 4.85 respectively. Calculations use declared foreground/base surface colors; textured and translucent composite pixels were not globally sampled. |
| A06 | Summer Palace distant overview | `/tmp/p21d-after-audit/summer-palace-overview-1440.png`; restored and settled frames; `/tmp/p21d-after-midrise/summer-palace-mid-rise.png` | Lake/hill/pavilion layers are clear when approached, but the 1440 initial overview remains small and softened by the approved macro lens. | P2, scene scope | Retained. No camera, geometry, blur or material change. ISSUE-014 remains PARTIALLY MITIGATED / open. |
| A07 | Journal save scroll position | `/tmp/p21d-baseline-audit/journal-saved-1024.png`; after-matrix `journal-saved-1024.png` | The isolated record saves and Progress stays unchanged, but the shell retains the scroll position used to press Save, leaving the header/confirmation above the viewport. | P2, component logic | Not changed because Journal business logic is frozen in P21-D. Recorded as ISSUE-020 for a separate approved task. |
| A08 | Travel Desk, old cards, Reader, hotspots, Journal and dual-city chain | Full matrix and final two 59-case runs | No canvas leaks, broken navigation, missing content, data writes from reading, or isolated Journal/persistence regression were observed. | Baseline good | Kept. Shared button/focus styling was normalized without changing layout, events, data, PNG/ZIP output, or user flows. |
| A09 | Old Landmark-card editorial sources | Current source reads recorded in `P21_CULTURAL_EVIDENCE_REVIEW.md` | New Guide facts verify, but the old UNESCO URL is still 403/challenged, old Guangzhou URL is 404, and old Temple column-symbolism copy is unsupported by the current parks page. | P1 editorial/release gap, old card scope | Not edited. ISSUE-016 remains open; the task is not declared release-ready. |
| A10 | Scene visibility and focus invariants | Existing P21-C tests plus new safe-focus regression | No permanent UI collision at tested viewport/fold/resize states; real occlusion still hides labels; modal/navigation never grants ownership. | Baseline good + A04 fix | Existing P21-C assertions and ownership behavior remain; final two runs passed all hotspot, Reader, DPR2 and Host-lease cases. |

## D2 — Hotspot presentation polish

Changed only allowed presentation/UI files:

- `src/hotspots/layout.ts` exports one `HOTSPOT_LABEL_SIZE = { width: 136, height: 44 }` contract used by the pure candidates; offsets still preserve the 12px viewport margin and 5px occupied-area clearance.
- `src/app/guide/guide.css` applies the exact same 136×44 box, keeps the anchor fixed at the real projected point, adds an 8px paper diamond, and adds hover/active/focus styling without a new RAF, leader ray, global event, collection mechanic, or visibility exception.
- `src/app/guide/LandmarkHotspots.tsx` keeps the existing generation/epoch snapshot and ownership logic. It adds only a local safe-focus fallback when a focused label is removed because the fresh authoritative snapshot no longer contains it.

The six associations, anchor keys/points, full-scene ray test, `.002` paper-unit depth tolerance, `.5` CSS-px quantization, 30Hz nominal gate and publication protocol were not modified. Final full-run geometry: every visible hotspot in the new tests is 136×44, viewport-safe and has zero UI/text collision; panel fold and 1024 resize rechecks pass.

## D3 — Reader and product UI polish

- Reader close/navigation/footer buttons now have a 44px minimum target, 12px desktop type and 13px narrow navigation labels; footer status rises from 10px to 11px on narrow screens.
- Source summaries gain modest vertical padding; source URLs still wrap with `overflow-wrap: anywhere`.
- The targeted observation now combines the existing outline with a warm filled background.
- Old-card, Travel Desk and Journal paper buttons share a 40px minimum height, 11px label size and solid 3px focus ring. Primary/secondary colors and existing layouts remain.
- The scene guide adds one non-factual discoverability sentence explaining that paper labels are optional reading entries and do not force collection.
- No Guide body, source date, overlay ownership, navigation, Progress, Journal/Backup/PNG/ZIP logic, or global test config changed.

At 375×667 with reduced motion, all three most-crowded detail chapters and their expanded sources were exercised. The dialog remains within `[12,14]–[363,653]`, has no horizontal overflow, allows body scrolling, exposes valid `_blank` + `noopener noreferrer` links, uses `animation-name: none`, and every button is at least 44px high.

## D4 — Three landmark read-only visual audit

| Landmark | Frames inspected | Observation | Scope result |
| --- | --- | --- | --- |
| 祈年殿 | Overview, true automatic mid-rise, settled, restored hotspots and Reader | Three stepped folded volumes and blue/teal roof bands stay legible; the real mid-rise frame shows the lower tier settled while the next tier is still descending. Anchored labels point to the tier and roof without blocking the building. | No scene change. |
| 颐和园 | Overview, true automatic fold at progress ≈0.31, settled, restored hotspots and Reader | Lake, stepped hills and pavilions separate clearly at close/restored range; labels remain readable. The distant overview is still soft and small. | No scene change; ISSUE-014 retained. |
| 广州塔 | Overview, true vertical assembly at progress ≈0.30, settled, restored hotspots and Reader | Base-only mid-assembly, narrowing waist and crown silhouette are distinguishable; printed stripes read as paper decoration, not engineering detail. | No scene change. |

Representative images actually inspected by Codex during this task include both baseline and after hotspots, all three 375 Readers, Temple old card, Desk, Journal prefill/save, DPR2 letterbox, overviews/settled views, and the three true mid-rise frames. These inspections are Codex evidence, not the independent visual acceptance required from the user/ChatGPT.

## D5 — Cultural content and evidence

See `docs/P21_CULTURAL_EVIDENCE_REVIEW.md`. Summary:

- All four current Guide sources were actually reached on 2026-12-14 with normal TLS: Beijing Parks Temple (200), Beijing Parks Summer Palace (200), Arup Chinese PDF (200; rendered/extracted printed page 27), and Haizhu government lightning-protection page (200).
- 9/9 chapters and 9/9 cultural observations are `VERIFIED_CURRENT`; 6/6 papercraft observations are `PAPERCRAFT_CODE_CHECKED`.
- The old UNESCO page returned 403/Cloudflare challenge, the old Guangzhou page returned 404, and old Temple column-symbolism wording remains unsupported by the current authoritative page. The old content/source registry was not changed.
- No runtime fetching, new asset, dependency, factual body edit, source record, or `reviewedAt` edit was introduced.

## D6 — Verification, evidence and handoff

### Executed final checks

| Command / gate | Result |
| --- | --- |
| `npm ci` | exit 0; 219 packages installed; existing ESLint deprecation warning retained; lock/config unchanged. |
| `node patches/papercraft/verify.mjs` | exit 0; forward/reverse identical; six vendor hashes unchanged; harness `737c3d9091a0e2f908ef485a3417663bac630177bc8e3ee1f459e1482522678b`, patch `2cc0dbd3bacbeedc714642a62367f631422fc6d2740bbdba18c457468682a720`. |
| `npm run typecheck` | exit 0. |
| `npm run test` | exit 0; **357/357** across 42 files (355 old tests unchanged + 2 new pure tests). |
| `npm run lint` | exit 0. |
| `npm run build` | exit 0; original shared chunk >500kB warning retained; no config/dependency workaround. |
| `npm run test:e2e -- --list` | **59 tests across 15 files** (51 old + 8 new). List is discovery only. |
| New targeted P21-D E2E | 8/8 passed before the full runs; retained logs include the diagnostic failures that led to the deterministic focus fix. |
| Full Chromium run 1 | **59/59**, **15.1m**, exit 0, zero retries. Artifacts: `/tmp/p21d-full-1-results/`, `/tmp/p21d-full-1-report/`. |
| Full Chromium run 2 | **59/59**, **15.2m**, exit 0, zero retries on identical frozen source/tests. Artifacts: `/tmp/p21d-full-2-results/`, `/tmp/p21d-full-2-report/`. |
| Source/test freeze | 189-file SHA-256 manifest `/tmp/p21d-source-freeze.sha256` matched before, between and after both runs. Only docs changed after the freeze. |
| `npm audit --json` | exit 0; 0 info/low/moderate/high/critical. `/tmp/p21d-audit.json`. |
| `npm audit --omit=dev --json` | exit 0; 0 info/low/moderate/high/critical. `/tmp/p21d-audit-production.json`. |
| Protected paths and old tests | zero diff; details in final Git check and `.ai/HANDOFF.md`. |

### Interaction and timing confirmation

Both full runs retained the original P21-B/C timing and ownership assertions:

- All six real hotspot release events had root and target residual `0`; no old focus was restored during navigation.
- Max per-event anchor projection error: Temple `0.251212` / `0.253697`, Summer `0.308236` / `0.309679`, Canton `0.258582` / `0.260765` CSS px.
- Projection samples: Temple 70/72 (median 0.100/0.200ms, max 0.800/0.900ms); Summer 64/62 (median 0.200/0.100ms, max 0.900/0.900ms); Canton 74/73 (median 0.100/0.100ms, max 0.700/0.600ms).
- Snapshot counts stayed small and unchanged snapshots remained suppressed. These are software-WebGL observations, not a hardware FPS or continuously painted-frame latency guarantee.
- Paused/cold/REVEALING projection work, modal isolation, native Back/Forward, Lease generation checks, and real input recovery remained green.

Metric extracts: `/tmp/p21d-full-1-metrics.json` and `/tmp/p21d-full-2-metrics.json`.

### Bundle comparison

An independent starting-SHA `git archive` built with the same locked `node_modules` produced `/tmp/p21d-build-baseline.kGmenH/dist/`; neither worktree nor checkout was reset.

| Measure | Baseline | Final | Delta |
| --- | ---: | ---: | ---: |
| 18 resources, raw | 1,291,647 B | 1,293,137 B | +1,490 B |
| 18 resources, per-resource Node gzip | 390,476 B | 390,863 B | **+387 B** |
| Main JS | 250.86 kB / 80.93 kB gzip | 251.28 kB / 81.07 kB gzip | +0.42 / +0.14 kB |
| Shared `eventListenerScope` | 871.46 kB / 241.99 kB gzip | unchanged | 0 |
| CSS | 28.39 kB / 7.41 kB gzip | 29.46 kB / 7.65 kB gzip | +1.07 / +0.24 kB |

The aggregate gzip increase is well below the 10KiB suggestion. Full data: `/tmp/p21d-bundle.json`.

## Evidence and manual acceptance paths

- Baseline matrix: `/tmp/p21d-baseline-audit/` (29 PNGs + `audit.json`)
- Baseline existing Playwright artifacts: `/tmp/p21d-baseline-existing/`
- After matrix: `/tmp/p21d-after-audit/` (29 PNGs + `audit.json`)
- True mid-rise frames: `/tmp/p21d-after-midrise/`
- Full run artifacts: `/tmp/p21d-full-1-results/`, `/tmp/p21d-full-1-report/`, `/tmp/p21d-full-2-results/`, `/tmp/p21d-full-2-report/`
- Logs: `/tmp/p21d-unit.log`, `/tmp/p21d-typecheck.log`, `/tmp/p21d-lint.log`, `/tmp/p21d-build.log`, `/tmp/p21d-patch-verify.log`, `/tmp/p21d-targeted.log`, `/tmp/p21d-full-1.log`, `/tmp/p21d-full-2.log`
- Evidence manifest: `/tmp/p21d-evidence-manifest.json`

User/ChatGPT manual acceptance checklist (leave the result column for the reviewer):

```bash
npm run dev -- --host 127.0.0.1 --port 4186 --strictPort
```

| Route / action | Expected | Result |
| --- | --- | --- |
| `/?view=desk` | Two city cards and personal Journal entry; no WebGL canvas; clear “not real geography” note. | `PASS / FAIL` |
| Beijing / Guangzhou → approach each landmark | Original staged paper construction remains; approach enough to reveal labels. | `PASS / FAIL` |
| Hover, Tab, Enter/Space and click the six paper labels | 136×44 targets, visible focus, correct corresponding Reader observation; closing returns to a fresh label or safe fallback. | `PASS / FAIL` |
| Close old card/Reader or toggle “玩法”/resize | Labels do not overlap permanent UI; reading never advances movement or writes Progress. | `PASS / FAIL` |
| Guide on 375×667 with reduced motion | Header/nav/footer controls at least 44px; body scrolls; expanded sources wrap without horizontal overflow. | `PASS / FAIL` |
| Old card → 记录旅行纪念 → isolated Journal save → return Desk | Prefill matches city/landmark; saved record is user-authored and independent of virtual discovery; cancel/save/return work. | `PASS / FAIL` |
| Inspect 1440 overview and approach views for all three landmarks | Confirm whether Summer Palace's distant initial silhouette is acceptable; do not infer closure from the close-up alone. | `PASS / FAIL` |

## Remaining risks and stop boundaries

- Independent visual acceptance remains `PENDING_REVIEW`; Codex does not sign for the user or ChatGPT.
- Old-card editorial/source risks remain unresolved (`ISSUE-016`); production/release readiness is not claimed.
- Journal save scroll retention is recorded as `ISSUE-020`; fixing it requires separately approved Journal component logic.
- Summer Palace distant overview remains partially mitigated (`ISSUE-014`).
- Real OS blur/hidden behaviour, complete audio pause, physical-device performance, GPU/heap profiling and rollback/GPU failure were not verified. No new claim is added.
- Production Geography remains BLOCKED; third city remains deferred; P22 was not started.
