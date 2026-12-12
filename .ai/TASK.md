# Current Codex task

- Task ID: `CT-P19B-MODERATE-DEPENDENCY-FIX-001`
- Name: Remaining TypeScript ESLint / Minimatch Security Remediation
- Status: Completed.
- Starting baseline: `0e313bf16573bd7cb0b88d8ceac0c8f17316c25e` on `main`.

Updated `typescript-eslint` to 8.75.0 and verified the affected nested minimatch at 11.0.12. Normal clean install, full and production-only audits (both zero findings), typecheck, 190 unit tests, lint, build and two full 10/10 Playwright runs passed. ISSUE-009 is resolved for this audited dependency baseline. No product or test code changed, and no third-city task has started.
