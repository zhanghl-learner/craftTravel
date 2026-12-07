# Phase 0 test plan

Automated:

- Proximity hysteresis transitions do not chatter at a boundary.
- Approaching enters preload/fold/unfold/open in order; leaving folds before unload.
- TypeScript, ESLint, Vitest, and Vite production build complete without errors.

Browser:

- Scene reaches `window.__papercraft.ready` without page errors.
- Click on ground changes hero position; WASD remains available.
- Approaching the landmark opens staged hinges without scale animation.
- Clicking the landmark opens the React information card.
- Papercraft clipping diagnostic reports no hero card intersections.
- Capture overview, mid-rise, and close-up; inspect at full size for paper edges, contact shadows, silhouette clarity, UI occlusion, and flat-card artifacts.
