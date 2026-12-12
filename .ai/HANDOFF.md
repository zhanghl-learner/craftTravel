# Latest handoff

Updated: 2026-12-12
Task: `CT-P12-GEO-SOURCE-001`
Starting baseline: `842df63a53d789370256aa49b6159a34af507d9b` on `main`
Status: Research and evidence gate complete; production geography remains blocked.

## Research and evidence

Reviewed the State Council Map Management Regulation, Ministry of Justice Map Review Management Provisions, 2024 MNR/MIIT App notice, authority guidance on standard maps, Tianditu official node and NGCC platform/copyright/results pages. `docs/DATA_SOURCES.md` records page links, dates, evidence IDs, candidate decisions, capability matrix, provenance contract, independent data-license/map-review gates and unsent official inquiry.

## Candidate result

No production source approved. Standard maps are visual/compliance references, not a proven machine-readable boundary license. Tianditu and official-results channels warrant provider inquiry but lack demonstrated bulk, derivative and redistribution rights. Natural Earth is development/test only; unknown-origin third-party GeoJSON is excluded.

## Blocking unknowns and next action

Need an exact dataset/version/CRS, written rights for storage/transformation/papercraft/public distribution, attribution requirements, and competent authority confirmation of map review for transformed interactive output. Shared-border topology and required islands/regions must be validated. Do not obtain credentials, send inquiries or integrate real data without a separate approved task.

## Files and verification

Only `docs/DATA_SOURCES.md` and `.ai/{ARCHITECTURE,DECISIONS,DISCUSSIONS,ISSUES,PROGRESS,TASK,HANDOFF}.md` changed. No `src/`, tests, dependency or bundled geography changes. Documentation links were researched online; Git diff checks are recorded at closeout. No application tests or browser checks were required or claimed for this documentation-only task.

Recommended next ChatGPT action: review the evidence and authorize a specific provider inquiry or licensed-data acquisition path; do not begin production map integration yet.
