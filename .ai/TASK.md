# Current Codex task

- Task ID: `CT-P0-CLOSEOUT-002`
- Name: Phase 0 context consistency patch
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `5be43c169ed4f0b8660b20e9d7f2e0253a66214c`

## Scope

- Reconcile the user-facing and formal Phase 0 documents with the current one-time Temple construction behavior.
- Correct the handoff Git semantics and remove stale uncommitted-worktree claims.
- Preserve fold/pop-up reveal as design history and a pending long-term product choice.
- Record actual verification and resolve the tracked documentation-drift issue.

## Allowed changes

- `AGENTS.md`
- `README.md`
- `docs/PRODUCT_DESIGN.md`
- `docs/ROADMAP.md`
- `docs/TEST_PLAN.md`
- `docs/CITY_DEVELOPMENT_GUIDE.md`
- `.ai/HANDOFF.md`
- `.ai/PROGRESS.md`
- `.ai/TASK.md`
- `.ai/ISSUES.md`

## Forbidden changes

- Business source, tests, dependencies, build configuration, and runtime behavior
- Landmark animation, movement, persistence, proximity logic, or scene structure
- Phase 1 implementation or unapproved product/architecture decisions

## Verification

- `npm run typecheck`: passed.
- `npm run test`: passed; one test file and four tests.
- `npm run lint`: passed.
- `npm run build`: passed; 38 modules transformed in 873 ms.
- Browser/visual regression: not performed; documentation/context-only task.

## Completion summary

- README and formal documents now describe one-time construction and persistent built state as the current Phase 0 behavior.
- Historical folding mechanisms remain documented without being presented as the current implementation.
- Falling construction remains a Phase 0 instance rather than a universal future rule.
- HANDOFF now uses task starting baseline and delivery state instead of a self-referential current HEAD.
- No business source, tests, dependencies, or build configuration changed. Phase 1 remains not started.
