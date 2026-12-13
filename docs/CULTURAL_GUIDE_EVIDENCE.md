# Cultural Guide editorial evidence

Reviewed by Codex on **2026-12-13** (Asia/Shanghai). This is an editorial cross-check record, not a statement that ChatGPT independently repeated the reads. All production bodies were manually matched against the paragraphs below after writing. Tests check references/structure, not historical truth.

## Actual source access

| sourceId | Actual title / primary reference | Outcome and locator |
| --- | --- | --- |
| temple-beijing-parks | [祈年殿 — 北京市公园管理中心](https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048233.html) | Opened successfully in web tool. Page date 2019-12-11. Main paragraph 1: form/roof/ritual function (tool line 14); paragraph 2: round stone platforms (line 16); paragraph 3: columns and supported eaves (line 18). |
| summer-beijing-parks | [颐和园 — 北京市公园管理中心](https://gygl.beijing.gov.cn/mlgy/mlgy_lsmy/201911/t20191129_732237.html) | Opened successfully. Page date 2019-11-29. Historical paragraphs lines 12–17; landscape line 19; hillside/corridor line 22. Service/pricing paragraphs were excluded from Guide content. |
| canton-arup-innovation | [奥雅纳持续创新之旅（广州塔章节）](https://www.arup.com/globalassets/downloads/insights/a/arups-innovation-legacy/arup-innovation-legacy-chinese.pdf) | Official Arup PDF opened successfully, 66 pages. PDF page 27 (zero-based page 26), heading 广州塔. Relevant text lines 620–635: rotating upper/lower floor geometry, narrowing elliptical waist, parametric geometry/structure/analysis software; project label 2010年，中国广州. No publication date was inferred. |
| canton-haizhu-lightning | [海珠区气象局开展广州塔“小蛮腰”防雷科技服务](https://www.haizhu.gov.cn/gzhzqx/gkmlpt/content/6/6551/post_6551443.html) | Official government page opened successfully. Published 2020-09-22, body paragraphs at tool lines 51–52. 2020 maintenance record and the three inspection areas. Contemporary height-ranking language was intentionally not reused. |

Two new source records (the Arup chapter and Haizhu maintenance page) use the existing ContentSourceRecord registry. The original four IDs, access dates and old Landmark-level evidence were preserved. The fixed source-count test increases from four to six and explicitly retains all four prior IDs.

## Failed reads and replacement choices

- Existing temple-unesco URL `https://whc.unesco.org/en/list/881/` and its `/description/` path returned web-tool accessibility errors; a system-curl read showed a JavaScript/cookie challenge, not the article. None of the new Guide facts depend on that unread body. Temple history is limited to the Qing prayer-for-harvest function directly supported by the parks page.
- Existing canton-guangzhou-culture URL `https://wglj.gz.gov.cn/ztmb/gzhyn/ajjq/4a/content/post_8928935.html` repeatedly failed web open; system curl returned a “404 Not Found” body. Search results exposed cached text, but it was not counted as a successful full-page verification. Existing card link/data was not altered. Official Arup and Haizhu sources support the narrower new Guide instead.
- Initial direct Python HTTPS reads of Guangzhou/UNESCO/Arup failed local certificate-chain verification. System curl with normal TLS verification was tried instead; no insecure TLS bypass was used. Arup's guessed `/projects/canton-tower/` route returned its 404 page; the initially found English PDF URL was inaccessible via web. The Chinese official PDF above was successfully opened and read.
- Guangzhou Tower's homepage and the Guangzhou cyberspace-office alternative failed web open and were not cited. Search-engine summaries, secondary travel pages and conflicting opening/completion dates were not used to fill gaps.

Successful web-read references for this session: parks Temple turn36view0/turn41view2; parks Summer turn36view2; Arup turn42view1/turn43view0 at PDF page 26; Haizhu turn42view2. These labels aid session trace review; canonical links and paragraph locators above remain the durable evidence. Temporary curl HTML was kept under `/tmp` only, never committed.

## Chapters and cultural observations

The table lists the factual portion of each text. Reader prompts (such as tracing a silhouette) are editorial suggestions, not additional historical assertions. Review date for every row: **2026-12-13**.

| Landmark ID | Chapter / observation ID | Specific supported claim | sourceId | Body locator |
| --- | --- | --- | --- | --- |
| temple-of-heaven | temple-form | Round wooden hall, three eaves and three platform tiers | temple-beijing-parks | Main paragraphs 1–2 |
| temple-of-heaven | temple-round-base | Hall above a three-tier white-marble round platform | temple-beijing-parks | Main paragraph 2 |
| temple-of-heaven | temple-ritual | Qing prayer-for-grain ceremonial use | temple-beijing-parks | Main paragraph 1 |
| temple-of-heaven | temple-grain-ritual | Central building of the grain-prayer altar | temple-beijing-parks | Main paragraph 1 |
| temple-of-heaven | temple-colour | Blue glazed roof and concentric column groups supporting eave levels | temple-beijing-parks | Main paragraphs 1 and 3 |
| temple-of-heaven | temple-blue-roof | Blue glazed roof material only; no unverified symbolism asserted | temple-beijing-parks | Main paragraph 1 |
| summer-palace | summer-landscape | Lake/hill organize the garden and its hillside architecture | summer-beijing-parks | Landscape paragraph, line 19 |
| summer-palace | summer-lake-hill | Kunming Lake and Longevity Hill form the overall framework | summer-beijing-parks | Line 19 |
| summer-palace | summer-renaming | Former Qingyi Garden, nineteenth-century damage/repair and renaming in 1888 | summer-beijing-parks | Historical paragraphs, lines 12–14 |
| summer-palace | summer-old-name | Qingyi Garden's renaming amid repair | summer-beijing-parks | Line 14 |
| summer-palace | summer-built-layers | Long Corridor at the hill foot and buildings distributed on the hillside | summer-beijing-parks | Line 22 |
| summer-palace | summer-corridor | Long Corridor's hill-foot relationship | summer-beijing-parks | Line 22 |
| canton-tower | canton-waist | Rotation and a narrowing elliptical waist shape the silhouette | canton-arup-innovation | PDF p27, first paragraph |
| canton-tower | canton-elliptical-waist | Twist/narrowing as visual form; no structural superlative | canton-arup-innovation | PDF p27, first paragraph |
| canton-tower | canton-digital-design | Project labelled Guangzhou 2010; parametric software links geometry/structure/analysis/drawing | canton-arup-innovation | PDF p27 project-year label and second paragraph |
| canton-tower | canton-model-tools | Variable parameters generate geometry and structural models; year is not used as opening date | canton-arup-innovation | PDF p27, second paragraph |
| canton-tower | canton-care | 2020 maintenance record includes top, tower-body and ground facilities | canton-haizhu-lightning | Body paragraphs 1–2 |
| canton-tower | canton-lightning-system | Inspection divisions: interception at top, side-strike protection, ground connection | canton-haizhu-lightning | Body paragraph 2 |

## Papercraft observations: project evidence, not external history

Reviewed against existing source code on **2026-12-13**. No visual or scene behavior was changed. These IDs are new content identifiers only, not shipped 3D hotspot handles.

| Landmark ID | Observation ID | Project-only claim and anchor |
| --- | --- | --- |
| temple-of-heaven | temple-paper-tiers | `src/cities/beijing/scene.js`, `buildTemple`, `tierSpecs`, `prismFold(polygon(...))`: three folded polygonal volumes. This observation describes only folded model geometry; the real circular form is stated separately in the sourced cultural chapter. |
| temple-of-heaven | temple-paper-construction | `src/cities/beijing/scene.js`, returned `dropPlan: DROP_PLAN`, `tierHandles`; `src/papercraft/scene.js`, `updateTempleDrop` and `dropOffset`. The animation is an authored paper assembly, not documentary timber construction or chronology. |
| summer-palace | summer-paper-landscape | `src/cities/beijing/scene.js`, `buildSummerPalace`, `lakePaint`, `hillPaint` and composition comments: printed lake, stepped hills, small folded pavilions; explicit symbolic/non-geographic plan disclaimer. |
| summer-palace | summer-paper-pavilions | Same `buildSummerPalace` stage list: water stages 0/1, hill stage 2, folded pavilions stage 3. Placement/count is authored and is not real-world routing. |
| canton-tower | canton-paper-waist | `src/cities/guangzhou/scene.js`, `towerParts` silhouette point arrays and `towerPaint` chevron/stripe marks: printed/card representation, not exact steel shop drawings. |
| canton-tower | canton-paper-assembly | Same `towerParts`/sign, `ASSEMBLY_TIMELINE` and `H.fold` sequence; `buildGuangzhouScene` ground-paint river composition. Paper raising is not physical construction or a model of lightning systems. |

## Editorial exclusions and follow-up

No unsupported legends, numerical symbolism, new heights/rankings, precise completion/opening dates, route/booking/ticket advice or physical-visit verification were added. The Temple and Canton history chapters deliberately use narrower verified functional/engineering context, as permitted by P21-A. Existing Temple column-symbolism phrasing and unrestricted prototype-key behavior in old content/source lookup code were observed during read-only review; neither was changed or newly used as Guide evidence. Any old-card editorial/API correction needs a separate approved task. Source availability can change after this review; future editorial changes must repeat fact-level checks and advance review dates explicitly.
