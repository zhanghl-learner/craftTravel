# Current Codex task

- Task ID: `CT-P8-CONTENT-001`
- Name: City + Landmark Content Definition Foundation
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `0b788f8720cdb21d89dfd62df8883ece010438ea`

## Scope delivered

- Added a render-independent LandmarkContent schema with stable IDs, ordered sections, current card metadata, and injected definition resolution.
- Added a thin validated production registry with deterministic lookup, duplicate rejection, and safe unknown-ID behavior.
- Moved the full Temple interpretation copy out of React into the Beijing content module.
- Replaced the Temple-specific card branch with active-ID state and generic registry-driven rendering.
- Added a synthetic fixture and validation/registry coverage without adding a second real city.
- Completed first-discovery, restored-discovery, unknown-content, close-card, visual, World Map, and Journey browser acceptance.

## Explicitly not implemented

- Second real city, CityContent, JourneyEncounterContent, or production travel copy.
- CMS, database, remote API/runtime JSON loading, Markdown/rich text, localization, or citations.
- Content schema versioning, external serialization, or changes to CityDefinition/Progress/lifecycle/SceneHost.
- UI redesign or dependency changes.

## Verification status

- Required command suite passed; exact totals and bundle sizes are recorded in `.ai/HANDOFF.md`.
- Browser acceptance passed for undiscovered/restored Temple cards, close and unknown-ID behavior, content equivalence, and World Map/Journey regression.
- No next development task has been started.
