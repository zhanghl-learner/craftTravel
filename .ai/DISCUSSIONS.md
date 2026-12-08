# Architecture discussions

## DISC-001 — Long-term landmark reveal language

- Status: Resolved / Confirmed
- Resolution: Hybrid reveal language; mechanism varies by landmark/city. See DEC-011 and DEC-015.

## DISC-002 — Unified Landmark Lifecycle

- Status: Resolved / Confirmed
- Resolution: Discovery, Presence, proximity input, and Reveal are separate dimensions; Discovery is durable. See DEC-012 through DEC-014.

## DISC-003 — City data schema

- Status: Pending
- Question: JSON or TypeScript modules; which schema/versioning/validation strategy; how are real facts separated from artistic coordinates?

## DISC-004 — `scene.js` decomposition

- Status: Pending
- Question: Which responsibilities become engine, city scene, landmark factory, traveler, interaction, and persistence modules, and in what order?

## DISC-005 — Nationwide map coordinate system

- Status: Pending
- Question: Which licensed geography source, projection, world-coordinate transform, and artistic displacement rules should Phase 1 use?

## DISC-006 — Travel and pathfinding architecture

- Status: Pending
- Question: Route graph, walk field, A*/Dijkstra, regional transitions, blockers, and game-time compression remain undecided.

## DISC-007 — Persistence and discovery schema

- Status: Pending
- Question: Versioned local schema, migration, journal/stamps, photo/check-in evidence, import/export, privacy, and optional accounts require product and architecture decisions.

## DISC-008 — City Runtime and factory APIs

- Status: Pending
- Question: City package boundaries, Scene Factory, Landmark Factory, asset manifests, loading strategy, fallback behavior, and state manager remain undecided.
