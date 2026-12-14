# CraftTravel project context

## Product

CraftTravel（纸间旅行）is a lightweight interactive virtual-travel Web experience combining papercraft, pop-up books, an explorable map, city culture, travel guidance, and a collectible travel journal. Its core promise is: every journey opens a new page of a three-dimensional paper travel book.

The long-term product axis is:

1. Paper-physical reveal and construction.
2. Strong visual and cultural differences between cities.
3. A travel journal that records virtual discovery and may later connect verified real-world visits, photos, stamps, and check-ins.

## Current phase

Phase 0 uses one original, artistic Beijing local test card. It validates the paper material language, multi-card traveler, movement, distance-triggered landmark interaction, React information UI, and the React/Three.js boundary. It is not a China administrative map, real GIS, navigation product, or complete Beijing tourism product.

Phase 1 has not started.

## Repository and baseline

- Repository: `https://github.com/zhanghl-learner/craftTravel`
- Default branch: `main`
- Phase 0 closeout baseline: `714f82c384933334eb6cda8949b1a92c5817b324`
- Baseline commit message: `Initial commit: craftTravel project`

## Stack

- React 19, TypeScript 5.9, Vite 7
- Three.js 0.187
- Vitest 4 and ESLint 9
- Vendored Papercraft 0.7.0 from upstream commit `30e9aaff8aa244e2237f3ea8921952dcd2e8cda8`

## Collaboration ownership

- User + ChatGPT: product direction, creative direction, architecture decisions, gameplay/UX design, roadmap, acceptance criteria, and Codex task design/review.
- Codex: approved implementation, debugging, tests, builds, browser verification, Git operations, and maintenance of `.ai/` handoff context.

Codex must not silently decide major product mechanisms, landmark lifecycle, City Runtime, map/GIS architecture, persistence strategy, large frameworks, or backend architecture.

## Stable principles

- React UI and Three.js rendering remain separate.
- Papercraft runtime and harness stay upstream-aligned unless an explicit architecture decision permits a change.
- The upstream countryside example is not CraftTravel content.
- Future cities are data-driven and use stable IDs.
- Geographic coordinates and artistic local scene coordinates are separate domains.
- Current implementation facts come from the repository; `.ai/HANDOFF.md` and `.ai/PROGRESS.md` summarize them for future sessions.

## Current delivery context (2026-12-14)

The historical Phase 0 description above is retained as history, not as the current repository inventory. The formal product at starting baseline `ac516fb9c6ec36fa24e6ad8e9376d339d15d7edd` is the P21-D dual-city papercraft application: Beijing with Temple of Heaven/Summer Palace, Guangzhou with Canton Tower, Travel Desk, local Journal, Cultural Guides, six paper hotspots and the full browser regression suite. P21-D received ChatGPT static engineering acceptance; independent manual visual acceptance remains pending. All formal papercraft visual laws and protection clauses still apply to `src/app`, `src/cities`, Papercraft/harness/vendor, content, Progress, Journal and navigation.

Work on branch `codex/p22a-sandbox-prototype` adds only the P22-A isolated visual experiment under `sandbox-preview.html` and `src/sandbox/**`, reworked by R1 into curved detailed Temple roofs/stone terraces, smooth procedural ground/paving/materials, three vegetation silhouettes and a rounded Q-version traveler with the same local 3.4-second construction preview. R1 is COMPLETE pending ChatGPT engineering review and actual user visual acceptance. It is not imported by the production main page/build, does not replace papercraft, and has no SceneHost/Lease, Progress, Guide, hotspot, Journal or geography integration. P22-B Runtime, P22-C Beijing migration, P22-D Guangzhou migration, P22-E UI unification, P22-F cutover/retirement and P22 dual-city landmark expansion have not started. Production geography remains BLOCKED; third city remains deferred.
