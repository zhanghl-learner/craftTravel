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
