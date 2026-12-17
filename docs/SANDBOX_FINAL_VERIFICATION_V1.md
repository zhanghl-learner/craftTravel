# Sandbox final verification V1 evidence

Task: `CT-P22A-FINAL-VERIFY-003`

Branch: `codex/p22a-sandbox-prototype`
Frozen source: `4a2205b9ab9890aa298163714f77ece84b7f474d`

## Git and freeze

At evidence handoff, local HEAD and remote branch equal the frozen source above. The worktree
is clean. No source, test, asset, dependency or configuration was changed during V1 sampling;
only ignored evidence under `frames/p22a-final-verify-003/` was written.

## Completed M4 exploration matrix

Verified GPU: `ANGLE (Apple, ANGLE Metal Renderer: Apple M4)`. Browser: headless Chromium 160,
1440×900 CSS, device DPR2. Each quality used real mouse input for 145 waypoint arrivals over
five repeated route cycles through path, plaza, land, bridge and west-bank return. Every sample
window contained no blocked states.

Standard effective DPR1.5, backing 2160×1350:

| Window | Duration | Frames / FPS | Median / P95 / P99 | >25 / >50ms | Moving | Max draws / triangles |
| --- | ---: | --- | --- | --- | ---: | --- |
| 1 | 30.0s | 1774 / 59.14 | 16.7 / 16.8 / 33.3ms | 26 / 0 | 99.2% | 243 / 174,473 |
| 2 | 30.0s | 1776 / 59.24 | 16.7 / 16.8 / 33.3ms | 23 / 0 | 99.2% | 243 / 174,473 |
| 3 | 30.0s | 1777 / 59.27 | 16.7 / 16.8 / 33.3ms | 22 / 0 | 99.2% | 243 / 174,473 |

High effective DPR2, backing 2880×1800:

| Window | Duration | Frames / FPS | Median / P95 / P99 | >25 / >50ms | Moving | Max draws / triangles |
| --- | ---: | --- | --- | --- | ---: | --- |
| 1 | 30.0s | 1777 / 59.24 | 16.7 / 16.8 / 33.3ms | 23 / 0 | 99.2% | 232 / 177,889 |
| 2 | 30.0s | 1777 / 59.27 | 16.7 / 16.8 / 33.3ms | 22 / 0 | 99.2% | 232 / 177,889 |
| 3 | 30.0s | 1775 / 59.20 | 16.7 / 16.8 / 33.3ms | 24 / 0 | 99.2% | 232 / 177,889 |

Window path lengths were approximately 98–104 world units. Both qualities stay below the hard
250 draws / 200,000 whole-frame triangle budgets. Runtime assets remain 11 GLBs / 5,485,952
bytes, below 15 MiB. Both meet their frame-rate targets; these are rAF frame intervals, not
GPU timer queries.

The first exploration attempt stopped moving after its first route cycle; its later windows had
idle tails and were rejected. It remains preserved as
`performance-idle-tail-failed.json`. The accepted matrix is `performance.json`; no slow frames
were removed.

## Remaining checklist

| Item | Current result |
| --- | --- |
| Static, near, far, rotation, construction, combined edge matrix | **NOT_RUN** |
| Final-version 1024×768 and DPR1 control matrix | **NOT_RUN** |
| Ten consecutive same-instance quality switches | **NOT_RUN** for final source |
| Five mount/unmount, loading-cancel, failure/late-resource cycles | **NOT_RUN** for final source |
| LOD boundary visual comparison, shadows and final contact sheets | **NOT_RUN** |
| Final-version complete engineering regression | **NOT_RUN**; older-source results are historical only |
| V2 two full E2E runs | **NOT_RUN** |
| V3 final documentation closeout | **NOT_RUN**; this file records current evidence only |

The spatial LOD pure logic and earlier implementation tests are implementation evidence, not
substitutes for the missing final-source browser and lifecycle checks. No hardware failure was
observed in the completed matrix; the blockers are incomplete evidence windows, not a measured
frame-rate or budget failure.

## Conclusion

**V1: INCOMPLETE.** **V2: NOT_RUN.** **V3: NOT_RUN.** P22-A is not finally accepted.
ISSUE-022 is accepted for Sandbox Art V1.0 at the independent 85/100 score; remaining art debt
is non-blocking. ISSUE-021 remains OPEN. P22-B was not started.

Evidence index: `frames/p22a-final-verify-003/V1-SUMMARY.md`,
`performance.json`, `performance-idle-tail-failed.json`, and `measure.mjs`.

## Remaining V1 verification attempt

The frozen source remained `4a2205b`; only ignored evidence scripts/files were added. A real
Metal M4 boundary run completed standard quality at 1440×900 device DPR2 and DPR1. Standard
static, near, far, rotated and completed-construction states stayed within budget. The short
construction midpoint was sampled at its real animation phase, not extended.

**FAIL:** standard quality at 1024×768 CSS with device DPR2 (effective DPR1.5, backing
1536×1152) measured **252 whole-frame draw calls / 153,473 triangles** over 30.016 seconds
(1801 frames, 60.00 FPS, P95 16.8ms). This exceeds the hard **250 draw calls** ceiling even
though frame rate and triangle budget pass. Evidence:
`frames/p22a-final-verify-003/boundary-performance.json`.

The sampling script did not pass the High query parameter to boundary-state pages. Its rows
labelled high are therefore invalid and are not used as High evidence. Per the stop condition,
the remaining High boundary matrix, same-instance quality/lifecycle checks and final visual
capture were not continued after the Standard budget failure.

**Current final conclusion: V1 FAIL.** V2 and V3 remain NOT_RUN. A separate authorized fix is
required before re-running invalidated slices; no threshold, scene or source was changed here.

## Post-batch replay on 34777d1

Draw-budget fix merged dynamic tree batches by `assetId`; source `34777d1` was then treated as
a new frozen baseline. Previous 4a2205b measurements remain historical.

| Matrix | Standard | High |
| --- | --- | --- |
| 1440×900 DPR2 exploration, 3×30s | 59.10–59.20 FPS, P95 16.8ms, max207/174,473 | 59.14–59.34 FPS, P95 16.8ms, max196/177,889 |
| 1024×768 device DPR2 control | 60.00 FPS, max215/153,473 | 60.00 FPS, max196/169,249 |
| Boundary states | max207 draws | max207 draws |

Exploration completed 145 real waypoint arrivals per quality, 99.2% moving in all six windows,
path/land/plaza/bridge, no blocked states. Boundary checks asserted actual quality before each
window. All completed new-baseline windows satisfy 250 draws, 200,000 triangles and frame-rate
targets. Evidence: `frames/p22a-final-verify-003/post-batch-34777d1/`.

Ten consecutive same-page quality switches preserved DPR, player position, camera, one canvas,
RAF and observer with fixed 155 geometries/18 textures. Five unmount/remount cycles had zero
canvas/draw calls/resources after dispose and identical 117 geometries/18 textures after mount;
the immediate post-mount snapshot reported RAF false before the next frame, so RAF recovery
requires a delayed assertion and is not counted as complete lifecycle evidence. Final visual
originals/contact sheets were NOT_RUN.

**Current result: V1 INCOMPLETE pending delayed RAF lifecycle confirmation and visual evidence.**
V2 and V3 remain NOT_RUN. No business source, test, asset or configuration changed in replay.

## Evidence closeout on frozen 34777d1

Delayed lifecycle confirmation now passes five independent cycles. Each unmount reports
`rafActive=false`, unchanged frame count, one canvas before release, and zero canvas/draw/
geometry resources after release. The first post-remount snapshot still reports RAF false as
expected; conditional waiting then confirms `status=mounted`, `rafActive=true`, frameCount≥2,
drawCalls>0, one canvas and one observer. Two reads 350ms apart show real frame growth in every
cycle, while resources settle to the same 136 geometries/18 textures. Evidence:
`post-batch-34777d1/raf-lifecycle.json`.

Final-source visual evidence was captured from the actual Three.js page:
`overview-clean-1600x900.png`, UI, near/far, rotation, construction mid/complete, Standard/High
Retina, and a three-frame continuous wheel+movement+rotation LOD-boundary sequence. The four
lightweight sheets are `contact-lod-boundary.png`, `contact-shadow-protection.png`,
`contact-quality-comparison.png`, and `contact-exploration.png`. The inspected LOD sheet shows intact crowns/trunks, no duplicate trees,
no missing bridge/landmark, and no composition regression. No pixel beauty scoring was redone.

**V1: COMPLETE pending ChatGPT independent visual/engineering review. V2: NOT_RUN. V3: NOT_RUN.**
All business source/assets/tests/config remain frozen at
`34777d10bd72c2f44cd73b9a2437abb54f4930`; this closeout adds ignored evidence and acceptance
documentation only. ISSUE-021 remains OPEN and P22-B has not started.
