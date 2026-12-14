# Browser E2E testing

P17 uses Playwright Test 1.66.0 and its bundled Chromium 160.0.8195.19. Vitest remains the pure logic suite. The Playwright files use `tests/e2e/*.e2e.ts`, which Vitest's default `*.test/spec` discovery does not include.

## Install and run

```bash
npm ci
npx playwright install chromium
npm run test:e2e
```

For a visible browser, run `npm run test:e2e:headed`. To inspect the HTML report, run `npm run test:e2e:report`. Failed runs keep a screenshot, trace, and `runtime-diagnostics.json` under `test-results/`; open a trace with `npx playwright show-trace path/to/trace.zip`. `playwright-report/` and `test-results/` are ignored by Git.

The suite starts Vite at `http://127.0.0.1:4184/` with `--strictPort` and refuses to reuse a process already listening there. Port 4174 was occupied during P17 implementation, so 4184 was chosen without stopping the existing service. Stop the process using 4184 if Playwright reports that the port is occupied. `CT_E2E_BASE_URL` can point at an explicitly managed CraftTravel test server; when set, Playwright does not start Vite, so confirm the URL before running.

Tests run headless Chromium with one worker and zero retries. SwiftShader/ANGLE flags support WebGL on software-rendered hosts. Set `CT_E2E_NO_SOFTWARE_WEBGL=1` to omit those flags if your local Chromium and GPU setup works better without them. Playwright creates a fresh BrowserContext for every test and closes its page/context when the test ends. Before first navigation, each test seeds only the V1 `crafttravel:progress` key in that isolated context, if absent. It does not use a personal Chrome profile or clear existing user storage. The Temple legacy key is absent in the fresh context.

## What the suite checks

- Direct links for default Beijing, explicit Beijing, Guangzhou, Travel Desk, and the synthetic World Map; unknown city normalization.
- Product navigation with Back/Forward, scene canvas count, and removal of the old debug surface on Desk.
- Both orders of independent Temple/Summer discovery, with RESTING → REVEALING → REVEALED and V1 writes only after completion.
- Four Beijing reload combinations, Travel Desk Beijing 0/2–2/2 and Guangzhou 0/1–1/1.
- Genuine Playwright mouse clicks on the projected Temple and Summer model geometry, with the correct interpretation cards.
- Guangzhou direct link, discovered restore, content/provenance and Desk count.

The scene debug surface steers the traveler and advances the existing animation clock in bounded steps. It does not dispatch the landmark card event for the two required pointer tests. Playwright waits for `aria-busy=false`, enabled travel buttons, scene readiness, canvas counts and reveal states. This avoids clicking while the transition overlay still owns the screen. The fixed animation advance covers the known 4.85-second Temple and 4.65-second Summer timelines; it is not an arbitrary wall-clock sleep.

Each test records `pageerror`, `console.error`, and unhandled rejections. Failure diagnostics include test name, URL, viewport, scene mode, canvas count, busy state and error text; Playwright retains the screenshot and trace. Warnings remain visible in the test output but are not blanket-suppressed. The suite saves a few diagnostic frames for Beijing initial, Summer revealed, Guangzhou initial and Travel Desk; there are no cross-platform pixel baselines.

## Extending coverage

When a registered city or landmark is added, first add the pure CityDefinition/content/progress tests. Then extend the E2E direct-link and Desk expectations. Add a journey through its real discovery mechanism and a model pointer click if interaction can be projected from the scene debug handles. Keep storage presets in the V1 schema and keep each test independent of prior runs. If a scene lacks suitable debug handles, add only the smallest scene-local read-only handle needed to position the pointer; do not change product behavior for test convenience.

## Common failures

- **Port in use:** The suite intentionally refuses to reuse an unknown listener on 4184. Stop that listener or set `CT_E2E_BASE_URL` to a verified CraftTravel test server.
- **Button disabled:** Wait for `aria-busy=false` and `toBeEnabled()` before clicking. A mounted scene may appear before its paper transition finishes.
- **WebGL unavailable:** Install the bundled Chromium and use the default software flags. If a local GPU conflicts with them, try `CT_E2E_NO_SOFTWARE_WEBGL=1`.
- **Scene not ready:** Wait for `window.__craftTravel.ready`, the expected city/mode and the expected `#scene-root canvas` count. Do not add long fixed sleeps or force-open a landmark card.

## Local Journal photo checks

`tests/e2e/journalPhoto.e2e.ts` uses an in-memory fixture PNG in Playwright's isolated BrowserContext. It checks add, thumbnail, full preview, Escape, reload persistence, cancel/confirm photo deletion, another reload, invalid type and over-limit size. No personal files or normal browser profile are read. Its screenshots are placed under ignored `test-results/`.

P20-D `composition.e2e.ts` checks actual PNG downloads, 1200×1600 IHDR dimensions, local Blob preservation, Progress isolation, zero/four/eight-photo layouts, repeated downloads, long text, and encoding failures. Screenshots show the same Blob used by download at desktop and narrow viewports.

P20-E `landmarkJournal.e2e.ts` uses real projected model pointer clicks in both Beijing and Guangzhou. It checks discovered-only card stamps, one-time prefill after Desk arrival, no default date or automatic memory, explicit save/reload, cancellation, manual memory for an undiscovered Landmark, unchanged Progress and Back/Forward without replay. Existing composition and photo tests remain part of the full suite.

P20-F `backup.e2e.ts` downloads an actual ZIP and restores it into a new isolated BrowserContext, preserving all original bytes, dates, IDs, associations and timestamps. It checks non-destructive merge, repeated identical restore, cancel, conflict/hash/corruption refusal, draft protection, opener focus, PNG usage and unchanged Progress. Separate real-Chromium tests inject quota during photo add scheduling to verify whole-transaction rollback, queue a second connection write during transaction-held SHA-256, and write from a real second tab between UI preflight and confirmation. Test-only hooks do not enter product APIs. The unit suite uses fake-indexeddb and stubs image decoding; browser tests use native image decoding. Failure/preview artifacts stay in ignored test-results.

P21-B's former default culturalGuide.e2e.ts asserted the blocker, not Guide acceptance. P21-B0 migrates that pointer path, numeric evidence and original source locator into docs/SCENE_SUSPENSION.md. All 23 normal baseline cases remain; discovery count is not a claim of a new full execution.

P21-B0's explicit opt-in tests/diagnostics/sceneSuspension.e2e.ts and test-only probe require the temporary owned-adapter integration patch documented in SCENE_SUSPENSION.md. They are outside default testDir and never imported by production. The final four cases passed because they prove the resume blocker in both real cities at two viewports, not because suspension succeeded. They use actual automatic-loop wall time, real ground/model pointer clicks, existing debug placement only for setup, and ignored numeric JSON/pause/resume screenshots. Revert the temporary integration and remove the copied test file after every experiment. No configuration/retry or normal regression assertion was weakened.

## Controlled lifecycle regression (P21-B1)

New harnessLifecycle.e2e.ts uses the actual patched harness in a test-only fixture: real renderer callbacks/onStep dt, long pause/resize, trusted input/repeat, capture-mode compatibility, disposal, paired no-input camera reference and legal unmoved-hero rising-ground behavior. CityLifecycle.e2e.ts mounts actual existing loaders in an isolated fixture, calls real MountedScene.interaction (never a production debug mutation), and asserts correct dual-city ground→model pointer behavior at 1440×900/1024×768. It records pause state, wall-time and at least 0.8-second simulation resume, fresh real clicks/keys/drags, touch/cancel/wheel, partial construction/one discovery write, stale controls and repeated native Back/Forward/Desk/city disposal. Fixture navigation delegates to the existing product URL/history helpers; it does not install a production router or Host/UI lease. Existing App history/card/Journal tests remain unchanged.

syntheticHarnessCompatibility.e2e.ts exercises actual App debug World Map→Journey and fresh real keyboard walking, without exposing a pause capability. Final discovery is 35 tests/11 files (23 baseline +12 lifecycle/compatibility). Final executed counts/timing and any initial failures are in HANDOFF. No config/dependency/retry changes. JSON and desktop/narrow pause/resume/movement/mid-construction PNGs remain ignored test-results. Browser RAF observation in city fixtures is distinct from exact renderer/onStep instrumentation in the minimal harness fixture. Genuine focus/visibility attempts are recorded; an unobserved hidden-page event is a disclosed coverage limitation, not a synthetic pass.

## SceneHost lease regression — P21-B2

`npm run test:e2e -- tests/e2e/sceneSuspensionLease.e2e.ts` runs five new cases through actual SceneHost/loadSceneModule and bindSceneSuspension. Test-only buttons/native dialog live solely in tests/e2e/fixtures/sceneSuspensionLease.{html,js}; no production UI/debug mutation entry exists. Two real city paths cover multiple leases, two release orders/cycles, modal input,>=800mswall and>=0.8sim resume with1e-4 residual tolerance, fresh keys/clicks. Further cases cover stale city/same-city/Desk handles, controlled real deferred-loader supersession, both synthetic scenes unsupported/advancing, and Summer Palace mid-construction/single discovery. Raw errors, malicious reentry and asynchronous candidate-mount failures are unit fake coverage, explicitly separate from real browser failures.

All35 B1 browser cases remain byte-for-byte unchanged; discovery is40cases/12files. The final source uses1024×768 for the extra Summer case to reduce software WebGL cost without changing any timing/position/write assertion or global timeout/retry/worker config. JSON cycles include full transforms, time/wallTime, lease validity/IDs/destination/Progress; screenshots show paused, one-owner, resumed, fresh input, switch and Summer stages. They stay in ignored test-results/sceneSuspensionLease*/. Existing App navigation/history checks run unchanged; actual Reader focus/scroll/navigation-close integration is not claimed. See HANDOFF for executed full results and limitations.

B2 final execution: corrected targeted5/5 in2.5m; consecutive full40/40 in11.3/11.4m, zero retries on identical source. Prior35cases unchanged. Raw logs/JSON/screenshot locations and initial failing-unit/interrupted-run ledger are in HANDOFF.

## Cultural Reader production regression — resumed P21-B R1

`npm run test:e2e -- tests/e2e/culturalGuide.e2e.ts` adds five actual App cases: Beijing/GZ real ground-to-model pointer movement followed by Reader acquisition; all nine chapters/fifteen observations and independent source metadata; keyboard/modal isolation with real RAF and800/2000ms freezes; last-release wall/simulation recovery, fresh keys/clicks and reopen; independent Summer Guide and Journal prefill/cancel;375×667/reduced-motion UI; actual Back/Forward and old-clock samples throughout COVERING; invalid/cross-city event defense and native dialog-display failure release. The test-only helpers/guideRuntime.js only observes state/storage/RAF and arranges the initial position. No fixture replaces App or invokes raw suspend/debug clock. Production main already uses StrictMode; pure consumer tests additionally cover attachment replay/unmount, raw refusal and rollback branches that are not forced in Chromium.

All40 old browser cases and311 old unit cases remain unchanged. Discovery now45E2E/13files;335unit/39files. Screenshots/full-transform JSON remain ignored test-results/culturalGuide*/; exact final runs, failed attempts and limits are in HANDOFF.375×667 is only Reader layout acceptance, not 3D mobile controls. No internet source navigation occurs in tests.

R1 final: phase-targeted5/5 in1.4m; consecutive full45/45 in12.4/12.8m, zero retries on identical source/tests, original40 unchanged. Initial focus/selector failures and deliberate interruption for stronger DOM phase/removal sampling are retained in HANDOFF. No retries/config/tolerance changes.

## P21-C hotspot regression

`npm run test:e2e -- tests/e2e/landmarkHotspots.e2e.ts` adds actual-App six-target interaction and geometric measurement, native history/stale marker defense, cold discovery/build eligibility, and a separate DPR2 restored/resize/drag/touch/letterbox/reduced-motion case. The standard three landmark cases use normal viewport rendering; supplementary letterbox changes only the actual canvas CSS rect, never forces marker display or changes camera/geometry. Observer oracles read existing real meshes/world points/camera during each scalar publication; projected anchor tolerance2CSSpx excludes the separately documented label offsets. Snapshot/timing/full-transform JSON and each scene/Reader screenshot remain ignored output artifacts. Native Enter/Space/touch, fresh input, true radius exit, original-card preservation and frozen/live-clock recovery are tested without debug stepping.

First targeted3/3 passed, expanded9/10 had one DPR2 construction wait timeout; new DPR2 construction setup then passed but approached59sof60, so construction and DPR2-restored geometry checks were separated rather than raising timeout. A new Summer exit-direction test reached the authored walk boundary while still inside radius; changed only its normal key direction, focused rerun1/1 passed. These diagnostics are not final suites. Existing335unit/45browser cases remain unchanged. Exact current/final totals and source checksums, actual exceptions and limits are in HANDOFF. UserTiming entries are observed only in tests and cleared in production; software timings do not guarantee an FPS target or GPU/heap health.

P21-C closeout: COMPLETE pending ChatGPT review, Gates0–3 passed.355/355unit(41files), types/lint/build/audits0/patch/protected checks; consecutive51/51E2E15.2/15.4m,zero retries on identical frozen source/tests. Six real targets confirmed; both runs root/target residuals0 and max per-event anchor error.309679CSSpx. Aggregate bundle+12687bytes/+5630gzip; original shared warning retained. Final logs/screens/JSON and diagnostic failures in HANDOFF. Independent manual visual acceptance pending; no next task.

## P21-D experience-polish regression

`npm run test:e2e -- tests/e2e/culturalExperiencePolish.e2e.ts` adds eight isolated Chromium cases without modifying the original 51:

- All three landmarks: actual DOM label boxes are 136×44, viewport-safe and collision-free with permanent UI while the play guide is expanded/collapsed; Temple also checks a 1024 resize; visible focus uses a 3px solid ring; pointer and Enter entries work; closing returns to a fresh label or Travel Destination fallback and stays safe for 800ms under natural Summer drift.
- Beijing and Guangzhou: a real model click opens the original card, the Reader returns to that card, “记录旅行纪念” prefills the Journal, a synthetic isolated entry saves, Progress stays unchanged and the flow returns to Travel Desk.
- All three Guides: 375×667 + reduced motion, the most-crowded detail chapter and expanded sources remain within the dialog with no horizontal overflow, body scroll works, links retain `_blank`/`noopener noreferrer`, and every button is at least 44px high.

The new two-case pure file adds the 136×44 layout contract and finite/deterministic/bounded placement checks. Final discovery is **59 tests / 15 files** (51 old + 8 new). Two consecutive full runs passed 59/59 in 15.1 and 15.2 minutes with zero retries on identical frozen source/tests. The initial expanded new-test run exposed test sampling issues and a real Summer focus-loss race; the production fallback fix and final passing runs are recorded in HANDOFF/review, not hidden as first-pass success.
