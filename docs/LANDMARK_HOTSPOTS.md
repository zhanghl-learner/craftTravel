# Landmark detail hotspots — P21-C

Status and final executed gates are in `.ai/HANDOFF.md` / `.ai/TASK.md`. P21-B R1 is statically accepted; independent manual visual acceptance remains pending. This feature links exactly six existing observations, without a new collection task, camera movement or persistence.

## Model-backed associations

| Hotspot | Landmark | Chapter → observation | Real card and anchorKey | Card-local point |
| --- | --- | --- | --- | --- |
| temple-tier-hotspot | temple-of-heaven | temple-form → temple-paper-tiers | tier0 front wall / tier-wall | .449073871, .738399982, .0375000015 |
| temple-roof-hotspot | temple-of-heaven | temple-colour → temple-blue-roof | tier2 front roof / upper-roof | .482650399, .639217933, .0375000015 |
| summer-landscape-hotspot | summer-palace | summer-landscape → summer-paper-landscape | first printed water card / lake-surface | -3.266666651, 1.566666683, .0399999991 |
| summer-pavilion-hotspot | summer-palace | summer-built-layers → summer-paper-pavilions | stage3 main pavilion front wall / pavilion-wall | .205708206, .949999968, .0375000015 |
| canton-waist-hotspot | canton-tower | canton-waist → canton-paper-waist | waisted towerParts2 upper widening contour / waist-surface | .879999995, 9.250000318, .0399999991 |
| canton-assembly-hotspot | canton-tower | canton-care → canton-paper-assembly | towerParts0 front base card / base-surface | -.493333340, 1.116666635, .0399999991 |

These points are on actual opaque front triangles of the current cardstock meshes. Temple roof is the project's teal/blue paper expression, not reconstructed roof tiles. The Canton waist point lies on the actual widening edge of the waisted paper silhouette; it is not an engineering joint. Water/亭台 and all folds retain original construction/shape/materials. Verified prismFold body/front-holder wall/roof relationships remain builder-local; no scene.children indexing crosses the protocol. Array indices above document existing authored handles, not public identity.

Gate0 used real restored scenes, initial placement only, mesh bounds/material inspection, actual world matrices and camera→point rays against the whole rendered scene. Six first-hit depths matched within floating precision, and normal approach frames were inspected. Diagnostic scripts/artifact paths and later independent per-event world-projection measurements are recorded in HANDOFF.

## Projection and visibility

Runtime anchor metadata/maps/point arrays are frozen (Three objects themselves are not); lookup is scoped by both landmarkId and anchorKey.

The separate observer RAF is registered after H.start registers its renderer loop. Source inspection confirms H.onStep precedes final camera placement, so no projection is taken there. Observer updates world/camera matrices then transforms each actual card-local point and checks camera-space forward, clip depth and viewport. CSS canvas rect controls offset/size; DPR is not multiplied into CSS positions. Actual anchor diamond stays at that coordinate; the label uses a listed offset (14,-19),(-150,-19),(14,-65),(-150,28),136×38CSSpx. Those offsets are layout, not projection error. Unsafe viewport/UI/label intersections hide the lower-priority label deterministically; no edge arrow is fabricated.

A candidate must independently belong to its current city/landmark, be REVEALED, discovered in the authoritative Progress repository, within the existing strict interaction radius, and attached to a visible finite real surface. Scene interaction must be ACTIVE. Cached meshes are raycast without ignoring the target landmark. The nearest visible material-bearing hit must match anchor distance within .002paper units; nearer same-building or foreground surfaces hide it. Current model prints use opaque materials (alphaTest0), and card cutouts are geometric. Ray testing does not sample texture alpha; future transparent materials are conservatively occluding and require renewed visual checks. Thin front/back cardstock and edges remain real geometry, not two-sided visibility exemptions.

Sampling uses a nominal30Hz RAF-timestamp gate, coordinates quantized to.5CSSpx, unchanged snapshots suppressed. Suspended/hidden/transition-gated observers emit one empty snapshot and skip matrices/rays. Browser RAF itself remains registered to detect natural resume; it does not advance physics. Dispose cancels that RAF and request/resize/gate listeners before scene disposal. UserTiming projection entries are immediately cleared after queuing observation, avoiding an accumulating production log; no FPS/GPU/heap guarantee follows from software Chromium timings.

## Event and UI ownership

`crafttravel:hotspots` is a readonly JSON-like `{instanceId,cityId,markers:[{hotspotId,x,y}]}` snapshot, never an authorization. `crafttravel:request-hotspots` asks for one fresh snapshot; resize also invalidates it. `crafttravel:hotspots-gate` only suppresses observer work at the existing synchronous App transition boundary. No scene-loading/history/Lease semantics are changed.

The overlay listener captures actual Host facade identity and validates current generation/transition, instance/city, registered IDs, finite coordinates and uniqueness. Its cache is generation- and reading-cycle-scoped, rather than a cityId/string-ID authority. Modal opening hides keyed DOM; closing requests a fresh current snapshot before restoring valid hotspot focus, with card/destination fallback. Old generation callbacks cannot rebind to current ownership. The overlay owns local snapshot state; it does not make App rerender every projection sample.

Both card and hotspot actions use the same user-only openBook path and unchanged GuideSessionOwner / bound acquire. Hotspot action revalidates complete registry/Guide/chapter/observation/Progress ownership; no fake landmark/close-card events or card creation. Native modal, errors, independent other owners, StrictMode attachment handling and COVERING retention remain P21-B behavior. Ordinary card entry starts at chapter0. A hotspot opens its approved chapter and body-only observation position, with a border and readable location announcement; navigation changes clear the target. Source bodies/dates remain original. No new data write, route, renderer, visible 3D geometry, account or network request.

## Verification boundary

Real App tests use actual button click/Space and automatic simulation, with only initial existing placement helpers. Per-event oracles derive real mesh world points and current camera projection separately in tests. Frozen fields and root/target release tolerance remain B1/B2/R1 standards. Pure tests exercise unsafe mappings/targets/snapshots, clip/rect/depth/layout and real Three box/ray geometry with controlled RAF disposal/throttle/gates. Browser negative/rollback/fault and OS/audio/profiling limits are explicitly listed in HANDOFF rather than inferred from pure tests.375×667 is Reader layout only; no expanded mobile3D claim. Formal independent visual acceptance is still required.

P21-C closeout: COMPLETE pending ChatGPT review, Gates0–3 passed.355/355unit(41files), types/lint/build/audits0/patch/protected checks; consecutive51/51E2E15.2/15.4m,zero retries on identical frozen source/tests. Six real targets confirmed; both runs root/target residuals0 and max per-event anchor error.309679CSSpx. Aggregate bundle+12687bytes/+5630gzip; original shared warning retained. Final logs/screens/JSON and diagnostic failures in HANDOFF. Independent manual visual acceptance pending; no next task.

## P21-D presentation polish

The six associations, anchor points, projection/occlusion protocol and publication events remain unchanged. The pure layout export `HOTSPOT_LABEL_SIZE` and App CSS both use a 136×44 CSS-px box; offsets preserve the 12px viewport and 5px occupied-area clearances. Labels use a restrained warm paper edge/shadow, hover/active states and a clearer 8px diamond at the actual anchor; focus is a 3px solid ring.

If a focused label is legitimately removed by a newer fresh snapshot (for example Summer Palace natural camera drift), `LandmarkHotspots` waits one microtask to confirm disconnection and hands focus to the retained card entry or Travel Destination fallback only when no other element is active. It never restores an old marker, relaxes occlusion, steals focus after another action or acquires ownership from a snapshot. P21-D full runs retained zero root/target residuals and max anchor error below 0.31 CSS px at the tested states. Independent manual visual acceptance remains pending.
