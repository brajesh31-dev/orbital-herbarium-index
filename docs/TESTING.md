# Verification and deployment

Run npm test using Node 20+; it requires no outside model package. Eight native tests check eight factual accession/date/category records and exact source URL paths; 42 independent plant/theme filter combinations; all 256 visible-subset graph edges and per-theme counts; all 64 ordered comparison pairs; known default 13-edge and 0.25 receipts; prefix token search, selection and empty behavior; malformed catalogue, source/path/date/action rejection; and exact canonical URL, restrictive CSP and content-derived asset references. The expected factual table and five-bit theme masks are independently specified, not obtained from the current code's outputs.

Syntax-check the four JavaScript source files with node --check. Runtime and test source are readable multiline files. The main HTML links stylesheet, SVG and application using version queries containing the first 12 hex characters of their SHA-256. The application imports model and fetches catalogue with their corresponding hashes. The model test asserts the references against exact current source bytes. The 404 stylesheet also carries its content hash. When editing runtime, recompute dependent hashes in order: model, catalogue, SVG and stylesheet first, then application import/fetch references, then HTML application reference. These are cache-version identifiers, not a cryptographic integrity or authentication mechanism.

Actual-browser verification requires an approved existing Chrome-family browser and pinned test-only playwright@1.62.1. In a permitted environment install without package lifecycle scripts or browser installers, set CHROMIUM_PATH to the existing executable and run npm run test:browser. A missing executable fails the gate rather than installing a browser. The fixture serves only static site files over loopback at /orbital-herbarium-index/ on an ephemeral port.

Eight journeys use 1280/768/390/320 widths in standard and reduced motion. They verify actual graph study/edge IDs, per-theme totals, all record source URLs, selected accession slip, keyboard record selection and active links, 8→2→1 filter changes, light-prefix search, combined plant filter, empty graph/selection, Clear, independent comparison with 0.25/1.00/0.00 values and sided swap, exact initial date and document overflow. A separate route interception serves malformed local catalogue data, verifies retry and recovery, then checks real HTTP 404. Unexpected uncaught page errors fail ordinary journeys. Local static/HTTP/model checks are distinct from actual browser verification; the recorded hosted execution is below.

Pinned Pages runs the model and browser checks before uploading only the site directory. A downstream deployment job receives only necessary Pages and identity-token permissions. CodeQL scans JavaScript/TypeScript and Actions separately. Actions use exact commit pins. No runtime dependency installation, backend, credential, release/registry or separate reuse license is part of this source preview.

Troubleshooting: use a local HTTP server, not file URLs. Check the local catalogue if Retry fails. Clear search and filters if there are no records. Remember that comparison uses all eight records, independent of graph filtering, and theme similarity is local bookkeeping. If a source link's record changes, verify official metadata and update provenance rather than assuming new facts. No scientific results, instructions, personal records or raw data should be added.


## Recorded hosted baseline and direct live checks

The exact [source baseline 2d39f9b](https://github.com/brajesh31-dev/orbital-herbarium-index/commit/2d39f9b069b7ebcb96c3fca302ed0a1d7671b89f) passed [Pages run 52361441983](https://github.com/brajesh31-dev/orbital-herbarium-index/actions/runs/52361441983), whose verify job runs the eight native tests, eight actual browser width/motion journeys and malformed-catalogue retry/custom-404 fixture, and [CodeQL run 52361441966](https://github.com/brajesh31-dev/orbital-herbarium-index/actions/runs/52361441966). The native model suite includes the 42 filter combinations, 256 graph subsets and all 64 ordered comparison pairs.

Fifteen direct public route/asset checks matched expected bytes: ten public static route/assets (including the root/index alias checks as configured in the direct inventory), plus five unique versioned asset URLs. Twelve matched on first attempt; three transient timeouts were retried once and succeeded. A separate unknown path returned HTTP 404 with exact expected custom page bytes. The source hash-version references remain the same across this documentation-only update.

The following independent live user-interface observations were recorded:

| Interaction | Observed result |
|---|---|
| Open the index | 8 visible records, 13 graph edges |
| Default OSD-314 / OSD-622 comparison | Jaccard 0.25; shared 1, union 4 |
| Choose Lettuce plant category | 2 visible records, 2 graph edges; OSD-267 selected |
| Compare OSD-267 / OSD-269 | Jaccard 1.00; shared 1, union 1; local curated reading tags only |
| Clear filters | 8 records, 13 edges restored |
| Search light | Precisely OSD-314 and OSD-655; 2 records and 5 edges |
| Clear again | 8 records, 13 edges restored |

The source proof concerns a manually verified eight-record snapshot of official indexed OSDR metadata, not a live NASA query. Initial Release Date is the repository field, not an experiment/publication date. The plant-subject versus OSDR organism-field distinction and independent paraphrases remain documented in [provenance](PROVENANCE.md); the graph edges and Jaccard values are solely local curated-tag bookkeeping. Neither live checks nor test results establish scientific findings, study independence, biological similarity, or recommendations. No experimental records, procedures, protected papers or personal data were added.

At the recorded security check, CodeQL, malware, Dependabot and secret-scanning open alert lists were zero. The repository was observed with only main, zero open pull requests and issues, sixteen topics, configured website, Discussions and automatic deletion of merged branches. These are point-in-time observations, not permanent security guarantees or comprehensive certification. No separate software reuse license, registry/release publication, affiliation or challenge participation is claimed. Runtime, original vector artwork, catalogue, static assets, tests and workflows remain byte-identical to the verified source baseline.
