# Latest handoff

Updated: 2026-12-12
Task: `CT-P15-BEIJING-LANDMARK-002`
Starting baseline: `1186ac8e415435e700e8e3a08766975d613c721b` on `main`
Delivery state: P15 implementation and verification complete on `main`. Use `git log -1` and `git rev-parse origin/main` to determine the live delivery SHA and published state.

## Delivered

Beijing registers Temple of Heaven and Summer Palace as separate LandmarkDefinitions. The Beijing scene orchestrator has a stable-ID runtime record for each, with independent lifecycle, proximity, reveal timing, radius and V1 discovery write. Temple keeps its historical drop controller, legacy marker and `window.__craftTravel` compatibility; Summer uses staged paper lake, hill, pavilion and detail hinges. Hit ancestry resolves the actual landmark ID, then checks that landmark's reveal state and interaction radius. A pure helper and three unit tests cover by-ID hit and radius behavior. Travel Desk derives Beijing 0/2–2/2 from definitions and progress.

Summer content is registered with source/evidence ID `summer-beijing-parks`, verified against the Beijing Municipal Park Administration's [颐和园 page](https://gygl.beijing.gov.cn/mlgy/mlgy_lsmy/201911/t20191129_732237.html) on 2026-12-12. No time-sensitive prices, schedules, reservations or transport claims were added. Geography remains absent and production geography is BLOCKED pending P13 official written evidence.

## Verification

- `npm run typecheck`: pass.
- `npm run test`: 188 tests across 27 files pass (P14 baseline 183 across 26).
- `npm run lint`: pass.
- `npm run build`: pass, 81 modules. Main index 223.41 kB / 71.86 kB gzip; Beijing 19.45 / 8.28; Guangzhou 13.63 / 6.22; World Map 7.10 / 3.20; Regional Journey 9.02 / 4.15; shared harness 870.44 / 241.68. Existing >500 kB shared chunk warning remains.
- `git diff --check`: pass before commit.
- Isolated headless Chrome with software WebGL: initial Beijing one canvas; both discovery orders completed with separate V1 writes; moving away did not stop Summer reveal; all four restore combinations showed expected RESTING/REVEALED states; real pointer clicks opened the correct Summer and Temple cards; Summer provenance displayed; Desk showed 0/2, 1/2 and 2/2 while Guangzhou remained 0/1; in-app Beijing → Desk → Guangzhou → Desk → Beijing navigation yielded expected canvas counts after settling; synthetic World Map loaded one canvas. No captured page exceptions in tested flows.
- Captures in `/private/tmp/crafttravel-p15-*.png` include initial, mid reveal, settled, walking and restored views. The distant Summer miniature is still small (ISSUE-014).

## Scope and pending work

Changed Beijing data/scene/runtime, content/evidence, a local hit helper, related tests, AGENTS.md, `docs/CONTENT_SOURCES.md`, and concise AI context files. No Progress schema, Guangzhou scene, geography, navigation, shared harness, vendor or dependency files changed. `popup-fold` remains type-only. Do not start the next task automatically. Production geography remains BLOCKED pending P13 written evidence.
