# Current Codex task

- Task: CT-P21B-CULTURAL-GUIDE-UI-001-R1 — Generic Papercraft Cultural Guide UI (resumed original P21-B, not a new product phase)
- Starting baseline: e625699f31e3270695912ce2798237b5b7d1cad9; main clean and fetched equal to origin/main.
- Status: COMPLETE pending ChatGPT static engineering and manual visual acceptance —335unit and consecutive45/45 browser suites (12.4/12.8m, zero retries), types/lint/build/audits/reconstruction pass; see HANDOFF for actual evidence and limits.

P21-A/B1/B2 are accepted by ChatGPT static engineering review; B0 diagnosis accepted. Prior311unit/two40E2E are historical Codex evidence, not this task's runs. No B0/B1/B2 redesign. Freeze all runtime/harness/scene/content/navigation/persistence/config/dependency files and sceneSuspensionAccess.ts. UI owns only its session, native modal/focus and explicit transition consumption boundaries. Stop after R1; no P21-C/D/P22 or third-city/geography work.
