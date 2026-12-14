# Latest handoff

Task: `CT-P21D-CULTURAL-EXPERIENCE-POLISH-001`
Starting baseline: `341994e2283c4dccaecff64fce4cba80281f5027`; clean and equal to fetched `origin/main` at start.
Delivery state: **COMPLETE pending ChatGPT engineering review and independent visual acceptance**. Final commit SHA, branch/remote equality and clean state must be read from terminal `git log -1`, `git status --short --branch` and remote checks; this file does not claim a self-referential SHA.

The user requested temporary DeepSeek development in a linked worktree on branch `codex/ds-dev`. The original `craftTravel/main` checkout was never reset, rebased, overwritten or advanced. P21-C remains COMPLETE pending review; its original evidence is retained in Git history and `docs/DEV_LOG.md`.

## Current implementation

- Hotspot label box is now `136×44` CSS px in both `src/hotspots/layout.ts` and `src/app/guide/guide.css`; candidate offsets remain deterministic, viewport-margin bounded and collision-tested. Anchor coordinates, anchor association keys, full-scene depth/occlusion, projection quantization and 30Hz publication are unchanged.
- Hotspot visuals now use warm layered paper edge/shadow, hover/active states, an 8px anchor diamond and a 3px solid focus ring. No new animation loop, leader ray, visibility exception, shortcut or collection state exists.
- `LandmarkHotspots` keeps the existing generation/epoch snapshot and reader ownership contract. It now moves focus to the retained card entry or Travel Destination when a focused label is legitimately removed by a newer fresh snapshot (for example Summer Palace natural camera drift). It does not restore old markers, grant ownership, or steal focus while another element is active.
- Reader controls have a 44px minimum height; narrow chapter labels are 13px, footer status 11px, source summaries have extra hit padding, and the targeted observation combines the existing outline with a warm background. The 375×667 reduced-motion Reader stays within the viewport, scrolls body content and keeps long source links wrapped.
- Old-card, Travel Desk and Journal paper buttons share 40px minimum height, 11px labels and a solid 3px focus ring. Scoped contrast corrections raise old-card source copy to 5.39:1, status helper to 5.60:1, Desk ticket overline to 6.30:1 and Desk footer note to 4.85:1 against declared base colors. Textured/translucent composite pixels were not globally sampled.
- The guide adds one non-factual discoverability sentence describing paper labels as optional reading entries that do not constrain exploration.
- No Guide body/source/reviewedAt change, old-card fact edit, new dependency, runtime network call, navigation/history change, Progress/Journal/Backup/PNG/ZIP business-logic change, or scene/camera/geometry/material/physics change was made.

## Audit and content evidence

Baseline real-App matrix: `/tmp/p21d-baseline-audit/` (29 PNGs + `audit.json`); existing-test baseline: `/tmp/p21d-baseline-existing/`. Final same-condition matrix: `/tmp/p21d-after-audit/`; true automatic mid-rise frames: `/tmp/p21d-after-midrise/`. Images were actually inspected for representative baseline/after hotspots, all three 375 Readers, old card, Desk, Journal, DPR2 letterbox, settled views and all three true mid-rise frames.

Audit findings A01–A10 are recorded in `docs/P21_CULTURAL_EXPERIENCE_REVIEW.md`:

- Fixed: 38px hotspot target, ~32px Reader controls, weak hotspot states, Summer label focus loss to `body` during natural occlusion, and four low-contrast helper text pairs.
- Kept: Travel Desk/Reader/Journal/culture-memory chains, six real associations, DPR2 geometry and baseline ownership/timing behavior.
- Not changed within scope: Summer distant overview softness (`ISSUE-014`), Journal save scroll retention (`ISSUE-020`), and old-card editorial/source gaps (`ISSUE-016`).

Current source review on 2026-12-14 with normal TLS: Beijing Parks Temple HTTP 200, Beijing Parks Summer Palace HTTP 200, Arup Chinese PDF HTTP 200 (66 pages; printed page 27 extracted and rendered), Haizhu government HTTP 200. Guide result: 9/9 chapters and 9/9 cultural observations `VERIFIED_CURRENT`; 6/6 papercraft observations `PAPERCRAFT_CODE_CHECKED`. Old UNESCO URL remains 403/Cloudflare challenge, old Guangzhou URL remains 404, and old Temple column-symbolism wording lacks support in the current authoritative body. No old content was edited. Full table: `docs/P21_CULTURAL_EVIDENCE_REVIEW.md`.

## Executed verification

- Final `npm ci` exit 0 (219 packages, existing ESLint deprecation warning retained).
- `node patches/papercraft/verify.mjs` exit 0: forward/reverse identical; six vendor hashes unchanged; harness `737c3d9091a0e2f908ef485a3417663bac630177bc8e3ee1f459e1482522678b`, patch `2cc0dbd3bacbeedc714642a62367f631422fc6d2740bbdba18c457468682a720`.
- Final `npm run typecheck`, `npm run lint`, `npm run build`: exit 0. Original >500kB shared-chunk warning remains; no build config/dependency bypass.
- Final `npm run test`: **357/357** across 42 files (355 old unchanged + 2 new pure layout tests).
- `npm run test:e2e -- --list`: **59 tests across 15 files** (51 old + 8 new); list is discovery, not execution.
- New targeted P21-D spec: 8/8 passed before full runs. Log: `/tmp/p21d-targeted.log`.
- Full run 1: **59/59**, **15.1m**, exit 0, zero retries. `/tmp/p21d-full-1.log`, `/tmp/p21d-full-1-results/`, `/tmp/p21d-full-1-report/`.
- Full run 2: **59/59**, **15.2m**, exit 0, zero retries on identical frozen source/tests. `/tmp/p21d-full-2.log`, `/tmp/p21d-full-2-results/`, `/tmp/p21d-full-2-report/`.
- 189-file source/test/config SHA-256 manifest `/tmp/p21d-source-freeze.sha256` matched before, between and after both full runs. Only docs/context changed afterward.
- `npm audit --json` and `npm audit --omit=dev --json`: exit 0, zero findings in every severity. `/tmp/p21d-audit.json`, `/tmp/p21d-audit-production.json`.
- Protected paths and all old tests: zero diff. Final `git diff --check`/staged-scope checks are reported by the terminal delivery command.

## Performance and boundaries

Both final full runs kept all six release root/target residuals at `0`, with max anchor projection errors Temple `0.251212/0.253697`, Summer `0.308236/0.309679`, Canton `0.258582/0.260765` CSS px. Projection samples: Temple 70/72 (median 0.100/0.200ms, max 0.800/0.900ms); Summer 64/62 (median 0.200/0.100ms, max 0.900/0.900ms); Canton 74/73 (median 0.100/0.100ms, max 0.700/0.600ms). These are software-WebGL samples, not hardware FPS or painted-frame latency guarantees. Metrics: `/tmp/p21d-full-{1,2}-metrics.json`.

Independent starting-SHA archive build with the same locked `node_modules`: 18 resources `1,291,647 B / 390,476 B gzip` → `1,293,137 B / 390,863 B gzip`, delta **+1,490 B / +387 B gzip**. Main `250.86/80.93 kB` → `251.28/81.07 kB`; shared `871.46/241.99 kB` unchanged; CSS `28.39/7.41 kB` → `29.46/7.65 kB`. Details: `/tmp/p21d-bundle.json`.

No control was weakened. The first expanded targeted run had four test-sampling failures: dynamic `.first()` followed a reordered Summer marker, and the 375 assertion read the pre-media-query rect. Those were corrected in the new test by targeting stable hotspot IDs and polling the resized rect. A subsequent intermittent Summer failure exposed the real focus-loss race; it was fixed in `LandmarkHotspots` and verified by six diagnostic runs plus both final full suites. These failures are retained and are not counted as passes.

No claim is made for genuine OS blur/hidden, complete audio pause, physical-device performance, GPU/heap profiling or rollback/GPU failure. Independent visual acceptance remains pending. `ISSUE-017` original R1 scope stays RESOLVED; `ISSUE-014` and `ISSUE-015` stay PARTIALLY MITIGATED; `ISSUE-008/016/018/019/020` remain open as applicable; `ISSUE-009` remains RESOLVED for this audited lockfile baseline. Production Geography remains BLOCKED, third city DEFERRED, and P22 was not started.

## Delivery

Expected scoped delivery: one local commit on transitional branch `codex/ds-dev` with message `feat: polish dual-city cultural exploration experience`. Do not merge or push to `main` from this temporary DeepSeek worktree without the user's approval. The exact commit SHA, remote state and clean status are read from terminal Git commands after commit.
