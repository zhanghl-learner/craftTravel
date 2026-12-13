# Latest handoff

Task: `CT-P21B0-SCENE-SUSPENSION-001`
Updated: 2026-12-13 Asia/Shanghai
Starting baseline: `3481488396560b195d503c11a50e87a57b7c64ca` (main, clean, equal to origin/main after fetch).
Delivery state: **BLOCKED at feasibility gate 6.1**; diagnostic/tests/docs only, no production suspension feature. Delivery commit uses `test: document scene suspension feasibility blocker`; resolve its SHA with git log after push, not a self-referential current HEAD.

## What was established

Test-only probe attached immediately before actual H.start in Beijing and Guangzhou owned adapters. It wraps only each renderer instance's setAnimationLoop, preserves receiver/frame arguments, forwards the original callback on a monotonic virtual timestamp, drops it while paused and rebases wall time on release. No source patch of harness/vendor, private state mutation, debug clock/resume/steer operation, position/camera rollback or second physics loop implements suspension. Owned destination/blockedFor/pointerStart are cancelled.

Four final real-Chromium cases (both cities × 1440×900/1024×768) use existing debug initial placement only, then real automatic movement and actual ground→landmark model pointer clicks. During 0.8/2-second pause observations, hero/camera/quaternion/time/lifecycle/Progress are identical and renderer callbacks continue without forwarding. After 0.8 seconds real no-input release observation with null destination:

- Beijing desktop: root 1.056780, camera 0.013518 paper units; simulation +0.1545 s; first resume virtual delta 4.6 ms.
- Beijing narrow: root 0.963756, camera 0.012285; simulation +0.1409 s; first delta 7.6 ms.
- Guangzhou desktop: root 0.916560, camera 0.012148; simulation +0.1340 s; first delta 0.6 ms.
- Guangzhou narrow: root 1.348164, camera 0.017848; simulation +0.1971 s; first delta 13.9 ms.

Slow software WebGL plus harness's existing 50-ms frame cap explains smaller simulation advancement than wall time. Camera measurements include natural time-based movement; root motion independently fails ≤1e-4. These observations do not prove all clock/resize/visibility edge cases.

## Missing legal API and scope stopped

Public H keys and harness read-only inspection show no stop/resetVelocity/resetSteering/resetInput or supported suspension controller. H.start returns no controller. Private steering overrides keys (harness 762–779); velocity, keys, camera springs and drag are inaccessible inside start. Blur/visibility only clear keys. Debug steer/place/restart are not authorized production lifecycle controls; full restart also resets construction/scene. onStep runs after walkStep. Therefore legal owned-intent cleanup plus freezing is insufficient; no production implementation follows gate failure.

Both actual adapter files were restored byte-for-byte. All src/, package/config/dependency and vendor changes are empty. No controller/lease or new global/event/app hook remains. Ordinary cards retain original behavior. The saved test-side integration patch is explicitly opt-in and must be removed after diagnosis; it is not production code.

## Delivered files and artifacts

- docs/SCENE_SUSPENSION.md: public API/code anchors, four numeric cases, exact reproduction, limits and undecided options.
- tests/diagnostics/suspensionProbe.ts, sceneSuspension.e2e.ts and sceneSuspension.integration.patch: isolated test probe and opt-in real-scene reproduction outside default Playwright discovery.
- Removed default tests/e2e/culturalGuide.e2e.ts blocker assertion, migrated its actual pointer path, original 5.3736 displacement and exact source locator at starting commit into SCENE_SUSPENSION.md. All 23 normal baseline tests remain intact.
- Updated .ai/ context, CULTURAL_GUIDE/E2E_TESTING/ROADMAP/DEV_LOG notes. No AGENTS rule change is needed or authorized by this implementation scope.
- Ignored final test-results/sceneSuspension.probe.e2e.-*/ contain suspension-feasibility.json plus paused.png/resumed.png for each case. Full transforms, time, lifecycle, serialized Progress, instanceId, loop counters and H keys retained. Beijing desktop and Guangzhou narrow pause/resume images inspected for visible retained canvas, not Guide UI acceptance. Initial failed-attempt artifacts in /tmp/crafttravel-b0-initial-results.

## Verification observed

- Fetch/branch/status/HEAD/origin: baseline matched; initial worktree clean. Sandbox fetch and test server needed approved execution permissions; neither was an automatic-review rejection.
- Initial browser matrix: 3 passed, 1 failed on a 25-second initial automatic approach wait (before suspension). Changed only initial arrangement to task-permitted debug placement, not pause/resume tolerances, retries or timing assertions.
- Final opt-in matrix: **4/4 diagnostics, 49.7 s, zero retries**, no captured pageerror/console.error/unhandled rejection. Passing means failed resume behavior was reproduced.
- An intermediate typecheck found probe this typing and copied-spec type import; both corrected. Typecheck/lint passed again after removing temporary adapter integration.
- Final `npm run test:e2e -- --list`: 23 normal tests in 8 files, exit 0; listing is not execution. `git diff --check` and saved integration patch applicability check passed. All src/, dependency/config and upstream/vendor diffs are empty.
- npm ci, full Vitest, production build, two full E2E suites and both audits: **not executed this task** due to gate failure. Prior 268 units/23 normal E2E and zero audits remain historical results only.
- No lease/ownership/acquire-failure/dispose semantics implemented/tested, no construction-midpoint/held-repeat/drag/touch/input isolation/resize/visibility/history acceptance claimed. No new Progress-write suppression proven (fixtures use discovered/restored buildings).

## Decision and unchanged risks

Recommend separately approving a supported upstream interaction reset/suspension API preserving root/view/build clock, then implement owned typed lease/clock capability. Approved local fork or revised settling/delayed-open product semantics are alternatives, not adopted decisions. Do not freeze callbacks and return false success to future P21-B.

P21-A accepted; P21-B actual reader UI pending. ISSUE-017 OPEN/BLOCKED; ISSUE-008/016 OPEN; ISSUE-014/015 PARTIALLY MITIGATED; ISSUE-009 unchanged for prior audited baseline. Production Geography BLOCKED pending P13 written evidence; third city deferred. Stop this iteration without automatically starting later tasks.
