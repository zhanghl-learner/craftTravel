# Sandbox runtime compatibility boundary

Task history: `CT-P22A-SANDBOX-VISUAL-PROTOTYPE-001`, art rework `CT-P22A-R1-SANDBOX-ART-QUALITY-001`
Status: future integration notes only. P22-B Runtime and all formal-product migration are **not implemented**.

R1 changes only the prototype's visual implementation. It preserves the local handle, renderer/canvas/RAF/observer ownership, input/camera/movement/construction contracts and storage isolation described here. The final prototype now uses curved Temple surfaces/instanced details, shared-vertex smooth terrain, procedural local stone/grass/roof/wood textures and three vegetation silhouettes; none of this creates a Runtime, Host Lease, Product Progress write, Guide anchor or hotspot. The current budget is ≤200 draw calls / ≤150k triangles with observed default 187 / 73,960 and 9 owned textures. Remount/release recreates the same resource counts. See `docs/SANDBOX_ART_QUALITY_REVIEW.md`; all P22-B work below remains unimplemented.

R2a adds only a separate asset-review page (`sandbox-assets-preview.html`) and local GLBs under `src/sandbox/assets/`; it does not alter `sandbox-preview.html`, movement/camera, construction, or Runtime compatibility. The viewer uses one Three renderer and existing `GLTFLoader`, with explicit unmount/remount, unique resource tracking and late-load/failure cleanup, but it is still not a `MountedScene`, `CityInteractionLifecycle`, SceneHost consumer or Lease owner. The Blender Temple's six semantic empties are future asset attachment candidates, not P21 hotspot anchor keys or Progress milestones. R2a does not implement R2b landscape, R2c camera/exploration, P22-B Runtime, formal content/anchor migration or production delivery. See `docs/SANDBOX_ASSET_BENCHMARK.md`.

R2b adds a separate `sandbox-landscape-preview.html` and independent `src/sandbox/landscape/**` single-camera walkable landscape using derived GLBs under `src/sandbox/assets/landscape/`. It reuses only pure sandbox helpers and has its own local surface/obstacle rules, GLTFLoader, one renderer/canvas/RAF, resource ownership and visibility cleanup. It still does not implement `MountedScene`, `CityInteractionLifecycle`, SceneHost/Leases, Progress/Guide/hotspot/Journal integration, formal navigation or the old product's papercraft suspension. The land/surface/bridge model described in `docs/SANDBOX_LANDSCAPE_REVIEW.md` is an artistic R2b contract, not a NavMesh, global pathfinder or future runtime API. R2c and P22-B remain unimplemented; formal product loaders must not import these files.

## Current isolated prototype

`src/sandbox/scene/createPrototype.ts` exports `mountPrototype(container, options)`:

- Creates one `WebGLRenderer`, one canvas, one orchestration RAF and one `ResizeObserver`.
- Owns its Three.js geometries/materials through `ResourceBag`; disposal is idempotent and removes the canvas, RAF, listeners and observer.
- Uses an orthographic orbit/zoom camera, local movement state, local construction clock and local pointer/keyboard input.
- Returns a small read-only `getSnapshot()` plus local `previewConstruction`, `resetView` and `dispose` actions.
- Mirrors state into explicit preview DOM data; it does not create a `window.__craftTravel` or other product global.
- Writes no `crafttravel:progress`, Journal, Guide, URL/history or network state.

This handle is intentionally **not** a `MountedScene` or `CityInteractionLifecycle`. It does not participate in `SceneHost`, generation-bound suspension access, Symbol leases, navigation or `GuideSessionOwner`.

## Differences from existing product contracts

| Existing contract | Current sandbox | P22-B work required before reuse |
| --- | --- | --- |
| `MountedScene { instanceId, interaction?, dispose() }` | Prototype handle has mounted/disposed snapshot, no stable `instanceId` or interaction capability | Add a thin P22-B adapter around `mountPrototype`; do not make the preview page a Host or add a generic runtime framework. |
| `CityInteractionLifecycle { state, suspend, resume, isSuspended }` | Input can be cleared and the local RAF can stop when the tab is hidden, but there is no product suspension state machine or exact resume contract | Implement an owned semantic camera/input/construction suspension controller and prove freeze + low-residual resume before exposing the capability. Hidden-tab stop is not Lease acceptance. |
| `SceneHost` generation-bound leases | None | P22-B must own the committed instance, invalidate it before disposal and wrap it in the existing `createSceneSuspension` API. Old closures must never acquire/release a replacement instance. |
| Product StrictMode/Reader ownership | Native preview buttons only | Reader acquisition remains user-action-only. Sandbox snapshots/DOM state must never authorize a Lease or open a modal. |
| Navigation transition gate | Preview page is standalone | A future mount must use the existing synchronous transition lock and hide/retain ownership through COVERING without early resume. |
| Product input routing | Direct canvas pointer/wheel and window WASD/arrow handling | Future adapter must preserve modal inertness, button focus, Escape/Tab and the existing Reader input barrier. Keyboard must not move a suspended city behind a dialog. |

## Camera and movement differences

- The sandbox uses a limited orthographic camera (default yaw −32°, pitch 50°, viewSize 42; pitch 44–58°, viewSize 22–50°) with drag rotation, wheel zoom, mild player follow and reset. Existing cities use the Papercraft harness camera/follow/depth-of-field system.
- Sandbox movement is camera-relative direct steering with a rectangle walk bound and one simple Temple circle obstacle. It is not a NavMesh or pathfinder and does not support general obstacle routing.
- A future P22-B adapter must keep camera/input ownership explicit: either the sandbox remains the sole camera controller for its mounted instance, or camera control is delegated through a typed capability. Two simultaneous camera controllers must not run.
- The sandbox samples its own visible terrain triangles (`sampleTerrain`) and the entrance-plaza top (`sampleWalkableHeight`). A future city scene may not substitute a separate analytic height function without matching the visible mesh.
- The sandbox's camera follow, collision radius and reset behavior are prototype-local artistic choices, not changes to the formal CityDefinition, movement semantics or landmark radii.

## Progress, discovery and construction

- The default static model and “预览营建” replay are local presentation states only.
- `CONSTRUCTION_DURATION = 3.4s` is a repeatable showcase, not a historical construction claim and not the formal Landmark lifecycle reducer.
- P22-B must decide how proximity/direct user action maps to the existing `Discovery / Presence / Reveal` contracts. The prototype currently does not trigger construction by proximity and does not persist discoveries.
- Any eventual mapping must write stable Landmark IDs through `src/progress/`, only after the formal reveal-complete event. It must not persist transforms, camera, animation elapsed time or scene handles.
- Reduced motion currently snaps the preview build to its completed state; a future product adapter must retain the same non-animated completion semantics.

## Guide, cultural content and hotspot compatibility

The semantic Temple groups are named `base`, `hall`, `roofLower`, `roofMiddle`, `roofUpper` and `finial`, providing future attachment points. They are **not** wired to the P21 hotspot registry and must not be treated as existing `anchorKey` equivalents.

- P21-C anchor keys (`tier-wall`, `upper-roof`, etc.) and anchor points target the old paper meshes. They cannot be copied into the solid low-poly model without new mesh-level verification.
- P21 papercraft observations describe folded paper tiers/cards. A future solid model would require separately approved factual/editorial copy updates for the six observations; P22-A does not edit Guide bodies, sources, review dates or registry records.
- Cultural observation IDs and evidence remain stable inputs; migration must preserve real/cultural versus project-papercraft distinctions and cannot claim a paper-art explanation still describes solid low-poly geometry.
- A future hotspot publisher may reuse the existing CSS-rect/depth/occlusion protocol only after anchoring to real visible meshes in this renderer. Any new G-buffer/raycast semantics need separate evidence; decorative labels must not imply an unverified architectural symbol.

## Rendering, resources and performance

- Current prototype target values: draw calls ≤200 (R1 observed 187 at default, 162 during the captured build stage), rendered triangles ≤150k (R1 observed 73,960 default), DPR capped at 2, one 2048 shadow map, no post-processing and nine locally generated textures; no file/network texture asset.
- `ResourceBag` disposes each tracked geometry/material once. Renderer context loss, canvas removal, listener cleanup and observer cleanup are handled in `dispose()`.
- The prototype mirrors visible state into DOM every ~100ms; that is diagnostic UI, not a state store or production protocol.
- The current scene uses `MeshStandardMaterial` with matte roughness, smooth shared-vertex terrain, curved roof surfaces, selective low-poly faceting, vertex colours, instance colours and owned local `CanvasTexture` maps. A future integration must re-check GPU memory/context count and renderer budgets in its actual Host lifecycle; P22-A R1 does not claim continuous painted-frame latency or hardware GPU health.
- The independent `sandbox-preview.html` entry is not included by the existing production build configuration. No Vite/config/dependency change was made; P22-A does not claim production delivery of the renderer.

## Recommended P22-B capability set

Before any formal replacement, a separately approved P22-B task should provide:

1. A typed adapter returning `MountedScene` plus a real `CityInteractionLifecycle`, with `instanceId`, deterministic mount/dispose and resource/listener ownership.
2. A semantic pause/suspend/resume contract that freezes input, movement, camera follow, construction and rendering without snapping, time jump or residual motion; reduced-motion behavior remains deterministic.
3. Explicit camera and input ownership under modal Reader/navigation transitions, using the existing Host/Lease APIs rather than preview DOM commands.
4. A state-to-domain bridge for stable city/landmark IDs, Progress writes only at approved milestones, and no data write from reading/preview.
5. A separately reviewed visual/content mapping for any hotspot/anchor rerouting and papercraft-copy corrections.
6. Real-browser lifecycle evidence for StrictMode, Back/Forward, Desk/city switching, resize/DPR, remount and disposal, plus storage-isolation checks.

P22-A preceded these capabilities. P22-B0 adds the single-instance suspension control on
`mountLandscape` and validates it in isolation. The remaining adapter and product integration
work is tracked separately under ISSUE-021. See [lifecycle compatibility](SANDBOX_LIFECYCLE_COMPATIBILITY.md).
