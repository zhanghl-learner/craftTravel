# Current task

`CT-P22B1-SCENEHOST-ADAPTER-GATE-001`: **BLOCKED — full regression timing gate** on clean starting baseline
`6629c7d6ddec82fe0b12c5e333ab52dfabf8f69f`. The sandbox-only SceneModule
and stable loading-aware lifecycle bridge are implemented. Real Chromium targeted
adapter coverage passed 6/6. Final 91-case freeze passed one full round and
failed two full rounds on distinct legacy timing assertions (Beijing build
simulation delta 1.5666 vs >1.6; Summer hotspot one visible label vs two).
Host visual/Metal evidence passed. The task's stop condition for increased
legacy timing failure frequency applies. This blocked Gate and its evidence are
being committed and pushed for ChatGPT review; B2 remains untouched.
B0 R1 is ACCEPTED
per the new task intake; P22-A/Art V1.0 remain ACCEPTED, ISSUE-021 OPEN.

## Previous task

`CT-P22B0-R1-LIFECYCLE-VISUAL-CLOSEOUT`: **ENGINEERING COMPLETE, pending independent ChatGPT visual review**.

Starting baseline `56d9a9de505f2cb985549791f4ba38a38b1ba940` on
`codex/p22a-sandbox-prototype`. This is the scoped acceptance repair for the
isolated P22-B0 landscape lifecycle. The prior B0 candidate's 82/82 and M4
evidence remains historical; ChatGPT marked it REWORK_REQUIRED pending A1–A4
and independent visual review.

R1 code and targeted regression are implemented. Two frozen 85/85 full
regressions, fresh M4 Metal matrix and raw visual contacts are complete. A
prior 83/85 failed round is retained as stability evidence. P22-A is ACCEPTED,
ISSUE-021 OPEN, and B1 has not started. See `.ai/HANDOFF.md` and
`docs/SANDBOX_LIFECYCLE_COMPATIBILITY.md`.
