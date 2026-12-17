# Current task

Post-batch V1 replay on34777d1: performance/boundary windows and10 switches pass. Mount RAF
recovery requires delayed confirmation; visual evidence NOT_RUN. **V1 INCOMPLETE**; V2/V3 not started.

`CT-P22A-FINAL-VERIFY-003-V1-DRAW-BUDGET-FIX`: **DRAW_BUDGET_FIX_PASS_PENDING_V1**.
Standard1024×768 DPR2 improved252→215 draws; high196 at real DPR2. Targeted5/5/unit385 pass.
Remaining V1, V2 and V3 NOT_RUN; P22-B not started.

`CT-P22A-FINAL-VERIFY-003-V1-REMAINING`: **V1 FAIL** on frozen4a2205b. Standard1024×768 DPR2
hard budget failure:252 draws >250 (153,473 triangles,60FPS,P9516.8ms). Remaining tests stopped.
V2/V3 NOT_RUN; P22-B not started.

- `CT-P22A-FINAL-VERIFY-003`
- Frozen source `4a2205b9ab9890aa298163714f77ece84b7f474d`
- **V1 INCOMPLETE · V2 NOT_RUN · V3 NOT_RUN**

Evidence handoff only; no new tests or source changes. The final-source M4 route matrix passed:
standard maximum 243 draws/174,473 triangles, 59.14–59.27 FPS; high maximum 232/177,889,
59.20–59.27 FPS; all six windows had 99.2% moving and P95 16.8ms.

Final-source near/far/rotation/construction/DPR1/1024 matrix, 10 quality switches, 5 mount cycles,
final visual protection and complete regression are NOT_RUN. Therefore V1 remains INCOMPLETE.
P22-B not started; ISSUE-021 OPEN.

Summary: `docs/SANDBOX_FINAL_VERIFICATION_V1.md`.
