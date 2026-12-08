# Current architecture

## Runtime boundary

```text
React UI
   ↕ DOM CustomEvent (`crafttravel:*`)
Three.js / Papercraft scene
   ↕ direct calls and debug inspection
Travel and proximity logic
```

- `src/app/`: paper-styled UI, status, guide, and landmark interpretation card.
- `src/papercraft/scene.js`: original Beijing scene, art construction, traveler, click interaction, construction lifecycle, persistence, and debug API.
- `src/papercraft/harness.js`: upstream-aligned Papercraft 3D harness.
- `src/vendor/papercraft/lib/`: vendored upstream runtime plumbing.
- `src/travel/proximity.ts`: deterministic proximity hysteresis state machine independent of rendering.
- `src/landmarks/lifecycle.ts`: pure Landmark lifecycle state and reducer, independent of rendering, UI, and persistence.
- `tests/`: Vitest coverage for proximity logic and Landmark lifecycle transitions.

React does not enter the render loop. Production UI listens for `crafttravel:status`, `crafttravel:landmark`, and `crafttravel:close-card`. `window.__craftTravel` is a debug and automated-inspection surface, not the production UI data source.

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

## Prototype monolith

`scene.js` currently owns palette, material setup, camera, lighting, ground print, road, environment pieces, landmark construction, traveler geometry/animation, proximity, persistence, pointer handling, events, and debug state. This is acceptable for Phase 0 but must not be copied as the multi-city runtime.

## Future architecture constraints

Confirmed constraints only:

- New cities must be data-driven without city-specific branches in core travel/render logic.
- City and landmark IDs must be stable.
- Geographic coordinates and artistic local coordinates remain separate.
- City content, model construction, persistence, travel, and UI concerns should become separable modules over time.

JSON versus TypeScript modules, schema validation, City Runtime and factory APIs, map projection, streaming, asset manifests, state management, persistence, and pathfinding remain pending decisions.

`popup-fold` and `layered-unfold` are type-level mechanism vocabulary only; their visual controllers are not implemented.
