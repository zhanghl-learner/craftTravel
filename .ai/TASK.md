# Current Codex task

- Task ID: `CT-P6-JOURNEY-SCENE-002`
- Name: Synthetic Regional Journey Scene + WALK Progression Prototype
- Status: Completed
- Task starting branch: `main`
- Task starting baseline: `bd075048bffde8bd9a18b1ff99e674eb39ae5a11`

## Scope delivered

- Added a distinct dynamically loaded `REGIONAL_JOURNEY` scene and typed immutable JourneySession loader closure.
- Added an explicit World Map debug Journey action while keeping production `WALK` unavailable and region selection independent.
- Generated a three-segment synthetic JourneyPlan through the existing graph/routing/planning domain without importing test fixtures.
- Added a long-scroll papercraft corridor, multi-card traveler, keyboard/arrow/click movement, authored centerline constraint, and guided follow framing.
- Added paperLength-driven segment layout validation and weighted runtime progression.
- Added an independent session-only SCENIC JourneyEncounter with one-time layered paper-hill unfold.
- Added throttled progress, encounter, and one-shot completion events plus React progress/warning UI.
- Completed the World Map → Journey → World Map loop with fresh state on re-entry and no real City Local mapping.
- Added pure progression/encounter tests and expanded scene-state/loader coverage.

## Explicitly not implemented

- Production WALK, real China routes or distances, production geography, or fixture-region destination mapping.
- Destination City Local handoff, multi-city runtime, journey persistence, reload recovery, or production encounter content.
- City-local NavMesh/pathfinding, stamina, weather, inventory, random events, physics, or route-authoring tools.

## Verification status

- Required command suite passed; exact totals and bundle sizes are recorded in `.ai/HANDOFF.md`.
- Browser acceptance passed for default Beijing, World Map controls/warnings, Journey movement/progression/reveal/completion/reset/lifecycle, corridor blocking, and FastTravel regression.
- Settled, mid-reveal, walking, and close Journey frames were captured and visually inspected.
