# Dependency Security Audit

## 1. Audit metadata

- Date: 2026-12-12 (Asia/Shanghai); baseline commit: `4c59ef6fd949424dd38a66b88d6496eec3d21af4` on `main`.
- Environment: Node `v22.20.0`, npm `10.9.3`, registry `https://registry.npmjs.org/`; `npm ls --depth=0` exited 0 with the installed direct versions matching the lockfile.
- Read-only commands: `npm audit --json`, `npm audit --omit=dev --json`, `npm ls` and `npm explain` for affected packages, `npm view` for proposed versions, and an import/configuration check. Both audit commands exited 1 **because they returned vulnerability records**; both produced valid JSON with `metadata` and no `error` field. There was no observed registry, lockfile or dependency-tree failure.
- Raw audit JSON was kept only in `/private/tmp/crafttravel-p18-audit-{all,prod}.json` for analysis, not committed. Findings below preserve the advisory URLs and version ranges without copying the raw response. No dependency was upgraded, installed, removed or patched in P18.

## 2. Summary and scope

| Audit view | Affected package nodes | Critical | High | Moderate | Low |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full lockfile | 10 | 1 | 1 | 8 | 0 |
| `--omit=dev` | 1 | 0 | 1 | 0 | 0 |

These counts are **packages classified by their highest advisory severity**, not a count of exploits or independent advisories. The full result contains 15 distinct GHSA IDs; one mocker advisory is attributed to both `@vitest/mocker` and its parent `vitest`. Three separate High advisories appear under the single High `vite` package node. The 2026-12-07 development-log phrase “10 transitive findings” is no longer an accurate description: `vite`, `vitest` and `typescript-eslint` are direct dependencies.

`npm audit --omit=dev` still includes `vite@7.2.7`. The root lists `@vitejs/plugin-react@5.1.1` under **dependencies**, and that plugin has a Vite peer dependency; `npm ls --omit=dev vite @vitejs/plugin-react` shows the chain. Vite itself is also a direct **devDependency**. npm therefore marks the installed Vite node as non-dev. This is an **installation-tree classification**, not evidence that Vite executes in the shipped browser app: `src/**` has no import of Vite, Vitest or the React Vite plugin, while `vite.config.ts` imports the plugin and Vite as build/development tooling. The audit did not analyze the contents of a deployed artifact or any hosting configuration.

## 3. Affected packages and dependency paths

“Safe target” means the candidate offered by the live npm audit or a published version confirmed with `npm view`; it is **not installed or regression-tested yet**. The installed versions come from `package-lock.json` and `npm ls`.

| Package / installed | npm severity | Direct chain and scope | Fix available / safe target | Breaking and exposure assessment | Action |
| --- | --- | --- | --- | --- | --- |
| `vitest@4.0.15` | Critical | Root devDependency → `vitest`; dev/test only | Yes; `vitest@4.1.12` (same major) | Critical UI/API advisory requires the UI/server exposure conditions described below; current `npm run test` uses CLI `vitest run` on macOS. Vitest upgrade may alter test/mocker behavior. | P19-A upgrade |
| `vite@7.2.7` | High | Root devDependency → `vite`; also root `@vitejs/plugin-react` dependency → Vite peer, so npm includes it in `--omit=dev` | Yes; `vite@7.3.8` (same major) | Dev/preview/build Node tooling; not shown to enter browser runtime. Development server is bound to `127.0.0.1`, which reduces remote reach but does not remove local-origin or exposed-proxy risk. | P19-A upgrade; classify plugin correctly |
| `@vitest/mocker@4.0.15` | Moderate | Root `vitest` → mocker; dev/test transitive | Yes; `@vitest/mocker@4.1.12` via `vitest@4.1.12` | Browser mocker/WebSocket paths are conditional; Vite config has only the React plugin, and this app's Playwright runner does not install Vitest browser mode. | P19-A with Vitest |
| `typescript-eslint@8.48.1` | Moderate | Root devDependency → `typescript-eslint`; dev lint direct | Yes; `8.75.0` (same major) | Parent advisory status is inherited from affected children; ESLint API/config compatibility needs validation. | P19-B upgrade |
| `@typescript-eslint/eslint-plugin@8.48.1` | Moderate | Root `typescript-eslint` → eslint-plugin; dev transitive | Yes; `8.75.0` via parent | Inherited child findings; lint rules may change. | P19-B |
| `@typescript-eslint/parser@8.48.1` | Moderate | Root `typescript-eslint` → parser; dev transitive | Yes; `8.75.0` via parent | Inherits `typescript-estree`/minimatch findings; parser behavior may change. | P19-B |
| `@typescript-eslint/type-utils@8.48.1` | Moderate | Root `typescript-eslint` → eslint-plugin → type-utils; dev transitive | Yes; `8.75.0` via parent | Inherits estree/utils findings. | P19-B |
| `@typescript-eslint/typescript-estree@8.48.1` | Moderate | Root `typescript-eslint` → typescript-estree (also through parser/utils); dev transitive | Yes; `8.75.0` via parent | Pulls vulnerable `minimatch@9.0.9`; target parent declares `minimatch ^11.0.1`, a transitive **major** jump. | P19-B |
| `@typescript-eslint/utils@8.48.1` | Moderate | Root `typescript-eslint` → utils (also via plugin/type-utils); dev transitive | Yes; `8.75.0` via parent | Inherited estree finding. | P19-B |
| `minimatch@9.0.9` | Moderate | Root `typescript-eslint` → typescript-estree → minimatch; dev transitive | Yes through parent; require resolved `minimatch >=11.0.8` | Two separate advisories; `minimatch@3.1.5` elsewhere in ESLint's tree is **not** the affected lockfile node. The project has no direct `minimatch.escape()` call; downstream reachability needs validation. | P19-B, verify lock resolution |

The target `@typescript-eslint/*@8.75.0`, `@vitest/mocker@4.1.12`, and `minimatch@11.0.8` versions were confirmed published with `npm view`. `@typescript-eslint/typescript-estree@8.75.0` declares `minimatch ^11.0.1`; that range alone is insufficient because `11.0.1` is still affected by the second minimatch advisory. Require the **resolved lockfile version** to be at least `11.0.8` and rerun audit. `vitest@4.1.12` accepts Vite `^7`, `@vitejs/plugin-react@5.1.1` accepts Vite `^7`, and `typescript-eslint@8.75.0` accepts ESLint `^9`; compatibility is range-supported but not yet test-proven.

## 4. Advisory inventory and exposure

The affected ranges below are from the current npm audit JSON. Each link opens the published GHSA. `vite@7.2.7` is affected by every listed Vite row; the **common target is `7.3.8`** per npm audit. For the Vite launch-editor rows, the GHSA may list `launch-editor` as the underlying package while npm attributes the vulnerable integration to `vite`.

| Package | Advisory / npm severity | Vulnerable range reported by npm | Relevant path or condition |
| --- | --- | --- | --- |
| `vitest` | [GHSA-5xrq-8626-4rwp](https://github.com/advisories/GHSA-5xrq-8626-4rwp) / Critical | `>=4.0.0 <4.1.0` | Vitest UI/API arbitrary file access/execution; advisory says affected when UI/API exposed to network or UI/Browser Mode runs on Windows. Current macOS `vitest run` does neither; this is conditional exposure, not a harmless package. |
| `vitest`, `@vitest/mocker` | [GHSA-82fw-gwwq-j7x9](https://github.com/advisories/GHSA-82fw-gwwq-j7x9) / Moderate | `>=2.1.0 <4.1.11` | Browser redirect mock path traversal/file read when relevant mocker server path is reachable. Audit attributes it to both nodes; one distinct advisory. |
| `@vitest/mocker` | [GHSA-qxg6-89mg-rqv8](https://github.com/advisories/GHSA-qxg6-89mg-rqv8) / Moderate | `>=2.1.0-beta.7 <4.1.12` | Unauthenticated manual mock WebSocket registration can inject browser code when the mocker interceptor is active and reachable. |
| `minimatch` | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) / Moderate | `>=7.0.0 <11.0.1` | Crafted glob amplification can exhaust CPU/memory when the documented optimization path is used. |
| `minimatch` | [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) / Moderate | `>=7.4.0 <=11.0.7` | `escape()` may fail to keep untrusted text literal. Both minimatch findings require `11.0.8` as their common candidate. |
| `vite` | [GHSA-4w7w-66w2-5vf9](https://github.com/advisories/GHSA-4w7w-66w2-5vf9) / Moderate | `>=7.0.0 <=7.3.1` | Optimized dependency `.map` path traversal on a reachable dev server. |
| `vite` | [GHSA-v2wj-q39q-566r](https://github.com/advisories/GHSA-v2wj-q39q-566r) / High | `>=7.1.0 <=7.3.1` | Dev-server `server.fs.deny` bypass with query parameters; requires a matching denied file in an allowed directory and reachable server. |
| `vite` | [GHSA-p9ff-h696-f583](https://github.com/advisories/GHSA-p9ff-h696-f583) / High | `>=7.0.0 <=7.3.1` | Dev-server WebSocket `fetchModule` can bypass file allowlist; requires a reachable WebSocket. Current Vite WebSocket is not disabled. |
| `vite` | [GHSA-v6wh-96g9-6wx3](https://github.com/advisories/GHSA-v6wh-96g9-6wx3) / Moderate | `>=7.0.0 <=7.3.4` | launch-editor UNC/NTLMv2 path issue on Windows; current audit host is macOS. |
| `vite` | [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv) / Moderate | `>=7.0.0 <=7.3.6` | launch-editor Windows command escaping issue; requires vulnerable editor action. |
| `vite` | [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw) / Moderate | `>=7.0.0 <=7.3.6` | Editor CLI flag interpretation, conditional on attacker-controlled path and editor choice. |
| `vite` | [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm) / High | `>=7.0.0 <=7.3.6` | Windows launch-editor existence-check bypass; not applicable on this macOS host but relevant for future Windows development. |
| `vite` | [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw) / Low | `>=7.0.0 <=7.3.6` | Requires custom middleware/unchanged request URL passed to `transformIndexHtml`, inline module script and sensitive origin state. The current default SPA Vite config does not set this mode. |
| `vite` | [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22) / Moderate | `>=7.0.0 <=7.3.6` | Non-Windows `server.fs.allow` path match; also needs a project import whose root-relative URL matches a readable absolute host path. Such a match was not established here. |
| `vite` | [GHSA-fx2h-pf6j-xcff](https://github.com/advisories/GHSA-fx2h-pf6j-xcff) / Moderate | `>=7.0.0 <=7.3.4` | Windows alternate-path `server.fs.deny` bypass; not applicable on this macOS host. |

The `typescript-eslint`, parser, plugin, type-utils, estree and utils rows in the package table inherit the two minimatch advisories through their dependency chain; npm did not list a separate direct GHSA object for each wrapper. Avoid adding those six package nodes to the distinct-advisory count.

## 5. Remediation matrix and proposed P19 tasks

| Priority | Proposed change in a **new** task | Why / compatibility risk | Required validation |
| --- | --- | --- | --- |
| P19-A, first | Pin `vite` to at least `7.3.8` and `vitest` to at least `4.1.12` within their current major lines; resolve `@vitest/mocker >=4.1.12`. Update `package.json` and lockfile together. | Covers the Critical Vitest and High Vite package groups, including the conditional Windows editor issues, without a declared major version change. Vite dev-server, React plugin, Vitest and Playwright test-server behavior may still change. | `npm ci`, both audits, `npm run typecheck`, `npm run test`, `npm run lint`, `npm run build`, full `npm run test:e2e`; inspect server port/strictPort and screenshots. |
| P19-A classification cleanup | Move `@vitejs/plugin-react` from `dependencies` to `devDependencies` after verifying the build/deploy workflow; keep Vite upgrade even if production-only audit falls to zero. | The plugin runs in `vite.config.ts`, not browser source. This corrects the npm production-tree signal but does **not** remedy Vite's dev-server vulnerability. Confirm no deployment does `npm ci --omit=dev` before a build. | Rerun `npm ls --omit=dev`, production-only audit, build and E2E; document resulting tree. |
| P19-B, second | Pin `typescript-eslint` to at least `8.75.0`; require all `@typescript-eslint/*` children to resolve to fixed versions and its nested `minimatch` to resolve to **>=11.0.8**. Do not use an unverified blanket override. | Direct parent stays within major 8, but nested minimatch jumps from 9 to 11. Lint parsing/rule and glob behavior require review. | `npm ci`, both audits, typecheck, unit, lint, build and full Playwright E2E; inspect lockfile and any lint diagnostics. |

Do not run `npm audit fix --force` or blindly silence findings. If P19-A's or P19-B's dependency resolution requires a major direct-dependency upgrade, a source edit, changes to the browser test setup, or a failed compatibility gate, stop that remediation task and return for architecture review. Roll back a failed isolated upgrade by reverting its commit and running `npm ci` from the known-good lockfile; never force-push or mix partially upgraded trees with unrelated features. There is no evidence-based reason to defer the High/Critical dependency updates indefinitely; short-term exposure reduction is to keep Vite/Vitest listeners limited to trusted local work and avoid publishing the dev/test UI while the fix is pending. This reduces reach but is **not a verified fix**.

## 6. Uncertainties and residual risk

- No exploit PoC was run. This audit does not prove active exploitation or absolute non-reachability. A custom host/proxy/CI deployment could change Vite or Vitest exposure; no such external environment was inspected.
- `--omit=dev` is a dependency-tree filter, not a browser-bundle analyzer. It reports Vite because of manifest classification, while actual live product hosting and final browser bundle composition require their own deployment review.
- Safe versions are published and compatible by declared ranges; they were not installed or tested here. Recheck advisory state and registry metadata at P19 execution time. The two minimatch advisories' common safe candidate is `11.0.8`; merely satisfying the parent's `^11.0.1` declaration does not guarantee it.
- ISSUE-014 visual quality and the production geography gate are independent of this dependency audit. Production Geography remains **BLOCKED pending P13 official written evidence**.

## 7. P19-A remediation executed (2026-12-12)

Task `CT-P19A-CRITICAL-DEPENDENCY-FIX-001` started from commit `888b50161c314dd1c50ee56809b0fd7cf81aa1a6`. The tables above preserve the **P18 pre-remediation snapshot**; the current lockfile state is below. The registry and live npm audit again offered Vite 7.3.8 and Vitest 4.1.12 as same-major fixes. Published package metadata confirmed the versions, and the existing React plugin 5.1.1 accepts Vite `^7`; Vitest 4.1.12 also accepts Vite `^7`. The linked GHSA records in Section 4 remain the advisory evidence.

| Package | Before | Resolved after | Change |
| --- | --- | --- | --- |
| `vite` | 7.2.7 | **7.3.8** | Direct dev dependency; fixes the Vite High/Moderate group reported by npm. |
| `vitest` | 4.0.15 | **4.1.12** | Direct dev dependency; fixes the Vitest Critical/Moderate group reported by npm. |
| `@vitest/mocker` | 4.0.15 | **4.1.12** | Transitive via Vitest; no new direct dependency. |
| `@vitejs/plugin-react` | 5.1.1, `dependencies` | **5.1.1**, `devDependencies` | Classification only. The plugin is imported by `vite.config.ts`; no `src/**` import or repository build instruction using `npm ci --omit=dev` was found. Future deployment builds must install dev dependencies. |

The first combined `npm install` hit an npm 10.9.3 Arborist `edgesOut` null error before changing the worktree. Separate Vite and plugin transactions succeeded; the plain Vitest transaction hit the same npm resolver error. A **one-time** `--legacy-peer-deps` flag allowed the exact Vitest 4.1.12 install; the subsequent `npm ci` **without that flag** succeeded, and `npm ls --depth=0`, `npm ls vite vitest @vitest/mocker`, and `npm explain @vitest/mocker` showed valid installed dependencies. No override was added to the project. The lockfile records Vitest's coordinated `@vitest/*` patches, Vite's `esbuild` 0.25.12 → 0.28.2 platform family, `es-module-lexer` 1.7.0 → 2.3.2 and `std-env` 3.10.0 → 4.3.0. It drops old optional `lightningcss` platform entries and `detect-libc`; moving the plugin marks its shared build-tool chain as dev. No unrelated direct dependency version changed.

| Audit after clean install | Affected nodes | Critical | High | Moderate | Low | Remaining advisory IDs |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Full `npm audit --json` | 7 | **0** | **0** | 7 | 0 | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) |
| `npm audit --omit=dev --json` | 0 | **0** | **0** | 0 | 0 | None reported |

The full audit still exits 1 for the seven Moderate package nodes in the `typescript-eslint@8.48.1` → `@typescript-eslint/typescript-estree` → `minimatch@9.0.9` chain. The production-only audit exits 0. `npm ls --omit=dev vite @vitejs/plugin-react` shows an empty filtered tree (exit 1 for no matching packages). This is an npm dependency-tree result, not a claim that all deployment or runtime security has been reviewed. The Vitest/Vite/mocker advisories from the P18 audit no longer appear in the live audit. P19-B remains the targeted task for the two minimatch advisories and their seven affected package nodes; it has **not** started.

Verification after `npm ci`: `npm run typecheck` passed; `npm run test` passed **190/190** across 28 files; `npm run lint` passed; `npm run build` passed with 82 modules and the existing shared harness chunk-size warning (870.44 kB / 241.68 kB gzip). Playwright ran twice on strict port 4184 with zero retries: **10/10 in 4.3 minutes**, then **10/10 in 4.4 minutes**. The suite covered city canvas lifecycle, navigation/history, landmark pointer clicks and Progress restore. Port 4184 had no listener after the runs; Beijing, Guangzhou and revealed Summer diagnostic screenshots showed rendered WebGL scenes. The initial unprivileged E2E invocation could not bind localhost (`EPERM`); the two successful runs used the permitted local execution environment without changing Playwright configuration. No product source, test or Vite/Playwright configuration changed.

## 8. P19-B remediation executed (2026-12-12)

Task `CT-P19B-MODERATE-DEPENDENCY-FIX-001` started from commit `0e313bf16573bd7cb0b88d8ceac0c8f17316c25e`. The earlier sections retain the P18/P19-A historical snapshots. Before this update, a fresh full audit reproduced **7 Moderate package nodes** and a production-only audit reported zero. The two remaining advisories were [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) (patched at minimatch 11.0.1) and [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4) (patched at 11.0.8); the latter sets their common safe minimum. Published `typescript-eslint@8.75.0` supports the current ESLint 9 and TypeScript 5 ranges, and its `@typescript-eslint/typescript-estree@8.75.0` child declares `minimatch ^11.0.1`.

| Dependency | Before | Resolved after |
| --- | --- | --- |
| Direct `typescript-eslint` | 8.48.1 | **8.75.0**, exact devDependency |
| `@typescript-eslint/*` children | 8.48.1 | **8.75.0** for plugin, parser, type-utils, typescript-estree, utils and their matching support modules |
| Risk-chain `typescript-estree` → `minimatch` | 9.0.9 | **11.0.12**, above the common 11.0.8 fix floor |
| ESLint's separate `minimatch` | 3.1.5 | 3.1.5; outside both reported affected ranges |
| Vite / Vitest | 7.3.8 / 4.1.12 | Unchanged |

The one approved direct-dependency update succeeded without resolver flags or overrides. Lockfile changes consist of the matching `@typescript-eslint/*` family, the nested minimatch 11.0.12 and its `brace-expansion` 5.1.4, new transitive `@isaacs/nonrecursive-glob-match`, `balanced-match` and `eslint-visitor-keys` nodes, and removal of `graphemer`. No other direct dependency version changed. A normal `npm ci` succeeded; `npm ls --depth=0`, the targeted dependency trees and `npm ls --all --json` reported no invalid, missing or extraneous dependency. The flat ESLint config file was unchanged; `eslint --print-config src/app/App.tsx` still showed `@typescript-eslint/no-unused-vars`, React Hooks and React Refresh rules active, and `npm run lint` passed.

| Audit after clean install | Critical | High | Moderate | Low | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Full `npm audit --json` | **0** | **0** | **0** | **0** | **0** |
| `npm audit --omit=dev --json` | **0** | **0** | **0** | **0** | **0** |

Both audit commands exited 0 with valid JSON and no affected package nodes. The seven Moderate nodes and their two GHSA IDs no longer appear in the audited lockfile. This resolves ISSUE-009 **for this audited dependency baseline**; it does not prove future releases, hosting environments or all runtime behavior are free of security risk. Re-audit when the lockfile changes or new advisories are published.

After clean install, typecheck, 190/190 Vitest cases across 28 files, lint and production build passed. Build transformed 82 modules and retained the existing shared harness >500 kB warning (870.44 kB / 241.68 kB gzip); the city and debug-scene chunks remained present. Two consecutive Playwright runs passed **10/10 in 4.3 minutes** and **10/10 in 4.4 minutes**, both with zero retries. They covered Beijing discovery and real pointer hits, Guangzhou and Travel Desk navigation, History, Progress reload and canvas lifecycle. Strict test port 4184 had no listener afterward, and the second-run Beijing/Guangzhou diagnostic frames showed populated WebGL scenes. No product, test, ESLint configuration, Vite configuration or Playwright configuration file changed.

## P20-F archive dependency (2026-12-13)

Pinned the sole new direct runtime archive dependency `fflate@0.8.4`, MIT, official npm package and upstream `101arrowz/fflate`. The same exact version/SRI was already in the lockfile as a transitive dev dependency; only the root dependency declaration and its dev classification changed. Registry metadata reported last publication metadata update 2026-12-07. Source/API/license review used the upstream README and installed package; runtime uses only STORE ZIP with strict metadata validation before fflate decoding. No other direct or transitive version changed. Both full `npm audit --json` and `npm audit --omit=dev --json` exited 0 with zero findings for this lockfile.

Build after integration transformed 100 modules. The lazy manager chunk is 26.20 kB / 12.31 kB gzip; shared model chunk is 24.24 kB / 9.08 kB gzip; index 237.28 kB / 76.44 kB gzip. Chunk boundaries changed from P20-E's single 256.12 kB / 82.52 kB index; the new aggregate cannot be assessed by comparing just the index. CSS is 24.22 kB / 6.42 kB gzip. The existing shared harness remains 870.44 kB / 241.68 kB gzip with its original >500 kB warning. No unrelated optimization was attempted.
