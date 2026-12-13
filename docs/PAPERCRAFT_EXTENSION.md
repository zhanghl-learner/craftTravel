# Controlled Papercraft lifecycle extension

Task: CT-P21B1-PAPERCRAFT-LIFECYCLE-001. Review date: 2026-12-13 Asia/Shanghai. Local documentation identifier: **0.7.0+crafttravel.1**; upstream metadata and dependency versions are unchanged. This task explicitly approves one minimal local harness lifecycle extension and the corresponding AGENTS protection-clause revision. It does not approve vendor changes or future arbitrary forks.

## Verified source and permission (Gate 0)

Repository: https://github.com/xikhar/papercraft ; exact commit `30e9aaff8aa244e2237f3ea8921952dcd2e8cda8`. Actual original path: `skills/papercraft/assets/templates/popup-3d/harness.js`, blob `fa353d43b5537cbb293e08bbb36a10c4ac9d064b`, 87,227 bytes. Upstream SKILL.md metadata at that commit declares version 0.7.0 and MIT. This file was read as provenance, not adopted as a new implementation scope.

The original file was actually fetched through the GitHub connector at the exact ref with base64 encoding, then independently through a normal HTTPS Git clone and `git show`. Both match the local starting file byte-for-byte. Direct raw curl initially failed with connection reset (exit 35); no TLS verification was disabled. The Git clone subsequently completed successfully. No mirror or default-branch file was substituted. The exact [harness source](https://github.com/xikhar/papercraft/blob/30e9aaff8aa244e2237f3ea8921952dcd2e8cda8/skills/papercraft/assets/templates/popup-3d/harness.js) and [LICENSE](https://github.com/xikhar/papercraft/blob/30e9aaff8aa244e2237f3ea8921952dcd2e8cda8/LICENSE) remain canonical locators.

- Original and starting-local SHA-256: `bc5973f8907c0cba2e685a24929ca5306b66a2188530eb1a8a1d6e2988c0cfdd`.
- Original local blob is retained in task baseline `dce97f9334e2433534203e4d0db7b984f45b52d0:src/papercraft/harness.js`; no second executable baseline was added.
- Verified LICENSE blob: `a0b2f2f7eb52d4d2a2986421fc64eca54a433b01`; SHA-256 `af6de1c2f8b64543f158327a80eb008c195825b4400331296b51e1f9f686506c`.
- Copyright is **Copyright (c) 2026 Shikhar**. Complete license bytes are preserved in `patches/papercraft/LICENSE`. MIT explicitly permits modification and redistribution, subject to retaining copyright/permission notice and its warranty terms. THIRD_PARTY_NOTICES distinguishes original lib from modified harness.
- All six local `src/vendor/papercraft/lib/` file Git blob hashes match the independently retrieved exact upstream recursive tree. Their SHA-256 and upstream paths are recorded in `patches/papercraft/provenance.json`. No vendor changes or example-scene imports.

## Independent patch and offline reproduction

`patches/papercraft/0001-interaction-lifecycle.patch` is a zero-context unified diff relative only to the verified original harness. `provenance.json` records original, delivered and patch SHA-256, source ref/path/blob, date and all vendor hashes. Zero context avoids storing whitespace-only patch context; exact original hash checks protect its application.

```bash
node patches/papercraft/verify.mjs
```

The script reads the confirmed original blob from repository Git history, checks all manifest hashes and license bytes, writes only a fresh OS temporary directory, applies the patch using `git apply --unidiff-zero`, compares reconstructed bytes with delivered harness, reverses it and compares original bytes again. Temporary files are removed in finally. It never downloads, checks out, resets, overwrites workspace files or executes a second harness. A shallow checkout must contain the recorded baseline commit. Vitest runs this same script, not a copied patch algorithm. The observed forward/reverse checks both returned identical and all six vendor hashes passed.

## Supported runtime interface (Gate 1)

`H.start()` now returns one frozen, per-H controller, with readonly `state: 'ACTIVE' | 'SUSPENDED' | 'DISPOSED'`, `suspend(): boolean`, `resume(): boolean`, `isSuspended(): boolean`, and idempotent `dispose(): void`. Repeated start returns the same handle without listeners/loops being re-registered, even after disposal; a disposed handle cannot restart. Before start there is no controller. Existing callers that ignore the formerly empty return remain compatible. This is single-instance two-state interaction ownership, not a lease counter or another SceneHost.

Suspend synchronously sets SUSPENDED before further processing. It clears steering, velocity, keys, drag, yaw rate and lean velocity without changing hero root, current heading/pose, target/view/camera, construction or time. Pending view yaw/pitch become current view references. Camera follow spring velocity, zone direction/previous hero and walk accumulation are cleared; goal references become current target. Follow stays at that reference until fresh movement, then initializes the existing zone logic normally. Camera framing is not reset to HERO0/TARGET0. Assist spring velocity is cleared and its goals become its current offsets; occlusion caches/timers are refreshed. Current focus blend/looking state is retained so unrelated focus choreography is not snapped. Normal gait/lean convergence, environmental wind and camera micro-drift resume with normal simulation time; all original coefficients and geometry remain unchanged.

The existing renderer callback simply returns while suspended/disposed. It advances no step/render/cues/hinges/stepHooks/walk/controller/sound events. Resume sets the baseline to null: the **first actual renderer RAF timestamp** becomes last, giving dt=0 in the same time domain. Later frames retain the original 50-ms cap. It does not switch the original debug auto flag. Debug step refuses advancement while suspended/disposed and returns unchanged time; debug resume refuses there. The compatibility test separately enters original auto=false capture mode and proves a lifecycle suspend/resume leaves it auto=false. Debug operations never implement production suspension/resume.

Resize is deferred while suspended, preserving the last rendered buffer/camera. Resume applies one latest resize before the next normal render; projection/layout may then adapt to the new viewport without advancing simulation. Dispose drops pending resize, clears input intent and stops the existing loop. Owner scope still removes listeners, disposes renderer and removes canvas/debug references. No extra physics loop, context or prototype/global RAF patch exists. The test-only renderer observer measures callbacks, raw timestamps and onStep dt without replacing physics.

## Input behavior

Canvas pointerdown and window pointermove/up refuse scene controls while suspended/disposed. Drag is cleared at suspend, pointercancel and genuine blur/hidden events. Movement keydown starts intent only for ACTIVE, nonrepeat, unmodified physical presses; keyup remains available to clear state. Held keys are cleared at suspend, so repeats before physical release cannot reinsert them; keys pressed during suspension are ignored and their subsequent repeats remain ignored. A fresh nonrepeat keydown after physical release is accepted, including recovery when a keyup was lost in another window. No synthetic keyup/blur, global capture barrier, stopImmediatePropagation or blanket preventDefault is used. Tab/Enter/Escape and UI scrolling are not swallowed by suspension. Harness has no wheel-specific scene listener; wheel does not advance simulation. Touch maps through guarded pointer entry; trusted CDP touch-cancel is exercised in city fixtures. Owned pointerStart is cleared at suspend/cancel/blur/hidden as well.

No new sound playback is generated while suspended. Already-triggered short sounds may finish; this is not a full audio-context pause system.

## Owned city capability (Gate 2)

`MountedScene.interaction?: CityInteractionLifecycle` exposes the readonly state and synchronous boolean suspend/resume/isSuspended methods for city-local adapters. Beijing/GZ call the same `createCityInteractionLifecycle` helper around the actual H.start return. Unsupported/uninitialized/disposed controls are rejected with undefined capability. On a valid first suspend the underlying controller freezes first, then the owned adapter clears destination, blockedFor and pointerStart synchronously. Repeated suspend is idempotent; one resume returns ACTIVE (no nested ownership semantics). Refused underlying suspend does not clear owned intent or report success. Unexpected cancellation/resume exceptions fail closed by disposing that underlying controller and returning false; a future owner can exit through normal scene.dispose/navigation, not retry-resume an uncertain route. Both scene instance dispose methods dispose this capability first, then perform original scope/renderer/DOM cleanup. Old controls cannot affect a new instance.

No React UI, Host lease ownership, transition state, navigation protocol or new production event/global API was added. Existing ordinary Landmark cards remain nonmodal and do not automatically suspend. Synthetic World Map/Journey ignore H.start's extra return and expose no production capability; normal baseline debug navigation/journey tests remain required. Next task must wrap this optional city capability in proper SceneHost/owner leases and integrate future reader UI only after successful suspension; boolean false/undefined cannot open a supposedly stationary reader.

## Verification status

See .ai/HANDOFF.md for final executed commands, full-suite results, initial failures if any, build sizes, screenshots and limitations. B0 diagnostics and their 0.916560–1.348164 failed-resume evidence remain historical under docs/SCENE_SUSPENSION.md and tests/diagnostics; new tests assert correct behavior rather than treating that blocker as success. This extension is pending ChatGPT acceptance and does not complete P21-B reader integration or fully resolve ISSUE-017.

Final observed gates: source/permission verified; offline forward/reverse/six-vendor checks pass;274unit/37files, types/lint/build and both zero-finding audits pass; two full35/35 real-Chromium suites pass (8.1/8.3m, zero retries). Exact numeric matrix is in SCENE_SUSPENSION.md. Initial readiness-test failure and interrupted refinement are fully recorded in HANDOFF. Genuine blur/visibility could not be induced headless and is not claimed tested; short prior audio may finish. No reader or Host lease integration is shipped; status COMPLETE pending ChatGPT acceptance.
