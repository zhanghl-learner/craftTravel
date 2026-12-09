# Current architecture

## Runtime boundary

```text
React UI
   ↕ DOM CustomEvent (`crafttravel:*`)
Three.js / Papercraft scene
   ↕ City registry / CityDefinition / city scene result
Travel and proximity logic
```

- `src/app/`: paper-styled UI, status, guide, and landmark interpretation card.
- `src/cities/types.ts`: render-independent CityDefinition and LandmarkDefinition contracts plus lightweight validation.
- `src/cities/index.ts`: thin registry from stable city ID to validated CityDefinition.
- `src/cities/beijing/data.ts`: Beijing and Temple identity, display names, artistic scene position, mechanism, and radii.
- `src/cities/beijing/scene.js`: Beijing paper-world composition, Temple geometry/handles, and local artistic layout.
- `src/papercraft/scene.js`: runtime orchestrator for city selection/composition, lifecycle, movement, interaction, persistence, events, and debug API.
- `src/papercraft/harness.js`: upstream-aligned Papercraft 3D harness.
- `src/vendor/papercraft/lib/`: vendored upstream runtime plumbing.
- `src/travel/proximity.ts`: deterministic proximity hysteresis state machine independent of rendering.
- `src/landmarks/lifecycle.ts`: pure Landmark lifecycle state and reducer, independent of rendering, UI, and persistence.
- `tests/`: Vitest coverage for proximity logic and Landmark lifecycle transitions.

React does not enter the render loop. Production UI listens for `crafttravel:status`, `crafttravel:landmark`, and `crafttravel:close-card`. `window.__craftTravel` is a debug and automated-inspection surface, not the production UI data source.

## City boundary

```text
City registry
   ↓ stable city ID
CityDefinition (render-independent data)
   ↓ selected by orchestrator
City Scene Composition (Three.js / Papercraft)
   ↓ stable landmark-ID runtime handles
CraftTravel Scene Orchestrator
   ↓ lifecycle events
Landmark Lifecycle
```

`CityDefinition` and `CityScene` are separate. Domain data may describe stable identity, names, optional authoritative geography, local artistic `scenePosition`, Reveal mechanism identity, and interaction radii. It cannot contain Three.js objects, Papercraft handles, DOM/storage access, animation callbacks, or mutable runtime state.

Geographic coordinates and artistic local coordinates are distinct domains. Beijing and the Temple currently omit `geo` because no authoritative source is recorded in the repository; the artistic Temple position remains `{ x: -11.5, z: -13 }`.

The registry eagerly validates its small static set and is intentionally not a plugin or dynamic-loading framework. The Beijing builder returns landmark runtime handles keyed by `temple-of-heaven`; the orchestrator never imports Temple geometry internals.

## Current movement

Pointer input is raycast to a ground plane, clamped into the walk area, stored as a destination, and passed to direct steering. Keyboard movement is provided by the harness. There is no pathfinding, route graph, water avoidance, or general obstacle-routing system.

## Landmark Runtime foundation

```text
Landmark
├── Identity
├── Discovery: UNDISCOVERED | DISCOVERED
├── Presence: UNLOADED | PRELOADED | ACTIVE
├── Proximity: distance/threshold input owned by the scene
└── Reveal: RESTING | REVEALING | REVEALED
    └── Mechanism identity
```

The lifecycle reducer is independent of Three.js, React, and localStorage. Discovery, Presence, proximity input, and Reveal remain separate concepts; proximity does not define visual lifecycle state. Presence is currently a semantic boundary only—the Beijing scene keeps the Temple `ACTIVE` and does not implement asset streaming.

The Temple of Heaven uses the `historical-construction` mechanism. At 18 paper units the scene dispatches the first discovery trigger, then its existing visual controller drops three complete paper volumes and the sign in sequence. Animation elapsed time and status-message stage remain visual-controller details in `scene.js`; lifecycle state is the semantic source of truth. Compatibility debug state maps `RESTING / REVEALING / REVEALED` to `UNBUILT / BUILDING / BUILT`.

## Persistence

The scene adapts `localStorage` key `crafttravel:temple-built-v11` to the lifecycle: `built` restores `DISCOVERED + REVEALED`, and completed first reveal writes the same key. This is prototype persistence, not a versioned discovery schema.

## Progressive scene decomposition

Beijing palette, ground print, road, environment pieces, Temple construction, traveler visual composition, and local layout now live in `src/cities/beijing/scene.js`. The top-level scene retains runtime orchestration, lifecycle, reveal timing, movement, pointer handling, persistence, CustomEvents, and debug state. This is the first decomposition stage, not a complete City Runtime.

## Future architecture constraints

Confirmed constraints only:

- New cities must be data-driven without city-specific branches in core travel/render logic.
- City and landmark IDs must be stable.
- Geographic coordinates and artistic local coordinates remain separate.
- City content, model construction, persistence, travel, and UI concerns should become separable modules over time.

The first data form is a TypeScript module with dependency-free validation. Future field growth/versioning, a complete City Runtime, factory APIs, map projection, streaming, asset manifests, state management, persistence, and pathfinding remain pending decisions.

`popup-fold` and `layered-unfold` are type-level mechanism vocabulary only; their visual controllers are not implemented.
