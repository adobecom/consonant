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
