# Latest handoff

Updated: 2026-12-12
Task: `CT-P19A-CRITICAL-DEPENDENCY-FIX-001`
Starting baseline: `888b50161c314dd1c50ee56809b0fd7cf81aa1a6` on `main`, matching `origin/main`; initial worktree clean.
Delivery state: P19-A dependency patch and verification complete on `main`. Use `git log -1` for the live delivery SHA; verify `HEAD == origin/main` and a clean worktree after push.

## Delivered

- `package.json` and lockfile pin `vite@7.3.8` (from 7.2.7) and `vitest@4.1.12` (from 4.0.15); transitive `@vitest/mocker@4.1.12` (from 4.0.15) resolves through Vitest. Unchanged `@vitejs/plugin-react@5.1.1` moved from dependencies to devDependencies after confirming use only in `vite.config.ts`; no repository build instruction uses `npm ci --omit=dev` before building. Future deployment builds must install dev dependencies; external deployment was not inspected.
- Lockfile also updates Vitest's matching `@vitest/*` modules, Vite's `esbuild` platform family 0.25.12 → 0.28.2, `es-module-lexer` 1.7.0 → 2.3.2 and `std-env` 3.10.0 → 4.3.0. Old optional `lightningcss` platform entries and `detect-libc` disappear. The plugin move marks its shared tooling chain as dev. No unrelated direct dependency version changed.
- Updated `docs/DEPENDENCY_SECURITY.md`, ISSUE-009, PROGRESS, TASK and this handoff. No `src/**`, `tests/**`, Vite config or Playwright config changed. P19-B has not started.

## Resolver and clean-install evidence

- Environment: Node v22.20.0, npm 10.9.3, npmjs registry. `npm view` confirmed exact candidate versions and peer ranges: the plugin accepts Vite ^7; Vitest 4.1.12 accepts Vite ^7.
- A combined install and a plain Vitest-only install failed inside npm 10.9.3 Arborist with `Cannot read properties of null (reading 'edgesOut')`; neither failed attempt modified the worktree. Vite and the plugin installed separately. A one-time `--legacy-peer-deps` resolved the exact Vitest version; there is no project override or resolver flag in the manifest. A subsequent **plain `npm ci` without that flag** succeeded, followed by successful `npm ls --depth=0`, `npm ls vite vitest @vitest/mocker`, and `npm explain @vitest/mocker`; no invalid/missing/extraneous packages were reported.

## Security and regression results

- Before: full audit 1 Critical / 1 High / 8 Moderate, 10 affected nodes; production-only audit 1 High Vite node.
- After clean install: full `npm audit --json` returns 0 Critical / 0 High / 7 Moderate (exit 1 for remaining Moderate findings); production-only audit returns **zero findings** (exit 0). The remaining seven nodes inherit two minimatch advisories through `typescript-eslint@8.48.1` → `@typescript-eslint/typescript-estree` → `minimatch@9.0.9`: GHSA-g3hv-75wg-m249 and GHSA-c859-jr93-m5j4. Vite/Vitest/mocker advisories from P18 no longer appear. `npm ls --omit=dev vite @vitejs/plugin-react` is empty (exit 1 for no selected packages).
- `npm run typecheck`: passed. `npm run test`: 190/190 across 28 files. `npm run lint`: passed. `npm run build`: passed, 82 modules; shared harness 870.44 kB / 241.68 kB gzip retains the existing >500 kB warning. Beijing 21.27 kB / 8.96 kB gzip; Guangzhou 13.63 kB / 6.22 kB gzip; World Map and Regional Journey remain separate chunks.
- `npm run test:e2e` run 1: 10/10 passed in 4.3 minutes, zero retries. Run 2: 10/10 passed in 4.4 minutes, zero retries. The strict-port 4184 test server started both times and had no listener after completion. Beijing initial, Guangzhou initial and revealed Summer screenshots from the second run were inspected; they show populated WebGL scenes. The suite covered URL/history, Desk, canvas ownership, genuine pointer hits and Progress reload. The first unprivileged attempt failed to bind localhost with sandbox `EPERM`; the two successful runs used permitted local execution without changing config.
- `git diff --check` and final scope/Git checks are required before commit. No product behavior was intentionally changed.

## Remaining work and project gates

- ISSUE-009 remains open for a separately approved P19-B targeted typescript-eslint/minimatch remediation. The remaining seven Moderate nodes are not waived or marked resolved. No P19-B upgrade was performed.
- ISSUE-014 remains PARTIALLY MITIGATED. Production Geography remains **BLOCKED pending P13 official written evidence**. No next development task has started.
