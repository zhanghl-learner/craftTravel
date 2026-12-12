# Latest handoff

Updated: 2026-12-12
Task: `CT-P17-E2E-FOUNDATION-001`
Starting baseline: `6d6a797ce1553efd088cad809a405f89e12e4d3f` on `main`, matching `origin/main`; initial worktree clean.
Delivery state: P17 implementation and verification complete on `main`. The commit was pushed to `origin/main`; final verification confirmed `HEAD == origin/main` and a clean worktree. Use `git log -1` to determine the live delivery SHA.

## Delivered

- Added Playwright Test 1.66.0 and its Chromium browser (Chrome for Testing 160.0.8195.19), npm commands, `playwright.config.ts`, E2E helpers and 10 cases under `tests/e2e/`. No production source module was changed.
- The default suite runs headless with one worker, zero retries, a fresh BrowserContext per case, V1 progress seeding before first navigation, and software WebGL flags. The fixed Vite test port is 4184 with `--strictPort` and no reuse of an unknown listener. Port 4174 was occupied at implementation time and was left untouched. `CT_E2E_BASE_URL` permits an explicitly managed test server; `CT_E2E_NO_SOFTWARE_WEBGL=1` omits software flags.
- Every case captures page errors, console errors and unhandled rejections. Failures retain a Playwright screenshot, trace and `runtime-diagnostics.json` with URL, viewport, scene mode, canvas count and errors. HTML reports and artifacts stay in ignored `playwright-report/` and `test-results/`. The four passing diagnostic frames are listed below.
- Added `docs/E2E_TESTING.md` with install, run, report, isolation, WebGL, extension and failure-triage instructions. Updated `.ai/ARCHITECTURE.md`, `.ai/DECISIONS.md`, `.ai/ISSUES.md`, `.ai/PROGRESS.md`, `.ai/TASK.md` and this handoff.

## E2E coverage and observed results

- Direct links `/`, `?city=beijing`, `?city=guangzhou`, `?view=desk`, `?scene=world-map-test` and invalid-city normalization passed.
- Beijing → Desk → Guangzhou → browser Back/Forward → Beijing passed. Travel Desk had zero `#scene-root` canvases and no scene debug surface; each city and the synthetic World Map had one canvas. Repeated city mounting produced a new scene instance ID.
- Temple → Summer and Summer → Temple both reached RESTING → REVEALING → REVEALED independently. V1 discovery was written after completion; the other landmark remained RESTING until approached.
- Actual Playwright mouse clicks on projected Temple and Summer model geometry opened the respective cards, including Summer's source display. These assertions did not dispatch `crafttravel:landmark` or call an open-card helper.
- None, Temple only, Summer only and both Progress V1 presets restored their exact completed/resting states after reload, without first-reveal replay. Desk showed Beijing 0/2, 1/2 or 2/2 and Guangzhou 0/1. A separate Guangzhou discovered preset restored Canton Tower, opened its content and source display, and showed Guangzhou 1/1.
- Four diagnostic screenshots from the second pass: `test-results/navigation.e2e.ts-direct-l-856a4-ight-scene-and-canvas-count/{beijing-initial,guangzhou-initial,travel-desk}.png` and `test-results/landmarks.e2e.ts-real-poin-ea85b-models-open-their-own-cards/summer-revealed.png`. They were visually inspected; no new scene regression was observed. No failure screenshot or trace was generated because all cases passed.

## Verification

- `npm run typecheck`: passed.
- `npm run test`: 190/190 Vitest cases passed across 28 files; no E2E file was collected.
- `npm run lint`: passed.
- `npm run build`: passed, 82 modules. Beijing 21.27 kB / 8.96 kB gzip; shared harness 870.44 / 241.68. Existing >500 kB chunk warning remains.
- `npm run test:e2e` run 1: 10/10 passed in 4.3 minutes; 0 failures, 0 retries.
- `npm run test:e2e` run 2: 10/10 passed in 4.4 minutes; 0 failures, 0 retries. Browser page/console errors: none observed by the suite.
- `git diff --check`: passed before commit.
- `npm install` reported an audit summary of 10 findings (8 moderate, 1 high, 1 critical); affected dependency details were not investigated in P17. See ISSUE-009.

## Remaining limits and Git scope

ISSUE-007 is mitigated, not resolved: mobile devices, long-session memory/performance, Journey flows and cross-platform visual acceptance remain outside this first suite. ISSUE-014 remains PARTIALLY MITIGATED; P17 screenshots do not close it. Production Geography remains **BLOCKED — pending P13 official written evidence**.

Only package manifests, Playwright configuration and tests, E2E documentation, and the six `.ai/` context files changed. No Progress schema, product UI, scene runtime, geography, content, navigation, harness or vendor file changed; Playwright Test and its transitive packages were added without upgrading existing runtime dependencies. No GitHub Actions integration or next development task was started.
