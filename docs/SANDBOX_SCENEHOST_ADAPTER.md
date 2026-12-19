# Sandbox SceneHost adapter gate

Task `CT-P22B1-SCENEHOST-ADAPTER-GATE-001`, baseline `6629c7d`. This is a dev-only architectural gate. `src/sandbox/landscape/sceneModule.ts` adapts the frozen landscape to existing `SceneHost`/`createSceneSuspension` contracts; no product loader, route, city registration, content, Progress, Journal, Guide or hotspot is changed.

Each mount owns a new stable `sandbox-landscape-N` instance ID, one landscape handle and one stable lifecycle bridge. SceneHost reads the bridge once during mount. While GLBs load, the bridge records desired `ACTIVE`/`SUSPENDED`; the existing Lease layer counts owners. The landscape's `onState` can fire before `mountLandscape` returns, so synchronization is queued to a microtask. On mounted status, the bridge applies the desired state before the first RAF callback can advance simulation. The bridge verifies the real control's returned value, state and `isSuspended`; refusal, throw, mismatch, or disposed/error snapshot permanently fail closed. `dispose` invalidates the bridge before idempotently disposing the handle. SceneHost invalidation makes old leases stale.

| Phase | Bridge | Real landscape | Lease result |
| --- | --- | --- | --- |
| loading, no owner | ACTIVE | loading | acquire can suspend |
| loading, owner held | SUSPENDED | loading | other owners can acquire; nonfinal release stays suspended |
| mounted, owner held | SUSPENDED | synchronized real control | no simulated frame advances |
| final release | ACTIVE | resumed with B0 dt=0 | RESUMED |
| error/disposed | DISPOSED | cleaned | acquire UNAVAILABLE; old leases stale after observation |

The independent Chromium spec uses a test-side same-origin empty page, the real SceneHost and adapter, actual GLB fetches, WebGL and landscape input. It covers initial mount, loading leases, reverse release, delayed completion under suspension, loading supersession, active/suspended replacement, stale leases, error/clean remount, and repeated Host disposal. B0 controlled visibility remains distinct from actual OS backgrounding. B0's historical 83/85 timing failure is preserved in `.ai/HANDOFF.md`.

The adapter only validates runtime ownership. A future B2 requires a separate product decision for content, Progress, Guide/hotspot anchors, URL/navigation and formal Beijing replacement. ISSUE-021 remains open.

The owned sandbox scene also exposes `previewConstruction()` and `getLandscapeSnapshot()` to a sandbox fixture that retains its scene reference through a wrapper loader. These are preview controls on the sandbox scene itself; they add no method to SceneHost, no global writer and no production entry. The real Host-owned mid-build Lease test verifies 850 ms frozen progress and continuation after release. This changed the final test inventory to 91; the prior 90/90 full round is historical pre-preview evidence.

The final 91-case first full round passed. The second returned 90/91: an existing Beijing construction test advanced 1.5666 simulation seconds against its unchanged 1.6-second polling threshold. The failure screenshot/trace is preserved in `frames/p22b1-scenehost-adapter/failed-full-round/`; a targeted replay passed 1/1. The unchanged freeze is undergoing two further complete rounds. This is not counted as an accepted full pass, and the legacy timing stability risk remains open until the final results are recorded.

Apple M4 Metal Host smoke at 1440×900 device DPR2 Standard sampled 32.0s, about 31.9s moving, 59.35 FPS and P95 16.8ms, with maximum 207 draws / 174,473 triangles and 11 GLBs / 5,485,952 bytes. The path, plaza and bridge were traversed with no blocked sample. Raw traces and matrix are in `frames/p22b1-scenehost-adapter/metal/`. Real Host clean/near/far/pause/idle/fresh-input/mid-build frames and state JSON are in `visual/`; pause, idle and build freeze checks passed and final canvas count was zero. B0 direct-mount comparator frames were captured at the same 1440×900 DPR2 Standard setup. The overview comparison shows no obvious art regression; independent ChatGPT review remains pending.

## Stop gate

The further complete regression returned 90/91: the existing Summer Palace
hotspot geometry assertion observed one label instead of two. Its screenshot
and trace are under `frames/p22b1-scenehost-adapter/round1/`. Thus the final
91-test freeze has one 91/91 pass and two 90/91 failures on separate legacy
timing paths; B0's earlier 83/85 followed by two 85/85 rounds is kept as
historical context. The B1 task explicitly requires stopping if old timing
failure frequency rises. B1 is BLOCKED pending a baseline/stability decision;
no assertion, retry, timeout, product Runtime or frozen landscape was changed.
