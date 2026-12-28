# Local metadata graph and set model

The fixed index consists of exactly eight bounded records. Each contains accession ID, independently paraphrased reading label, exact Initial Release Date, plant subject string, finite local plant-category key and a unique nonempty list of curated reading themes. Source URLs are derived from the validated OSD accession ID only; the model rejects other path formats and duplicate IDs. It validates an exact ISO calendar date, known category, allowed unique tags and bounded strings. This is a limited source catalogue, not a universal metadata schema.

## Token search and conjunctive filtering

The query accepts at most 80 characters. Whitespace separates case-folded query tokens. A record's searchable vocabulary consists of its ID, label, initial release date, plant subject, local category name, theme keys and theme labels. Vocabulary tokens are split on non-letter/non-number/non-hyphen characters. Each query token must prefix at least one vocabulary token. This keeps OSD-314 and date prefixes searchable, but prevents searching light from matching the unrelated word flight. Neither spelling correction, fuzzy search, semantic retrieval nor external query is used.

Plant category and selected theme filter independently using exact finite values. The three constraints are combined by AND; the original fixed record order is preserved. Empty query and All selections are unconstrained. If the selected detail ID remains in the filtered subset, preserve it. Otherwise choose the first visible record, or null for an empty subset. Selection does not change counts. Clear filters resets query and finite filters while preserving a still-visible selection.

## Bipartite graph

For visible records V and fixed theme catalogue T, a link (r,t) exists exactly if r is in V and t belongs to its curated tag set. The graph object carries ordered visible accession IDs, all five theme objects with counts, and an explicit ordered edge list. The count for theme t is the number of visible records tagged t. The overall edge count is the sum of those counts. The SVG constructs lines from these real edges, not a fixed illustration; adding or removing a filter changes line count and path endpoints. Selected record links use emphasis. The accessible table lists the identical visible relations in text, including source links. An empty subset has zero links and all five totals zero.

For the full index, the incidence rows in fixed theme order foliage, early, light, gravity, root-shoot are:
 
| ID | Foliage | Early | Light | Gravity | Root/shoot |
|---|---:|---:|---:|---:|---:|
| OSD-59 | 1 | 0 | 0 | 0 | 0 |
| OSD-267 | 1 | 0 | 0 | 0 | 0 |
| OSD-269 | 1 | 0 | 0 | 0 | 0 |
| OSD-301 | 0 | 1 | 0 | 0 | 0 |
| OSD-314 | 0 | 1 | 1 | 1 | 0 |
| OSD-375 | 0 | 1 | 0 | 0 | 1 |
| OSD-622 | 1 | 0 | 0 | 1 | 0 |
| OSD-655 | 1 | 0 | 1 | 0 | 0 |

The column sums are (5,3,2,2,1) and total edges 13. Gravity theme filter restricts visible studies to OSD-314 and OSD-622, leaving five links and (1,1,1,2,0). The graph includes every visible record's other curated links as well, rather than suppressing other themes.

## Pair comparison

Choose any two records from the full fixed catalogue. A denotes tags on the left and B tags on the right. Shared = A ∩ B, union = A ∪ B, left-only = A minus B, right-only = B minus A. Lists are displayed in a fixed global theme order to keep their meaning reproducible. The Jaccard index is |A ∩ B| divided by |A ∪ B|. Each validated record has at least one theme, so an empty union cannot normally occur; the model explicitly returns null if a future input were to have an empty union. The render displays two decimal places while retaining the exact count fraction.

The initial pair OSD-314 and OSD-622 shares Gravity topic; its union has foliage, early, light and gravity, so J=1/4=0.25. Swapping operands leaves J unchanged and exchanges one-sided sets. Comparing the same record gives 1, as does comparing identical tag sets; disjoint nonempty sets give 0. The related lettuce records have identical single tags, not proof of independent research evidence or similar biological findings.

## Independent tests and limits

The independent oracle stores the factual accession/date/category list and five-bit incidence masks. It enumerates all 7 plant filter options ×6 theme options = 42 comparisons; all 256 visible record subsets and every graph edge/theme count; and all 8×8 ordered pair metrics using bitwise intersection, union and counts, rather than model set filtering. Tests additionally check exact URLs, query behavior, invalid dates, duplicate and unknown tags, empty selection, and content-derived asset references. Browser tests exercise the true index interface and exact rendered edge/record IDs and metric values.

None of these computations analyze experiments, predict outcomes, recommend actual research or infer semantic relationships. They are reproducible bookkeeping for a small authored theme index.
