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

## R1 regression stability closeout (2026-12-20)

`CT-P22B1-R1-REGRESSION-STABILITY-001` started from clean B1 `4ad55f6` and
kept B0 `6629c7d` in a detached comparison worktree. The old BLOCKED result
above remains historical. R1 changes only three E2E files: Beijing lifecycle,
Summer cultural-experience geometry, and this Adapter's loading-supersession
test. Formal product runtime, frozen Sandbox Art, assets, dependencies and
Playwright configuration are unchanged.

### A/B diagnosis and minimal fixes

The original Beijing/Summer tests, lockfile and Playwright config hash identically
on B0 and original B1. Node 22.20.0, npm 10.9.3, Playwright 1.66.0, Chromium
SwiftShader, 1440×900, one worker and zero retries were used serially with
separate ports 4185/4186 and output outside both Vite roots. Five samples per
case/baseline, alternating start order: Beijing B0 5/5, B1 5/5; Summer B0
4/5, B1 5/5. The B0 Summer failure was exactly the prior B1 failure at the
post-`玩法` geometry assertion: one pavilion label at assertion time, two
labels in the later Playwright page snapshot. A preceding five-case Beijing
sequence passed on both baselines. A B0 full diagnostic was 84/85; its one
failure was an unchanged `sandboxLandscape.e2e.ts` URL assertion hardcoded to
port 4184, whereas the independent B0 server was on 4185. Beijing/Summer
passed in that run. Logs and raw traces are in ignored
`frames/p22b1-regression-stability/baseline-isolated/` and `baseline/`.

The first A/B sample round wrote B1 trace artifacts inside its served Vite
root. Vite logged client page reloads on those files, so that round is
preserved but not used for baseline attribution. The isolated repeat above
removes this confound. Neither five-sample comparison proves the old Beijing
timeout's incidence or excludes every B1 effect; the historical B1 failure
trace does show simulation progress to 1.5666 at its last poll, about one
second before the unchanged 15 s deadline. The subsequent poll was not taken
before timeout. R1 uses 500 ms final polling intervals while keeping the
same `>1.6` threshold and 15 s limit. Summer's wait now requires both labels
and zero collisions after fold and expand before the same strict geometry
assertions. No renderer speed, pause behavior, label occlusion, retry or timeout
was changed.

The loading-supersession test now blocks an actual first GLB fetch, mounts a
second real sandbox scene through SceneHost, confirms the old Lease is `STALE`,
releases the gate, awaits that exact request's `requestfinished` with a good
response, then checks old RAF/listener/observer disposal, the new scene's
advancing frames and exactly one document canvas. Host dispose leaves zero
canvases. A first draft waited for the replacement before releasing a shared
asset request and deadlocked; a second draft read shared-container canvasCount
as old ownership. Both failed diagnostics remain in `targeted/`; the corrected
six-case Adapter suite passed. The fixture remains a blank same-origin page.

### Final gates and evidence

Post-fix, the two legacy cases passed five consecutive serial 2/2 targeted
rounds; Adapter passed 6/6 and B0 lifecycle 8/8. `npm ci`, `npm run typecheck`,
`npm run lint`, `npm test` (385/385), `npm run build`, the Papercraft verifier
(forward/reverse identical), `npm audit`, `npm audit --omit=dev` (both zero
findings), and `git diff --check` passed. Fresh B0 and B1 production builds
have 18 byte-identical files. The final 271-path source/test/config/asset
manifest is `frames/p22b1-regression-stability/frozen.sha256`, SHA256
`4a40016a6c180a62d3af0651a0307eab5acd91765c95a972faa00ac2ad93b439`;
only the three E2E files changed from the prior B1 freeze. Inventory: 91 tests
in 21 files. Two consecutive canonical `npm run test:e2e` SwiftShader runs on
that same verified freeze passed 91/91 in 23.9 and 25.8 minutes, with zero
retries/skips. Playwright output and HTML were written outside Vite root while
running, then copied to ignored `frames/p22b1-regression-stability/round1/`
and `round2/`; logs, HTML and failures from earlier phases remain separate.
The initial sandboxed audits could not resolve npm's registry; network-enabled
reruns both passed, so the first network errors are not audit findings.

Existing B1 Host visual contacts under
`frames/p22b1-scenehost-adapter/visual/contact-b1-{overview,detail,lifecycle}.jpg`
and raw PNG/state JSON were checksum-verified. Existing real M4 Metal Host
evidence remains applicable because R1 did not alter runtime/assets: Standard
1440×900 DPR2, 31.9 s moving, 59.35 FPS, P95 16.8 ms, max 207 draws /
174,473 triangles, 11 GLB / 5,485,952 bytes and final canvas zero. This
is evidence reuse, not a new hardware run or independent visual approval.
Controlled visibility is not OS background testing. **Engineering status:
COMPLETE pending independent ChatGPT visual review.** ISSUE-021 remains OPEN;
B2 and formal product migration remain outside this task.
