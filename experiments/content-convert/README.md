# content-convert: authored adobe.com pages to typed content, driven by the acom contracts

A prototype. It reads a Milo page as authored (`<page>.plain.html`), splits it into sections and
blocks, and turns each block that has an acom contract into typed JSON. A block converts only if
it passes four checks; anything else is residue with a reason. Nothing is guessed. Nothing under
`acom/` or `packages/` is changed: the converter reads the contracts and the block code from there.

The write-up with the numbers is in the deep-dive notes (`convert.md`), not here.

## Files

| File | What it does |
|---|---|
| `fetch-corpus.mjs` | Fetches pages' `.plain.html` and the fragments they link (two levels, up to six per document). Plain `fetch`, Node's default user agent, one request per second. Writes `files/` and `manifest.json`. |
| `lib/dom.mjs` | jsdom (from the repo root's `node_modules`), inline-text normalizing, image/link/heading readers and writers, the content signature used by the loss check. |
| `lib/schema.mjs` | A small JSON Schema subset and validator. |
| `lib/blocks.mjs` | The typed content model. One entry per Milo block that has an acom contract: Milo name, acom slug, contract and reader file, the class words the block code knows, and per shape a JSON schema, a strict reader and a writer. |
| `lib/convert.mjs` | The converter: document -> sections -> blocks. Config tables (`*-metadata`, block-group markers), fragment links and M@S Studio links are recognized. `check()` is the gate every conversion passes. |
| `run.mjs` | Converts a corpus and writes `report.json`, `residue.json` (every in-scope residue block with its HTML) and `typed/` (the typed documents). |
| `render-check.mjs` | Runs the original table and the converted one through the same acom block code in jsdom and compares the result. |
| `ai-residue.mjs` | The AI residue pass: the prompt, the acceptance gate, an offline self-test of the gate, a token and cost estimate, and a live trial that runs only if `ANTHROPIC_API_KEY` is set. |

## The gate (what "converted" means)

1. **Known words.** Every class word after the block name is one the acom block code knows
   (read from its class checks and its contract). Any other word is residue `unknown-variant`.
2. **A shape the code builds.** A strict reader for one of the block's shapes claims every element
   in the table. An extra paragraph, a second heading, a quote outside a carousel: residue `shape`.
3. **Schema and round trip.** The fields validate against the shape's schema; written back to a
   table and read again, they are equal.
4. **Nothing lost or added.** The written table says what the authored one said: the same text in
   every text element, the same link targets, the same images and alt text (order-free).

Blocks with no acom contract are residue `no-contract`.

## Run it

```sh
C=/path/to/corpus            # any empty folder
node fetch-corpus.mjs $C paths.txt           # paths.txt: one site path per line
node run.mjs $C $C/out redesign=redesign.txt sample=paths.txt
node render-check.mjs $C $C/out/render-check.json
node ai-residue.mjs $C                       # live trial only with ANTHROPIC_API_KEY set
```

Requires Node 20+ and `npm ci` at the repo root (for jsdom and, for the trial, `@anthropic-ai/sdk`).

## Limits

- Eight Milo blocks are modeled (rich-content, elastic-carousel, base-card, carousel-c2, news,
  explore-card, tabs, router-marquee) plus M@S links. That is what has acom contracts and readers.
- The readers are stricter than the acom code on purpose: the acom code ignores some words and
  elements; the converter refuses them, so nothing is silently dropped.
- The render check covers blocks whose code runs without a Milo page around it (rich-content's
  heading and hero, news, explore-card, elastic-carousel, base-card). Per-screen-size headings need
  Milo's `decorate.js` and are only round-tripped.
- Default content (headings, paragraphs, lists, pictures outside blocks) is typed as plain nodes; it
  is not checked against a contract.
