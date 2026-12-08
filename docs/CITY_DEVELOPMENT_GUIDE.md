# City development guide (draft validated by Beijing Phase 0)

1. Record verified geography and separate it from artistic local coordinates.
2. Choose a city-specific palette, paper stock, motifs, light, leading line, and landmark silhouettes.
3. Decompose each landmark into paper structures: cards, crosses, folds, prisms, layered reliefs, and built ground.
4. Prove material and one fold on `?test` before building the scene.
5. Add city data with stable IDs; itineraries may reference only existing landmark IDs.
6. Choose an approved paper mechanism for that city or landmark: fold, pop-up, historical construction, or another paper-physical reveal. Phase 0 permanent construction is one validated instance, not a universal rule.
7. Define reveal behavior through the future unified Landmark Lifecycle. Keep proximity/render state separate from durable discovery state; visually closing or folding a landmark must not automatically delete discovery.
8. Verify movement, collision, card clipping, content cards, visual frames, and build performance.
9. Record sources, tests, screenshots, limitations, and upgrade path.

This guide remains provisional until a second city reproduces the process without core-engine changes.
