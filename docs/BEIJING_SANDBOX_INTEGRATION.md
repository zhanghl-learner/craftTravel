# Beijing sandbox opt-in integration (CT-P22B2)

## Scope

B1's sandbox SceneHost adapter and visual result were independently accepted
in the B2 intake. B2 adds a controlled formal-entry preview for the existing
Beijing city. The default Beijing scene and all its landmarks, Guide, Progress
and Journal behavior remain Papercraft. The sandbox is a local Temple-area
exploration preview; it does not represent complete Beijing or write virtual
discovery or personal-memory state. B3 content migration is not included.

## Entry and navigation

- `/?city=beijing` or `/`: paper Beijing.
- `/?city=beijing&runtime=sandbox`: explicit sandbox preview.
- `/?view=desk`: Travel Desk, with no canvas.
- Unsupported runtime values and non-Beijing sandbox combinations normalize
  to the existing paper city/Desk location. URL hash is retained.
- The paper Beijing and Travel Desk surfaces show an explicit experimental
  entry. Sandbox has paper return, Desk return and Standard/High quality
  controls. Only successful user navigation pushes history. Browser history,
  reload and direct links retain the explicit variant.

## Ownership and failure behavior

`src/runtime/sceneLoader.ts` dynamically imports the sandbox adapter only for
the explicit Beijing variant. `src/runtime/productSceneMount.ts` uses the
existing single SceneHost and a per-instance `whenReady()` promise. The
sandbox SceneModule observes the real landscape `onState` callback, resolves
only after `mounted` and lifecycle state synchronization, and rejects on
error or dispose. A 30-second readiness deadline and navigation AbortSignal
invalidate late mounts. The application checks the active instance before
committing. SceneHost's existing dispose-before-mount and Lease
invalidation semantics are unchanged. A quality click checks the active
instance before calling its instance-owned `setQuality` method; there is no
global scene control writer.

An initial direct-link failure tries paper Beijing once. A transition failure
tries the exact source location; if that also fails, the Host is disposed and
the app shows a zero-canvas recovery panel with explicit retry/Desk actions.
History navigation uses its existing latest-pending intent behavior. Sandbox
UI contains no old paper landmark distance, discovery hint or Guide entry.

## Protected boundaries

No changes to `SceneHost`, SuspensionLease, Papercraft harness/vendor,
`createLandscape`, frozen art/GLBs, city/landmark/content definitions,
Progress/Journal schema or write logic, global test configuration, dependency
lockfile, world map or regional journey. The `data-landscape-state` snapshot
remains observational test telemetry, never production navigation authority.

## Verified evidence (2026-12-20)

`tests/e2e/beijingSandboxProduct.e2e.ts` adds 11 cases. It covers default
isolation, explicit opt-in, deep links/refresh/history, five alternations,
Desk/Guangzhou, invalid variants, real keyboard/pointer input and bridge
travel, quality selection, Progress and original photo Blob preservation,
broken GLB, dynamic import failure, failed source recovery, delayed request
completion, initial direct-link fallback and old Reader disposal.

The 273-path source/test/config/asset manifest SHA256 is
`a52f8c4e28ccfb82b0dabec1cd8202a426d348f56f560f1daaa4b283c16be89a`.
Two consecutive frozen Chromium/SwiftShader suites passed 102/102 in 28.8 and
28.6 minutes with one worker, zero retries/skips. The 387/387 Vitest suite,
typecheck, lint, build, Papercraft patch verifier, npm ci, both npm audits and
`git diff --check` passed. A larger than 500 kB Three.js chunk warning remains.

Production preview requests on separate fresh contexts were: paper Beijing
14 requests/1 canvas/0 sandbox chunk/0 GLB, Guangzhou 14/1/0/0, Desk
10/0/0/0, explicit sandbox 23/1/1 sandbox chunk/11 GLBs. The sandbox JS chunk
is 113.00 kB (38.45 kB gzip); runtime GLBs total 5,485,952 bytes.

Formal product entry on Apple M4 ANGLE Metal, 1440×900 and 1024×768 DPR2,
Standard and High, ran 30.02 seconds of keyboard exploration per matrix cell.
All four were about 60 FPS with P95 16.7 ms; peak observed draws were 215 and
triangles 177,889, below 250/200,000. Standard uses 1.5 DPR and High 2 DPR.
Metal pointer travel reached the bridge surface and ended with zero canvases.
No page errors occurred. The original PNG/JSON, compact comparison sheets and
formal transition video/timeline are under
`frames/p22b2-beijing-integration/`; `.ai/HANDOFF.md` lists exact paths.

Visual sheets show the preview UI clear of the main exploration area. The
transition recording sampled at 20 ms saw at most one canvas, zero at Desk and
no page errors. Static sheets alone do not prove frame-perfect absence of
flicker; independent ChatGPT review of the video and visuals remains pending.
Actual OS background/resume was not tested. ISSUE-021 remains open for later
content and progress migration; no B3 work was started.
