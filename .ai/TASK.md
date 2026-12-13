# Current Codex task

- Task ID: `CT-P21B0-SCENE-SUSPENSION-001`
- Name: Scene Suspension & Resume Foundation
- Starting baseline: `3481488396560b195d503c11a50e87a57b7c64ca`; main initially clean and equal to origin/main.
- Status: **BLOCKED at gate 6.1 — no lawful public reset of private harness steering/velocity/input/camera state.**

Dual-city real-auto-loop diagnostic: callback freezing works, but after owned destination cancellation the hero moves 0.916560–1.348164 paper units during the resume observation. Four final opt-in diagnostics passed because they reproduce the failed gate, not feature acceptance. Production adapter experiments were fully reverted; no capability/controller/lease/UI shipped. See docs/SCENE_SUSPENSION.md and HANDOFF for evidence, reproduction and unexecuted gates.

P21-A remains accepted. ISSUE-017 remains OPEN/BLOCKED; P21-B awaits actual UI after a separately approved resolution. Recommend upstream supported reset/suspension extension; fork or changed settling semantics require an explicit decision. Do not start P21-B/C/D/P22, third city or geography work automatically.
