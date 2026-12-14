# P21-D cultural evidence review

Task: `CT-P21D-CULTURAL-EXPERIENCE-POLISH-001`
Starting baseline: `341994e2283c4dccaecff64fce4cba80281f5027`
Actual review date: **2026-12-14** (Asia/Shanghai)

This is a read-only editorial audit of the existing P21 data and old Landmark cards. No Guide body, source record, evidence date, registry, or old-card copy was changed.

## Current source access

All reads used normal TLS verification and no search-summary substitution. Temporary downloads remain under `/tmp`; no page body or downloaded PDF is committed.

| Source ID | URL / status on 2026-12-14 | Actual read and support |
| --- | --- | --- |
| `temple-beijing-parks` | `https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048233.html` — HTTP 200, 13,924 bytes | Read the article body. Main paragraph 1 states the circular timber hall, triple blue glazed eaves, Qing grain-prayer use and the three-tier white-marble base; paragraph 2 describes the three-tier round base; paragraph 3 lists the 4/12/12 timber columns supporting the respective eave levels. |
| `summer-beijing-parks` | `https://gygl.beijing.gov.cn/mlgy/mlgy_lsmy/201911/t20191129_732237.html` — HTTP 200, 16,892 bytes | Read the article body. Historical paragraphs state the original name 清漪园, nineteenth-century destruction and repair, and the 1888 renaming; landscape paragraphs state Kunming Lake and Longevity Hill as the main framework, the Long Corridor at the hill foot, and pavilions distributed across the hillside. |
| `canton-arup-innovation` | `https://www.arup.com/globalassets/downloads/insights/a/arups-innovation-legacy/arup-innovation-legacy-chinese.pdf` — HTTP 200, 9,598,186 bytes, 66 pages | Parsed the PDF and extracted printed page **27** (zero-based page index 26); rendered that page to `/tmp/p21d-arup-page27.png` and inspected it. The page is headed 广州塔, labels the project 2010年，中国广州, explains the rotated floor plates forming a twisted narrowing elliptical waist, and says parametric software generated geometry/structural models and connected them to analysis and drawing software. |
| `canton-haizhu-lightning` | `https://www.haizhu.gov.cn/gzhzqx/gkmlpt/content/6/6551/post_6551443.html` — HTTP 200, 30,547 bytes | Read the published page body. It records the 2020 annual lightning-protection service and divides testing into roof interception, side-strike protection on the tower body, and the ground grounding grid. |

The current source reads support all nine Guide chapters and all nine cultural observations. No unsupported superlative, opening date, live visitor information, or exact real-world geometry claim was introduced by this review.

## Nine chapters

| Landmark | Chapter ID | Status | Actual support |
| --- | --- | --- | --- |
| 祈年殿 | `temple-form` | `VERIFIED_CURRENT` | Beijing Parks paragraphs 1–2: circular timber body, triple eaves, three-tier stone base. |
| 祈年殿 | `temple-ritual` | `VERIFIED_CURRENT` | Beijing Parks paragraph 1: Qing grain-prayer ceremony. |
| 祈年殿 | `temple-colour` | `VERIFIED_CURRENT` | Beijing Parks paragraphs 1 and 3: blue glazed roof and concentric column groups supporting eave levels. |
| 颐和园 | `summer-landscape` | `VERIFIED_CURRENT` | Beijing Parks landscape paragraph: Kunming Lake and Longevity Hill jointly organize the garden. |
| 颐和园 | `summer-renaming` | `VERIFIED_CURRENT` | Beijing Parks historical paragraphs: Qingyi Garden, nineteenth-century damage/repair, and 1888 renaming. |
| 颐和园 | `summer-built-layers` | `VERIFIED_CURRENT` | Beijing Parks landscape paragraph: Long Corridor at the hill foot and buildings distributed on the hillside. |
| 广州塔 | `canton-waist` | `VERIFIED_CURRENT` | Arup PDF printed page 27: rotated lower/upper floor plates produce a twisted, narrowing elliptical waist. |
| 广州塔 | `canton-digital-design` | `VERIFIED_CURRENT` | Arup PDF printed page 27: 2010 Guangzhou project label and parametric generation of geometry/structural models linked to analysis and drawing. |
| 广州塔 | `canton-care` | `VERIFIED_CURRENT` | Haizhu page body: 2020 lightning-protection record covering roof, tower body and grounding. |

## Fifteen observations

| Landmark | Observation ID | Kind | Status | Evidence / code anchor |
| --- | --- | --- | --- | --- |
| 祈年殿 | `temple-round-base` | cultural | `VERIFIED_CURRENT` | Beijing Parks paragraph 2: three-tier white-marble round base. |
| 祈年殿 | `temple-grain-ritual` | cultural | `VERIFIED_CURRENT` | Beijing Parks paragraph 1: central building of the grain-prayer altar. |
| 祈年殿 | `temple-blue-roof` | cultural | `VERIFIED_CURRENT` | Beijing Parks paragraph 1: blue glazed roof material and triple eaves. |
| 颐和园 | `summer-lake-hill` | cultural | `VERIFIED_CURRENT` | Beijing Parks landscape paragraph: Kunming Lake and Longevity Hill form the main framework. |
| 颐和园 | `summer-old-name` | cultural | `VERIFIED_CURRENT` | Beijing Parks historical paragraph: Qingyi Garden was renamed in 1888 during repair. |
| 颐和园 | `summer-corridor` | cultural | `VERIFIED_CURRENT` | Beijing Parks landscape paragraph: the Long Corridor runs along Longevity Hill's foot. |
| 广州塔 | `canton-elliptical-waist` | cultural | `VERIFIED_CURRENT` | Arup PDF printed page 27: twist and narrowing define the waist. |
| 广州塔 | `canton-model-tools` | cultural | `VERIFIED_CURRENT` | Arup PDF printed page 27: variable parameters generate geometry and structural models. |
| 广州塔 | `canton-lightning-system` | cultural | `VERIFIED_CURRENT` | Haizhu page body: roof interception, tower-body side-strike protection and ground grounding. |
| 祈年殿 | `temple-paper-tiers` | papercraft | `PAPERCRAFT_CODE_CHECKED` | `src/cities/beijing/scene.js` `buildTemple`, `tierSpecs`, `prismFold`: three folded polygonal volumes. |
| 祈年殿 | `temple-paper-construction` | papercraft | `PAPERCRAFT_CODE_CHECKED` | `src/cities/beijing/scene.js` `DROP_PLAN`; `src/papercraft/scene.js` `dropOffset`/`updateTempleDrop`: authored falling-tier animation, not construction history. |
| 颐和园 | `summer-paper-landscape` | papercraft | `PAPERCRAFT_CODE_CHECKED` | `src/cities/beijing/scene.js` `buildSummerPalace`, `lakePaint`, `hillPaint`: printed water, stepped hills and small pavilions. |
| 颐和园 | `summer-paper-pavilions` | papercraft | `PAPERCRAFT_CODE_CHECKED` | Same builder and stage list: water stages 0/1, hill stage 2 and pavilion stage 3; authored composition, not a park map. |
| 广州塔 | `canton-paper-waist` | papercraft | `PAPERCRAFT_CODE_CHECKED` | `src/cities/guangzhou/scene.js` `towerParts`, `towerPaint`: printed card silhouette/chevron pattern, not an engineering drawing. |
| 广州塔 | `canton-paper-assembly` | papercraft | `PAPERCRAFT_CODE_CHECKED` | Same builder plus `ASSEMBLY_TIMELINE`/`H.fold`: vertical card assembly, not real construction or lightning systems. |

## Old Landmark cards and historical source gaps

These findings are retained and were not edited because P21-D does not authorize old-card facts, source records, or lookup-API changes.

| Item | Result on 2026-12-14 | Status / risk |
| --- | --- | --- |
| Old UNESCO URL `https://whc.unesco.org/en/list/881/` | HTTP 403 with a Cloudflare JavaScript/cookie challenge; no article body was available. | `INACCESSIBLE`; historical evidence remains historical, not a current read. |
| Old Guangzhou culture URL used by the old Canton card | HTTP 404 with nginx 404 body. | `INACCESSIBLE`; old source remains unresolved. |
| Old Temple card's column-symbolism wording | The current Beijing Parks page confirms the 4/12/12 column structure and eave support but does not support assigning the symbols “four seasons / twelve months / twelve hours.” | Open P1 editorial risk for the old card; the new Guide intentionally omits the unsupported symbolism. |
| Old `getContentSource`/content registry lookup | Plain prototype-backed object lookup can return inherited keys such as `constructor`; new Guide validation uses a private Map/Set and checks source identity. | Pre-existing ISSUE-016 risk; unchanged and not used as Guide evidence. |

## Editorial conclusion

- P21 Guide data: 9/9 chapters and 9/9 cultural observations are `VERIFIED_CURRENT`; 6/6 papercraft observations are `PAPERCRAFT_CODE_CHECKED`.
- No Guide source, body, `reviewedAt`, registry, or old-card copy changed in P21-D.
- The old Landmark-card editorial gap and inaccessible legacy links remain unresolved for release review. P21-D may close as engineering work pending acceptance, but it must not be described as release-ready or as completing independent visual/editorial sign-off.
