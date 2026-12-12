# Landmark content sources and review

P15 covers three landmarks across Beijing and Guangzhou. Stable display copy remains in `src/content/beijing.ts` and `guangzhou.ts`; sources and review metadata live in separate `sources.ts` and `evidence.ts` registries. `LandmarkContentEvidence` links a globally unique landmark ID to one or more stable source IDs and records the editorial `reviewedAt` date. `accessedAt` records when a source page was checked, not when it was published. All dates use `YYYY-MM-DD`.

## Current sources (checked 2026-12-12)

| ID | Authority / title | URL | Source type / availability |
|---|---|---|---|
| `temple-beijing-parks` | 北京市公园管理中心 · 祈年殿 | https://gygl.beijing.gov.cn/mlgy/mlgy_gyjg01/201912/t20191211_1048233.html | OFFICIAL; page opened |
| `temple-unesco` | 联合国教科文组织世界遗产中心 · Temple of Heaven | https://whc.unesco.org/en/list/881/ | AUTHORITATIVE_INSTITUTION; page opened |
| `summer-beijing-parks` | 北京市公园管理中心 · 颐和园 | https://gygl.beijing.gov.cn/mlgy/mlgy_lsmy/201911/t20191129_732237.html | OFFICIAL; page opened 2026-12-12 |
| `canton-guangzhou-culture` | 广州市文化广电旅游局 · 广州塔 | https://wglj.gz.gov.cn/ztmb/gzhyn/ajjq/4a/content/post_8928935.html | OFFICIAL; official indexed content was retrieved, direct page open failed during this review; verify again at next review |

No page images, long passages or downloaded snapshots are stored. The source links are references for independently written short descriptions, not permissions to copy media.

## Editorial audit

| Landmark | Copy reviewed | Outcome |
|---|---|---|
| 祈年殿 | Title, summary, architecture, columns/symbolism, history, paper prototype details, tip | Stable ritual and architectural facts supported by Beijing parks and UNESCO. Removed disputed exact height and narrowed history to sourced milestones. Paper mechanics are product descriptions, not historical claims. Replaced ticket/booking warning with in-scene observation tip. |
| 颐和园 | Title, summary, lake/hill landscape, broad historical milestones, paper prototype details, tip | Stable garden facts and milestones checked against the Beijing Municipal Park Administration page. The paper composition is explicitly artistic; no live prices, opening hours, booking or transport claims are included. |
| 广州塔 | Title, summary, architecture, waterfront, paper mechanism, prototype details, tip | Stable silhouette and Pearl River context supported by municipal tourism page. Paper mechanics are product descriptions. Replaced generic current-visit warning with in-scene observation tip. |

## Authoring workflow

For a new landmark, identify authoritative pages first, verify each URL, enter a source record with stable ASCII ID, exact authority/title, type and access date, then add evidence with one or more source IDs and editorial review date. Run pure registry validation and tests. Audit each title, summary, section, detail and tip as SUPPORTED, NEEDS REWRITE or REMOVE; keep only stable facts or clearly described app mechanics. If a page becomes unavailable, record that status and seek a replacement before advancing its review date. URLs may change; keep source IDs stable and update the reference with a documented review.

No automatic freshness pipeline exists. Ticket prices, hours, reservations, transport, closures and other time-sensitive travel guidance require a separate future content/update policy. Geography data provenance and map approval are separate from these editorial citations; production geography remains BLOCKED under `docs/DATA_SOURCES.md`.
