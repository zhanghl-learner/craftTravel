# Current handoff

Task `CT-P22B0-SANDBOX-LIFECYCLE-001`: **COMPLETE pending ChatGPT review**. Starting baseline
`c7549933d4da098d133a838d036d55c3bea0fc1e`. Hardware follow-up started on the
clean, synchronized B0 handoff `af693bd22917205fdc0e3563893952998a2c256b`.

Implemented only in `createLandscape.ts`: stable per-instance type-only-compatible
CityInteractionLifecycle on mounted handles, synchronous idempotent suspend/resume, RAF gate and
generation guards, full input/pointer cancellation, frozen pose/time, dt0 no-catch-up resume,
camera follow hold without residual, pending resize/reduced-motion application, hidden safety,
old-control disposal and loading-cancelled cleanup. No Host, Lease, formal adapter, storage or
product integration was added.

Evidence: new real-Chromium lifecycle spec3/3 in55.8s and old landscape5/5; unit385/385;
npm ci, Papercraft forward/reverse, typecheck, lint, build, dual audits and diff all pass.
Complete canonical SwiftShader runs80/80 in23.1m and23.6m, zero retries/skips, with identical
manifest `67eae72958bd0bc3356585fefca14d9cebac7ca8d5d7bcafb89c918d76bccce7`.
Production is per-file identical, 18 files / 1,293,137 bytes. Those two runs cover the
original candidate. Later M4 Metal evidence for that candidate is in
`frames/p22b0-lifecycle/metal-sustained/`, with paired visual evidence in `metal/`.

The browser repro in `reentry-before.log` showed 1 pending callback even after disposal
following synchronous suspend/resume inside `onState`. The revised runtime fences the old
frame tail by generation. The same sandbox-only spec now covers this cancellation, real
click movement, held input and pointer capture, controlled visibility/blur and deferred
reduced motion. Revised targeted 5/5 (1.3m), typecheck, lint, 385/385 unit, patch verifier,
build and per-file production comparison pass. Inventory: 82 E2E across 20 files. The
revised freeze is `cfa250b0101d31246e65f8fa07e85eeb3f2c63f2e0114e9b433b2a030119bc1a`.
Revised M4 Metal matrix passed four device-DPR2 runs at 59.10–59.32 FPS, P95 16.8ms,
31.88–31.90s moving per run, maximum 215 draws and 184,067 triangles. Seven matched
frozen-baseline screenshot pairs were inspected with no visible regression. Revised
canonical rounds passed 82/82 in 23.9m and 25.0m, both exit 0 with zero retries on the
same freeze. Logs, reports, results and exit codes are in `revised-round{1,2}/` under
`frames/p22b0-lifecycle/`. Independent visual review remains pending.
API and limits in `docs/SANDBOX_LIFECYCLE_COMPATIBILITY.md`.

The follow-up implementation commit changes only `src/sandbox/landscape/createLandscape.ts`
and `tests/e2e/sandboxLifecycle.e2e.ts`. Closeout records are in the corresponding
`.ai/` contexts and `docs/`. Delivery targets `codex/p22a-sandbox-prototype` through
a normal fast-forward push. Live commit identity and remote equality are verified in Git.

P22-A remains accepted. Art V1.0 remains accepted85/100. ISSUE-021 OPEN; B1/Host/Lease and
formal migration not started. Do not merge main.
