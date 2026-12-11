# Architecture discussions

## DISC-001 — Long-term landmark reveal language

- Status: Resolved / Confirmed
- Resolution: Hybrid reveal language; mechanism varies by landmark/city. See DEC-011 and DEC-015.

## DISC-002 — Unified Landmark Lifecycle

- Status: Resolved / Confirmed
- Resolution: Discovery, Presence, proximity input, and Reveal are separate dimensions; Discovery is durable. See DEC-012 through DEC-014.

## DISC-003 — City data schema

- Status: Further resolved / Definition-content boundary confirmed
- Resolution so far: P2 uses a minimal TypeScript-module CityDefinition with stable IDs, optional `geo`, and separate `scenePosition`. P8 keeps long-form Landmark display copy in a separate validated TypeScript content registry keyed by `cityId` and `landmarkId`; React uses generic lookup/rendering without adding content fields to LandmarkDefinition.
- Still pending: a second real city to validate reuse, external content loading/versioning, localization, and content citation/provenance policy.

## DISC-004 — `scene.js` decomposition

- Status: Partially resolved
- Resolution so far: Beijing palette, ground, vegetation/layout, Temple geometry, and local visual composition moved to `src/cities/beijing/scene.js`. The top-level scene remains the runtime orchestrator for lifecycle, movement, interaction, persistence, events, and debug state. Later decomposition remains evidence-driven.

## DISC-005 — Nationwide map coordinate system

- Status: Further resolved / Synthetic renderer prototype established
- Resolution so far: The coordinate and province-pipeline foundations now feed a prototype renderer through processed geography only. Synthetic Polygon holes, MultiPolygon grouping, thick paper extrusion, hover, and selection are browser-verified. `WORLD_MAP` and `CITY_LOCAL` remain separate modes with only a debug query selecting the former.
- Still pending: an authorized production provider and exact dataset/version, production province geometry and licensing/publication review, authoritative capital coordinates, and formal China-map integration. P5 establishes only a synthetic lifecycle transition prototype. A CLI is optional until a real provider adapter requires one.

## DISC-006 — Travel and pathfinding architecture

- Status: Partially resolved / Playable synthetic WALK runtime established
- Resolution so far: WALK has a distinct `REGIONAL_JOURNEY` scene. P6 defines pure graph/routing/planning data and now consumes it in a dynamically split, player-controlled synthetic long-scroll scene. Authored polylines and `paperLength` drive a guided corridor and weighted session-only route progress; SCENIC discovery is now durable through P7. FAST_TRAVEL remains independent, ordinary production WALK remains disabled, and Journey movement is not city-local pathfinding.
- Still pending: production travel graph/content and provenance, real destination City Local handoff, midway journey resume policy, encounter content schema, game-time compression tuning, route-authoring tools, and city-local NavMesh or walk graph. A* is not justified without authoritative geography.

## DISC-007 — Persistence and discovery schema

- Status: Partially resolved / Versioned local foundation established
- Resolution so far: P7 establishes one V1 local document, strict stable-ID validation, Temple legacy migration, durable Landmark/Journey/Encounter facts, best-effort storage failure behavior, corrupt/invalid repair behavior, and read-only fallback for unsupported future versions.
- Still pending: midway Journey resume, timestamps, journal/stamps, photo/check-in evidence, reset/export/import, account/cloud sync, multi-device conflict handling, and associated privacy/account policy.

## DISC-008 — City Runtime and factory APIs

- Status: Partially resolved / Scene lifecycle foundation established
- Resolution so far: Stable city IDs select validated CityDefinitions; a small explicit Beijing builder returns landmark handles by stable ID. P5 adds explicit scene mount/dispose, a minimal SceneHost, stale-load protection, and dynamic World Map/Beijing switching.
- Still pending: multi-city runtime, asset manifests, asynchronous city-loading policy, production fallback behavior, and a broader production city registry. The SceneHost is intentionally not a general SceneManager or factory framework.
