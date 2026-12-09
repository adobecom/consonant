# How adobe.com blocks are authored: Sidekick, DA, Word tables

Research only. Written 2026-12-07 from the brief in `inbox/authoring-research-brief.md`.
Milo facts come from the local clone `context/milo` (Milo main, commit 9a2df5410, 2026-12-02).
The same paths exist at github.com/adobecom/milo/blob/main/.

How to read this note: a line marked **Fact** has a source beside it. A line marked
**Our reading** is our interpretation. If something could not be found, the note says so.

On the board (2026-12-08): chapter "Authoring", A.1 to A.5, far right of the block work on
"↳ Homepage rebuild" (header 16949:199733), written for the drop-in blocks.

## TL;DR

- **Authors write tables in documents.** The first row names the block, with variants in
  parentheses. Sidekick previews and publishes the page. Milo's Sidekick setup is built around
  Word on SharePoint (`.docx`). Some adobe.com sites also use DA, which Adobe has since renamed
  Experience Workspace. We found no sign that adobe.com uses Universal Editor.
- **Nothing checks a block's table.** A misspelled block shows a pink "Failed loading" box on
  preview. On production it fails without a sign. A misspelled variant, a missing "mobile" row
  or two spacing styles that cancel each other fail with no message anywhere. Preflight checks
  SEO, links, assets and fragments. It does not check block shape.
- **Our blocks no longer change authoring (owner, 2026-12-07, C2-6).** They are drop-ins: authors
  write Milo's tables, block names and sections exactly as today, and only the code that runs for
  `base-card`, `elastic-carousel` and `rich-content` is ours. What's New is one card per
  `base-card` again; the headings stay Milo's `rich-content` tables, built by our code for the
  section-heading shape and handed back to Milo's for every other shape. The sections below
  describe the earlier one-block version and are kept as history.
- **Forge (Dials, edit in place) is a layer on top of the tables.** It changes copy, images and
  tokens on the live page. As far as the team has described it, the tables stay underneath.
- **Our contracts already describe each block's rows** in plain words. They could generate the
  authoring table, the library example and a shape check. Three options are on the last page.
  Nothing is decided.

---

## 1. The authoring tools today

### AEM Sidekick

- **Fact.** Sidekick is a browser extension for Chrome and Chromium browsers. It previews,
  publishes, unpublishes and deletes a page, opens the source document, and switches between
  source, preview, live and production. From Drive or SharePoint it can preview or publish many
  files at once. https://www.aem.live/docs/sidekick
- **Fact.** A project adds its own buttons ("plugins") in `/tools/sidekick/config.json` or in
  the configuration service. https://www.aem.live/developer/sidekick-customization
- **Fact.** Milo's Sidekick adds: Publish (asks to confirm), Path, Library, and a Tools menu with
  Localize, Localize project (V2), Send to CaaS, Check Schema, Preflight, Annotations, Offer
  preview, Locales, Use offer, Tag Selector, Version History, CaaS and FaaS configurators, and
  Rollout. Source: `context/milo/tools/sidekick/config.json`.
- **Fact.** Library, Offer preview, Locales and the configurators only appear when editing a
  `.docx` file (`"includePaths": ["**.docx**"]`). Same file.
- **Our reading.** Milo's Sidekick is set up for Word on SharePoint first.

### Document Authoring (DA) against Word or Google Docs

- **Fact.** da.live's docs now redirect to aem.live. DA has been renamed Experience Workspace
  (EW). Adobe calls it "an upgrade, not a migration" and says "Nothing you've built in DA
  breaks". EW adds a visual editor and an AI assistant, and works only with document-based
  content. https://www.aem.live/docs/ew/da-is-ew
- **Fact.** Word and Google Docs are "designed for managing written documents". EW is built for
  web content. Google Docs and SharePoint stay supported. https://www.aem.live/docs/ew/about
- **Fact.** Milo's code already works with DA in several places:
  - `context/milo/tools/da/locale-nav/locale-nav.js` loads the DA SDK from da.live.
  - `context/milo/tools/floodbox/constants.js` sets `DA_ORIGIN = 'https://admin.da.live'`.
  - Preflight turns a `content.da.live` source into a da.live edit link
    (`context/milo/libs/blocks/preflight/panels/general.js`, line 135).
  - Milo's own Figma-to-content skill uploads pages and images to DA's admin API:
    `context/milo/.claude/skills/build-content-from-figma/SKILL.md`, added in MWPW-193332.
  - Milo PRs test on DA-named sites such as `main--da-cc--adobecom.aem.page`.
    https://github.com/adobecom/milo/pull/6833
- **Our reading.** adobe.com is mixed. Older content is in Word on SharePoint. Newer C2 work,
  and some sites (da-cc, da-bacom), are authored in DA. Which one the homepage fragments live in
  is **not confirmed**. The live fragment's image and video links point at `*.aem.page`, which
  fits either one.

### Universal Editor

- **Fact.** Universal Editor is a visual editor for Edge Delivery Services. Each block is
  described in JSON files: a model (its fields), a definition (its name) and filters (what can go
  inside it). Each field becomes a table cell. Nesting goes one level deep.
  https://www.aem.live/developer/component-model-definitions
- **Fact.** A search of the Milo clone for `universal-editor`, `component-models` and `xwalk`
  found nothing.
- **Our reading.** adobe.com does not use Universal Editor. EW works only with document-based
  content (https://www.aem.live/docs/ew/da-is-ew), so moving to Universal Editor would also mean
  moving the content.

### The block library

- **Fact.** aem.live's Sidekick Library lists blocks and their variants so authors don't have to
  remember them. Authors search, preview at different widths, and copy a block, a section or a
  whole template to paste into a document. https://www.aem.live/docs/sidekick-library
- **Fact.** Milo has its own library (`context/milo/libs/blocks/library-config/`). It reads
  `/docs/library/library.json`, with separate C1 and C2 block lists. For each example page it
  fetches the `.plain.html`, rebuilds the table, writes the header as `name (variant, variant)`
  and copies the HTML to the clipboard. Source: `lists/blocks.js`, `getBlockName` and
  `getTable`. A `library-metadata` table under an example adds search keywords.
- **Fact.** Milo's public docs index links the Library, a "Kitchen sink" page and a guide to
  adding templates. https://milo.adobe.com/docs/authoring/
- **Our reading.** A library entry is an example page. If the example is wrong, every author who
  copies it gets the same mistake.

## 2. The authoring model

### The rules

- **Fact.** A block is a table. Its first row names the block. `Columns (dark, wide)` gives the
  classes `dark` and `wide`, and `(super wide)` gives `super-wide`. `---` starts a new section. A
  Section Metadata table's `Style` row adds classes to the section, and its other rows become
  data attributes. The block's name is also the folder and file the page loads.
  https://www.aem.live/developer/markup-sections-blocks
- **Fact.** In Word, images are resized for the web, so resizing them in the document does
  nothing. Preview is not production, and search engines can't see it.
  https://www.aem.live/docs/authoring
- **Fact.** Buttons come from how a link is written, not from a block: on Milo, a bold link is
  the primary button and an italic link is the secondary one. Milo's DA pattern says to wrap
  `<strong><a>` for primary and `<em><a>` for secondary.
  `context/milo/.claude/skills/build-content-from-figma/references/authoring-pattern.md`.
  See also "Buttons need to inherit from context", https://www.aem.live/docs/davidsmodel
- **Fact.** C2 pages need a `foundation: c2` row in the page's metadata. Without it the loader
  won't look in `libs/c2/blocks/`. Source: the authoring-pattern file above, and
  `getBlockData` in `context/milo/libs/utils/utils.js` (line 1464).

### Rows for each screen size (Milo C2)

- **Fact.** A one-cell row reading `Mobile`, `Tablet` or `Desktop`, with or without
  `-viewport`, starts that screen's content. Variants for that screen can follow in
  parentheses. Case doesn't matter because the code lowercases the text first.
  Source: `VIEWPORT_DELIMITER` in `context/milo/libs/utils/utils.js` (line 2105).
  Milo's own skill file calls the keywords "case-sensitive, capitalized". The code says
  otherwise.
- **Fact.** Larger screens take what they don't set from smaller ones. An empty left cell
  means "keep the text, change the media". Source: the authoring-pattern file.
- **Fact.** Section Metadata `style` accepts one set of styles, or two or three sets for
  phone, tablet and desktop. Styles are split on `", "` (a comma and a space), and spaces inside
  a style become hyphens. Source: `handleStyle` in
  `context/milo/libs/c2/blocks/section-metadata/section-metadata.js`.

### Real examples from our evidence

The What's New fragment (`acom/src/blocks/whats-new/fixtures/live-fragment.plain.html`) is three
sections. Written as an author sees it in the document:

```
| rich-content (center, container, body-lg)                              |
| Features and Releases / ## Explore what's new. / Discover the latest…  |

| Section Metadata |                                    |
| style            | spacing-xs-bottom, spacing-3xl-top |
| background       | #fff                               |
---
| base-card (full-width, featured)                                       |
| Mobile                                                                 |
| [firefly.svg | Adobe Firefly] / ### Make it… / … / [Explore Firefly] | picture (alt: <mp4 url>#_autoplay |) |
| Tablet                                                                 |
| (empty)                                                     | picture (alt: <wide mp4 url>#_autoplay |) |

| Section Metadata | style: container, parallax-scale-down-grid · background: #ffffff |
---
| base-card | [premiere.svg | Adobe Premiere] / ### Enter a new world of color. / … | picture |
| base-card | … three cards, one table each …                                              |
| Section Metadata | style: three-up, container, wide, parallax stagger ltr …             |
```

The category router fragment (`acom/src/blocks/category-router/fixtures/live-fragment.plain.html`)
is a `rich-content` heading section, then one `elastic-carousel (parallax-move-up)` with five
two-cell rows.

**Fact.** Four habits in these fragments are easy to get wrong. All are in the files above:

- An icon is a link whose text is `<svg url> | <product name>`.
- A video is hidden in a picture's alt text as `<mp4 url>#_autoplay | <description>`, or
  `<mp4 url> | <description>`.
- Motion is a class on the block or the section (`parallax-move-up`,
  `parallax-scale-down-grid`).
- Section spacing is a class name (`spacing-xl-top`).

### What an author can get wrong, and what happens

| Mistake | What happens | Source |
|---|---|---|
| Misspelled block name | The block's file fails to load. Off production: a pink box reading "Failed loading X block." On production: nothing shows, and only the console says so. | `loadBlock`, `context/milo/libs/utils/utils.js` line 1513; `context/milo/libs/blocks/fallback/fallback.js`; `div[data-failed]` in `libs/styles/styles.css` line 543 |
| A C1 block on a C2 page | Refused with "is a C1 block and cannot be used on C2 pages" (pink box) | `loadBlock`, same file |
| Misspelled variant | **Our reading:** it becomes a class no rule uses. Nothing changes and nothing warns. | class mapping, https://www.aem.live/developer/markup-sections-blocks |
| `spacing-3xl-top, spacing-3xl-bottom` together | Neither applies, because each rule skips a section that has the other. The author has to write `spacing-3xl`. | `context/milo/libs/c2/styles/styles.css` lines 813–814; we hit this in `acom/contracts/acom/whats-new/WORKLOG.md` entry 5 |
| Styles separated by "," with no space | **Our reading:** they become one class, `a,b`, which matches nothing | `handleStyle`, c2 section-metadata.js |
| Router marquee with no `mobile` group | Milo's block throws, so it fails as above | `groupByViewport`, `context/milo/libs/c2/blocks/router-marquee/router-marquee.js` line 158; our decision `d-mobile-fallback` in `acom/contracts/acom/router-marquee/router-marquee.defs.json` |
| `Tablet` and `Desktop` rows with no `Mobile` (decorateViewportContent blocks) | **Our reading:** there is no screen rule for that pair, so the rows are lifted out and never put back. The block comes out empty. Not tested. | `VIEWPORT_QUERIES` and `applyViewportContent`, `context/milo/libs/utils/decorate.js` lines 698 and 777 |
| An `<h1>` in more than one screen's rows | A console warning only. Its TODO says "this should be surfaced in Preflight". | `warnDuplicateH1s`, decorate.js line 732 |
| A video picture with no WebP sources | The video has no poster (ours and Milo's) | `acom/contracts/acom/whats-new/WORKLOG.md` entry 5 |
| An extra row in Section Metadata from a copy tool | A JavaScript error | https://github.com/adobecom/milo/pull/5108 |

**Fact.** Preflight's checks cover SEO (H1 count, title, canonical, description, lorem ipsum,
links), structure (navigation, footer, region selector, georouting, breadcrumbs), performance,
assets, accessibility, merch, unpublished fragments and unresolved placeholders. None of them
checks a block's table or whether a block failed to load. Source:
`context/milo/libs/blocks/preflight/checks/constants.js` and `checks/content.js`.

## 3. What our three blocks ask of authors

How it would ship is **not decided.** `acom/milo/blocks/` names our blocks `acom-router-marquee`,
`acom-category-router` and `acom-whats-new`, so they "never collide with Milo's" (`acom/STATUS.md`,
2026-11-30). The live-swap test keeps Milo's names and swaps the code underneath
(`acom/scorecard/live-swap.mjs`). STATUS calls "whether authors keep writing Milo's names" a
step 5 question.

### Router marquee: no change

- **Fact.** Same table as Milo's: a one-cell row `mobile`, `tablet` or `desktop` starts a
  group, and each row after it is a slide, `[ text | media ]`. Class names stay Milo's (`rm-*`).
  Source: header of `acom/src/blocks/router-marquee/router-marquee.js`; Milo's
  `libs/c2/blocks/router-marquee/router-marquee.js`.
- **Ours accepts more than Milo's:**
  - If the mobile group is missing, the smallest group the author wrote stands in. Milo throws.
    (`d-mobile-fallback`)
  - Both buttons show at every width, so `show-cta` is no longer needed. (`d-cta-hidden`,
    `acom/contracts/acom/router-marquee/router-marquee.defs.json`)
- **Our reading.** A page authored for Milo works with ours. One authored for ours may break on
  Milo if it has no mobile group.

### Category router: the heading moves into the block

| | Milo today | Ours |
|---|---|---|
| Heading | Its own `rich-content (center, container, wide, body-lg, parallax-line-height)` block, before the carousel | Optional first row of the block, one cell: `## heading` and a paragraph |
| Cards | `elastic-carousel (parallax-move-up)`, one row per card: `[icon link | category | ### title | text | link] [poster picture, video in alt | video link]` | The same rows, read the same way |
| Section | `rounded-corners-top, spacing-xl-top, spacing-xs-bottom`, `background #fff` | The same |

- **Fact.** The one change for authors: cut the heading out of the rich-content table and paste
  it as the first row of the carousel table. Then delete the empty rich-content table. Sources:
  `acom/contracts/acom/category-router/WORKLOG.md` entry 7; `intro-row` in
  `category-router.defs.json`; `withIntro` in `acom/scorecard/live-swap.mjs`, which makes this
  same edit automatically.
- **Fact.** Ours also reads a table without the heading row (it is optional), so old content
  still works. Source: the header of `acom/src/blocks/category-router/category-router.js`.
- **Our reading.** Milo's carousel would treat a heading row as a card. So an author who adds the
  row and keeps Milo's block name would get a broken first card.

### What's New: four blocks in three sections become one block (reversed 2026-12-07: drop-in, C2-6)

| | Milo today | Ours |
|---|---|---|
| Sections | 3: a heading section, a featured-card section, a three-up section | 1 |
| Blocks | `rich-content` + `base-card (full-width, featured)` + three `base-card`s | One block |
| Heading | rich-content: eyebrow, `##`, paragraph | First row, one cell: eyebrow, `##`, paragraph |
| Featured card | Its own block, with `Mobile`/`Tablet` rows for media per screen | The first card row; `Mobile`/`Tablet` rows work as in Milo |
| Three cards | One table each, plus section style `three-up, container, wide, parallax-stagger-ltr` | Three more card rows; the layout and stagger come with the block |
| Media for one screen only | A card row with an empty first cell | The same |

- **Fact.** Sources: the header of `acom/src/blocks/whats-new/whats-new.js`; `content.rows` and
  `authoring-change` in `acom/contracts/acom/whats-new/whats-new.defs.json`; owner go
  (d-wn-one-block) in `WORKLOG.md` entry 5; the six authoring shapes tested in
  `acom/scripts/whats-new.test.mjs`.
- **What an author would do differently:**
  1. Delete two Section Metadata tables and two `---` breaks.
  2. Merge four tables into one.
  3. Drop the `three-up` and `parallax-*` styles, because the block owns its layout and motion.
  4. Write `spacing-3xl`, not `-top` and `-bottom` together.
- **Our reading.** This is the larger change. The author loses some control: they can no longer
  put another block between the featured card and the three cards, and they can't change the
  three-up grid. In return there are fewer tables to get right. "The first card is the featured
  one" is a rule that lives in the code. Nothing on the page tells the author.

### Shapes one accepts and the other doesn't

- Ours reads markup that Milo's loader may already have changed: a `<video>`, a link to an
  `.mp4`, or a picture in place of the `.svg` link. That covers both the as-written and the
  as-loaded shapes. Milo's blocks only see the as-loaded shape. Source: the block headers.
- Ours never reads the video address in the alt text aloud. Milo's poster alt still carries it.
  Source: `category-router.js` header; `category-router/WORKLOG.md` entry 3.
- **Not found:** a full list of Milo variants that ours ignores. Ours lists none, and Milo's
  blocks check only a few classes (`featured`, `rm-compact`, `merch-moment`, `light`). Worth one
  pass before shipping.

## 4. The pain

**Gap in our sources.** Milo's authoring docs are not public. Every page under
milo.adobe.com/docs/authoring/ that we tried redirects to an internal SharePoint site. adobecom/milo
has GitHub Issues and Discussions turned off. So what follows comes from aem.live's own docs and
from Milo pull request descriptions. It is what engineers say about authors, not what authors
say.

- **Blocks are hard to author** (Fact). David's Model says: "Blocks are not great for
  authoring", "No nested blocks for authors", limit row and column spans because merged cells are
  hard in Word Online, "Fragments may be harmful", and "No HTML, CSS or JSON in content
  documents". It also says to keep the set of blocks and variants small.
  https://www.aem.live/docs/davidsmodel
- **No validation, and mistakes are quiet** (Fact):
  - Copy-paste mistakes with duplicate fragments leave "no signal to the author".
    https://github.com/adobecom/milo/pull/6190
  - A copy tool adds an extra Section Metadata row, which causes a JS error.
    https://github.com/adobecom/milo/pull/5108
  - Warnings "never surfaced at all", and the preflight toast showed only critical failures, so
    "Authors scrolled past it". https://github.com/adobecom/milo/pull/7118
  - New naming and placement checks are advisory only: "nothing blocks publishing".
    https://github.com/adobecom/milo/pull/7173
- **Variants by class name** (Fact):
  - Word capitalizes labels, so Milo lowercases them "to prevent errors".
    https://github.com/adobecom/milo/pull/1283
  - Variants get renamed "to align with GWP authoring" (`offset` → `media-lg`), so names
    change under authors. https://github.com/adobecom/milo/pull/7251
  - Blocks add "authoring guards" for shapes they can't handle.
    https://github.com/adobecom/milo/pull/6833
  - **Our reading:** a variant is a word typed into a header cell, nothing lists the valid ones
    in the document, and a wrong one does nothing.
- **Images per screen** (Fact). Two pictures in a cell mean phone and tablet-plus-desktop. Three
  mean phone, tablet and desktop (`decorateBlockBg`, `context/milo/libs/utils/decorate.js`).
  Blocks also use `Mobile`/`Tablet`/`Desktop` rows. Our live fragments use both, plus video
  addresses inside alt text.
  - **Our reading:** three conventions for one idea, and the Forge team names "swap images per
    breakpoint" as a Dials feature (`docs/references/forge.md`).
- **Previews** (Fact). Preview is not production. Removing a page takes two steps.
  https://www.aem.live/docs/authoring
  - **Our reading:** a broken block looks different on preview (pink box) than on production
    (nothing). An author who checks preview sees the error. One who publishes straight away
    doesn't.
- **Fragments** (Fact). Unpublished fragments are a Preflight check (`checks/content.js`).
  David's Model calls fragments possibly harmful. The homepage is built entirely from fragments
  (`FRAGMENTS` in `acom/scripts/blocks.mjs`).
- **Localization** (Fact). Milo uses a `langstore` folder and its own tools (`tools/loc/`, Sidekick
  "Localize" and "Localize project (V2)"). **Not found:** public author complaints about
  localization.
  - **Our reading:** changing a block's table shape (as our What's New does) has to be redone in
    every locale's copy of the fragment. Nobody has costed that.

## 5. Where Forge fits

All Forge facts come from `docs/references/forge.md`, the team's November 2026 overview. We have
not seen Forge itself.

- **What changes for an author** (Fact, as stated): log into the page and edit in place, change
  copy, replace images at any breakpoint, edit tokens, and push to stage without a developer.
  Convert a C1 block to its C2 version. Threads puts review on the page.
- **What it leaves underneath** (Our reading): the stated features edit a page that is already
  built. Nothing in the overview says Forge replaces the document, the table or the block name.
  "Build from scratch in Forge" then "hands into dev and authoring", so authoring is still a
  later step. Recast rebuilds the block's code, not its table.
- **Where Forge helps with the pain** (Our reading):
  - Images per screen: helps directly, because Dials swaps them.
  - Copy fixes: helps directly.
  - A misspelled block or variant, a wrong row order, or cancelling spacing styles: no help,
    unless Forge reads and writes the table with knowledge of each block's shape. That is a
    contract.
- **Open:** when Dials changes an image or a token, where is the change saved: back into the
  document, into a token file, or somewhere of Forge's own? The overview doesn't say.

## 6. What a better path could look like (options, no decision)

**What we have (Fact).** Each block's defs already describe the table in words:
`content.rows` in `whats-new.defs.json`, `intro-row` and `must-read-as-authored` in
`category-router.defs.json`. The pipeline has fields for this:
- `x-authored` (what an author writes for an atom)
- `x-row` and `x-match` (which rows and children map to which parts)

Source: `packages/spec-dictionary/STATUS.md`, 2026-11-04. Its open threads say the authored
selector is only defined for the button: "each atom archetype needs its own authoring convention
written down."

**Option A: the contract writes the example page.** Turn `content.rows` into a typed list of rows
and cells. The build writes a library example page (`.plain.html` with a `library-metadata`
table) for Milo's library to copy from.
- Good: small; uses Milo's library as it is; authors copy a correct table.
- Cost: the example is still only an example. Nothing checks the real page. Someone has to
  publish the example pages into the docs folder.

**Option B: the contract also checks the page.** The same row list becomes a check. It reads a
page's `.plain.html` and names each mistake in words an author understands: "the What's New block
needs a heading row first", "`parallax-stagger` is not a What's New variant", "spacing-3xl-top
and -bottom cancel". It could run as a Preflight panel, as a build step over fragments, or in our
scorecard.
- Good: it catches the silent failures in section 2. Preflight is the one place authors already
  look (https://github.com/adobecom/milo/pull/7118).
- Cost: a Preflight panel is a Milo PR and needs Milo's agreement. Their recent checks are
  advisory only (https://github.com/adobecom/milo/pull/7173).

**Option C: the contract is the editor's form.** The row list becomes a field model: Universal
Editor's model, definition and filter files
(https://www.aem.live/developer/component-model-definitions), EW's visual editor, or Forge's.
Authors fill fields, and the table is written for them.
- Good: the table can't be wrong, and variants become a list to pick from.
- Cost: adobe.com doesn't use Universal Editor today. EW is new. Forge's storage is unknown. It
  only pays off if that editor is adopted. Prior art in this repo: S2A Studio
  (`apps/authoring-poc`, `docs/future-notes/milo-v2-authoring-poc-plan.md`), a form editor built
  for S2A that never reached real authors.

**Our reading on order, not a decision:** A, then B, then C. Each one reuses the typed row list
from the one before. A and B would help Word and DA authors today. C depends on a choice that
belongs to Milo and Forge.

---

## Open questions

| Question | Who can answer |
|---|---|
| Where are the homepage fragments authored today: Word on SharePoint or DA/EW? Who edits them, and how often? | An author on the homepage team; Milo engineering |
| Will our blocks ship under their own names (`acom-whats-new`) or replace Milo's (`base-card`, `elastic-carousel`)? That decides whether old pages keep working. | Mariah, with Milo engineering |
| Would authors accept What's New as one block, losing the ability to put a block between the featured card and the three cards? | An author; Mariah |
| Who changes the fragment in each locale when a block's table changes? | Milo engineering (localization) |
| Would Milo take a block-shape check in Preflight, and would it block publishing or only warn? | Milo engineering |
| Do Dials edits save back into the document, or somewhere else? Does Forge read a block's table shape from anywhere? | Mariah (Forge) |
| What do authors actually complain about? The internal SharePoint docs and author support channels weren't reachable. | An author; Milo engineering |
| Is the Milo library still what authors use to pick blocks, and does it have C2 entries for the homepage blocks? | An author |
