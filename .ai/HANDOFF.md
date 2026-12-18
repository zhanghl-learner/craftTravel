# Current handoff

Task `CT-P22B0-SANDBOX-LIFECYCLE-001`: **PENDING_HARDWARE_REVIEW** (implementation/regression complete).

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
Production is per-file identical18files/1,293,137bytes. Candidate-source M4 matrices and final
candidate screenshots are NOT_RUN, so B0 is not fully complete. Evidence `frames/p22b0-lifecycle/`;
API/limits `docs/SANDBOX_LIFECYCLE_COMPATIBILITY.md`.

P22-A remains accepted. Art V1.0 remains accepted85/100. ISSUE-021 OPEN; B1/Host/Lease and
formal migration not started. Do not merge main.
