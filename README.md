# Orbital Herbarium Index

![Original abstract botanical specimen illustration](site/herbarium.svg)

**An independent, local bibliographic fieldbook for eight public NASA Open Science Data Repository (OSDR) plant-study records.** Follow connections from catalogue accessions to five explicitly curated reading themes, search and filter the index, inspect the source identity, and compare two exact tag sets. The botanical folio is original editorial illustration, not an image of a real experimental specimen.

This small project indexes factual metadata only. It does not contain experimental samples, raw results, papers, abstracts, genetic details, instructions, people or scientific conclusions. It does not suggest study quality, independence, scientific significance, treatment, cultivation or policy. A high theme-overlap value is a mathematical property of this local index, not a biological relationship.

## Read the local fieldbook

Node 20+ runs native model tests without a third-party package. Serve the static site over ordinary HTTP.

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs are unsupported because the index catalogue is fetched locally over HTTP. Runtime modules, stylesheet, catalogue and cover references carry content-derived version queries. The site does not fetch NASA or any other external service; clicking a source link opens the official record through normal navigation.

## Explore the accession ledger

The index opens with eight records and thirteen study–theme links. Five reading themes have counts 5 foliage, 3 seeds/seedlings, 2 light, 2 gravity and 1 root/shoot. These are counts of links in the chosen index, not research frequency across NASA, paper counts or scientific observations.

1. Search for an identifier such as OSD-314, a prefix such as lettuce, a year such as 2020, or multiple space-separated terms. The local search is case-insensitive and conjunctive: each query word must prefix a token in the record's ID, paraphrased label, date, plant subject, category or theme text. Searching light does not inadvertently match flight.
2. Narrow by plant category or curated reading theme. All three conditions apply together. The graph, count, per-theme totals and textual accession table are recomputed using only visible records. For example, Gravity topic yields OSD-314 and OSD-622 with five links between them and the themes.
3. Select a record in the table using the ID button. The graph emphasizes its actual edges; the accession slip displays initial release date, plant subject, curated themes and an exact official source link. If a subsequent filter removes the selection, the first remaining record becomes selected. An empty result has no selected record and no edges.
4. Clear filters to restore the eight records. The table presents the same associations as the graph, including accessible column headings and explicit ID selection state. No source links are fetched automatically.

## Compare two reading themes sets

The comparison operates on the full eight-record index, independent of the current search. Choose any two accessions, even the same accession, to inspect their shared, union and one-sided tag sets. Swap changes sided labels without changing the Jaccard value. The comparison is calculated, not a manually assigned similarity score.

For the opening pair, OSD-314 has Seed / seedling, Light topic and Gravity topic. OSD-622 has Foliage / leafy crop and Gravity topic. Their intersection is one theme, their union four, and the Jaccard index is exactly 1/4 = 0.25. OSD-267 and OSD-269 each have only Foliage / leafy crop, so they compare as 1.00. They are distinct related repository records from the lettuce series, not evidence of independent replications or a scientific similarity measure. OSD-301 and OSD-267 share no curated tags, giving 0.00.

## Eight source accessions

All labels below are independently paraphrased reading labels, not verbatim study titles. Release is the official repository Initial Release Date, rather than experiment or paper publication date. Plant subject is drawn from the record's title, plant description or organism field; exact distinctions and tag rationale appear in [provenance](docs/PROVENANCE.md).

| Official record | Initial release | Plant subject |
|---|---|---|
| [OSD-59](https://osdr.nasa.gov/bio/repo/data/studies/OSD-59) | 2014-05-12 | Mizuna (Brassica rapa) |
| [OSD-267](https://osdr.nasa.gov/bio/repo/data/studies/OSD-267) | 2020-02-21 | Lettuce (Lactuca sativa), plant subject |
| [OSD-269](https://osdr.nasa.gov/bio/repo/data/studies/OSD-269) | 2020-02-21 | Lettuce (Lactuca sativa), plant subject |
| [OSD-301](https://osdr.nasa.gov/bio/repo/data/studies/OSD-301) | 2020-04-30 | Salad rocket (OSDR organism field Eruca vesicaria) |
| [OSD-314](https://osdr.nasa.gov/bio/repo/data/studies/OSD-314) | 2021-01-20 | Arabidopsis thaliana |
| [OSD-375](https://osdr.nasa.gov/bio/repo/data/studies/OSD-375) | 2021-05-20 | Brachypodium distachyon |
| [OSD-622](https://osdr.nasa.gov/bio/repo/data/studies/OSD-622) | 2023-12-12 | Wheat (Triticum aestivum) |
| [OSD-655](https://osdr.nasa.gov/bio/repo/data/studies/OSD-655) | 2025-12-22 | Mizuna mustard, plant subject |

The source catalogue is small by design and fixed, not a live search of NASA. The [NASA OSDR overview](https://science.nasa.gov/biological-physical/data/osdr/) and [OSDR terms](https://science.nasa.gov/reference/osdr-help-terms-and-conditions/) provide context for the public repository. Public availability of factual metadata does not grant blanket permission to redistribute experimental or expressive materials; none are included.

## Verified source preview

The [live index](https://brajesh31-dev.github.io/orbital-herbarium-index/) was verified at exact [source baseline 2d39f9b](https://github.com/brajesh31-dev/orbital-herbarium-index/commit/2d39f9b069b7ebcb96c3fca302ed0a1d7671b89f). [Pages run 52361441983](https://github.com/brajesh31-dev/orbital-herbarium-index/actions/runs/52361441983) and [CodeQL run 52361441966](https://github.com/brajesh31-dev/orbital-herbarium-index/actions/runs/52361441966) passed. The hosted verify job includes native model/static tests and the eight actual browser journeys. Fifteen direct public route and versioned-asset checks eventually matched exact bytes, including three transient timeouts retried once successfully. The custom unknown-route HTTP 404 matched its expected bytes.

Actual live interaction confirmed eight visible records and thirteen curated edges at baseline. OSD-314 and OSD-622 shared one of four union tags (Jaccard 0.25). Lettuce filtering showed two records, two edges and selected OSD-267; comparing OSD-267 and OSD-269 showed shared one, union one, Jaccard 1.00. Clearing restored 8/13. Searching light returned exactly OSD-314 and OSD-655 with five edges, then clearing again restored 8/13. These are measured interface states of the fixed authored reading index, not experimental observations or scientific similarity.

The recorded security review showed zero open CodeQL, malware, Dependabot and secret-scanning alerts. See [testing and verification](docs/TESTING.md) for the exact scope. This does not establish comprehensive security, scientific accuracy outside the bibliographic fields or a research recommendation.

## Architecture and context

```text
eight fixed metadata records + authored tags
                      |
       local tokens / plant / theme filters
                      |
        visible accession subset
           /         |            \
    graph edges    counts        text table + detail
                      |
         full-index independent comparison
                      |
       intersection / union / one-sided sets
```

Inspired by the discoverability concept of the official [NASA Space Apps 2025 Build a Space Biology Knowledge Engine challenge](https://www.spaceappschallenge.org/2025/challenges/build-a-space-biology-knowledge-engine/). This independent project is not a challenge submission, entry, entrant implementation, affiliate or award; no participant content, event data, AI, research synthesis or experimental findings are used.

- [Metadata provenance and exact tag rationale](docs/PROVENANCE.md)
- [Search, graph and comparison model](docs/MODEL.md)
- [Accessible interaction](docs/ACCESSIBILITY.md)
- [Testing and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guidance](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

No account, tracking, runtime external services, storage, personal data or external submissions. Use the source links for actual catalogue records; this is a bibliographic teaching aid, not scientific guidance. Source preview only, no separate reuse license or registry/release action.
