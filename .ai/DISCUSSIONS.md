# Architecture discussions

## DISC-001 — Long-term landmark reveal language

- Status: Resolved / Confirmed
- Resolution: Hybrid reveal language; mechanism varies by landmark/city. See DEC-011 and DEC-015.

## DISC-002 — Unified Landmark Lifecycle

- Status: Resolved / Confirmed
- Resolution: Discovery, Presence, proximity input, and Reveal are separate dimensions; Discovery is durable. See DEC-012 through DEC-014.

## DISC-003 — City data schema

- Status: Partially resolved / Foundation confirmed
- Resolution so far: P2 uses a minimal TypeScript-module CityDefinition, dependency-free validation, stable IDs, optional `geo`, and separate `scenePosition`. Future content fields, schema versioning, and external serialization/loading remain pending.

## DISC-004 — `scene.js` decomposition

- Status: Partially resolved
- Resolution so far: Beijing palette, ground, vegetation/layout, Temple geometry, and local visual composition moved to `src/cities/beijing/scene.js`. The top-level scene remains the runtime orchestrator for lifecycle, movement, interaction, persistence, events, and debug state. Later decomposition remains evidence-driven.

## DISC-005 — Nationwide map coordinate system

- Status: Partially resolved / Coordinate foundation confirmed
- Resolution so far: Geography now has separate CRS-aware source, projected, normalized national-map, and local scene coordinate domains. The display projection is spherical Albers Equal Area Conic with parameters 105° / 25° / 47° / 0°; normalization retains east `+X` and north `+Y`; artistic displacement occurs after projection; world-map and city-local spaces remain separate.
- Still pending: approved production geography provider/dataset/version, actual China projected bounds, province integration, preprocessing CLI, render geometry, and world-map transitions.

## DISC-006 — Travel and pathfinding architecture

- Status: Pending
- Question: Route graph, walk field, A*/Dijkstra, regional transitions, blockers, and game-time compression remain undecided.

## DISC-007 — Persistence and discovery schema

- Status: Pending
- Question: Versioned local schema, migration, journal/stamps, photo/check-in evidence, import/export, privacy, and optional accounts require product and architecture decisions.

## DISC-008 — City Runtime and factory APIs

- Status: Foundation established; full City Runtime remains pending
- Resolution so far: Stable city IDs select validated CityDefinitions; a small explicit Beijing builder returns landmark handles by stable ID. Scene/Landmark factory APIs, asset manifests, asynchronous loading, fallback behavior, and state management remain undecided.
