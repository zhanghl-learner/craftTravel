# Current Codex task

- Task: CT-P21B2-SCENE-SUSPENSION-LEASE-001 — SceneHost & Suspension Lease Ownership
- Starting baseline: 16af95fb9a814e10295091ba8b38b604394479c9, main initially clean and fetched equal to origin/main.
- Status: COMPLETE pending ChatGPT acceptance — Host ownership/app binding implemented;311unit and consecutive40/40 browser suites (11.3/11.4m, zero retries), type/lint/build/audits/patch checks pass.

P21-B1 has been accepted by ChatGPT static engineering review, using Codex evidence (274unit/two35E2E historical, not new-task results). This task adds generation-bound frozen access/independent leases, fail-closed fault handling, synchronous app transition gate and tests. No raw control reaches React. No actual Reader/hook/visible UI or automatic acquire policy. B1 harness/adapters/helper/patch/vendor are frozen. Stop after this task; ISSUE-017 remains partially mitigated until Reader integration/acceptance.
