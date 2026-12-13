# Latest handoff

Task: `CT-P21B-CULTURAL-GUIDE-UI-001`
Updated: 2026-12-13 Asia/Shanghai
Starting baseline: `81b14c0ebdf27137b77b0d70108d205f86b06047` on main, initially clean and equal to origin/main.
P21-A: accepted by ChatGPT through static engineering review; its prior 268-unit/two 23-E2E results were Codex evidence, not independent ChatGPT executions.
Delivery state: **BLOCKED at the task's input-isolation stop condition**. No production Guide UI or prohibited module changes. This delivery records a deterministic browser reproduction and the architecture decision needed; resolve live diagnostic-delivery SHA with git log after push.

## Blocker and reproduction

The scene does not pause its previous click-movement destination when a Landmark card opens. Native modal/inert DOM and keyboard capture cannot cancel that autonomous movement.

`tests/e2e/culturalGuide.e2e.ts` uses isolated Progress fixtures, the existing debug handle to approach Temple, then real pointer clicks on ground and the actual Temple model. After the original card opens, a **test-only native dialog** and capture barrier are installed, and all WASD/arrow key-up states released. No further scene input occurs. Advancing the existing fixed clock 0.8 s moves the hero by 5.3736 paper units while the modal is still open, from (-6.8181675, -8.8203663) to (-2.5078663, -5.6114910). The pending click destination is (1.0000007, -3.0000011). This is root-position movement, not idle/gait animation. Camera values are retained as diagnostics but their natural follow/drift is not used as separate proof of input penetration.

Code anchors:
- `src/papercraft/scene.js:185`: retained destination drives api.steer every step; model-hit branch around line 266 opens the card without clearing it.
- `src/cities/guangzhou/scene.js:279`: same destination→steer design; pointer hit branch around line 303 does not pause it.
- `src/papercraft/harness.js:764`: existing steering overrides keyboard direction. Key-up/blur clears only keyboard state (lines 626–629), not scripted steering/destination.
- Existing crafttravel:close-card only updates status and is not a pause contract. Guide open/close must not misuse it. Production UI cannot mutate debug APIs to hide this problem.

The passing diagnostic test **asserts the blocker exists**, not that P21-B input isolation passed. No production API or new scene event was introduced. Artifacts under ignored test-results/culturalGuide.e2e.ts-P21-B-*/: guide-input-blocker.json (numeric evidence) and guide-input-blocker.png (native diagnostic modal, not a Guide UI mock).

## Decision required before implementation

Recommend a separately approved UI-modal/scene suspension contract in owned adapters, with explicit behavior for autonomous destinations, held keyboard keys, residual motion/camera follow, construction and resume/disposal. The current task forbids edits to scene modules, runtime and harness/input protocol, so this was not implemented. Preserve the upstream harness requirement. Its precise suspension mechanism needs review; do not assume clearing keys alone freezes steering or camera state.

Alternative: explicitly revise product acceptance to permit prior movement to settle or delay Guide opening until an authoritative stopped state is available. This changes the approved interaction/acceptance conditions and cannot be chosen implicitly. React event suppression alone cannot guarantee the stated stationary-scene requirement.

## Verification executed this task

- git fetch / branch / status / HEAD / origin: baseline matched, initial worktree clean.
- npm run typecheck: exit 0.
- npm run lint: exit 0.
- Targeted `npm run test:e2e -- tests/e2e/culturalGuide.e2e.ts`: twice exit 0, 1/1 diagnostic, 10.5 and 10.8 seconds, zero retries. Real Chromium rendered the scene and the actual card pointer path succeeded; pageerror/console-error/unhandled-rejection capture reported none.
- Screenshot and numeric JSON inspected.
- git diff --check: run before diagnostic commit.
- npm ci, full Vitest, build, two full E2E suites and audits: **not run this task**, because production implementation stopped at the explicit architecture gate. Prior P21-A results are not relabelled as current verification. No feature/readability/keyboard-isolation/reduced-motion acceptance is claimed.

## Delivered scope and unchanged risks

Only the reproduction test and related context/guide/E2E/roadmap/development notes change. Existing product source, Guide data/source evidence, scene/vendor/runtime, navigation, Progress, Journal/photo/PNG/ZIP and dependencies remain untouched. Future implementation must replace/extend the diagnostic with correct stationary-Guide assertions rather than count it as a UI success.

ISSUE-017 is OPEN for this blocker. ISSUE-016/008 remain OPEN; ISSUE-009 retains its previously audited status (no new audit claimed); ISSUE-014/015 PARTIALLY MITIGATED. Production Geography BLOCKED pending P13 written evidence; third city deferred. Stop and return to ChatGPT for the P21-B input/lifecycle decision. No P21-C/D, P22 or other work started.
