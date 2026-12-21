# P22-B3 — Beijing sandbox Temple discovery and Progress

Status: **ENGINEERING COMPLETE, pending independent ChatGPT visual/video review**.
Task `CT-P22B3-LANDMARK-PROGRESS-INTEGRATION-001` began from clean/equal
`codex/p22a-sandbox-prototype` and origin at
`4db21221e492a35b4144e81df5e3839983b76a9f`. B2's independent visual/video
review was ACCEPTED in the B3 intake. B4 and `main` integration were not started.

## Delivered behavior and ownership

The formal `?city=beijing&runtime=sandbox` branch dynamically injects the one
authoritative `progressRepository` into its sandbox SceneModule. Each mount
owns a `SandboxTempleDiscovery` using `temple-of-heaven`, the existing
`historical-construction` Landmark lifecycle reducer and the existing 3.4 s
six-group timeline. Isolated landscape preview and B0/B1 adapter callers omit
the repository and retain their completed, replayable construction preview
without Progress writes. No new storage document, debug mutation or generic
SceneHost dependency was added.

The controller begins at `RESTING` with all six Temple groups flat/hidden for
an undiscovered save. `mountProductScene` waits for GLB readiness, checks the
active Host instance ID and `ACTIVE` interaction, then enables discovery.
During active simulation, the real player coordinate is compared with the
Temple center `(5,-5)` at radius **11.7** (the current plaza radius). The
player spawns outside this radius. Camera motion, click targets and React
controls cannot trigger it. Entering the radius starts `REVEALING`; leaving
does not cancel it. Completion emits `REVEALED`, marks the shared ID once,
and shows a saved or unsaved status. A saved Temple initializes fully built,
without replay or a second write. The formal preview/reset action is inert.

The controller is bound to the mounted instance. Disposal blocks later steps;
paused/hidden scenes have no active simulation frames or catch-up. Reduced
motion still requires actual player proximity, then uses the existing instant
completion rule. Unfinished exit/reload and failed or superseded loads do not
mark discovery. Paper Beijing and Travel Desk read the same Progress fact;
Guide, hotspots, Journal and photos were not migrated into the sandbox.

Repository `markLandmarkDiscovered` returns *changed*, not *saved*. The UI
checks `getLastSaveResult()` and `writesBlocked` before promising persistence.
Failed `setItem` and unknown future document versions allow session-only
completion and show “存档未能永久保存.” The shared repository's existing Temple
legacy-marker behavior may still best-effort write that compatibility key
even when the future-version main document is blocked; the main document
remains untouched. Cross-tab live sync and automatic save retries are outside
B3.

## Verification

- `npm ci`, `npm run typecheck`, `npm run lint`, `npm test -- --run` (**396/396**
  across 47 files), `npm run build`, Papercraft forward/reverse verifier,
  `npm audit`, `npm audit --omit=dev` (both zero findings), and
  `git diff --check` passed. Existing >500 kB Three bundle warning remains.
- Pure controller cases cover activation/proximity boundary, one completion,
  restored save, unfinished disposal, paused zero delta, reduced motion,
  blocked/failed writes and `changed=false`. Existing preview isolation is
  retained by B0/B1 tests.
- New formal browser cases **4/4** pass with real pointer path movement:
  first construction/storage/restoration/paper/Desk, unfinished exit,
  future-version protection, and reduced-motion failed-write UI.
  B2 regression **11/11** passed.
- A supplemental production-preview check completed the old Papercraft Temple
  through its existing movement/simulation path, then entered the sandbox in
  the same context: old `REVEALED` became sandbox `REVEALED` at elapsed 3.4 s
  with `saveState=restored` and zero page errors.
- Frozen source/test/config/asset manifest: **263 paths**, SHA256
  `fb1d65ab48699b725677096ae583f10badaed22b07a6f92228fbf58d0a357d5f`.
  Post-test hashes match. Canonical port 4184, one worker, zero retries or
  skips, full browser suite **106/106 twice** on that freeze in **32.8 m** and
  **32.1 m**. An earlier exploratory full round was interrupted after a new
  test sampled activation telemetry before the accepted instance published
  its next snapshot. The test now waits for `landmark.enabled`; both final
  full rounds pass. This was a test readiness race, not a Progress write.
- Production preview request/canvas/sandbox-chunk/GLB counts: paper Beijing
  `16/1/0/0`, Guangzhou `16/1/0/0`, Travel Desk `20/0/0/0`, explicit sandbox
  `49/1/1/11`.

## Hardware and visual evidence

On Apple M4 ANGLE Metal, Standard and High at 1440×900 and 1024×768 each ran
30 seconds of keyboard exploration: about 60 FPS, P95 16.7–16.8 ms, maxima
185 draw calls and 111,753 triangles in those four samples. Runtime asset
bytes were 5,485,952; each context returned to zero canvases and page errors.
Real construction snapshots sampled initial `177/108337`, trigger
`181/134877`, mid `194/163097`, completed `207/174473` draw calls/triangles,
all under the hard 250/200,000 budget. Performance samples do not prove
frame-perfect transitions or actual OS background resume.

Ignored local evidence is under
`frames/p22b3-landmark-progress/`:

- `round1/`, `round2/`: complete logs, HTML reports and raw Playwright results.
- `visual/contact-b3-construction.jpg`: initial, real trigger, mid, complete.
- `visual/contact-b3-restore.jpg`: complete, sandbox reload, paper Beijing,
  Desk. `visual/contact-b3-lifecycle.jpg`: real trigger, unfinished exit,
  fresh reentry, reduced-motion completion. Raw PNGs and JSON timelines are
  alongside the contacts.
- `visual/construction-and-restore.webm` and
  `visual/lifecycle-exit-and-reduced.webm`: real browser recordings. The
  contacts and settled/mid frames were visually inspected by Codex; final
  independent visual/video acceptance remains pending.
- `metal/matrix.json` and `production/network.json`: measured hardware and
  request evidence. `diagnostics/` retains the interrupted full run and the
  corrected scoped run.

The formal sandbox remains an opt-in local Beijing experience. ISSUE-021 stays
OPEN for other product-domain migration; B4 requires its own decision.
