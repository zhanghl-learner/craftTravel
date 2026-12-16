# Sandbox Art V1.0 exploration and performance review

Task `CT-P22A-R2C-SANDBOX-EXPLORATION-POLISH-001`; baseline
`e04cf5e9426a31d5ff655bf0a377f85213c947ab`. Art assets, terrain, seed, layout, Temple,
default camera and formal product are unchanged. Gate 4b was statically accepted.

## Delivered behavior

- Clicked movement now carries a pure `blockedSeconds`. After **0.35s without measurable
  progress**, the destination is cleared and both velocity components are zeroed. Sliding
  with real progress resets the timer, so normal movement is not cancelled by one collision
  frame. Invalid temple/water/boundary clicks immediately clear any previous destination.
  Keyboard takeover still clears a click target; blur/hidden input cleanup is unchanged.
  The mounted status line reports a short non-blocking blocked reason.
- Camera following remains the single orthographic camera and existing exponential,
  time-based damping; no second camera or composition change was added.
- Session-only quality supports `standard` and `high`. Standard remains DPR cap 1.5 and shadow
  radius 2.4. High raises DPR cap to 2 and softens shadow radius to 3.2 without adding a pass,
  texture, renderer, canvas, observer or persistent field. At device DPR2 the measured backing
  store changes 1536×1152 → 2048×1536 and back; the same canvas/instance survives.
- World disposal now explicitly calls `dispose()` on every `InstancedMesh` under the root,
  covering vegetation, far forest, ground blooms and cliff instances before shared geometry/
  material/texture disposal. This closes the prior instance-buffer ownership gap.

## Real Apple M4 measurement

Headless Chromium 160.0.8195.19 with GPU acceleration and ANGLE Metal reported
`ANGLE (Apple, ANGLE Metal Renderer: Apple M4)`, 10 logical cores, 1440×900 CSS, DPR1.
Three 30-second rAF windows in `frames/p22a-r2c-review/performance-m4.json`:

| State | Frames/FPS | Median | P95 | P99 | >25ms | Draws/Triangles |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| static | 1801 / 60.0 | 16.7ms | 16.7ms | 16.8ms | 0 | 233 / 145,797 |
| continuous W movement | 1801 / 60.0 | 16.7ms | 16.7ms | 16.8ms | 0 | 233 / 145,797 |
| near view 18 | 1801 / 60.0 | 16.7ms | 16.7ms | 16.8ms | 0 | 227 / 186,564 |

These are measured frame intervals, not GPU timer queries. Sustained exploration meets the
60Hz target and the suggested P95≤25ms target. The 180-draw optimization target was not met
(233 default); the hard ≤250 draw, ≤200,000 whole-frame triangle and ≤15MiB limits pass.
The remaining draw count is dominated by material/slot-separated complete tree instances and
shadow submissions; no visual material was collapsed merely to hit the advisory target.

Controller path was not publicly writable; no debug writer was added. Real clicks/WASD and
the browser route above cover the playable path. Quality/DOM state is observable through the
existing read-only snapshot.

## Evidence and verification

Ignored evidence: `frames/p22a-r2c-review/`. Frozen tracked manifest before/after both runs:
SHA-256 `c8970ebb5ef75082c87ba11a4ebd13da00dbcc3a7388ad7690b9dd557a91efb3`.
Targeted `sandboxLandscape` spec: **5/5 in 2.9m**, including real round-trip, blocked-target
cleanup, construction, standard/high/standard DPR2 switching and lifecycle cleanup.

Final base checks: npm ci, Papercraft forward/reverse, typecheck, lint, unit **384/384 in
46 files**, build and both audits exit 0; inventory **77 tests/19 files**. Both release
blocking checks use original single-worker SwiftShader configuration with no overrides:
**77/77 in 22.0m** and **77/77 in 22.3m**, zero retry/skip/failure. Logs, reports and result
trees are separate under the evidence directory.

Production `dist` remains per-file identical to a clean `e04cf5e` build: **18 files,
1,293,137 bytes**. Runtime assets remain 11 GLBs / 5,485,952 bytes. Formal paths, historical
assets/tests and dependencies are untouched.

## Delivery state and limits

**R2c COMPLETE pending ChatGPT engineering and independent interaction/performance review.**
The hardware goal is evidenced on this M4 host; sustained hardware testing of all R2c edge
states remains a review task. Advisory 180-draw target and full spatial dynamic-LOD bucketing
remain future optimization work; current LOD hysteresis, hard budgets, visual protection and
measured 60 FPS target pass. ISSUE-021 remains OPEN. P22-B Runtime/Lease/product migration is
not started.
