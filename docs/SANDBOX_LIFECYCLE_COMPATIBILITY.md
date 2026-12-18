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
