# Cultural Guide data foundation — P21-A

Current status: resumed P21-B R1 implements the production Reader above accepted A/B1/B2 foundations. Final verification/acceptance is tracked in HANDOFF/TASK; earlier sections below retain historical delivery boundaries.
This iteration adds data, pure validation, source-backed editorial content and queries. Three existing Landmarks have nine ordered chapters and fifteen observations (nine cultural, six papercraft). It adds no UI, scene hotspot, model binding, navigation, learning/discovery state or persistence. Guide modules are not imported by App; current cards still consume the original LandmarkContent and LandmarkContentEvidence.

## Contract and APIs

`src/content/guide/types.ts` defines LandmarkGuide → ordered GuideChapter → GuideObservation. Stable cityId/landmarkId resolve through the existing CityDefinition registry. A registered Landmark may have zero or one Guide; missing or unknown IDs return undefined without a fallback. Chapters appear exactly once in architecture → history → details order. Chapter IDs are unique within their Guide; observation IDs are unique across all chapters of that Landmark. IDs identify content, not existing meshes, world positions or interactive hotspots.

`validateLandmarkGuide(value, context)` is pure: city/Landmark membership, source membership and the maximum review date are injected. It validates required fields, order/counts/categories, uniqueness, code-point limits and evidence. Calendar dates include leap-year/month/day checks. It never reads the system clock; the production context is explicitly capped at the actual editorial review date 2026-12-13. Future edits must update their evidence and the reference date together after review. Existing isContentDate and old content-validation semantics remain unchanged.

Title/observation title ≤40 Unicode code points; introduction ≤120; chapter body ≤350; observation body ≤180; one to three observations per chapter. Non-empty text is required and nothing is truncated. Each chapter and every cultural observation has nonempty, unique, resolvable source IDs and a valid review date. Papercraft observations describe only the project's artistic representation. The structural validator does not decide whether sources actually support a sentence: the separately reviewed evidence table is mandatory.

`createLandmarkGuideRegistry(guides, context)` accepts empty and partial sets; it throws an explicit Invalid LandmarkGuide error on invalid/duplicate records. It clones JSON-like input and deeply freezes returned Guides and their list. The private Map prevents prototype-key lookup surprises. Repeated queries return stable immutable references. Production APIs are `getLandmarkGuide(landmarkId)` and `listLandmarkGuides()`, exported from `src/content/guide/registry.ts`. Production coverage is an independent test, not a city-specific rule in the factory.

All Guide data is static, readonly, serializable and detached from renderers. Runtime handles, accessors, callbacks, cycles, nonplain objects and unknown fields are rejected. Existing ContentSourceRecord is the sole source registry; two verified Guangzhou alternatives were appended without replacing the four previous source records or changing any old LandmarkContentEvidence link.

## Editorial scope

- Temple: overall round form/tiers, Qing grain-prayer use, roof colour and column-supported eaves. The history chapter stays with verified ritual context; it does not infer a building chronology from inaccessible UNESCO material or attach unsupported colour/column symbolism.
- Summer Palace: lake/hill relationship, old name and nineteenth-century repair/1888 renaming, corridor/hillside layers.
- Canton Tower: rotating/narrowing form, a conservative account of the 2010 project and digital design tools, and documented lightning-protection maintenance. Project-year metadata is not an opening date. No world-record, visitor-service, price, booking, transport, current-ranking or geolocation claims are included.

`CULTURAL_GUIDE_EVIDENCE.md` records successful primary-source reads, failures/replacement paths, each chapter/cultural observation claim and every papercraft observation's project-code anchor. Source pages were actually opened/read; search snippets were used only to find alternatives and never accepted as the supporting body. No external images/fonts/audio/maps or full webpage copies are committed.

## Future connection points and boundaries

P21-B may consume the optional Guide API in a separately approved generic booklet UI. P21-C may associate stable observation IDs with separately authored scene details only after its mapping design is approved. Those detailed designs are not implemented here. P21-D remains a later cultural/visual closeout. P22 dual-city Landmark expansion requires design; third city remains deferred. These P task numbers are not claims that the historical nationwide-map Phase 1 is complete. Production Geography stays blocked pending P13 written evidence.

Old source/content/evidence contracts, CityDefinition, Progress V1, Journal/Backup V1, photo/PNG/ZIP features and current interaction/UI remain unchanged. No new dependency or runtime network call exists. The source registry's new metadata can appear in the bundle because old cards already import that registry, but the Guide chapter content itself stays outside the production app graph until a later UI task.

## P21-B integration audit — blocked (2026-12-13)

P21-A has received static ChatGPT engineering acceptance. During P21-B's mandatory input audit, the existing click destination continued to drive the hero while a native modal and keyboard barrier were active. The historical deterministic reproduction is documented in SCENE_SUSPENSION.md (original source at commit 3481488); it is a diagnostic of an unmet requirement, not a shipped reader. See ISSUE-017/HANDOFF for code anchors and numeric evidence.

The approved React-only scope cannot cancel/suspend closed-over scene destinations and harness steering, or guarantee stationary camera/construction behavior without a scene suspension contract. No production UI, new event, Guide data or scene change was made. A separately approved owned-adapter suspension/resume design or an explicit revision of the stationary-scene requirement is needed before continuing P21-B. P21-C/D and P22 remain unstarted.

## P21-B0 feasibility result

The approved owned-adapter suspension task stopped BLOCKED at gate 6.1: real dual-city callback freezing works, but restoring the automatic loop retains private motion after clearing owned destination. No supported production reset exists; no reader UI, capability or lease API was delivered. See SCENE_SUSPENSION.md for 4-case measured evidence and proposed decisions. P21-A remains accepted, P21-B actual UI pending.

## P21-B1 controlled lifecycle foundation

User explicitly approved a verified minimal local harness lifecycle extension. It now exposes a synchronous instance controller and shared optional city interaction capability, with private/owned intent cancellation and no-time-catch-up resume. This supersedes B0's missing-API blocker at the bottom layer only. No production Guide reader or Host lease integration is included; ordinary cards remain unchanged. See PAPERCRAFT_EXTENSION.md and HANDOFF. ISSUE-017 remains partially mitigated/pending integration and acceptance; P21-A accepted, later tasks unstarted.

## P21-B2 Host ownership foundation

B1 is accepted through ChatGPT static engineering review; its test evidence was Codex-executed. B2 adds generation-bound Host facade/independent leases above the unchanged B1 capability and a synchronous app-side transition binding contract. A future Reader must hold only its lease, acquire successfully before opening, and avoid early-resuming an outgoing instance during navigation. No production Reader, focus trap, chapter/source UI or hotspot is implemented; ordinary cards remain unchanged. ISSUE-017 remains partially mitigated until that real integration and acceptance. Ownership API/errors/close pseudocode are in SCENE_SUSPENSION.md; actual verification state is in HANDOFF.

## Resumed P21-B R1 — product Reader

P21-A/B1/B2 have received ChatGPT static engineering acceptance (historical test evidence remains Codex-executed); B0 diagnosis accepted. The sections above record their delivery-time boundaries. R1 now provides the actual generic Reader above the unchanged data and ownership foundations.

After virtual discovery, click a nearby completed model, then “翻开文化手册” on its existing introduction card. The entry requires actual current-city Landmark membership, discovered Progress and a matching Guide. The three chapter kinds are labelled 建筑之美 / 历史故事 / 细节探索; every open starts at the first chapter. Previous/next stop at the ends and chapter buttons permit free selection. Closing returns to the retained card/opener without close-card, discovery, Journal writes or URL/history changes.

Culture and project papercraft observations have separate text labels and layouts. All body/observation text is rendered directly, without truncation/HTML injection. Chapter and observation evidence retain their own review dates and sources; missing/mismatched source identity produces a visible fallback. Parsed http(s) references open with noopener noreferrer, other references remain text. Historical editorial review is not live source availability. No external page/media is loaded by the Reader and no new assets are added.

The native modal makes the scene/card/navigation inert; scoped Tab/Shift+Tab cycling, initial close-button focus and Escape-only Reader closure preserve keyboard access. Header/navigation/footer remain reachable while the body scrolls independently. Chapter changes reset body scroll and announce a short status without stealing focus. Warm cardstock layers, matte colour and scoped CSS reuse paper-button/fonts; reduced-motion disables the entry animation. The375×667 check is Reader layout only, not mobile 3D acceptance.

A pure GuideSessionOwner holds one successful valid B2 Lease. Open is user-action-only and checks the bound Host facade identity plus the live transitionLock; stale callbacks are additionally scoped to a unique reading-session identity. It never queries a replacement generation to acquire from an old closure. Normal close releases once and respects other owners; resume failure is a persistent visible error with normal navigation available. A failed dialog display closes/releases the session rather than leaving an invisible freeze. COVERING hides the Reader but retains ownership until Host invalidation. Transition completion discards stale ownership; if the original generation unexpectedly remains, it releases that hidden session and reports it. No transition timing/history/rollback behavior changes.

Production main already enables StrictMode. City consumer attachment cleanup uses an identity-fenced microtask to distinguish synchronous effect replay from actual unmount; it is not a timer for navigation or generation guessing. Modal effect cleanup only restores its own dialog/body overflow and never releases ownership. User events and explicit transition boundaries own acquire/release. Tests, observed limits and final delivery status are recorded in HANDOFF; no hotspots, rewards, learning progress or reading persistence are added.

## P21-C — six optional scene observations

P21-B R1 is statically accepted; independent manual visual acceptance remains pending. The six associations in LANDMARK_HOTSPOTS.md now connect real cardstock surfaces to existing Reader observations. Nearby completed/discovered landmarks expose eligible paper buttons; pointer/Enter/Space/touch use the same original Lease/session opening path. No-card hotspot opening leaves no card afterward; an existing introduction card is retained. “返回纸艺场景” restores a fresh valid hotspot or a safe focus fallback. Ordinary “翻开文化手册” still begins at chapter0 and returns to the card. Hotspots add no rewards, route, data write, movement or camera positioning.

The Reader accepts only a valid chapter/observation belonging to its Guide. It scrolls its own body to the target and outlines it; initial close-button focus remains, with a readable location announcement. Selecting another chapter clears the target; reopening gets a distinct reading cycle. All9chapters/15observations and their evidence remain original. Project papercraft explanatory suffixes distinguish the actual linked items from unlinked reading-only observations; factual bodies/source dates are not edited. See HANDOFF for actual P21-C verification rather than inferring final acceptance from this implementation description.

## P21-D Reader polish

P21-D preserves the same Guide data, native dialog, focus cycling, body-only scroll, source rendering and session/Lease behavior. Presentation changes only: header/navigation/footer controls have a 44px minimum height, desktop labels use 12px type, narrow navigation uses 13px, footer status uses 11px, source summaries gain padding, and the targeted observation combines its outline with a warm background. Old-card/Travel Desk/Journal buttons share a 40px minimum height and clearer focus ring; low-contrast supporting copy is darkened. The guide hint states that paper labels are optional reading entries. Current-source review on 2026-12-14 confirms all existing Guide claims without allowing runtime fetching or editing data. Independent visual acceptance remains pending.
