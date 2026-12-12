# Data sources

Phase 0 contains no administrative boundary data and no national map. The scene is an explicitly artistic local test card.

The Temple of Heaven content card uses stable general cultural knowledge only. Time-sensitive ticket prices, opening hours, reservation policies, and transport details are deliberately excluded. Future travel content must record its authoritative source and update date.

## Geography source policy

No production geography dataset, national outline, province boundary data, or authoritative Beijing/Temple coordinate has been integrated. The geography foundation and province preprocessing pipeline contain synthetic test fixtures only.

The preferred production source is an explicitly authorized Tianditu or natural-resources authority administrative-boundary dataset. Natural-resources standard maps are compliance and visual-reference material; publication does not by itself establish a license to transform and redistribute a machine-readable dataset. Random GitHub GeoJSON, blog downloads, public CDNs, and sources with unknown terms are not acceptable production inputs.

Before any production geography is added, record at minimum:

- provider and stable dataset ID;
- source CRS and dataset version;
- retrieval date;
- license or usage terms;
- review/approval information when applicable.

Artistic `scenePosition` values, polygon centroids, unknown-license repositories, and unsourced web data are not valid substitutes for authoritative geography. Development fixtures must be explicitly marked as non-production data.

## Storage and redistribution

Raw geography is not committed to Git by default. It may be stored or redistributed only when the recorded authorization explicitly permits that use. Derived or simplified geometry is not assumed redistributable merely because it was processed; its source terms and authorization must also permit committing the processed asset. Ambiguous terms stop production intake rather than being interpreted by the project.

Every processed dataset must retain a stable source dataset ID and processing manifest so its provider, source CRS, version, retrieval date, usage terms, projection, derived bounds, simplification tolerance, and processing version can be audited. Runtime code consumes only approved, renderer-independent processed assets and does not call a provider API directly.

## P12 production geography assessment — 2026-12-12

P13 follow-up: The unsent official inquiry drafts and reply-record template are in [`geography-inquiry/`](geography-inquiry/README.md). Preparing questions did not change the BLOCKED production decision.

**Decision: NO PRODUCTION DATA SOURCE APPROVED YET.** This assessment did not download or integrate real geography. The synthetic World Map remains synthetic. Publicly accessible maps and APIs do not themselves grant bulk extraction, derivative or redistribution rights.

### Evidence register

All sources accessed 2026-12-12. The cited pages are official or authority-hosted; their statements are paraphrased.

| ID | Authority, document and version | Direct evidence / implication | Confidence |
|---|---|---|---|
| GEO-EVID-001 | [State Council, Map Management Regulation](https://xzfg.moj.gov.cn/front/law/detail?LawID=421), Order 664, effective 2016-01-01 | Arts. 2, 10–11, 15 regulate public map compilation/review, depiction of national/administrative boundaries, and public review subject to listed exceptions. | HIGH |
| GEO-EVID-002 | [Ministry of Justice, Map Review Management Provisions](https://www.moj.gov.cn/pub/sfbgw/flfggz/flfggzbmgz/202101/t20210105_146368.html), 2006 rule as revised 2017 and amended 2019 | Review considers boundaries, completeness, final content and form. The clause for an approved public-interest map without boundary/data edits concerns when an applicant need not supply a surveying qualification certificate; it is not a blanket derived-use license or review exemption. Art. 32 addresses differences between published and approved content/form. | HIGH |
| GEO-EVID-003 | [MNR/MIIT App map notice](https://hnca.miit.gov.cn/zwgk/tzgg/tz/art/2024/art_270c90866b994bb69a020ce812de6278.html), 自然资办函〔2024〕972号, issued 2024-04-24 / posted 2024-06-07 | App operators must address required review, accurate territory/boundaries/islands, source and review-number display, and re-review after content changes. Exact treatment of this Web app requires authority confirmation. | HIGH |
| GEO-EVID-004 | [Natural-resources standard-map guidance](https://nrp.jining.gov.cn/art/2022/11/10/art_60584_2717405.html), posted 2022-11-10 | Standard maps are JPG/EPS; direct use displays review number; edited map content, including scale/crop, requires review before public use. No GIS province dataset license established. | MEDIUM |
| GEO-EVID-005 | [NGCC Tianditu description](https://www.ngcc.cn/zdchgc/tdtjs/) (2019-08-20) and [online-service policy summary](https://www.ngcc.cn/xwzx/bnyw/202401/t20240110_2222.html) (2024-01-10) | National/provincial/local nodes provide online geographic services; online service is free. Neither page grants bulk download, derived work or redistribution. | HIGH |
| GEO-EVID-006 | [Tianditu Guangzhou node](https://guangdong.tianditu.gov.cn/guangzhou/), update/version not established; [NGCC copyright notice](https://files.ngcc.cn/bqsm/) | Node advertises administrative/boundary services and developer authorization for API calls; copyright notice reserves site-content rights. No production boundary-data license established. | MEDIUM |
| GEO-EVID-007 | [NGCC public and restricted results description](https://files.ngcc.cn/xwzx/ywcg/202601/t20260113_2599.html), posted 2026-01-13 | Public 1:250k/1:1m results support social use; restricted results use application/approval. Exact province boundary layer, release, CRS and publishing rights not established. | MEDIUM |

### Candidate decisions

| Source | Established | Missing / decision |
|---|---|---|
| MNR standard maps | Approved static map references, including JPG/EPS [004]. | Machine-readable boundary, CRS and vector derivation rights unverified. **NO-GO as geometry source**; visual/compliance reference only. |
| Tianditu national and provincial nodes | Online services and developer authorization requirement [005–006]. | Exact product/release/CRS; bulk download, storage, transformation, derived/public/commercial rights and attribution. **CONDITIONAL GO for inquiry only; production blocked.** |
| Official administrative-boundary/base-geography results | Public catalog and controlled-access channels [007]. | Exact province dataset, CRS, access outcome, derivative and distribution terms. **CONDITIONAL GO for inquiry only.** |
| Natural Earth | General development/test fixture. | Not authoritative China province geography. **NO-GO for production.** |
| Third-party GeoJSON, mirrors, blogs, drives | No verified authoritative upstream and rights chain. | **NO-GO for production.** |

### Final candidate gate snapshot

`UNKNOWN` means no direct permission evidence found.

| Source | Identity | API | Download | Transform / derived work | Redistribution | CRS | Compliance path | Decision |
|---|---|---|---|---|---|---|---|---|
| Standard maps | Official approved images [004] | N/A | Static JPG/EPS confirmed | Geometry derivation UNKNOWN | UNKNOWN | GIS CRS N/A | Direct-use guidance; transformed output UNKNOWN | NO-GO as geometry |
| Tianditu | Official online service; exact boundary release UNKNOWN [005–006] | CONDITIONAL | Bulk geometry UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | Transformed-output review UNKNOWN | CONDITIONAL GO for inquiry only |
| Official results | Public catalog; exact province layer UNKNOWN [007] | UNKNOWN | Application terms UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | CONDITIONAL GO for inquiry only |
| Natural Earth | Non-authoritative fixture | N/A | Production use not assessed | N/A | N/A | N/A | Does not establish China approval | NO-GO production; DEV ONLY |
| Third-party GeoJSON | Upstream/version unverified | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | NO-GO |

### Tianditu capability matrix

Status means what the cited evidence supports; `UNKNOWN` does not mean permission. API authorization is an access condition, not data-use authorization.

| Capability | Evidence | Status |
|---|---|---|
| Online map display | Online-service description [005], subject to terms and review | CONDITIONAL |
| API calls | Developer-authorization notice [006] | CONDITIONAL |
| Administrative query / boundary service | Node advertises these services [006]; exact endpoint scope not established | CONDITIONAL |
| Geometry download; bulk extraction; local storage/cache | Direct permission not found | UNKNOWN |
| Reprojection; simplification; derived geometry | Direct permission not found | UNKNOWN |
| Paper/3D artistic transformation | Direct permission not found | UNKNOWN |
| Web/App client bundling; public repository; redistribution | Direct permission not found | UNKNOWN |
| Commercial publication | Direct permission not found | UNKNOWN |
| Source/review-number attribution for transformed output | General rules [001–003], provider-specific terms not established | CONDITIONAL |

XYZ/WMTS tiles are not a downloadable province-boundary dataset. Scraping service responses into offline GeoJSON, vectorizing standard-map images, or committing source-derived data while rights are unknown is not approved.

### Provenance contract and independent gates

An approved dataset needs: `provider`, `datasetName`, `datasetVersion`, publication/update date if known, `retrievedAt`, `sourceIdentifier`, official source page, explicit CRS, versioned license/terms, usage authorization, transformation/derived-work permission, redistribution/commercial permission, attribution, map-review requirement, and direct evidence references. The P3 schema is unchanged until a provider adapter is approved.

Each gate must be `PASS`, `CONDITIONAL`, `BLOCKED`, or `UNKNOWN`. Data-license and map-approval gates are independent.

| Gate | Required proof | Current |
|---|---|---|
| GEO-GATE-1 source identity | Named official product/release | UNKNOWN |
| GEO-GATE-2 machine-readable geometry | Province boundary dataset, not image/tile | UNKNOWN |
| GEO-GATE-3 CRS | Explicit EPSG:4490 or EPSG:4326 | UNKNOWN |
| GEO-GATE-4 access | API/download, bulk and storage permission | UNKNOWN |
| GEO-GATE-5 transformation | Reprojection/simplification permission | UNKNOWN |
| GEO-GATE-6 derived work | Extruded interactive paper expression | UNKNOWN |
| GEO-GATE-7 redistribution | Web/App/client/repository/commercial scope | BLOCKED |
| GEO-GATE-8 attribution | Source/logo/license/review-number placement | UNKNOWN |
| GEO-GATE-9 map compliance | Competent authority, final sample and updates | BLOCKED |
| GEO-GATE-10 completeness | Required provinces, special regions, islands, holes, MultiPolygon | UNKNOWN |
| GEO-GATE-11 topology | Shared borders without gaps/overlaps | BLOCKED |
| GEO-GATE-12 manifest | Auditable provenance and processing record | CONDITIONAL |

Projection, normalization, RDP simplification, extrusion, paper thickness, hover and artistic offsets may affect map content/form. Whether an existing review number covers such a result is **UNKNOWN / REQUIRES AUTHORITY CONFIRMATION**. Do not apply factual offsets to national/provincial boundaries or important islands. Independent per-ring RDP does not preserve shared-border topology: nonzero production simplification is blocked until topology-safe processing and compliance validation; a first approved production pass should use tolerance `0`. Do not silently drop disconnected polygons, holes, small islands or special regions.

### Required official inquiry (not sent)

Ask provider data/developer support for exact boundary product, version and CRS; bulk download/API and local-storage rights; reprojection, simplification and paper/3D derivative rights; Web/App/client/public-repository redistribution and commercial rights; attribution. Ask the competent natural-resources map-review authority whether transformed interactive output needs its own final-sample review, whether an original review number applies, and how updates and islands/shared borders must be handled. Possible paths are an explicitly licensed official dataset, a written Tianditu authorization, or commissioned licensed geography plus separate review.

### Production Geography Decision

**BLOCKED / NO APPROVED SOURCE.** Exact blockers: no identified machine-readable province dataset with explicit CRS; unproven bulk/local access, transformation, derivative and public redistribution rights; no confirmed final-map review path. City/capital/landmark coordinates require their own provider, CRS and terms; Beijing, Guangzhou, Temple and Canton Tower `geo` remain absent.
