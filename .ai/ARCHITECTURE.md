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
- `tests/`: currently contains Vitest coverage for proximity logic.

React does not enter the render loop. Production UI listens for `crafttravel:status`, `crafttravel:landmark`, and `crafttravel:close-card`. `window.__craftTravel` is a debug and automated-inspection surface, not the production UI data source.

## Current movement

Pointer input is raycast to a ground plane, clamped into the walk area, stored as a destination, and passed to direct steering. Keyboard movement is provided by the harness. There is no pathfinding, route graph, water avoidance, or general obstacle-routing system.

## Current landmark construction

The Temple of Heaven uses `UNBUILT → BUILDING → BUILT` in `scene.js`. At 18 paper units, three complete folded volumes descend in sequence and the sign descends last. The completed landmark remains in the scene.

This construction lifecycle is separate from the generic `UNLOADED / PRELOADED / FOLDED / UNFOLDING / OPEN / FOLDING` proximity state machine. Their future relationship is unresolved.

## Persistence

Phase 0 reads and writes `localStorage` key `crafttravel:temple-built-v11`. This is prototype persistence, not a versioned discovery schema.

## Prototype monolith

`scene.js` currently owns palette, material setup, camera, lighting, ground print, road, environment pieces, landmark construction, traveler geometry/animation, proximity, persistence, pointer handling, events, and debug state. This is acceptable for Phase 0 but must not be copied as the multi-city runtime.

## Future architecture constraints

Confirmed constraints only:

- New cities must be data-driven without city-specific branches in core travel/render logic.
- City and landmark IDs must be stable.
- Geographic coordinates and artistic local coordinates remain separate.
- City content, model construction, persistence, travel, and UI concerns should become separable modules over time.

JSON versus TypeScript modules, schema validation, City Runtime and factory APIs, map projection, streaming, asset manifests, state management, persistence, and pathfinding remain pending decisions.
