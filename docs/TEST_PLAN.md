# Phase 0 test plan

Automated:

- Proximity hysteresis transitions do not chatter at a boundary.
- The standalone proximity state machine enters preload/fold/unfold/open in order and folds before unload. This currently tests generic hysteresis logic, not the Temple's one-time construction lifecycle.
- TypeScript, ESLint, Vitest, and Vite production build complete without errors.

Browser:

- Scene reaches `window.__papercraft.ready` without page errors.
- Click on ground changes hero position; WASD remains available.
- First approach starts the one-time `UNBUILT → BUILDING → BUILT` sequence before the traveler reaches the printed foundation rings.
- Three complete paper tiers descend and settle in order; the sign descends last; no scale-from-zero animation is used.
- Reload after completion retains the built landmark through local storage.
- Clicking the landmark opens the React information card.
- Papercraft clipping diagnostic reports no hero card intersections.
- Capture overview, mid-rise, and close-up; inspect at full size for paper edges, contact shadows, silhouette clarity, UI occlusion, and flat-card artifacts.

The historical reversible fold/unfold browser checks in `DEV_LOG.md` describe superseded prototypes and are not the current expected behavior.

Construction, built-state persistence, movement, scene events, and the browser interaction flow currently have no dedicated automated regression coverage.
