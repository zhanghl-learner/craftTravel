# Current handoff

`CT-P22B4A-CULTURAL-GUIDE-INTEGRATION-001`: **ENGINEERING COMPLETE — PENDING
INDEPENDENT VISUAL REVIEW** (2026-12-22). Started clean/equal origin on
`codex/p22a-sandbox-prototype` at
`9a1d28baa36a1d8d64810f5854a6eeee87634df4`; main baseline
`ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. B3 was accepted by the
approved B4A intake. Delivery is a normal commit/push on the development
branch; obtain live HEAD with Git. No main merge or B4B/C work.

Only the explicit Beijing sandbox product entry gains a user-triggered Temple
Guide button after completed/restored discovery (or completed current-session
unsaved discovery). `App` shares one GuideSessionOwner with paper cities and
rechecks current SceneHost instance, generation, ACTIVE/mounted state,
landmark lifecycle, Progress and Guide identity at click time. The existing
Reader and suspension Lease provide three chapters, evidence, dialog/focus and
paused simulation; sandbox context copy does not promise 3D hotspots. Navigation
hides the Reader. Default paper Beijing, Guangzhou, Desk and previews remain
unchanged. No assets, Host/Lease, Progress/Journal, cultural facts or hotspot
registry changed.

`npm ci`, typecheck, lint, **397/397** unit, build, Papercraft verifier,
production-only audit (zero findings), `git diff --check` passed. Scoped new
E2E **4/4** and related B2/B3/Guide/hotspot **26/26** passed. The **264-path**
source/test/config/asset freeze SHA256 is
`18441233e28e5cb6f8f3906167a7d36e95b3fe9206eb5bcd7e7ec16eec8a3b52`;
post-test checks match. Two consecutive unchanged-candidate canonical 4184,
one-worker, zero-retry/skip full browser rounds passed **110/110** in **29.7 m**
and **30.3 m**. Logs, traces and reports are in ignored
`frames/p22b4a-cultural-guide/{round1,round2}/`. Full `npm audit` did not
complete: registry quick-audit returned HTTP 400, then timeout, then DNS
ENOTFOUND. `npm ci` reported zero findings; this is not a completed full audit.

Production preview requests/canvas/sandbox chunk/GLBs: paper Beijing
**16/1/0/0**, Guangzhou **16/1/0/0**, Desk **20/0/0/0**, sandbox
**49/1/1/11**. Four 30 s Apple M4 ANGLE Metal Standard/High cells at
1440×900 and 1024×768 measured **59.97–60.00 FPS**, P95 **16.7–16.8 ms**,
peak **215 draws/177,889 triangles**, 5,485,952 asset bytes. Each Guide
pause stopped RAF and froze simulation/player/camera; close resumed; Desk
ended at zero canvas/errors. Metal requests **55** include Reader/Desk after
initial sandbox load. Raw matrix/network, three contact sheets, PNGs and
real-operation `guide-and-resume.webm`/timeline are under
`frames/p22b4a-cultural-guide/`; see
`docs/SANDBOX_CULTURAL_GUIDE_INTEGRATION.md`. Independent visual/video approval
and actual OS background/resume remain unverified. ISSUE-021 OPEN.

---

The B3 handoff below is historical; its independent review was accepted by
the approved B4A intake.

`CT-P22B3-LANDMARK-PROGRESS-INTEGRATION-001`: **ENGINEERING COMPLETE — pending
independent ChatGPT review** (2026-12-21). Started clean/equal origin on
`codex/p22a-sandbox-prototype` at
`4db21221e492a35b4144e81df5e3839983b76a9f`; main baseline
`ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. B2 visual/video was
ACCEPTED per B3 intake. Delivery is a normal commit/push to this branch;
obtain live HEAD from Git. ISSUE-021 OPEN, no B4/main merge.

Formal sandbox only: `sceneLoader` injects the existing `progressRepository`
into `sceneModule`'s per-instance `SandboxTempleDiscovery`.
`productSceneMount` activates it after real readiness, current Host ID and
ACTIVE interaction. `createLandscape` samples actual player position per
ACTIVE frame; the 11.7-unit plaza radius starts the existing 3.4 s six-group
construction. Completion marks shared `temple-of-heaven` once; restored
progress starts fully built. Unfinished exit, disposal, pause and failed
candidate do not commit. Reduced motion still requires proximity. `App`
reports saved/restored/unsaved. Isolated previews and B0/B1 adapter mounts
remain full/replayable without repository. No schema/store, SceneHost/Lease,
art/GLB, Papercraft or other product domain changes. The existing repository
may best-effort write the Temple legacy marker even when a future-version
main document is blocked. Failed saves remain session-only without retry.

`npm ci`, typecheck, lint, **396/396** Vitest, build, Papercraft
forward/reverse verifier, both zero-finding audits and `git diff --check`
passed. Scoped B3 E2E **4/4**, B2 regression **11/11**. Frozen **263**
source/test/config/asset paths; manifest SHA256
`fb1d65ab48699b725677096ae583f10badaed22b07a6f92228fbf58d0a357d5f`,
post-test hashes match. Canonical 4184, one worker, zero retry/skip full E2E
passed **106/106** twice in **32.8 m** and **32.1 m**. An exploratory full
round stopped after a B3 test read activation telemetry too early; the test
now waits for `landmark.enabled`, and both final rounds pass. Logs, results
and HTML: `frames/p22b3-landmark-progress/{round1,round2}/`; interrupted
diagnostic log retained. Existing >500 kB Three chunk warning persists.

Production requests/canvases/sandbox chunk/GLBs: paper Beijing **16/1/0/0**,
Guangzhou **16/1/0/0**, Desk **20/0/0/0**, sandbox **49/1/1/11**. M4 ANGLE
Metal Standard/High at 1440×900 and 1024×768 each ran 30 s exploration at
~60 FPS, P95 **16.7–16.8 ms**, max **185 draws/111,753 triangles** in those
four runs, 5,485,952 asset bytes; final canvases/errors zero. Real build
snapshots: initial **177/108,337**, trigger **181/134,877**, mid
**194/163,097**, completed **207/174,473** draws/triangles. Contacts/raw
PNG, two real-trigger videos and timelines:
`frames/p22b3-landmark-progress/visual/`; Metal and network JSON alongside.
Independent visual/video approval and actual OS background/resume remain
unverified. See `docs/SANDBOX_LANDMARK_PROGRESS.md`.

---

The B2 handoff below is historical; its visual/video gate was accepted by
the approved B3 intake.


`CT-P22B2-BEIJING-SANDBOX-INTEGRATION-001`: **ENGINEERING COMPLETE — pending
independent ChatGPT visual/video review** (2026-12-20). Started from clean
`codex/p22a-sandbox-prototype` at `d8ceff7ab0435c383b414dced91a3ee79d91eb5e`
with matching origin; main baseline
`ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. B1 R1 visual review is
ACCEPTED per approved B2 intake. Delivery uses a normal commit on the same
development branch; obtain its live SHA with `git log -1`, not this document.
No main merge or B3 work. ISSUE-021 stays OPEN for later content/Progress work.

B2 adds explicit Beijing `?city=beijing&runtime=sandbox`; missing/invalid
runtime retains paper Beijing, and non-Beijing combinations normalize to their
existing product locations. `src/runtime/travelSceneState.ts`,
`src/navigation/productLocation.ts`, `src/runtime/sceneLoader.ts`,
`src/runtime/productSceneMount.ts`, `src/main.tsx`, `src/app/{App,TravelDesk}.tsx`,
`src/styles.css`, and `src/sandbox/landscape/sceneModule.ts` provide variant
navigation, initial/deep-link and history handling, 30 s real readiness,
AbortSignal invalidation, source rollback, safe zero-canvas recovery, explicit
entry/return and instance-owned Standard/High quality. The sandbox UI truthfully
describes its limited Temple-area preview. Unit URL/state cases and 11 browser
cases live in `tests/`. No SceneHost/Lease, Papercraft, createLandscape,
art/GLB, city/content, Progress/Journal schema/write, dependency or global
test-config change. Default product imports only the old scenes.

Gate B: Added browser cases cover five alternating switches, direct/refresh/
Back/Forward URLs, Desk/Guangzhou, invalid combinations, late/failed GLBs,
module rejection, initial fallback, failed source recovery, old Reader cleanup,
real WASD/pointer-to-bridge input, quality and Progress/localStorage/IndexedDB
photo Blob equality. An early transient first-RAF assertion was corrected to
wait for a stable rendered frame. A real old-card close-button overlap was
captured in `diagnostics/old-card-overlap/`, fixed by moving the new entry into
the top row, and its old test passed on targeted replay and both full rounds.
The failed early/partial scoped runs are historical diagnostics, not passing
gate claims. No regression remained on the final frozen candidate.

Gate C: `npm ci`, typecheck, lint, Vitest **387/387**, build, Papercraft
forward/reverse verifier, `npm audit`, production-only audit and
`git diff --check` passed; both audits found zero vulnerabilities. Final
source/test/config/asset freeze: **273 paths**, manifest SHA256
`a52f8c4e28ccfb82b0dabec1cd8202a426d348f56f560f1daaa4b283c16be89a`,
`frames/p22b2-beijing-integration/frozen.sha256`; no protected art/GLB/Host
file differs. Canonical 4184, single-worker, zero-retry/skips SwiftShader
full suites passed **102/102** twice on this exact freeze in **28.8 min** and
**28.6 min**. Logs, HTML and raw results are in
`frames/p22b2-beijing-integration/round1/` and `round2/`, with
`full-round1.log` and `full-round2.log` at the evidence root. The existing Three.js >500 kB
bundle warning remains. Final sandbox JS chunk is 113.00 kB/38.45 kB gzip.

Gate D: Fresh production-preview contexts recorded paper Beijing
14 requests/1 canvas/0 sandbox chunk/0 GLB, Guangzhou 14/1/0/0, Desk
10/0/0/0, explicit sandbox 23/1/1 chunk/11 GLBs; see `production/network.json`.
Apple M4 ANGLE Metal formal-entry Standard/High at 1440×900 and 1024×768
DPR2 each ran 30.02 s of keyboard exploration. All were about 60 FPS,
P95 16.7 ms; observed maxima **215 draws**, **177,889 triangles**,
5,485,952 asset bytes. Standard DPR 1.5, High DPR 2. Each returned to Desk
with zero canvases and no page errors. Metal pointer travel separately reached
the bridge surface and cleaned to zero canvas. Raw matrix, screenshots and
bridge JSON: `frames/p22b2-beijing-integration/{metal,visual}/`. Contact sheets:
`visual/contact-b2-overview.jpg`, `visual/contact-b2-detail.jpg`,
`visual/contact-b2-navigation.jpg`. Formal transition recording and 20 ms
timeline: `transition-video/formal-transitions.webm`/`timeline.json`;
max canvas 1, Desk 0, no page errors. The UI visibly leaves the main
exploration area clear. Static sheets cannot prove frame-perfect absence of
flicker; the video awaits independent review. Actual OS background/resume
was not tested. See `docs/BEIJING_SANDBOX_INTEGRATION.md`.

---

The following B1 handoff is historical. Its pending visual state was
subsequently accepted by the independent review recorded in the B2 intake.

`CT-P22B1-R1-REGRESSION-STABILITY-001`: **ENGINEERING COMPLETE, pending independent ChatGPT visual review**. Started from clean `codex/p22a-sandbox-prototype` at `4ad55f6a87008a453ca5662397924e86e2d472c1` (remote matched); B0 control `6629c7d6ddec82fe0b12c5e333ab52dfabf8f69f`, main `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`. Delivery is a normal commit on the development branch; determine live HEAD with `git log -1`, never infer it from this document. P22-A/Art V1.0/B0 R1 remain accepted; ISSUE-021 OPEN; B2 has not started.

Changed code: only `tests/e2e/cityLifecycle.e2e.ts`, `tests/e2e/culturalExperiencePolish.e2e.ts`, and `tests/e2e/sandboxSceneHostAdapter.e2e.ts`. Beijing retains the 15 s timeout and `>1.6` simulation threshold but polls every 500 ms after the initial intervals; the historical failure trace sampled 1.5666 roughly one second before deadline with no later sample. Summer waits for both labels and zero collisions after UI fold/expand before its unchanged 2-label geometry assertion. The Adapter loading-supersession test now uses a real sandbox replacement, observes the delayed GLB request finish, then verifies old Lease STALE, disposed old RAF/listeners/observer, one live replacement canvas and final zero canvases. `AGENTS.md` records the observed Vite artifact-output isolation rule. No production runtime, asset, config, dependency or Papercraft code changed.

A/B evidence: detached B0 and original B1 worktrees used identical lock/config/test hashes, Node 22.20.0, npm 10.9.3, Playwright 1.66.0, Chromium/SwiftShader, 1440x900, one worker, zero retries, separate fixed ports 4185/4186 and artifact directories outside both Vite roots. Five serial samples per commit/case with alternating starting order: Beijing B0 5/5 and B1 5/5; Summer B0 4/5 and B1 5/5. B0 Summer's failure exactly matches the historical B1 one-label failure, and its later error-context DOM shows two labels. The first comparison under `baseline/` had the same sample counts but B1's artifact output inside its Vite root; Vite logged page reloads from trace HTML, so those samples are retained but not used for attribution. The corrected comparison is `frames/p22b1-regression-stability/baseline-isolated/`. One adjacent five-case Beijing sequence passed 5/5 on each original baseline. One B0 full diagnostic was 84/85; its sole failure is an unrelated old sandbox test hardcoding port 4184 while the isolated B0 server used 4185. Beijing and Summer positions passed that round. B1's original 91/91, 90/91, 90/91 rounds and all failures remain under `frames/p22b1-scenehost-adapter/`; no causal claim from small samples.

Final freeze `frames/p22b1-regression-stability/frozen.sha256`: 271 source/test/config/asset paths, manifest SHA256 `4a40016a6c180a62d3af0651a0307eab5acd91765c95a972faa00ac2ad93b439`; only the three E2E files differ from prior B1 freeze. Browser inventory: 91 tests/21 files. Post-fix two cases passed five consecutive serial rounds (2/2 each); Adapter 6/6, B0 lifecycle 8/8. `npm ci`, typecheck, lint, Vitest 385/385, build, Papercraft verifier forward/reverse identical, `npm audit` and `npm audit --omit=dev` zero findings, `git diff --check` passed. The 18-file production `dist/` matches a fresh B0 build byte-for-byte. Two final unchanged-freeze canonical SwiftShader runs with output outside the Vite tree passed 91/91 in 23.9 m and 25.8 m, zero retries/skips; independent logs, HTML and artifacts are in `frames/p22b1-regression-stability/{round1,round2}/`. The first initial sandboxed audit attempt could not resolve npm's registry; the authorized network runs then passed.

Unchanged B1 visual files and SHA manifest at `frames/p22b1-scenehost-adapter/visual/` were reverified; contacts: `contact-b1-overview.jpg`, `contact-b1-detail.jpg`, `contact-b1-lifecycle.jpg`. Prior M4 Metal Host evidence at `frames/p22b1-scenehost-adapter/metal/` remains applicable because the final runtime/assets equal the B1 visual candidate: 31.9 s moving, 59.35 FPS, P95 16.8 ms, max 207 draws/174,473 triangles, 11 GLB/5,485,952 bytes, final canvas zero. This is not a new hardware run or independent visual approval. Controlled visibility is not OS background proof. Remaining decision: ChatGPT's independent B1 visual acceptance and any future B2/product migration; do not start B2 automatically.
