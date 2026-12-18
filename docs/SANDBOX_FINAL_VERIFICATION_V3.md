# Sandbox final verification V3 evidence closeout

## Frozen identity

- Branch: `codex/p22a-sandbox-prototype`
- V3 reviewed baseline: `e6e29890e44588c0fab1e2b35dbd595a4f64a271`
- Frozen business source: `34777d10bd72c2f44cd73b9a2437abb54fdb4930`
- Main: `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd`
- Art V1.0 source: `06fefdc47ec28829601fb8497f30a6f94c09ff72`

The protected manifest uses the same definition as V2: all tracked non-`docs/`, non-`.ai/`
files, 319 entries. Recalculated SHA-256:
`deb96817b8a3b3bd8cd93d96a8a3e4228795c95e166ab231a8537e0b041dc00d`.
It equals V2's before/between/after manifest. Changes from frozen source to V3 baseline are
only `docs/SANDBOX_FINAL_VERIFICATION_{V1,V2}.md` and `.ai/{HANDOFF,PROGRESS,TASK}.md`.

## V1 accepted engineering evidence

Final-source M4 ANGLE Metal runs used 1440×900 CSS/device DPR2 and real pointer route cycles.
Each quality completed 145 waypoint arrivals; each had three ~30s windows at 99.2% moving,
covering path, land, plaza and bridge with no blocked states.

| Matrix | Standard | High |
| --- | --- | --- |
| 1440×900 exploration | 59.10–59.20 FPS, P95 16.8ms, max207 draws/174,473 tris | 59.14–59.34 FPS, P95 16.8ms, max196/177,889 |
| 1024×768 device DPR2 | DPR1.5, max215/153,473 | DPR2, max196/169,249 |
| Boundary states | max207 draws | max207 draws |

Whole-matrix maximum draws are Standard **215**, High **207** (not High 196). All completed
windows pass 250 draws, 200,000 triangles and 15MiB; runtime is 11 GLBs / 5,485,952 bytes.
The 180-draw value is advisory and was not reached; expansion must re-measure batching/material
slot growth. rAF intervals are not GPU timer queries.

Lifecycle: 5 unmount/remount cycles stopped RAF and zeroed canvas/draw/resources; after delayed
wait, RAF became true, one canvas/observer existed, frames advanced between reads and resources
settled at 136 geometries/18 textures. Ten quality switches kept one canvas/RAF/observer and
155 geometries/18 textures. Existing targeted 5/5 covers route, cancellation, construction,
quality switching, missing resources and late-load cleanup. V1 engineering evidence is
statically accepted; **independent final visual review remains pending**.

Evidence: `frames/p22a-final-verify-003/post-batch-34777d1/{exploration.json,
boundary-performance.json,raf-lifecycle.json,lifecycle.json,contact-*.png}` and
`draw-budget-fix/performance.json` for the prior fix stage.

## V2 accepted full regression

Node v22.20.0 / npm 10.9.3. Base commands all exited 0: npm ci, Papercraft forward/reverse
(six vendor files unchanged), typecheck, lint, unit 385/385 in 46 files, build, both audits
zero findings, E2E inventory 77/19, diff check. Known shared-chunk warning retained.
Production output matches the protected baseline per file: 18 files / 1,293,137 bytes.

Three full browser attempts are retained in order:

1. Round 1: 77/77 passed, 22.0m, exit 0.
2. Round 2 first attempt: 76 passed/1 failed, 22.6m. Unchanged legacy
   `sandboxPrototype` measured median RAF interval exactly 100ms where
   `expect(raf.medianMs).toBeLessThan(100)` requires below 100. Logs/report/results/trace stay
   under `v2/round2-attempt1-failed/`.
3. After protected-hash confirmation, extra local dev server shutdown and no code/config/assertion
   change, a complete independent rerun: 77/77 passed, 22.5m, exit 0.

Thus there are two qualifying successful full runs, but not two consecutive runs without the
preserved failure. Stopping the server is an observed intervention, not proof of sole causality.
The software-WebGL timing assertion remains an environment-sensitive risk; future reproduction
must retain system load and trace, without weakening the threshold or adding retries. ChatGPT
accepted V2 with this risk. Evidence: `.../v2/{base,round1,round2,round2-attempt1-failed}/`.

## Visual evidence and status

Actual frozen-source originals exist and are readable:

| File | Dimensions | SHA-256 |
| --- | --- | --- |
| `overview-clean-1600x900.png` | 1600×900 | `aa120d21aa50442b01bdc1d90ece73046c0921ccb63c2be6d0900b5866c5314a` |
| `contact-lod-boundary.png` | 1500×996 | `964d1bc838d1405a73fdab6fbe3cd08cff36583193efe1ffe5286b9d8509855b` |
| `contact-shadow-protection.png` | — | `fd29cc8dd6c7ac19e8377d8f65d76caa7f2c367056e23d955c3622d75708b07c` |
| `contact-quality-comparison.png` | — | `648f451553c22f6a472d7f9d9cf1544a779c6b3b57e5ede2249dd7a757ea0c5a` |
| `contact-exploration.png` | — | `847e59391b0c727a05160b3c6afc9c5166e1626999b6971b6c47bdf18db29f2e` |

They are under `frames/p22a-final-verify-003/post-batch-34777d1/`. They are existing local
evidence, not re-rendered or committed in this audit. Codex visual inspection is not user
sign-off. Status remains **PENDING_INDEPENDENT_VISUAL_REVIEW**.

## Final state

- Gate 4b: **ACCEPTED**
- Art V1.0: accepted at 85/100; ISSUE-022 accepted for this stage, remaining art debt non-blocking
- V1 engineering: accepted; independent final visual review pending
- V2: accepted with software-WebGL timing-sensitivity risk
- V3: **COMPLETE pending ChatGPT review**
- P22-A: **PENDING_REVIEW**, not finally accepted
- ISSUE-021: **OPEN**; formal SceneHost/Runtime/Lease/Progress/Guide/hotspot compatibility absent
- P22-B: not authorized/not started; no main merge; no source/asset/config change in V3
