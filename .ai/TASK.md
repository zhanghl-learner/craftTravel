# Current Codex task

- Task: `CT-P22A-R2B-R1-SCENE-ART-DIRECTION-001`
- Starting baseline: `925744ff50ed29fd3a6f36c235814f58f228c052` on
  `codex/p22a-sandbox-prototype`; stable main unchanged.
- Status: **Gate 4a COMPLETE; REWORK_REQUIRED pending independent visual review; Gate 4b not run**.

## Completed

- Gate 0 real baseline diagnosis against the hash-verified formal reference.
- Gate 1 single-orthographic-camera pitch A/B; delivered default/reset 4° yaw /27° pitch/36 view.
- Gate 2 isolated art rework: valley/mountain depth, 68-tree crown groups, calmer water, curved
  two-level falls with spray/rings, eleven collidable grass-capped rock shelves, ground blooms,
  lilies, warmer paving and stronger readable shadows.
- Gate 3 four real contact sheets plus original browser PNGs, manifest and software performance
  in ignored `frames/p22a-r2b-r1-review/`.
- Gate 4a: final targeted browser spec 5/5 in 3.0m, zero retries; unit 383/383; type/lint/build,
  npm ci, Papercraft patch verification, dual zero-finding audits and per-file production build
  comparison all pass. Final production output stays 18 files/1,293,137 bytes.

## Review state

Codex self-score is **78/100**, below the suggested 85. The visual result is notably clearer
and more cohesive but still has simplified hills, pale geometric mountains, pillarlike rock
shelves, somewhat uniform crowns/bare twig remnants and subtle water highlights. Do not mark
accepted or complete. Inspect `contact-overview.png`, `contact-camera-ab.png`,
`contact-landscape-detail.png`, `contact-exploration.png` and the clean 1600×900 original via
`docs/SANDBOX_SCENE_ART_DIRECTION_REVIEW.md`.

## Not run / not authorized

Gate 4b's two full E2E cycles wait for independent art acceptance. R2c, P22-B Runtime/Lease,
formal content/hotspot migration and product replacement remain unstarted. ISSUE-021 stays
OPEN; ISSUE-022 records the visual residuals. No main merge.
