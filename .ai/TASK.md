# Current Codex task

- Task ID: `CT-P19A-CRITICAL-DEPENDENCY-FIX-001`
- Name: Critical / High Dependency Security Remediation
- Status: Completed.
- Starting baseline: `888b50161c314dd1c50ee56809b0fd7cf81aa1a6` on `main`.

Upgraded Vite/Vitest within their approved major versions, verified mocker 4.1.12, and moved the React Vite plugin to devDependencies. Clean install, typecheck, 190 unit tests, lint, build, and two full 10/10 Playwright runs passed. Full audit has 0 Critical / 0 High / 7 Moderate; production-only audit has zero. ISSUE-009 remains open for a separately approved P19-B task; no P19-B work has started.
