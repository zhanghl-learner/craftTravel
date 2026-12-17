# Latest handoff

V2 COMPLETE pending ChatGPT review: base checks and two final77/77 rounds22.0m/22.5m pass.
First round2 timing failure preserved; clean rerun passed. Protected hashes stable; V3 not run.

Task `CT-P22A-FINAL-VERIFY-003-V1-EVIDENCE-CLOSEOUT`.
Frozen business source `34777d10bd72c2f44cd73b9a2437abb54fdb4930`; branch
`codex/p22a-sandbox-prototype`. Source/assets/tests/config unchanged.

**V1 COMPLETE pending ChatGPT independent visual/engineering review. V2 NOT_RUN. V3 NOT_RUN.**

- Reused passing M4 matrices: Standard/High real exploration and boundaries, maximum Standard
  215 draws and High 196 in completed new-baseline windows; all hard budgets pass.
- Five unmount/remount cycles passed delayed confirmation: first mounted snapshot may have
  RAF=false, then conditional wait proved RAF=true, frameCount growth between reads, drawCalls>0,
  one canvas/observer, and stable136 geometries/18 textures. Disposed state stops frames and
  zeroes canvas/draw/geometry resources. Evidence `post-batch-34777d1/raf-lifecycle.json`.
- Actual frozen-source screenshots, three-frame continuous movement/zoom LOD sequence and four
  contact sheets are under `frames/p22a-final-verify-003/post-batch-34777d1/`. The inspected LOD
  sheet shows intact crowns/trunks and no missing landmark/bridge or composition regression.
- Full report `docs/SANDBOX_FINAL_VERIFICATION_V1.md`.

ISSUE-022 remains accepted Sandbox Art V1.0 at85/100; ISSUE-021 OPEN. No V2/full E2E/P22-B yet.
