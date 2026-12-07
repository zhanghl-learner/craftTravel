# Architecture

The browser loads React and the Papercraft scene as sibling systems.

- `src/app/`: paper UI and accessible controls.
- `src/papercraft/scene.js`: original Beijing world; owns visual construction and pointer-to-world movement.
- `src/papercraft/harness.js`: upstream fixed harness.
- `src/vendor/papercraft/lib/`: upstream runtime plumbing.
- `src/travel/proximity.ts`: deterministic hysteresis state machine, independent of rendering.
- DOM custom events: `crafttravel:status`, `crafttravel:landmark`, and `crafttravel:close-card` keep React out of the render loop.

The scene exposes `window.__craftTravel` only for automated inspection. Production UI uses events rather than reading this debug object.
