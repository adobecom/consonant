# Astro + Stacki homepage experiment

A prototype for the platform proposal (`docs/future-notes/platform-proposal.md`, option E): the
adobe.com homepage test content as a static Astro site that reuses acom's block CSS and block JS,
measured in the lab against Milo, with one block editable in Stacki Studio. The full write-up and
numbers were delivered as a deep-dive note (`astro-stacki.md`, outside the repo).

Nothing under `acom/`, `packages/` or `context/` is changed. Those files are read, and copied into
`src/vendor/` (gitignored) by `npm run sync`.

## Results in one table (lab, one machine, 20 loads per arm, median)

| | Milo | Milo + acom | Astro static |
|---|---|---|---|
| Phone LCP (390, 4x CPU, 4 Mbps / 150 ms) | 1,544 ms | 1,444 ms | 872 ms |
| Desktop LCP (1440) | 56 ms | 52 ms | 52 ms |
| CLS / TBT, both | 0 / 0 | 0 / 0 | 0 / 0 |
| JS, gzip | 113.9 KB, 26 files | 109.6 KB, 25 files | 15.5 KB, 4 files |
| CSS, gzip | 33.8 KB, 12 files | 34.8 KB, 12 files | 23.1 KB, 1 file |
| Requests, whole page | 74 | 73 | 38 |

Build: 10,000 pages in 13 s; one changed entry rebuilds all of them (14.7 s); 50,000 through the
content layer took 100 s and 29 GB; 100,000 through the content layer failed.

## What is here

| Path | What it is |
|---|---|
| `scripts/extract-content.mjs` | Parses the authored rows of acom's Milo harness pages (`acom/harness/milo/*.html`) into typed JSON in `src/content/` |
| `src/content.config.ts` | Zod schemas: `home` (one entry per page section, typed blocks), `category-cards` (flat, so Stacki can show it as a form), `synthetic` (build test only) |
| `src/components/` | One Astro component per block. Static blocks (headings, products hero, news, product cards) are templates and ship no JS. Interactive blocks (hero router marquee, category router, What's New cards, testimonial carousel) write the authored rows and run acom's own block JS as an island |
| `src/scripts/islands.js` | The island loader: hero bundled and run at once (`client:load`), the rest imported near the viewport (`client:visible`) |
| `src/layouts/Page.astro` | The same CSS the Milo page loads (Milo C2 `styles.css`, section and video sheets, acom block sheets), bundled by Vite into one file |
| `src/styles/overrides.css` | Where a site-wide token change goes (empty; the redesign drill used it) |
| `scripts/sync-media.mjs` | Copies the reused acom and Milo files into `src/vendor/` and the fixture media into `public/` |
| `bench/compose.mjs` | Builds the two Milo homepage pages (`bench/pages/home-milo.html`, `home-ours.html`) from the per-block harness pages |
| `bench/serve.mjs` | One server for all three arms (port 6120): the Milo pages through acom's own harness server, and `dist/` under `/astro/` |
| `bench/measure.mjs` | The lab run: three arms, phone and desktop, acom scorecard settings, N interleaved loads, results in `bench/results/lab.json` |
| `scripts/gen-synthetic.mjs`, `src/pages/p/[slug].astro`, `src/pages/q/[slug].astro` | Synthetic pages for the build-time test (through the content layer, and straight from disk) |
| `tools/` | One-off probes used for the write-up: Stacki Studio screenshots, the drills, before-load request lists |

## Run it

Needs Node 22.23 or newer, the repo root's `npm ci` (Playwright), and acom's fetched fixture
media (`acom/scripts/fetch-block-fragment.mjs`).

```sh
cd experiments/astro-stacki
npm install
npm run sync           # vendored acom + Milo files, fixture media
npm run content        # authored HTML -> typed JSON (output is committed)
npm run build:bench    # static site in dist/, under /astro/
npm run serve          # http://localhost:6120/astro/  /home-milo.html  /home-ours.html
node bench/measure.mjs --loads=20
node scripts/gen-synthetic.mjs 10000 && npm run build:bench   # build-time test
```

## Stacki

```sh
npm create stacki@latest -- --yes    # installs Stacki Studio into studio/ (~750 MB, gitignored)
npm run build                        # Studio's preview opens "/", so build with the default base
npm --prefix studio run dev          # http://localhost:4350/studio
```

Collections panel, then Category cards: each card is a form generated from the Zod schema. The
Home sections' nested blocks do not appear in Stacki's forms, and on the canvas a data-driven block
is a single node. Two things had to change for Studio to run: the base path (Studio ignores
Astro's `base`) and imports from outside the project (Studio edits a copy of the project, so they
are vendored).
