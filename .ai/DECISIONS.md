# Confirmed decisions

## DEC-001 — React/scene event boundary

- Status: Confirmed
- Date: 2026-12-08 (normalized from Phase 0 implementation)
- Context: React owns UI while Three.js/Papercraft owns realtime rendering.
- Decision: Communicate through DOM `crafttravel:*` CustomEvents; keep React out of the render loop. Treat `window.__craftTravel` as debug/inspection only.
- Reason: Preserves separation between UI state and realtime rendering.
- Consequences: Event contracts need stable names and payloads.
- Source: `docs/ARCHITECTURE.md`, `src/app/App.tsx`, `src/papercraft/scene.js`.

## DEC-002 — Preserve the Papercraft upstream boundary

- Status: Confirmed
- Date: 2026-12-07
- Context: CraftTravel vendors Papercraft runtime plumbing and harness.
- Decision: Keep `src/papercraft/harness.js` and `src/vendor/papercraft/lib/` upstream-aligned; put CraftTravel behavior in owned modules.
- Reason: Reduce divergence and preserve a clear third-party boundary.
- Consequences: Runtime changes require explicit architecture review.
- Source: `AGENTS.md`, `THIRD_PARTY_NOTICES.md`, `docs/DEV_LOG.md`.

## DEC-003 — Do not reuse countryside example content

- Status: Confirmed
- Date: 2026-12-07
- Context: Papercraft examples demonstrate technique, not CraftTravel content.
- Decision: CraftTravel's Beijing scene, silhouettes, prints, palette, UI, and character are original.
- Reason: Preserve subject specificity and avoid example-scene leakage.
- Consequences: Each city needs original art direction and assets.
- Source: `AGENTS.md`, `THIRD_PARTY_NOTICES.md`, `docs/DEV_LOG.md`.

## DEC-004 — Phase 0 is a Beijing local test card

- Status: Confirmed
- Date: 2026-12-07
- Context: Phase 0 validates the core material and interaction loop.
- Decision: Use an artistic Beijing local scene, not a nationwide or administrative map.
- Reason: Bound Phase 0 to a testable vertical slice.
- Consequences: It must not be presented as real GIS or navigation.
- Source: `README.md`, `docs/PRODUCT_DESIGN.md`, `src/app/App.tsx`.

## DEC-005 — Separate geographic and artistic coordinates

- Status: Confirmed principle
- Date: 2026-12-07
- Context: Future map locations and city-scene layouts serve different purposes.
- Decision: Keep longitude/latitude distinct from local artistic scene coordinates.
- Reason: Real geography cannot directly define stylized paper composition.
- Consequences: A future projection and mapping boundary is required.
- Source: `AGENTS.md`, `docs/CITY_DEVELOPMENT_GUIDE.md`.

## DEC-006 — Future cities are data-driven

- Status: Confirmed principle
- Date: 2026-12-07
- Context: City expansion must not add city-specific branches to core logic.
- Decision: Stable city/landmark IDs and independently loadable city content will drive future expansion.
- Reason: Avoid copying the Phase 0 monolith per city.
- Consequences: Final schema/runtime APIs remain to be designed.
- Source: `AGENTS.md`, `docs/CITY_DEVELOPMENT_GUIDE.md`.

## DEC-007 — Phase 0 uses one-time historical construction

- Status: Confirmed current implementation; not a long-term universal rule
- Date: 2026-12-07
- Context: Reversible fold/book/insert mechanisms were explored and superseded.
- Decision: The current Temple uses `UNBUILT → BUILDING → BUILT` with falling paper volumes and sign insertion.
- Reason: Historical rationale not fully documented; `DEV_LOG.md` records the implementation sequence and visual revisions.
- Consequences: Generic proximity semantics no longer describe the Temple lifecycle.
- Source: `docs/DEV_LOG.md`, `src/papercraft/scene.js`.

## DEC-008 — Completed Temple remains built

- Status: Confirmed current implementation
- Date: 2026-12-07
- Context: The construction event represents a first discovery.
- Decision: Leaving the area does not remove or refold the Temple.
- Reason: Historical rationale not fully documented.
- Consequences: Distance affects framing/blur, not durable discovery.
- Source: `docs/DEV_LOG.md`, `src/papercraft/scene.js`.

## DEC-009 — Phase 0 built state uses localStorage

- Status: Confirmed prototype decision
- Date: 2026-12-07
- Context: Reloads should retain the completed Temple.
- Decision: Store `built` under `crafttravel:temple-built-v11`.
- Reason: Minimal persistence suitable for Phase 0.
- Consequences: Versioning, migration, discovery schema, and multi-device behavior are unresolved.
- Source: `src/app/App.tsx`, `src/papercraft/scene.js`.

## DEC-010 — Click travel is direct steering

- Status: Confirmed current implementation
- Date: 2026-12-07
- Context: Phase 0 only needs local test-card movement.
- Decision: Raycast to the ground, clamp the destination, and steer directly toward it.
- Reason: Historical rationale not fully documented.
- Consequences: This is not route planning and cannot guarantee navigation around complex blockers.
- Source: `src/papercraft/scene.js`.

## DEC-011 — Hybrid Landmark Reveal Language

- Status: Confirmed
- Date: 2026-12-08
- Context: Discovery needs common product semantics without forcing every culture and landmark into one animation.
- Decision: Use unified Landmark Discovery with a hybrid reveal vocabulary. `historical-construction`, `popup-fold`, and `layered-unfold` are valid mechanism identities; only the first is implemented today.
- Reason: Reveal should fit the landmark's cultural, architectural, and visual meaning.
- Consequences: Mechanism identity is shared, while each implemented visual controller may differ.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-012 — Separate Discovery, Presence, Proximity, and Reveal

- Status: Confirmed
- Date: 2026-12-08
- Context: The legacy proximity utility mixes fold/open visual stages with distance transitions.
- Decision: Keep durable Discovery, scene Presence, proximity/trigger input, and visual Reveal as separate dimensions rather than one large enum.
- Reason: Distance, loading, first discovery, and animation completion have different lifetimes and owners.
- Consequences: The lifecycle core owns Discovery, Presence, and Reveal; the scene supplies distance and thresholds.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-013 — First discovery owns the full Reveal event

- Status: Confirmed
- Date: 2026-12-08
- Context: First discovery should remain a meaningful paper-physical event while revisits stay immediate.
- Decision: An undiscovered resting Landmark enters `REVEALING` on its discovery trigger and becomes `DISCOVERED + REVEALED` only after the full mechanism completes. Restored discoveries start revealed.
- Reason: Couples durable discovery completion to a successfully completed first reveal without replaying it on every visit.
- Consequences: Visual controllers report completion to the lifecycle reducer.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-014 — Landmark Discovery is durable

- Status: Confirmed
- Date: 2026-12-08
- Context: Rendering, distance, unloading, folding, or replay must not erase player history.
- Decision: No Presence, proximity, or visual change can transition `DISCOVERED` back to `UNDISCOVERED`.
- Reason: Discovery is player progress, not rendering state.
- Consequences: Future persistence and journal systems may enrich Discovery but cannot infer it from current visibility.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`.

## DEC-015 — Temple uses historical-construction

- Status: Confirmed
- Date: 2026-12-08
- Context: The Phase 0 Temple visual is accepted and must become the first mechanism instance without redesign.
- Decision: Identify the Temple as `historical-construction` and adapt its existing tier/sign falling controller to the shared lifecycle.
- Reason: Preserves the accepted paper visual while establishing a reusable semantic boundary.
- Consequences: `popup-fold` and `layered-unfold` remain unimplemented future options.
- Source: User + ChatGPT approval in `CT-P1-LIFECYCLE-001`, `src/papercraft/scene.js`.

## DEC-016 — CityDefinition and CityScene are separate

- Status: Confirmed
- Date: 2026-12-08
- Context: Multi-city growth needs domain data without coupling it to rendering handles.
- Decision: Keep declarative CityDefinition data separate from city-specific Three.js/Papercraft scene composition.
- Reason: Data can be validated and referenced independently while each city retains a culturally specific paper world.
- Consequences: Runtime handles are returned by the city scene builder and looked up by stable ID.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-017 — City and Landmark IDs are stable ASCII identifiers

- Status: Confirmed
- Date: 2026-12-08
- Context: Display names can change or localize while persistence and references require durable identity.
- Decision: Use lowercase kebab-case ASCII identifiers; current values are `beijing` and `temple-of-heaven`.
- Reason: Stable machine identity must remain separate from user-facing names.
- Consequences: Lightweight validation rejects empty or malformed IDs and duplicate landmark IDs.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-018 — Geographic and artistic coordinates remain separate

- Status: Confirmed
- Date: 2026-12-08
- Context: Real-world geography and a stylized local paper composition serve different purposes.
- Decision: Represent optional authoritative latitude/longitude as `geo` and local paper-world placement as `scenePosition`.
- Reason: Artistic composition must not masquerade as GIS data.
- Consequences: Beijing `geo` remains absent until an authoritative source is recorded; Temple `scenePosition` is retained.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-019 — City data is render-independent and serializable-ish

- Status: Confirmed
- Date: 2026-12-08
- Context: City definitions need a small reusable domain boundary.
- Decision: City data may contain identity, names, coordinates, mechanism identity, and radii, but not Three.js objects, Papercraft handles, DOM/storage access, callbacks, or mutable runtime state.
- Reason: Keeps validation, references, and future content loading independent of a renderer.
- Consequences: Visual layout details and Reveal handles remain in city scene modules.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-020 — Top-level scene becomes a progressive runtime orchestrator

- Status: Confirmed
- Date: 2026-12-08
- Context: The Phase 0 scene combined Beijing art and application runtime behavior.
- Decision: Extract Beijing composition first while retaining lifecycle, movement, interaction, persistence, events, and debug wiring in `src/papercraft/scene.js`.
- Reason: Establishes a useful city boundary without an unsafe all-at-once rewrite.
- Consequences: Further runtime decomposition remains possible and is not implied complete.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.

## DEC-021 — Do not introduce generic landmark geometry factories yet

- Status: Confirmed
- Date: 2026-12-08
- Context: The Temple is the only implemented complex landmark geometry.
- Decision: Standardize identity, definition, lifecycle, and runtime lookup only; keep Temple construction explicit in the Beijing scene.
- Reason: A universal geometry/reveal plugin API would be speculative at the current scale.
- Consequences: Factory abstractions are reconsidered only after another real mechanism or city creates evidence.
- Source: User + ChatGPT approval in `CT-P2-CITY-ARCH-001`.
