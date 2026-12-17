# Latest handoff

Post-batch replay34777d1: exploration/boundary budgets pass (standard exploration max207/174473,
high196/177889; 1024 standard215/high196). Ten quality switches stable. Five remount counts
stable, but immediate post-mount snapshot RAF=false pending delayed assertion; visual captures
NOT_RUN. V1 INCOMPLETE; V2/V3 not started. Evidence post-batch-34777d1/.

Draw-budget fix complete pending V1: dynamic trees now batch across legacy bands by assetId;
static ground cover unchanged. M4 Metal 1024×768 DPR2 standard 252→215 draws and high196 at
real DPR2, both60FPS/P9516.7ms. Targeted5/5, unit385, build unchanged. Status
DRAW_BUDGET_FIX_PASS_PENDING_V1; source changed so remaining V1/V2/V3 NOT_RUN. Report
`docs/SANDBOX_FINAL_DRAW_BUDGET_FIX.md`.

Final-verify-003 V1-R1 boundary attempt on frozen4a2205b: **V1 FAIL**. Metal M4 standard
1024×768 device DPR2 measured252 draws/153,473 triangles over30s (60FPS/P9516.8ms), exceeding
hard250 draws. Stopped remaining V1 checks per instruction. High-labelled rows were invalid
because script omitted quality query; remaining High/R2 lifecycle/R3 visual NOT_RUN. Evidence
`frames/p22a-final-verify-003/boundary-performance.json`. V2/V3 not started; source untouched.

Task: `CT-P22A-FINAL-VERIFY-003` (evidence handoff only).

Frozen source and current HEAD: `4a2205b9ab9890aa298163714f77ece84b7f474d` on
`codex/p22a-sandbox-prototype`; main remains `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`.
Worktree was clean before documentation updates; no source, test, asset or config changed.

**V1 INCOMPLETE · V2 NOT_RUN · V3 NOT_RUN.** P22-A final acceptance remains pending.

- Completed: real Apple M4 Metal, Chromium 160 headless, 1440×900 CSS device DPR2, real mouse
  route with 145 waypoint arrivals per quality. Standard: three 30s windows, 59.14/59.24/59.27
  FPS, P95 16.8ms, max243 draws/174,473 triangles. High: 59.24/59.27/59.20 FPS, P95 16.8ms,
  max232/177,889. Moving ratio99.2% each, path/plaza/land/bridge, no blocked states.
- Raw accepted matrix: `frames/p22a-final-verify-003/performance.json`; rejected idle-tail
  first attempt: `performance-idle-tail-failed.json`.
- NOT_RUN for final source: near/far/rotation/construction/DPR1/1024 matrices, 10 quality
  switches, 5 lifecycle cycles, final visual contacts, complete regression. Earlier-source
  passes are historical and cannot close these.
- Published evidence summary: `docs/SANDBOX_FINAL_VERIFICATION_V1.md`.

Sandbox Art V1.0 is user/ChatGPT accepted at 85/100 and Gate 4b statically accepted; ISSUE-022
records that stage acceptance and non-blocking art debt. ISSUE-021 remains OPEN. Do not start
V2, P22-B or claim final acceptance without the missing V1 evidence.
