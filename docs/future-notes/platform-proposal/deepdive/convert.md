# Moving adobe.com content onto a new system: a contract-driven converter, measured

Date: 2026-12-18. Prototype: `experiments/content-convert/` in the consonant-2 repo (README there).
Corpus and outputs: `/private/tmp/claude-503/s/912550176384/scratchpad/deepdive/convert-corpus/`
(`out/report.json`, `out/residue.json`, `out/render-check.json`, `out/ai-residue.json`, `out/typed/`).

Marks: **[E]** evidenced (measured by the prototype, file named); **[I]** inferred (reasoned or
estimated, not measured).

## TL;DR

- Where a block has an acom contract, the converter is safe: every block it converts round-trips,
  drops nothing, and renders identically through the acom block code (34 of 34). **[E]**
- But the eight contracted blocks reach little. On the nine redesign pages fetched, a third of the
  contracted table blocks convert with no person (46 of 140); half do if M@S links are counted (78
  of 164 instances, page by page). No redesign page converts fully. Site-wide, these eight blocks are
  under 1% of block instances. **[E]**
- The residue is a contract gap, not a parsing problem. 87% of it (82 of 94) is class words the
  contracts don't know, mostly look words (`heading-6`, `center`, `spacing-xs-bottom`). Half of
  those blocks (42) would convert the moment a person decides 28 words, once each. The other 12
  are shapes no contract holds yet. **[E]**
- So the AI-for-residue trial would accept close to nothing today, by design: an AI may not decide a
  look word or invent a shape. No API key was set, so no trial was run. The gate was tested offline
  and caught every planted error. Cost is negligible: about $2 per 1,000 redesign-like pages on
  Haiku, $45 on Sonnet, before the batch discount. **[E] gate, [I] cost**
- To reach the whole site: contracts for about 30 Milo blocks cover 94% of block instances. `text`
  alone is 43%. Each block also needs a decided mapping for its look words: 246 distinct words
  across the corpus. **[E] counts, [I] effort**

## 1. What was built

**Typed content model.** `lib/blocks.mjs` holds one entry per Milo block that has an acom contract and
reader: rich-content, elastic-carousel (category router), base-card (What's New card), carousel-c2
(social proof), news, explore-card (product card), tabs, router-marquee. M@S Studio links (merch
cards, collections) are carried over by id: their content already lives in M@S as structured JSON,
which `merch-card.js readCard` reads. Each entry lists the Milo name, the acom slug, the contract and
reader files, and the class words the block code knows. It gives every shape the code builds a JSON
schema, a strict reader and a writer. Example:
`{ block: "rich-content", variants: ["dark","container","narrow"], shape: "heading",
fields: { eyebrow, heading: {level, text}, body: [] } }`. The shapes come from the readers' own
predicates (`isHeading`, `isHero`, `readRow`, `readCopy`, `readCard`, `readTable`, `readGroups`,
`readSlide`). The variant words come from the code's class checks (the `OURS` regex in
rich-content, `isOurs` in tabs) and the contracts. None were invented. **[E]**

**Deterministic parser.** `.plain.html` -> sections -> blocks, default content, fragment links (followed
two levels deep), M@S links, and config tables (section-metadata and other `*-metadata`). The parser is
stricter than the acom code: the code ignores a word or element it doesn't use; the converter
refuses the block, so nothing is dropped without anyone seeing it. **[E]**

**The gate** (`lib/convert.mjs check()`): known words, a shape that claims every element, the schema,
a round trip (typed JSON -> table -> typed JSON, equal), and a loss check. The loss check compares
the original and rewritten tables: the same text in every text element, the same links, the same
images and alt text. Two writer bugs were found by this check and fixed during the build: inline
whitespace inside links, and a screen-size row's spelling. **[E]**

**Render check** (`render-check.mjs`): the original table and the converted one, each run through the
same acom block code in jsdom, compared by element tree, text, links and images. A negative
control was run. It removed three characters from one paragraph per block, and 27 of the 34 then
showed a difference. The other 7 blocks had no paragraph of that kind to change. **[E]**

## 2. Corpus

- **Redesign:** the 10 pages in `acom/docs/redesign-pages-inventory.md`. Nine fetched; `/products/premiere.html`
  has no `.plain.html` at that address (404, three variants tried). The homepage's document is
  `/homepage/index-loggedout`. **[E]**
- **Marketing sample:** 40 product, Creative Cloud and Acrobat top-level pages, deterministic random from the
  US sitemaps (`cc-shared` and `dc-shared`, 4,542 URLs). **[E]**
- **Random sample:** 60 pages, deterministic random from the same sitemaps (any section). **[E]**
- 109 pages and 115 fragments fetched with plain `fetch`, default user agent, 1 request per second.
  13 linked fragments were beyond the fetch cap and are counted as not converted. **[E]**
- The other agent's whole-site sample (`deepdive/corpus/`, 306 pages at the time of reading,
  stratified over 156,323 sitemap URLs, all locales, block names only) was reused for the site-wide
  block mix. It has no authored HTML, so it gives reach, not conversion. **[E]**

Robots note: adobe.com's `robots.txt` says automated access needs permission. Nothing in it
disallows `.plain.html`. The run was small and rate-limited, as instructed. Before scaling up, the
team should run it with permission and through the authoring source (DA or SharePoint), not the
public site. **[I]**

## 3. Numbers

### Block instances (as a visitor meets them: a page plus its fragments) **[E]** `out/report.json`

| Stratum | Pages | Block instances | Converted, no person | In scope (contract or M@S) | In scope converted |
|---|---|---|---|---|---|
| Redesign | 9 | 217 | 78 (36%) | 164 | 78 (48%) |
| Marketing | 40 | 971 | 23 (2.4%) | 27 | 23 (85%, all M@S links) |
| Random | 60 | 1,143 | 3 (0.3%) | 7 | 3 (43%, all M@S links) |
| All | 109 | 2,331 | 104 (4.5%) | 198 | 104 (53%) |

Table blocks only (M@S links set aside), counted once per document: 46 of 140 convert (33%). By
block: rich-content 27/52, explore-card 9/37, base-card 7/25, tabs 0/22, router-marquee 0/1,
elastic-carousel 1/1, carousel-c2 1/1, news 1/1. **[E]**

### Pages fully converted **[E]**

- With every block counted: 1 of 109 (a random-sample page with only default content and an M@S
  link). 0 of 9 redesign pages. Every redesign page has blocks with no contract: side-by-side, faq,
  comparison-table-c2, floating-cta, split-hero and others.
- Counting only contracted blocks: 7 of the 21 pages that have one. 0 of the 9 redesign pages.
  The homepage comes closest: 19 of its 24 block instances convert. Its router marquee is refused
  because one buttons paragraph also holds a description line, and the acom code would drop that
  line.

### Residue by reason (in scope, 94 instances) **[E]** `out/residue.json`

| Reason | Count | What it is |
|---|---|---|
| Unknown class word, the table itself converts | 42 | A look word no contract maps: `heading-6` on explore-card and base-card (46 uses), `center` and `spacing-*` on tabs, `heading-3/5` on rich-content |
| Unknown class word, and a shape not built | 40 | e.g. tabs with `staggered-intro-merch-cards`; rich-content `jump-link`, `firefly-prompt`, `left-split` |
| Shape not built | 12 | rich-content button-only (6), a quote outside a carousel (3), a two-row heading (1), a hero with an icon and a split M@S button (1), the homepage router marquee (1) |
| Round trip or loss failures | 0 | After the two writer fixes |

28 distinct unknown words cover the in-scope residue. Across all blocks in the corpus there are 246
distinct class words. 84% of block instances carry at least one look word (sizes, spacing,
alignment, dark/light, widths), which make up 77% of all class words. **[E] counts; [I] the regex
that sorts look from structure words**

Outside the contracted blocks, 2,133 instances are `no-contract`. Default content outside blocks:
175 items, 6 refused (SVG `defs`/`symbol` and a custom element on one page). **[E]**

### Round trip and render **[E]**

- Round trip: 100% of converted blocks (it is a condition of converting). Config tables: all round-trip.
- Render through acom code: 34 of 34 identical. Skipped: 9 per-screen-size headings (they need Milo's
  `decorate.js`) and 1 carousel config (needs the page).

### Site-wide reach of the eight contracted blocks **[E]** other agent's sample, weighted

- 0.8% of block instances; 3.2% of pages contain one. About 15 blocks per page.
- The block mix is concentrated: `text` 43%, top 5 names 69%, top 10 80%, top 20 89%, top 30 94%,
  top 40 96%; 99 distinct names in the sample.

## 4. The AI residue pass

**Design** (`ai-residue.mjs`). For each residue block the model gets the block's contract (every shape and
its JSON schema, and the class words the block knows), the section metadata and the authored HTML.
It must answer `{shape, variants, fields}` or `{refuse}`. The answer is accepted only if it passes
the same gate as the parser, plus one more check: its variants must equal the authored class words
exactly, and every word must be known. A look word is a design decision and the model may not make
it. Rejected answers go to a person.

**Trial.** `ANTHROPIC_API_KEY` was not set, so no live trial was run. The script will run up to 30
calls (`claude-haiku-5-5` by default, `--model=claude-sonnet-5-5`) when it is. One correction to the
brief: Haiku 5.5 and Sonnet 5.5 reject non-default temperature, so the script sends `effort: low` and
no temperature. **[E]**

**Offline test of the gate** (no model). The test fed hand-made answers through the gate.
- A faithful answer was accepted 46 of 46 times.
- A field emptied was rejected 46 of 46 times.
- An invented sentence was rejected 46 of 46 times.
- A "helpful" answer that dropped the unknown words was rejected 42 of 42 times. **[E]**

**Expected pass rate.** Near zero on today's residue. 82 of 94 blocks carry a word the contract
doesn't know, and the gate refuses those by rule. The other 12 have content no shape can hold:
a button with no heading, a quote outside a carousel. The model would refuse them, or be rejected
for dropping or inventing content. **[I]** The live trial would confirm this.

**Cost.** Estimated, not counted: 3.5 characters per token. Output size comes from the measured
JSON-to-HTML ratio of converted blocks, 0.85. That gives about 1,070 input and 240 output tokens per
call. Per call: $0.00023 on Haiku 5.5 ($0.10/$0.50 per million tokens), $0.0045 on Sonnet 5.5
($2/$10). Message Batches halve both. **[I]**

| Scenario | AI calls per 1,000 pages | Haiku 5.5 | Sonnet 5.5 |
|---|---|---|---|
| Today's contracts, redesign-like pages (9.6 residue blocks per page) | ~9,600 | ~$2.20 | ~$43 |
| Today's contracts, site-wide (~0.08 per page) | ~80 | ~$0.02 | ~$0.40 |
| Contracts for every block, residue rate as today (47% of 15 blocks per page) | ~7,000 | ~$1.60 | ~$32 |

Model cost is not the constraint. The real costs are a person reviewing each rejection, and deciding
look words and new shapes. **[I]**

**Where AI does help.** Drafting contract extensions. For a word like `heading-6`, it can propose a
mapping to a type role. For a shape like "rich-content with only a button", it can draft a schema
and a reader. A person approves the proposal once, and the deterministic converter then handles
every instance. The 94 residue blocks reduce to about 40 decisions: 28 words and about 12 shapes. **[E] counts, [I] approach**

## 5. The next redesign under this model

**Today** **[E]** plus **[I]** where marked. The look is written into the documents. 84% of blocks carry
size, spacing, alignment or theme words, and section-metadata adds more. Changing a block's look in
a way its words can't express means re-authoring every document that uses it, by hand. The
platform proposal describes this as "no bulk tools", and it is why Milo adds blocks beside the old
ones instead of replacing them. **[I]** The redesign shows the pattern: C2 introduced `rich-content`,
`base-card` and `explore-card` next to the older `text`, `media` and `editorial-card`.

**Under typed content.** The document holds fields (eyebrow, heading, body, CTA, media) and a few
words that carry meaning (`dark`, `featured`). It does not hold sizes or spacing.
- **A look change.** Change the block code and tokens only. No content changes. The render check
  above is the regression test: converted content run through the new code. **[I]**
- **A new variant.** One contract change, and the authors who want it opt in. **[I]**
- **A changed content model** (a new field, a split field). A JSON-to-JSON migration, written once
  and checked by the same gate, runs over every page. Nobody re-authors pages. **[I]**
- **The cost moves to one up-front decision per look word.** For the eight blocks here that is 28
  words; across the corpus, 246. **[E] counts**

## 6. What it would take to reach the whole site

1. **Contracts for the high-volume blocks**, in order of reach: `text` (43%), `editorial-card`,
   `media`, `icon-block`, `breadcrumbs`, `aside`, `accordion`, `marquee`... 30 blocks cover 94% of
   instances. These are older Milo blocks with no acom contract. Each needs a contract and a reader
   at the strictness used here. A content-only contract (fields, words, reader, writer) is much smaller
   than the acom block contracts, which also carry layout, motion and speed. **[E] reach, [I] effort**
2. **A look-word table per block**: each of the 246 words decided once. Each maps to a contract
   variant, to a token-driven default, or to "drop: the new design decides". This is the main human
   step, and it is a design-system decision, not a content edit. **[I]**
3. **The shapes the readers refuse today**: about 12 in the redesign residue. Add each to a contract,
   or rule it out. **[E]**
4. **The authoring source, not the public site.** Convert from DA or SharePoint, with permission, so
   that page metadata (absent from `.plain.html`), localized copies (the site sample is 94% non-US)
   and unpublished fragments are included. **[I]**
5. **Scale checks.** Run the converter over every page with the render check for each block. The
   whole site is about 156,000 URLs. At about 0.1 s per page for parsing, the run takes hours, not
   days. **[I]**

## 7. Limits

- The redesign sample is 9 pages. Shared fragments are counted once per page that uses them, as
  a visitor meets them. The once-per-document counts are given beside them.
- The look-versus-structure split uses a regex over class names. It is an inference, not a decision
  record.
- The converter is stricter than the acom code: some blocks the acom code would build (ignoring an
  unknown word) count as residue here. That choice is deliberate.
- No live AI trial was run, so the AI pass rate and cost are estimates.
- The render check runs in jsdom, not a browser. It compares structure and content, not pixels.
- `.plain.html` omits page metadata, so page-level conversion of metadata was not measured.
