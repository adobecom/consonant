# rich-content: work log

## 1. Evidence and teardown (2026-12-07)

Why: the drop-in rule (C2-6) keeps Milo's tables, and the heading above the category router and
What's New is its own Milo block, rich-content. To bring back the design's heading type it has to be
ours too (owner, 2026-12-07: "go, fallback").

- **Milo's rich-content is a general text block**, not just a heading: jump links, media, quotes,
  price fields, a hero overlay (267 lines JS, 986 CSS). Homepage, live: 2 section headings, 3 quotes
  (testimonial slides), 1 dark hero. Other pages use the rest.
- **Ours, the fallback way:** build the section heading (eyebrow, h2, paragraphs; no dark, hero,
  button, media, quote); any other shape loads Milo's own rich-content for that block. Nothing else
  changes on any page.
- **Design values** come from the two headings as built and overlaid within 1px inside our blocks
  (category router 2026-12-04, What's New 2026-12-06), recovered from c8e8701a: centered, gaps 8
  (What's New phone: 4 heading to paragraph), heading 984 at 1440, black; paragraph gray-900;
  eyebrow 64% black.
- **Tree:** block acom.rich-content → eyebrow (eyebrow), heading (heading-2), paragraph (body-lg).
  No molecule: three lines of text in type roles. Spectrum 2 has no section-heading component.
- **Authoring:** unchanged. Authors write Milo's rich-content table.
- **Open:** the paragraph is 791 wide in one design frame and 736 in the other (Will); the
  fallback's extra round trip for 4 homepage uses (measure); a Figma component, acom/SectionHeading.
- **Expected side effect:** the category router's phone layout shift (0.01, C2-6) should go: the
  heading's section will load the shared sheet with our block, before it paints.

- **Paragraph width (owner, 2026-12-07): Milo's for now.** Milo caps every centered heading's
  paragraph at 680 and leaves the heading uncapped; the design draws 791 and 736. Ours uses 680.
  Visible today: the category router's paragraph wraps at 680, not the design's 791. Logged to
  revisit with the design (C2-9).

## 2. Built (2026-12-07)

- **Files:** src/blocks/rich-content/rich-content.{js,css}; tokens rich-content-heading, -body,
  -eyebrow-opacity, -body-width (680, Milo's). Swapped in on the test pages (serve-milo SWAPS).
- **Weight (gzip, as Milo loads it):** JS 1,030 / CSS 519 B, against Milo's 3,033 / 4,628.
- **Fallback works:** a quote-shaped block on the same page loaded Milo's rich-content.{js,css}
  (?acom-fallback) and rendered as Milo's; the heading beside it was ours. Unit tests: 3 (shapes
  ours takes, shapes handed back, the reader). 79/79 pass; composition passes.
- **Phone layout shift gone:** category router and What's New at 375, 4x CPU, 3 loads each: CLS
  0.0000 (was 0.01 on the category router). The heading's section now gets the shared sheet with
  our block before it paints, so the head-link change (call 2) is not needed, and FINDINGS
  2026-12-05 (head link costs desktop hero time) stands.
- **Next:** overlays against the design and Milo (both headings, 4 widths); live swap at 60 loads
  per arm per width, including the fallback's extra round trip; a Figma component.

## 3. Overlays (2026-12-07)

`scripts/overlay-rich-content.mjs`: both headings, 4 widths, against the design (type at the
sizes each width renders, from `*.figma.type.json`) and Milo's own rich-content. 134 match,
22 known, 0 fail; report `generated/blocks/rich-content/rich-content.overlay.json`, shots in
`test-assets/screenshots/`. Ours sits where Milo's does in every case (same section spacing).
Known: widths (Milo's 680 paragraph and no heading limit: d-rc-body-width); the eyebrow box
(design fills the column); the category router's phone panel padding (the design's 80, ours);
the design's older What's New phone copy. Two design questions for Will: the What's New phone
gap 4 vs 8 (d-rc-phone-gap) and the two-line heading at 1024 (d-rc-heading-wrap-1024).

## 4. Figma component (2026-12-07)

`acom/SectionHeading` 0.1.0 (16895:14235) in "acom — S2 wrappers" on the board file. Three variants
(desktop, tablet, mobile) pinned to the lg, md and sm modes, so the type steps 56 / 48 / 32 as the
code does; Show Eyebrow, Eyebrow, Heading, Body properties; our text styles and color variables,
gap spacing/xs; the paragraph's max width 680 (Milo's, for now). Heights match the code at each
width: 116, 108, 88.

## 5. Live speed (2026-12-07)

`scorecard/live-swap.mjs --loads=60 --arms=milo,ours,ours-norc` on adobe.com (new arm `ours-norc`:
every block ours but rich-content). One-load check first: both headings ours, the 3 quotes and the
dark hero handed back to Milo's rich-content, 0 failed, on phone and desktop.

| Median, ms | Milo | Ours | Ours without rich-content |
|---|---|---|---|
| Phone hero on screen | 801 | 741 | 778 |
| Phone LCP | 826 | 764 | 804 |
| Desktop hero on screen | 483 | 491 | 510 |
| Desktop LCP | 516 | 520 | 538 |

- **rich-content's own cost, fallback included:** none measurable at either width (every ours vs
  ours-norc difference inside its 95% range). CLS 0 in every arm.
- **All our blocks vs Milo:** desktop the same; phone hero ~61 ms sooner (95% range 23-90). Cause
  unproven (the headings are below the first screen), so it is not quoted. Claim: "no measurable
  speed cost".

## 6. The other redesign pages: evidence (2026-12-17, backlog C2-22)

Read from the authored tables (`<page>.plain.html`) of the product, offer and plans pages
(`docs/redesign-pages-inventory.md`). Premiere's plain.html answers 404; its headings match
Photoshop's in the rendered page.

- **The common new shape is the section heading written per screen size.** Acrobat, Photoshop and
  Firefly head their sections with four rows: `mobile-viewport` | the heading (eyebrow p, h2, p) |
  `tablet-viewport(center)` | an empty row. An empty row copies the row above
  (`inheritViewportContent`, Milo's `utils/utils.js`), so the content is the same at every width;
  only the classes change (`center` from 768 up). Ours takes one-row headings only, so every one of
  these goes back to Milo's today.
- **This is Milo's shared viewport protocol, not rich-content's.** `decorateViewportContent`
  (`utils/decorate.js`) parses the label rows, and 17 C2 blocks use it: rich-content, base-card,
  explore-card, split-hero, split-aside-grid, side-by-side, hover-list, quote, offer-hero,
  social-proof, roller-carousel, product-marquee-grid, quick-actions and others. Every block we
  build for these pages meets it.
- **The classes on those headings:** `dark` (a white heading in a dark section), `narrow`,
  `body-lg`, `wide`, spacing. Other new rich-content shapes, fewer uses each: the jump-link hero
  (CC Pro and Acrobat Studio offers), `heading-3` sub-headings (`indent` on CC Pro), `left-split`
  with a button (Acrobat, Business Pro plans), the lone "See all plans" link (5 pages), the
  `merch-moment` (CC Pro offer), Firefly's prompt (`firefly-prompt`, an app, not a heading).
- **The plans pages' headings are already ours by shape:** `center` + eyebrow + h1 (+ p), one row.
- **Not read yet:** the design for these headings (Product — A.com 6FQTDUAttFbukvtskDAkPS) at each
  width, and Milo's rendered boxes for overlays.

**Owner call before build:** how ours reads the viewport rows. Recommend: call Milo's own
`decorateViewportContent` (one shared protocol, no copy of it in ours) and build the heading
inside each viewport's container as today; the alternative is our own reader, which duplicates
Milo's rules and must track them.

**The design, read 2026-12-17** (Product — A.com, page "↳ Photoshop" 7038:15879, REST; read only).
One section per width: sm 7069:28258, md 7069:29662, lg 7069:31820 (copy source of truth),
xl 7069:32917. The four headings read ("Core capabilities", "Firefly creative AI", "Features and
releases", "Choose a plan."):

| Width | Align | Eyebrow | Heading | Heading box | Color |
|---|---|---|---|---|---|
| sm | left (center for "Choose a plan.") | 16/20 bold | 32/32 black | 327 (the column) | black, white on the dark sections |
| md | center | (frame scaled: 15.75 / 55.1, unreliable) | | 534–618 | as above |
| lg | center | 16/20 bold | 56/56 black | 722–744 | as above |
| xl | center | 16/20 bold | 56/56 black | 736–766 | as above |

- It is the homepage's section heading (same type steps) with three differences: **left on phones**
  (the `mobile-viewport` row has no `center`, the `tablet-viewport(center)` row adds it, matching
  the design's switch at 768), **white in the dark sections** (`dark`), and **a wider measure**
  (`narrow`/`wide`: 722–766 at lg/xl against the homepage's 680 paragraph; to measure against
  Milo's CSS in the overlay stage).
- The md section is drawn scaled (sizes ×0.98, the scale-tool problem): use lg's values and Milo's
  rendered boxes for md.
- So the viewport rows here only switch a class; the content is one heading.

## 7. Build: the product pages' headings (2026-12-17, backlog C2-22)

Owner call: read the viewport rows with Milo's own reader (d-rc-viewport-reader, decided).

- **Code** (`src/blocks/rich-content/rich-content.js`): `isHeading` also takes a heading written per
  screen size (every size one heading row, only classes ours knows in the brackets); `dark` and
  `narrow` join the classes ours knows. That path imports Milo's `utils/decorate.js` (three
  folders up, where the drop-in sits; `milo.decorate` lets a test give its own) and builds each
  size's heading. `init` stays synchronous on every other path.
- **CSS:** `dark` draws white (the hero's fixed white, C2-19); `narrow` takes Milo's measure
  (heading 680, 800 from 1440; paragraph 415, 515 from 1440; d-rc-narrow-measure pending Will);
  a `narrow` heading without `body-lg` has a body-md paragraph, as Milo and the design (16/20).
- **Test pages** `harness/milo/pdp-headings.html` and `-milo.html`: Photoshop's four section
  headings from the live tables, on Milo's loader. All four are ours; heading and paragraph match
  Milo's box, size, place, alignment and color at 390, 1024 and 1440.
- **Budget:** 2,462 B JS and 994 B CSS gzip for Milo (Milo's own: 3,033 and 4,628).
- **Checks:** 3 new unit tests (one builds through Milo's real reader); overlay-rich-content
  134 match / 22 known / 0 fail (homepage unchanged); a11y, trim, derive, composition pass;
  `npm test` 108 pass.
- **Open:** the eyebrow in dark sections (Milo dims it; the design draws white at lg, 48% at sm);
  overlays against the design at 4 widths; Premiere and Acrobat's headings (same shape, not run);
  a story (needs `milo.decorate` pointed at Milo's file).

## 8. Overlay: the product pages' headings (2026-12-17, backlog C2-22)

`scripts/overlay-pdp-headings.mjs` (in check:all; 2 check:prove cases): Photoshop's four headings
on `harness/milo/pdp-headings.html` against the design (`pdp-headings.figma.evidence.json`, read
from Product — A.com by REST) at 375, 1440 and 1920, and against Milo's own rich-content at all
four widths (the design's 1024 is drawn scaled, so 1024 is held against Milo only). Positions from
each heading's first line; tone is the text's color and opacity as one gray, within 8.

**351 match, 16 known, 0 fail.** Every position, size and line height matches the design and Milo.

- **Fixed:** the eyebrow in a dark section is white at 48% (new token
  `--acom-rich-content-eyebrow-opacity-dark` = S2 opacity-700), as Milo and the design's phones.
- **Known, all tone, all asks for Will:**
  - d-rc-dark-eyebrow: the design shades dark-section text three ways (eyebrow 48% on phones,
    white on desktop; "Features and releases" 64% everywhere; the paragraph 64% on phones only).
    Ours keeps Milo's: eyebrow 48%, paragraph white.
  - d-rc-light-tones: the design's light eyebrow is #505050 on desktop and black at 64% on phones;
    its paragraph #131313 at 1440, black at 375 and 1920. Ours keeps the homepage's (black at 64%,
    gray-900); Milo draws the paragraph black.
  - d-rc-phone-gap (already open): the design's phone paragraph sits 4 under the heading, ours and
    Milo's 8.
- Homepage headings unchanged (overlay-rich-content 134 match, 22 known, 0 fail); a11y, trim,
  derive, tests pass. Milo CSS for rich-content 1,051 B gzip (Milo's 4,628).

## 9. Figma: the product pages' headings (2026-12-18, backlog C2-22)

In "s2a x s2 x forge x milo", page ↳ Homepage rebuild, section "Plans" (17086:199632), chapter
**15. Product pages: Section headings**, a column right of chapter 14 (x 21000). Headers and note
cards cloned from chapter 14's.

- **acom/SectionHeading 0.2.0** (16895:14235, minor): Show Body (off for "Choose a plan."),
  Measure=narrow (Milo's measure: heading 680, paragraph 415, body-md), Align=start on phones (left
  below 768), and Breakpoint=wide (1440 and up, the xl mode: 800 and 515). Dark stays the frame's
  Dark mode. Existing variants unchanged (Align=center, Measure=default).
- **15.2** (section 17377:198830): Photoshop's four headings at 1920, 1440, 1024 and 375, each on
  its section's ground (white; black on background/knockout; #131313 on background/default in Dark).
- **15.3** (17377:198958): per heading and width, the design · ours at 50% · ours · live Milo,
  lined up on the first line (`scripts/shoot-pdp-headings-overlay.mjs`; design crops from the REST
  export, each heading's place read from the frames by REST, `test-assets/figma/pdp-headings/`).
  The pictures show two things the overlay doesn't check: the design's paragraphs at 1440 are wider
  than Milo's 415 (d-rc-narrow-measure), and at 1920 "Explore what's new in Photoshop." runs about
  8 px wider in the design (letter spacing; to look at).
- **15.4** note: no motion of its own. **15.5** note: lab within budget; field measured on the
  homepage only. **15.6**: the four calls for Will.
