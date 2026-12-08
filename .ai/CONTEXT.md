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
