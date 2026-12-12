# Latest handoff

Updated: 2026-12-12
Task: `CT-P14-CONTENT-PROVENANCE-001`
Starting baseline: `5d28608d62de60e3fb79e6e967ce049e804be268` on `main`
Status: Completed.

## Content provenance model and sources

`src/content/sources.ts` stores three static source records; `evidence.ts` connects Temple (two sources) and Canton Tower (one source) by global Landmark ID, with manual `reviewedAt`. Pure validation rejects malformed IDs/dates, unsupported source types, duplicate sources/evidence, missing sources and missing Landmarks. `docs/CONTENT_SOURCES.md` records URLs, editorial review and authoring workflow.

## Content audit and generic UI

Temple historical/architectural text was checked against Beijing parks and UNESCO; disputed precise height and overly specific history were simplified. Canton Tower stable silhouette/riverfront copy was checked against Guangzhou municipal tourism indexed content. Both time-sensitive travel-warning tips were replaced with in-scene tips. The generic card shows source authority/title and review date, with external links opened separately. Geography source rights are unrelated to these editorial citations.

## Verification

Typecheck, lint and build passed; 183 tests across 26 files passed. Build transformed 80 modules; index 221.81 kB / 71.23 kB gzip, Beijing 15.84 / 7.20, Guangzhou 13.63 / 6.21, World Map 7.10 / 3.20, Regional Journey 9.02 / 4.15, shared harness 870.44 / 241.68. Existing shared chunk warning remains. Browser preview observed generic source metadata in Beijing and Guangzhou cards, Desk transition with zero canvases, city scenes with one canvas and no captured page exceptions. The browser opened cards via `crafttravel:landmark` events, not a physical scene click; discovery persistence was not reverified in this run.

## Remaining decisions

Time-sensitive tourism information needs a freshness policy; external loading/versioning, localization, CMS and wider evidence granularity remain deferred. The Guangzhou municipal page appeared in official search results but direct page opening failed during source review; recheck availability at next editorial review. Production geography remains BLOCKED pending external written evidence from P13.

Files changed: `src/content/{sources,evidence,beijing,guangzhou}.ts`, `src/app/App.tsx`, `src/styles.css`, `tests/contentProvenance.test.ts`, `docs/CONTENT_SOURCES.md`, and `.ai/{ARCHITECTURE,DECISIONS,DISCUSSIONS,ISSUES,PROGRESS,TASK,HANDOFF}.md`. No progress, geography, scene, travel or dependency files changed. No next task started.
