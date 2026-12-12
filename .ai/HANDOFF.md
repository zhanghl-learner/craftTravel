# Latest handoff

Updated: 2026-12-12
Task: `CT-P19B-MODERATE-DEPENDENCY-FIX-001`
Starting baseline: `0e313bf16573bd7cb0b88d8ceac0c8f17316c25e` on `main`, matching `origin/main`; initial worktree clean.
Delivery state: P19-B dependency patch and verification complete on `main`. Use `git log -1` to determine the live delivery SHA; confirm `HEAD == origin/main` and a clean worktree after push.

## Delivered

- Updated the sole direct dependency `typescript-eslint` 8.48.1 → **8.75.0**, exact devDependency. Its `@typescript-eslint/*` child family resolved to 8.75.0, and the affected `@typescript-eslint/typescript-estree` → `minimatch` node moved 9.0.9 → **11.0.12** (the two GHSA advisories have a common fix floor of 11.0.8). ESLint's separate minimatch 3.1.5 remains and was outside the reported affected ranges.
- Lockfile changes match the parent update: nested `brace-expansion` 2.1.8 → 5.1.4, added `@isaacs/nonrecursive-glob-match`, nested `balanced-match` and `eslint-visitor-keys`, and removed `graphemer`. Vite 7.3.8, Vitest 4.1.12, React, TypeScript, ESLint and all other direct versions remained unchanged. No override or resolver flag was added.
- Updated `docs/DEPENDENCY_SECURITY.md`, ISSUE-009, PROGRESS, TASK and this handoff. No `src/**`, `tests/**`, ESLint/Vite/Playwright config, geography or product behavior file changed. No third-city task started.

## Security and dependency evidence

- Environment: Node v22.20.0, npm 10.9.3, npmjs registry. Published `typescript-eslint@8.75.0` declares compatibility with ESLint ^9 and TypeScript 5; its `typescript-estree@8.75.0` child declares minimatch ^11.0.1. The actual resolved 11.0.12 exceeds both GHSA-g3hv-75wg-m249 (patched 11.0.1) and GHSA-c859-jr93-m5j4 (patched 11.0.8).
- Before: full audit 0 Critical / 0 High / 7 Moderate / 0 Low, production-only audit zero. After **normal `npm ci`**, both `npm audit --json` and `npm audit --omit=dev --json` exited 0 with **zero affected package nodes at every severity**. The previous seven nodes and two GHSA IDs no longer appear. This resolves ISSUE-009 for the current audited lockfile, not for all future releases or deployment environments.
- Normal `npm ci` passed without `legacy-peer-deps`; `npm ls --depth=0`, targeted tree commands and `npm ls --all --json` passed with no `invalid`, `missing` or `extraneous` problems. `eslint --print-config src/app/App.tsx` showed TypeScript no-unused-vars, React Hooks and React Refresh rules active under the unchanged Flat Config.

## Regression results

- `npm run typecheck`: passed.
- `npm run test`: 190/190 Vitest tests passed across 28 files.
- `npm run lint`: passed.
- `npm run build`: passed, 82 modules. Beijing 21.27 kB / 8.96 kB gzip; Guangzhou 13.63 kB / 6.22 kB gzip; World Map/Journey remain separate chunks. Existing shared harness >500 kB warning remains at 870.44 kB / 241.68 kB gzip.
- `npm run test:e2e` run 1: 10/10 passed in 4.3 minutes, zero retries. Run 2: 10/10 passed in 4.4 minutes, zero retries. Strict port 4184 had no listener afterward. The suite exercised genuine landmark pointer clicks, both Beijing discovery orders, Progress reload, Guangzhou/Desk navigation, Back/Forward and canvas lifecycle. Second-run Beijing and Guangzhou diagnostic frames were inspected and show rendered WebGL scenes.
- `git diff --check` passed. Pre-commit status showed only the seven allowed files: `package.json`, `package-lock.json`, `docs/DEPENDENCY_SECURITY.md` and the four `.ai/` context files. Manifest diff changes only `typescript-eslint`; lockfile diff tracks its transitive dependency family.

## Remaining limits and project gates

- ISSUE-009 is **RESOLVED for the audited dependency baseline**. Zero npm findings is not proof of absolute safety; repeat audit when dependencies or advisory data change. No external deployment environment was inspected.
- ISSUE-014 remains PARTIALLY MITIGATED. Production Geography remains **BLOCKED pending P13 official written evidence**. Return to ChatGPT for P19-B acceptance before any new product phase.
