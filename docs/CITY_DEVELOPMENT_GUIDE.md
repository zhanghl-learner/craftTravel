# City development guide (draft validated by Beijing Phase 0)

1. Record verified geography and separate it from artistic local coordinates.
2. Choose a city-specific palette, paper stock, motifs, light, leading line, and landmark silhouettes.
3. Decompose each landmark into paper structures: cards, crosses, folds, prisms, layered reliefs, and built ground.
4. Prove material and one fold on `?test` before building the scene.
5. Add city data with stable IDs; itineraries may reference only existing landmark IDs.
6. Stage the city in flat-stack order, nearest folded card first and reverse on close.
7. Add proximity thresholds with hysteresis; visual folding never deletes discovery state.
8. Verify movement, collision, card clipping, content cards, visual frames, and build performance.
9. Record sources, tests, screenshots, limitations, and upgrade path.

This guide remains provisional until a second city reproduces the process without core-engine changes.
