# Scene suspension — historical B0 and controlled B1

Current direction: accepted B1/B2 provide the verified controlled lifecycle and Host leases; resumed P21-B R1 now implements the production Reader consumer (final verification in HANDOFF/TASK). B0 and earlier delivery sections below are historical; see [PAPERCRAFT_EXTENSION.md](PAPERCRAFT_EXTENSION.md) for unchanged lower-level provenance.

## Historical B0 feasibility report

Task: `CT-P21B0-SCENE-SUSPENSION-001`. Date: 2026-12-13 Asia/Shanghai.
Starting baseline: `3481488396560b195d503c11a50e87a57b7c64ca` (main == origin/main, clean).
Status: **BLOCKED at gate 6.1; no production suspension capability delivered.** P21-A remains accepted; P21-B reader UI remains pending. ISSUE-017 stays OPEN/BLOCKED.

## Finding and measured evidence

The candidate instance-level renderer loop wrapper works in actual Beijing and Guangzhou adapters: while suspended it receives real Chromium animation callbacks but forwards none to the original harness callback. Hero root, camera position/quaternion, simulation time, restored construction/lifecycle and serialized Progress are exactly unchanged between the pause observations. Canvas remains visible with the original card. No debug clock/step/resume is used; existing debug place/goToLandmark is used only to arrange the initial approach. After a real ground click proves automatic movement, a real model pointer click opens the original card. The probe then clears only owned destination/blockedFor/pointerStart and freezes immediately.

After release, the destination stays null, yet the hero moves substantially without new input. This is a failed resume contract, not a successful suspension feature. All four final diagnostics explicitly assert that blocker. Measurement windows wait 0.8 or 2 real seconds while paused and 0.8 real seconds after release, followed by readback; they do not drive fixed simulation steps.

| City | Viewport | Pause wait | Paused root/camera/time delta | Resume root displacement | Resume camera displacement | Resume simulation advance | First forwarded resume delta |
| --- | --- | --- | --- | --- | --- | --- | --- |
| beijing | 1024×768 | 2 s | 0 | 0.963756000 | 0.012285183 | 0.1409 s | 7.6000 ms |
| guangzhou | 1440×900 | 0.8 s | 0 | 0.916560000 | 0.012147529 | 0.1340 s | 0.6000 ms |
| beijing | 1440×900 | 0.8 s | 0 | 1.056780000 | 0.013517746 | 0.1545 s | 4.6000 ms |
| guangzhou | 1024×768 | 2 s | 0 | 1.348164000 | 0.017848356 | 0.1971 s | 13.9000 ms |

Displacements are paper units; camera rotation arrays are also retained in JSON. Software rendering is slow on this host: the harness clamps each frame to 50 ms, so 0.8 seconds wall time advances only the measured 0.1340–0.1971 simulation seconds. No timing threshold was relaxed and no settling or rollback was used at suspension. The observed first resume deltas exclude the long pause, but these samples are not proof of visibility/resize/all clock-domain edge cases. Camera movement after release includes normal time-based camera behavior; this experiment does not isolate a camera spring defect. Root displacement alone already exceeds the approved 1e-4 tolerance by thousands of times.

Artifacts (ignored): `test-results/sceneSuspension.probe.e2e.-*/{suspension-feasibility.json,paused.png,resumed.png}`. JSON includes full before/paused/resumed hero, camera, quaternion, simulation time, lifecycle, Progress, instanceId, callback counts, virtual clock and actual public H keys. All four pause observations have identical Progress. Restored buildings were used; partially built construction and new Progress-write suppression are **not verified**. Representative Beijing desktop and Guangzhou narrow pause/resume screenshots were inspected for retained visible output, not Guide design or pixel acceptance.

## Legal API boundary and missing capabilities

- `src/papercraft/harness.js:480–490`: public H exposes renderer, scene, hero setup, onStep/onRestart, fold/cues and optional camera controller. There is no public stop/resetVelocity/resetSteering/resetInput/suspend method. `start()` ends without returning a runtime controller. Actual H key lists are in the JSON.
- `harness.js:493`: start captures `const hero = H.hero`; re-calling setHero is not a motion reset. `setCameraController` substitutes camera behavior; it neither clears walking state nor provides a lawful reset of private springs/drag/velocity. Using it to mask transforms would change behavior and is not a solution.
- `harness.js:595–606,614–629`: drag, held keys, steering and velocity live in start's private closure. Blur/visibility only clear keys; synthesizing those events is disallowed and would not reset steering/velocity.
- `harness.js:762–779`: retained steering overrides keyboard input; velocity approaches a desired value with bounded acceleration. Clearing the owned destination does not clear steering, and clearing steering alone would not promise zero velocity. This diagnostic proves retained motion after lawful owned-intent cancellation; it does not claim separate experimental isolation of velocity and steering.
- `harness.js:887–899`: actual renderer callback calls step/render using now-last. Instance-only interception can freeze that callback and rebase its timestamp. Full restart resets private motion/camera but also resets the whole scene and construction, violating the task.
- `harness.js:964–996`: step/resume/steer/place/restart are debug surface methods, not the production lifecycle API. Existing scene usage of debug steer does not authorize new production use. No such operation implements this probe's pause or resume.
- `harness.js:807–825`: walkStep precedes owned step hooks. An onStep hook cannot lawfully clear the inaccessible velocity before motion. Position or camera rollback and copied physics were not attempted.

Minimum candidate change was just one test-only import and one attachment before existing H.start in each owned adapter; see the integration patch. No private harness source, Three prototype, global renderer, second physical RAF, model, camera parameter, Progress or navigation was changed. Both temporary adapter changes were removed byte-for-byte after the gate failed. No production acquireSuspension, token/lease controller, app hook, input barrier or half-working capability remains.

## Reproduce the opt-in diagnostic

These are **historical B0 commands**, requiring a separate checkout at B0 delivery `dce97f9`. Do not apply this old integration patch to the current B1 adapters. Current B1 regression uses `npm run test:e2e -- tests/e2e/cityLifecycle.e2e.ts tests/e2e/harnessLifecycle.e2e.ts` directly, without any temporary production integration.

The test-only registry/probe and spec live under `tests/diagnostics/`, outside normal Playwright testDir. They are not imported by production and are not feature acceptance. A saved patch adds temporary calls only in owned adapters; it does not replace harness source strings. Run on a clean matching checkout, without another Vite test process on 4184:

```bash
git apply --unidiff-zero --check tests/diagnostics/sceneSuspension.integration.patch
git apply --unidiff-zero tests/diagnostics/sceneSuspension.integration.patch
cp tests/diagnostics/sceneSuspension.e2e.ts tests/e2e/sceneSuspension.probe.e2e.ts
npm run test:e2e -- tests/e2e/sceneSuspension.probe.e2e.ts
# Always remove the temporary integration after the experiment, including a failed run:
rm tests/e2e/sceneSuspension.probe.e2e.ts
git apply --unidiff-zero -R tests/diagnostics/sceneSuspension.integration.patch
git diff -- src/papercraft/scene.js src/cities/guangzhou/scene.js
```

Each case uses the existing real scene loader and isolated BrowserContext, reports runtime errors via existing test helpers, and uses real pointer clicks. The probe's module-local Map is test state, not a production singleton/debug API. It wraps only the H renderer instance registration, preserves original receiver and callback frame argument, advances a monotonic virtual timestamp on active callbacks, drops callbacks while paused and rebases the last wall timestamp on resume. Its intentionally incomplete input/dispose/clock boundaries must not be promoted into production.

## Historical P21-B reproduction (migrated from default E2E)

The old `tests/e2e/culturalGuide.e2e.ts` asserted the original bug and has been removed from the default suite, not counted as a feature success. Its exact source remains in starting commit 3481488 (`git show 3481488:tests/e2e/culturalGuide.e2e.ts`). Original path: approach Temple with existing debug setup; actual ground click targeting (1,0,-3); actual Temple-model click; test-only native dialog and keyboard-capture barrier; synthetic key releases; advance existing debug clock 0.8 s. Hero root moved from [-6.818167488942683,0,-8.82036626872635] to [-2.5078663167079074,0,-5.611490957245465], distance 5.3736, pending destination {x:1.0000007436129712,z:-3.0000010506168096}. That historical fixed-step/synthetic-input experiment is not the B0 mechanism. The new opt-in probe preserves the real ground→model pointer route and adds dual-city automatic-loop evidence. All 23 normal baseline E2E cases remain intact.

## Verification and limits

- Initial diagnostic attempt: local server EPERM under sandbox, before tests; rerun with approved execution permission.
- Initial browser matrix: 3 passed / 1 failed (Beijing desktop initial automatic approach exceeded its 25 s preparation wait). Evidence preserved in `/tmp/crafttravel-b0-initial-results`. The pause/resume assertions were unchanged; setup was changed to permitted debug initial placement followed by the real auto loop.
- Final opt-in Chromium matrix: **4/4 diagnostics passed, 49.7 s, zero retries**, browser pageerror/console-error/unhandled-rejection capture empty. This means all four reproduce the failed resume requirement.
- An intermediate typecheck found probe `this` typing and a temporary copied-spec type import error; corrected. Final typecheck/lint after restoring adapters both exited 0; git diff --check and saved patch applicability check passed. Default list-only discovery reports 23 normal cases in 8 files; it is not an executed suite.
- No production implementation, so no lease acquisition/failure/ownership/dispose or held/repeat/touch/accessibility, mid-construction, resize/visibility, navigation/history regression acceptance is claimed. Those tests stop at gate 6.1.
- npm ci, full Vitest, production build, two full E2E runs, full and production audits were not executed this task. Prior 268-unit/23-E2E and audit results remain historical evidence only.

## Decision options, not implemented

Recommended: approve a narrowly scoped upstream extension exposing a supported interaction suspension/reset API for steering, velocity, held keys, drag and camera-follow state while preserving the current root, rendered view and construction clock. It should be tested upstream before the owned lease/clock layer is implemented. An explicitly approved local fork can expose that capability sooner but changes the upstream-identity policy and adds maintenance. Alternatively revise product semantics to permit settling/delayed opening with an authoritative stopped signal; this changes acceptance and cannot be silently selected. No option has been adopted. Future P21-B must not open its reader under a false success result or drive debug APIs. Existing ordinary cards keep their current behavior.

ISSUE-008/016 remain OPEN, ISSUE-014/015 PARTIALLY MITIGATED, ISSUE-009 unchanged for its prior audited baseline, Production Geography BLOCKED pending P13 written evidence; third city deferred. Stop this iteration; no P21-B UI/C/D/P22 work.

## Historical P21-B1 integration boundary (accepted; extended by B2 below)

The explicitly approved extension replaces the historical missing-private-reset blocker with a supported H.start controller. Source/license and reversible patch provenance, state/input/clock/follow semantics are in PAPERCRAFT_EXTENSION.md. City instances now expose `interaction?: CityInteractionLifecycle` with readonly `state` and synchronous `suspend(): boolean`, `resume(): boolean`, `isSuspended(): boolean`. The same helper serves Beijing/GZ; it validates the raw controller, freezes before owned destination/blockedFor/pointerStart cleanup, returns false on refusal and fails closed on unexpected cancellation/resume exceptions. Scene disposal invalidates it before original cleanup. No production debug API or event is involved.

This is not shared ownership: repeated suspend is idempotent and one resume returns ACTIVE. The next separately approved Host task must reject unsupported/inactive/transitioning requests, bind leases to the active instanceId, count owners and resume only at final release; actual reader UI must wait for success and release through that owner. No such Host/UI code is implemented here. Ordinary cards remain nonmodal. Synthetic scenes expose no capability and retain their normal loops. ISSUE-017 is only partially mitigated pending integration/acceptance; B0 evidence above remains historical and reproducible at its recorded baseline.

New browser tests assert the opposite of the old blocker: no root drift after0.8wall seconds and at least0.8simulation seconds; real input repetition/cross-pause gestures cannot restart old intent, and fresh click/key/drag works. They freeze state during both city construction mechanisms, defer resize, finish a single discovery and invalidate controls across native history/Desk/city switching. Exact callback/raw-time testing is in a minimal actual-harness fixture, separate from the city observer RAF. Numeric final results are recorded in HANDOFF. Genuine OS blur/hidden-page events could not be induced by the headless new-tab attempt (empty trusted-event logs); those need manual verification and are not claimed passed. Already-started short sounds may finish; no full audio pause is promised. GPU/heap profiling and reader accessibility await their appropriate integration scope.

## Final B1 measured matrix (second complete run)

All paused root/camera/quaternion/target/time/lifecycle/Progress differences are exactly zero. Resume is observed after0.8wall seconds and then at least0.8simulation seconds, without input; no Progress writes or retained destination appear. Camera movement below is allowed natural micro-drift, with target fixed. Paired actual no-old-input camera reference errors were ≤4.45e-16 paper units.

| City | Viewport | Pause wait (s) | Resume root / target error | Camera displacement | Simulation advance (s) | Resume observer RAF frames | First observed time delta (s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| beijing | 1440×900 | 0.8 | 0 / 0 | 0.077763155 | 0.9001 | 21 | 0.0000 |
| beijing | 1024×768 | 2 | 0 / 0 | 0.082133204 | 0.9500 | 22 | 0.0000 |
| guangzhou | 1440×900 | 0.8 | 0 / 0 | 0.071942901 | 0.8001 | 19 | 0.0000 |
| guangzhou | 1024×768 | 2 | 0 / 0 | 0.089192584 | 1.0001 | 23 | 0.0000 |

Observer RAF counts are explicitly browser observations, not an injected physics loop. The actual renderer/onStep fixture separately measured callbacks14→141→181, steps14→14→54 and a2149.9ms raw first-resume gap with dt=0; this demonstrates rebasing rather than relying on the cap. Beijing partial construction paused at simulation1.7334 and completed at4.9334, Guangzhou at1.7833→3.8834; each discovery changed Progress once and did not repeat after continued simulation. Remaining animation resumed naturally without skipped time or rebuilt geometry.

Final verification:274/274 Vitest (37files), typecheck/lint/build/list passed; two full35/35 Chromium runs passed in8.1/8.3minutes, zero retries. Both audits have zero findings. Initial attempts, one repaired new-test readiness failure, deliberate middle-frame refinement/interruption and strict-port cleanup are retained in HANDOFF; none count as these two final passes. See test-results/cityLifecycle*/lifecycle.json/construction.json and paused/resumed/fresh-movement/mid-construction PNGs; exact callback/camera reference JSONs are under harnessLifecycle*. First complete run is archived at /tmp/crafttravel-p21b1-complete-1-{results,report}. Git delivery metadata can be appended to ignored measurement JSON after commit without changing measured values.

## P21-B2 — Host ownership and application binding

P21-B1 has been accepted by ChatGPT static engineering review using Codex's historical verification evidence. B2 adds ownership above that frozen capability; it does not change harness, patch/vendor, city adapters, input physics, App/navigation state or persistence. Reader UI remains unimplemented.

`SceneHost.getSuspensionAccess(): SceneSuspensionAccess | undefined` returns a cached frozen facade for the current committed record. No active/pending candidate means undefined. A facade contains only readonly instanceId and synchronous `acquire(): SuspensionAcquireResult`; it captures a private record identity, not merely the ID string and not a function that later resolves the current city. Same-ID remount/rollback creates a new facade. Neither MountedScene nor its raw interaction is passed to React. Unsupported active synthetic scenes have a facade that returns UNSUPPORTED, never invokes a native control and leaves their clocks running.

Successful acquire returns a frozen `SuspensionLease` with readonly instanceId, dynamic readonly valid, and `release(): SuspensionReleaseResult`. Each request gets a private Symbol token; no owner-string deduplication, public token, singleton, persisted state, event, timer or second simulation loop. First acquire observes ACTIVE/non-suspended, invokes suspend and confirms true/SUSPENDED/isSuspended. Later owners only verify the existing suspension, never suspend again. External unowned SUSPENDED is rejected, not adopted; a later external return to ACTIVE permits a new first request. Still-live normal false/still-ACTIVE refusal may be retried by a new user request.

Last valid release alone invokes resume, requiring true/ACTIVE/non-suspended before RESUMED. Other owners yield STILL_SUSPENDED. A completed release takes precedence over subsequent invalidation (ALREADY_RELEASED forever). An outstanding invalidated token is STALE on every call. If release fails before removing its token, repeat is STALE; if it fails after removing it, repeat is ALREADY_RELEASED. Neither retries resume. The valid getter only observes the narrow readonly state/isSuspended contract, catches failure and invalidates ownership; it never suspends/resumes. A busy guard prevents synchronous recursive first acquisition, recursive restore and token issuance after a Host change. Every external observer/method boundary rechecks liveness/record identity. Invalidation/fault clears tokens and drops the controller's raw reference; this is not a claim of heap/GPU profiling.

| Result/code | Meaning and action |
| --- | --- |
| NO_ACTIVE_SCENE | App binding captured no committed record; obtain a fresh binding only when a new instance is attached. |
| STALE_INSTANCE | Bound record no longer active, including same-ID remount; old facade never follows the new scene. |
| UNSUPPORTED | Active record has no B1 city capability; do not open a stationary reader. |
| TRANSITIONING | App's synchronous transition lock is set; no underlying acquire is attempted. |
| UNAVAILABLE | Unowned external suspension, busy acquire, disposed/inconsistent/throwing observation, or faulted record. No blind re-suspend. |
| SUSPEND_FAILED | Actual first suspend refused/threw/failed its postcondition. Retry is allowed only for confirmed false/still-ACTIVE; uncertainty faults the record. |
| RESUME_FAILED | Release observer/resume failure, refusal or wrong postcondition. Invalidate ownership and stop retries; normal Host exit remains available. |

At mount request start, before any await, Host clears active, invalidates old ownership, then disposes the outgoing scene. It never releases old tokens through resume. The original requestId gates, candidate cleanup and error propagation stay in place. B2 additionally rechecks request identity after reading candidate instanceId/interaction metadata, before publication; accessor reentry cannot publish a superseded candidate. Metadata failure disposes the unpublished candidate exactly once and propagates the original error. activeInstanceId uses the committed ID snapshot rather than rereading candidate metadata. A stale late candidate is disposed once and cannot publish access or overwrite current ownership. Host.dispose uses the same ordering and remains reusable; it is not a permanent shutdown. Loader/mount rejection leaves no active access; a normal App rollback remount is a new generation. Fault does not secretly navigate or alter app-wide error UX.

### Minimal App-side contract; no Reader or hook shipped

`bindSceneSuspension(host, isTransitioning)` in src/app/sceneSuspensionAccess.ts captures the current Host facade once. Its acquire checks a **live synchronous callback**, then delegates to that generation. Use the existing App transitionLock.current, not a possibly stale rendered `transitioning` prop. Host committed-record availability is the ready check. App already owns the Host/ref, so no App.tsx/main change, unused auto-acquire effect, hidden button, hook or Provider is necessary without a consumer. The exact helper is exercised in browser and pure tests.

Future Reader pseudocode (not implemented UI):

```tsx
// Bind when this consumer attaches to a ready record; memoize by facade identity, never cityId.
const instanceAccess = sceneHost.getSuspensionAccess()
const binding = useMemo(
  () => bindSceneSuspension(sceneHost, () => transitionLock.current),
  [sceneHost, instanceAccess],
)
function onUserOpen() {
  const result = binding.acquire() // Do not rebind Host from an old event closure here.
  if (!result.ok) { reportFailure(result.code); return }
  ownLease(result.lease)
  openReader()
}
function onOrdinaryClose() {
  if (transitionLock.current) { closeReader(); return } // Host will invalidate; do not resume outgoing scene.
  const result = ownedLease.release()
  if (!result.ok) reportFailure(result.code)
  closeReader()
}
```

COVERING sets the existing ref before the320ms wait: newly requested ownership is rejected immediately, independent of React commit. Existing leases stay suspended until actual Host mount/dispose invalidates them. Navigation-driven Reader hiding/cleanup must not early-release the outgoing scene during COVERING; discard its stale handle after invalidation instead. If a transition fails and rolls back, bind the remounted record even when cityId matches. Actual Reader unmount/focus/scroll/source-link UX and its navigation-close strategy are the next separately approved integration, not B2 acceptance. There is no render-time or effect-time acquire to replay under StrictMode.

### B2 test and evidence boundaries

Unit tests use the actual Host with controlled fake modules/controls to prove ownership, refusal/throw/wrong-state, recursive calls, same-ID generations, deferred loading/mounting, precise candidate cleanup and rollback. Browser tests use actual Host/loadSceneModule plus the same app binding, real ground/model pointer hits, a native test-only dialog, multiple owners/reverse release order, real automatic clocks, fresh input, same-city/other-city/Desk replacement, deferred real loader supersession, unsupported WorldMap/Journey and Summer Palace partial construction. All B1 tests remain unchanged. Test fixture observes raw state only for evidence; suspension is never driven through raw handles/debug clock or renderer patches.

The new fixture is a Host path, not the production Reader/history integration. Existing actual App Desk/history tests remain part of the full suite. Browser forced raw faults are not manufactured: those branches use unit fakes. Real browser deferral is at the loader boundary; async module.mount that allocates DOM before its Promise resolves retains its pre-existing cleanup/possible overlapping-canvas contract. No access is issued to an uncommitted candidate and old lease ownership cannot reach the new instance; this task does not redesign that unrelated lifecycle contract. True OS blur/background, full audio pause and heap/GPU profiling remain B1's disclosed limits. Exact final counts/timings, numeric cycles, screenshots and all attempts are in HANDOFF.

## Resumed P21-B R1 — actual Reader consumer

B1/B2 are now statically accepted by ChatGPT; their recorded numerical tests remain historical Codex evidence. R1 implements the real production App cultural Reader via the existing frozen facade and Lease, without modifying any runtime module, adapter, harness or patch.

App memoizes bindSceneSuspension by committed facade object identity; initial main mounts before React. A user action verifies actual city membership, discovered Progress and Guide identity. A synchronous session guard rejects duplicate opens and binds callbacks to a unique reading-session identity. Only successful valid acquire opens the native dialog. Every close/display-failure path removes its session before release to make recursion harmless; release outcome is respected without forcing resume or retry. RESUME_FAILED remains a visible navigation-recoverable error.

The existing transitionLock is set before hideForNavigation; hiding closes modal UI but keeps the old lease, so COVERING cannot restart the outgoing clock. Host invalidates at actual mount/dispose. finishNavigation runs after the lock clears, discarding old-generation ownership or releasing an unexpectedly unchanged hidden generation and reporting it. Same-city rollback always requires a new facade binding. Timings, History/URL and rollback behavior remain original.

StrictMode is enabled in production main. Panel layout-effect replay only closes/reopens its modal and restores its own body overflow; it never acquires/releases. Consumer attach cleanup uses a private attachment identity and microtask to cancel synchronous replay; a real unmount closes its own session, while an active navigation keeps ownership until the explicit transition reconciliation. It is not a timer for Host generation. Unit tests cover fault/refusal/stale/reentrant/navigation/unmount cases; actual dual-city App tests prove stationary reading, focus, fresh-input recovery and real History navigation. Browser-fault injection is limited to native showModal failure; raw lifecycle failures use pure fakes. Full results and remaining OS/audio/GPU limits are in HANDOFF.

## P21-C consumer extension

R1's original destination-isolation blocker is statically accepted/resolved within its measured scope. The hotspot entry shares openBook/GuideSessionOwner/bound acquire with the old-card entry; neither ownership module nor harness/Host/Lease capability changes. A distinct internal reading-cycle key resets Panel initial target, while pending focus requests carry the actual generation object and never follow a remount. A fresh generation/cycle snapshot is required before returning marker focus. App's narrow hotspots-gate event only suppresses projection at existing transitionLock boundaries; it does not pause/resume the scene or change transition timing/history. All native modal, failure, independent-owner, StrictMode and COVERING retention semantics remain R1's. OS hidden/blur, complete audio pause and GPU/heap conclusions remain outside measured guarantees.
