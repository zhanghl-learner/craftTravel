# Latest handoff

Task: `CT-P21A-CULTURAL-GUIDE-DATA-001`
Updated: 2026-12-13 Asia/Shanghai
Starting baseline: `306cedccf87e6079a937ee3f8f39c1b61a49729f` on main, initially clean and equal to origin/main.
P20-F: accepted by ChatGPT through static engineering review; test/screenshots were Codex evidence, not an independent ChatGPT rerun.
Delivery state: P21-A data/editorial implementation complete; resolve live delivery SHA from git log and compare origin/main after push.

## Delivered

- Added five modules under src/content/guide: contracts, pure validation, generic factory/production queries, Beijing and Guangzhou static data. Three existing Landmarks × architecture/history/details = nine chapters, fifteen observations (nine cultural, six papercraft). No new content/player state, UI, hotspot or scene bindings.
- Pure context injects city/Landmark and source membership plus a fixed review-through date. Real calendar/leap-day bounds, Unicode code-point limits, ID/order/category/count/uniqueness checks and JSON-only validation. Factory accepts empty/partial sets, throws clearly on bad registration and returns detached deeply frozen stable data through a private Map. Unknown/prototype keys safely return undefined. Production coverage is tested separately from generic logic.
- Existing ContentSourceRecord registry appended two verified alternatives: canton-arup-innovation and canton-haizhu-lightning. Original four source records, all old LandmarkContent and LandmarkContentEvidence data/APIs remain unchanged. One old source-count assertion was raised from four to six and strengthened with explicit old-ID retention checks.
- New docs/CULTURAL_GUIDE.md and CULTURAL_GUIDE_EVIDENCE.md contain interfaces, content boundaries, chapter/observation claim-to-source locators and project-code evidence for paper-only statements. Both roadmaps retain historical macro Phases and append the actual P-task track. P21-B/C/D and P22 remain separate unimplemented tasks; third city deferred.

## Editorial checks actually performed

- Opened/read the original Beijing parks Temple and Summer bodies on 2026-12-13. Opened/read Arup's Chinese official PDF page 27 (zero-based page 26), Guangzhou Tower chapter, plus the Haizhu district meteorology page's 2020 maintenance body. New source titles/dates were recorded only as observed; unknown Arup publication date omitted.
- Original UNESCO access failed and system curl showed a JS/cookie challenge. Original Guangzhou culture URL failed web open and curl returned a 404 body. Python direct reads hit local TLS trust failures; system curl used normal TLS checks, not insecure bypass. Search summaries were not accepted as body verification. Guessed Arup project/English-PDF paths also failed; Chinese PDF succeeded. See evidence document for the complete access/replacement record.
- Matched all nine chapter bodies and all nine cultural observations to the exact primary paragraphs; matched all six paper observations to current source symbols. Conservative ritual/engineering context is used where broader chronology is not verified. No opening-date/ranking/symbolism speculation, tickets, routes or arrival certification. Observation IDs are not meshes/hotspots. No source images/fonts/maps/full-page copies entered Git.

## Observed engineering verification

- npm ci: exit 0; no package/lockfile/config changes. Existing ESLint deprecation notice remains.
- npm run typecheck: exit 0.
- npm run test: exit 0, 268/268 across 35 files (33 new Guide cases), retaining all 235 baseline tests. Production coverage/evidence resolution, partial/empty queries, prototype-key safety, immutability, identity/order/type/source/date/Unicode validation, old APIs/IDs and serialization/dependency boundaries covered. Semantic historical support was manually cross-checked, not inferred from unit tests.
- npm run lint: exit 0.
- npm run build: exit 0, 100 modules. Index 237.90 kB / 76.70 gzip (baseline 237.28 / 76.44); added source metadata accounts for the small change. Guide body modules are not imported by App or bundled. Existing shared model 24.24 / 9.08, lazy manager 26.20 / 12.31, harness 870.44 / 241.68 and >500 kB warning remain.
- Full Playwright: two complete runs each passed 23/23 (4.4 minutes each), zero retries. Final paper-only wording was checked separately by unit/typecheck after editorial review; it is not imported by the application. No E2E file/config/assertion changed and no new UI screenshots are required for this data-only task. Existing suite covers history/canvas, virtual discovery/preselected Journal, photo/PNG and ZIP transaction/restore behavior.
- npm audit --json and npm audit --omit=dev --json: both exit 0, zero findings.
- git diff --check: run before commit. No prohibited product/scene/persistence code or external assets changed.

## Limits and next action

- ISSUE-016 records original source availability and pre-existing old-card/prototype lookup concerns. The new Guide is independently supported and Map-safe; old copy/APIs were not silently corrected. Later editing must repeat fact-level reads and advance fixed review dates explicitly.
- ISSUE-008 OPEN; ISSUE-009 RESOLVED for audited baseline; ISSUE-014 and ISSUE-015 PARTIALLY MITIGATED. P20-F finite budget, unencrypted EXIF/GPS and backup custody risks unchanged. Production Geography BLOCKED pending P13 official written evidence; third city deferred.
- Return to ChatGPT for P21-A acceptance. Do not start UI, 3D hotspots, later cultural/visual work, P22 or map tasks automatically.
