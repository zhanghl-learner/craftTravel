# Sandbox Art V1.0 Gate 4b regression review

Task: `CT-P22A-GATE4B-ART-V1-REGRESSION-001`

Baseline and delivery source: `06fefdc47ec28829601fb8497f30a6f94c09ff72`

Branch: `codex/p22a-sandbox-prototype`

## Acceptance and freeze

The user formally accepted R2b-R2 Sandbox Art V1.0; ChatGPT's independent art score is
**85/100**. No art redesign or source rework was performed in this task. The long-lived
direction reference remains `CT-P22-ART-REFERENCE-V1.png`, SHA-256
`32988eb776dfe3ed78159e7b6821d88bb6b71cc023e5cca929eb52928a5a32a9`.

Baseline was clean and equal to remote. Stable main/origin/main remains
`ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. Gate 4b-A hashed all **319 tracked files** into
`frames/p22a-gate4b-review/frozen-tracked.sha256`, itself SHA-256
`46a6cb64fae6d660bf531e4158f6f78be99f5029aa7e92e838f8d806605055e9`.
Hashes were identical before, between and after both full runs. This task changes only this
report and project-context/acceptance documentation; the final delivery commit is recorded in
the ignored evidence directory to avoid a self-referential hash.

## Gate 4b-B engineering baseline

All commands were executed in the frozen environment and exited 0:

- `npm ci`: 219 packages installed, 220 audited, zero findings.
- Papercraft verify: forward/reverse identical; six vendor files unchanged.
- Typecheck and lint passed. Unit tests: **384/384 across 46 files**.
- Build passed with the pre-existing shared-chunk warning only.
- Complete and production-only audits both report zero vulnerabilities.
- E2E inventory: **77 tests across 19 files**. `git diff --check` passed.

Logs and actual exit-code files are in `frames/p22a-gate4b-review/`.

## Gate 4b-C/D complete E2E

Both runs used the checked-in Playwright configuration, one worker, zero retries, default
Chromium software WebGL, and no `CT_E2E_BASE_URL` or `CT_E2E_NO_SOFTWARE_WEBGL` override.

| Independent run | Result | Wall time | Exit | Retry/skip/failure |
| --- | --- | ---: | ---: | --- |
| Round 1 | **77/77 passed** | 21.8m | 0 | none |
| Round 2 | **77/77 passed** | 22.1m | 0 | none |

Each run has its own terminal log, HTML report and 171-file test-results tree:
`e2e-round{1,2}.log`, `playwright-report-round{1,2}/`, `test-results-round{1,2}/`.
The complete route tests use real pointer/WASD input through main road, plaza, branch,
bridge, west bank and return; they also cover water/rock collision, exact surface grounding,
real-time construction, DPR cap, limited-memory behavior, failure/late loading and remount.
The other 72 historical product/runtime/sandbox tests retain their original assertions.

## Gate 4b-E production and performance protection

`npm run build` remains sandbox-excluded. Comparing `dist/` with a clean temporary build of
`06fefdc` produced **zero per-file SHA-256 differences**: **18 files, 1,293,137 bytes**.

Accepted Gate 4a Art V1.0 evidence remains applicable because no source, asset or config
changed: 11 local runtime requests, 5,485,952 bytes; default 233 draws/145,797 whole-frame
triangles; near 194/182,086; budget 250 draws, 200,000 triangles and 15 MiB. DPR cap remains
1.5, with one renderer/canvas/RAF/ResizeObserver. These are Chromium SwiftShader software
measurements, not Apple M4 hardware FPS. R2c owns M4 sustained performance, dynamic LOD and
camera/movement polish.

## Delivery state and remaining boundaries

**Gate 4b COMPLETE pending ChatGPT engineering review. Sandbox Art V1.0 is formally frozen.**
ISSUE-022 may record the current-stage art acceptance; remaining water/light/landscape richness
is non-blocking art debt and is not claimed as a pixel-perfect concept replication. ISSUE-021
stays OPEN: official Runtime/Lease integration, content/hotspot/Progress migration and formal
product replacement are not started. Main is not merged and no performance or gameplay code
was changed. R2c remains unauthorized until this engineering delivery is reviewed.
