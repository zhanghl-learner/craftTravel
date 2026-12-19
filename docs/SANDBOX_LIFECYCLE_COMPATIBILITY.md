# Sandbox landscape lifecycle compatibility

Task `CT-P22B0-SANDBOX-LIFECYCLE-001`, baseline `c754993`. This is a single-instance capability,
not a Host, Lease, token, store or formal Runtime adapter.

`LandscapeHandle.interaction` is a stable `CityInteractionLifecycle` only while mounted. The
type-only interface provides `state`, synchronous idempotent `suspend`/`resume` and
`isSuspended`. Retained controls report `DISPOSED` after dispose; loading/error handles expose
no capability and old controls cannot affect a remount.

Suspension gates RAF and every mutating action before state change, increments an RAF generation
and cancels the pending callback. It clears held keys, pointer gesture/capture, destination,
velocity and stall state without changing root, camera, construction or clock pose. Resume
starts one loop with dt=0, holds the camera target without follow catch-up until new effective
movement/click/reset, and applies pending resize/reduced-motion changes. Hidden visibility only
stops RAF and cannot unlock suspension.

New `tests/e2e/sandboxLifecycle.e2e.ts` uses real dynamic mount, mouse and keyboard: 3/3 passed
in 55.8s. It verifies movement suspension/freeze, no idle camera residual, new-input recovery,
construction continuation without replay, ten toggles, delayed resize, five dispose/remount
cycles, loading cancellation and invalid old controls. Existing landscape spec passes 5/5.
Base checks pass with unit 385/385; production remains byte-identical.

Evidence: `frames/p22b0-lifecycle/`. Two-round full regression is tracked separately. B1,
SceneHost/Lease, formal storage/content/hotspot migration and product integration are not
implemented.

Final candidate results: npm ci, Papercraft forward/reverse (six vendor unchanged), typecheck,
lint, unit385/385, build, both zero-finding audits and diff check all exit0. Complete default
SwiftShader regressions passed **80/80 in23.1m** and **80/80 in23.6m**, zero retries/skips.
Protected candidate manifest hash
`67eae72958bd0bc3356585fefca14d9cebac7ca8d5d7bcafb89c918d76bccce7` was unchanged.
Production dist is per-file identical, 18 files / 1,293,137 bytes. The results above are
for the original candidate. Its later M4 Metal matrix and matched visual captures are
archived under `frames/p22b0-lifecycle/{metal-sustained,metal}/`.

## Reentrant frame ownership

In a real browser, `onState` could suspend and resume from inside a rendered frame.
The old callback then cleared the resumed loop's RAF ID. Disposing immediately afterward
left one pending callback. The old generation now returns before touching the new loop's
handle. A regression test tracks actual callbacks scheduled by the resumed loop and
asserts that disposal cancels the pending callback before it can run.

The expanded sandbox test also checks pause during click movement, cancellation of held
keys and pointer capture, deferred application of reduced motion and a fresh first frame
with zero simulation advance. Visibility and blur were controlled browser events. Actual OS
backgrounding remains outside that evidence. Revised targeted 5/5 and unit 385/385 pass.
Revised full Chromium regressions passed 82/82 in 23.9m and 25.0m with zero retries.
Both ran on the same frozen files. Reports and manifest are listed in `.ai/HANDOFF.md`.

## Revised candidate hardware evidence

Apple M4 MacBook Air, macOS 15.6, Chromium 160.0.8195.19. The actual sandbox canvas
reported ANGLE Metal Renderer: Apple M4 in all four runs. Real pointer waypoints
traversed road, plaza and bridge. The device DPR was 2 for every run. Moving time
is integrated from the sampled speed, with speed greater than 0.1 counted as movement.
Draw and triangle maxima include sampled full-frame counters for walking and the
3-second near/far boundary windows. P95 comes from browser RAF intervals.

| Viewport / quality | Effective DPR | Moving seconds | FPS | P95 | Max draws | Max triangles |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1440×900 Standard | 1.5 | 31.90 | 59.10 | 16.8 ms | 207 | 174,473 |
| 1440×900 High | 2 | 31.88 | 59.22 | 16.8 ms | 207 | 184,067 |
| 1024×768 Standard | 1.5 | 31.88 | 59.19 | 16.8 ms | 215 | 154,473 |
| 1024×768 High | 2 | 31.90 | 59.32 | 16.8 ms | 215 | 169,249 |

The runtime loads 11 GLBs / 5,485,952 bytes in all four runs. All hard budgets
pass. Maximum draws exceed the advisory 180. At 1024×768, both near views submitted
85 LOD0 instances. The far views submitted 76 LOD2 instances, with different LOD0/1
splits for Standard and High. Route traces show 105.8–107.2 scene units and no
blocked sample. These sampled readings do not establish continuous GPU timing.

Codex compared seven 1440×900 candidate frames with the frozen `34777d1`
baseline re-rendered on the same setup. UI, clean overview, bridge, Temple
mid-build and settled, and near/far LOD compositions showed no visible regression.
Water and construction frames can differ by animation phase. The comparison
is a static inspection and awaits independent review. Raw PNGs, `matrix.json`,
and the traces are in `frames/p22b0-lifecycle/revised-metal/`.

## R1 acceptance repair (CT-P22B0-R1-LIFECYCLE-VISUAL-CLOSEOUT)

Starting baseline: `56d9a9de505f2cb985549791f4ba38a38b1ba940`. The earlier 82/82 runs,
M4 matrix and seven pairs above belong to the B0 candidate before this R1 change.
ChatGPT marked B0 `REWORK_REQUIRED` for the scoped lifecycle evidence; P22-A and Art V1.0
are accepted, while ISSUE-021 remains open for a separate production integration.

- **A1, reproduced and corrected:** `ui=0` hides preview controls but `main.ts` still mounts
  the preview scene. The old test then mounted a second instance, so its per-host canvas
  assertions missed a whole-document second canvas and second input/RAF owner. The R1 spec
  uses a test-side same-origin blank response, dynamically imports the real runtime, and
  checks document-wide zero/one canvas before, during and after mount/remount.
- **A2, source-level risk corrected:** a held movement key could be repeated after resume and
  restart movement before a fresh key press. The instance now quarantines keys held across
  suspension, including movement keydowns delivered while paused, until their keyup. Normal
  active long-press and a fresh key press after release still work. The browser test keeps
  the key held, records a real `KeyboardEvent.repeat === true`, checks at least 850 ms of
  stationary player/camera after resume, then verifies movement after release and new down.
- **A3, fault path corrected:** an external `onState` exception during suspend left
  the operation without a safe failure result; a controlled `ResizeObserver.observe`
  exception after partial setup exercised the incomplete bootstrap cleanup. The local
  fail-closed path disposes the one instance, cancels RAF, removes listeners/observer/canvas,
  records the original error, invalidates the old control and permits a fresh mount.
  Test-only fault injection does not add a production switch.
- **A4, strengthened:** the previously fixed generation guard remains. Five remount cycles
  now include active and suspended disposal with whole-document canvas checks; loading
  cancellation, callback-error remount, partial-setup-error remount and repeated dispose
  have dedicated checks. A delayed real GLB fetch is held, the mount is disposed, then
  the fetch is released and observed to finish; the scene remains disposed with zero
  document canvases. Browser visibility/blur events remain controlled simulations,
  not evidence of actual OS background behavior.

R1 evidence is under ignored `frames/p22b0-lifecycle/r1/` and the real-browser image
contacts under `frames/p22b0-lifecycle/visual-closeout/`. The source/test freeze is the
SHA-256 manifest in `r1/frozen.sha256`; later gate outcomes and any remaining limits are
recorded in `.ai/HANDOFF.md`. Visual contacts are for independent ChatGPT review, not a
claim of independent sign-off.

R1 final frozen manifest SHA-256: `25fde5ff52d67dd3cd5af2dbb3705104fff6eef9f3bac770493d2cab6a564a16`
(269 source/test paths). After `npm ci`, two complete default Chromium runs passed
85/85 in 21.6m and 22.4m, zero configured retries/skips. A preceding full run
failed 2 existing product cases (83/85): composition preview stayed in layout,
and a Summer Palace hotspot snapshot had one label. Both passed in isolated
replay and both later full runs; the failed screenshot/trace remains in
`r1/failed-round1/`. This is a residual timing stability risk, not a hidden pass.
Unit 385/385, typecheck, lint, build, Papercraft verification and both zero-finding
audits passed. Formal production `dist` matches frozen P22-A per file (18 files,
1,293,137 bytes).

On Apple M4 Metal, four Standard/High 1440×900 and 1024×768 DPR2 routes each
sampled about 31.85s effective walking at 59.19–59.38 FPS and P95 16.8ms.
Sampled maximum was 215 draws / 177,889 triangles, assets 5,485,952 bytes.
Near/far boundary windows are in `r1/metal/matrix.json`. Actual R1 candidate
PNG and paused/resumed lifecycle frames are in `visual-closeout/`; the three JPEG
contacts are 93–156 KiB at 1420–1450px width. Contact sheets preserve the
original scene images; water and build phases can differ by animation time.
