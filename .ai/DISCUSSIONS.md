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

- Status: Further resolved / Synthetic renderer prototype established
- Resolution so far: The coordinate and province-pipeline foundations now feed a prototype renderer through processed geography only. Synthetic Polygon holes, MultiPolygon grouping, thick paper extrusion, hover, and selection are browser-verified. `WORLD_MAP` and `CITY_LOCAL` remain separate modes with only a debug query selecting the former.
- Still pending: an authorized production provider and exact dataset/version, production province geometry and licensing/publication review, authoritative capital coordinates, formal China-map integration, and the world/local transition. A CLI is optional until a real provider adapter requires one.

## DISC-006 — Travel and pathfinding architecture

- Status: Pending
- Question: Route graph, walk field, A*/Dijkstra, regional transitions, blockers, and game-time compression remain undecided.

## DISC-007 — Persistence and discovery schema

- Status: Pending
- Question: Versioned local schema, migration, journal/stamps, photo/check-in evidence, import/export, privacy, and optional accounts require product and architecture decisions.

## DISC-008 — City Runtime and factory APIs

- Status: Foundation established; full City Runtime remains pending
- Resolution so far: Stable city IDs select validated CityDefinitions; a small explicit Beijing builder returns landmark handles by stable ID. Scene/Landmark factory APIs, asset manifests, asynchronous loading, fallback behavior, and state management remain undecided.
- P4 note: The minimal query resolver and parallel world-map module do not establish a general City Runtime or SceneManager.
