# News: work log

Adobe News, the last section of the homepage panel: an icon and an eyebrow, then three story
items (title, body, "Read story" link). Rebuilt with `.claude/skills/rebuild-block` (acom profile).

## 1. Evidence (2026-12-08)

- **Live fragment:** `news/news.plain.html` (src/blocks/news/fixtures/live-fragment.plain.html).
  One table, `news quiet`: row 1 is the headline (a link to an SVG icon, then an h2 "Adobe News");
  each other row is one item (h3, p, p with a link). Section metadata: `container,
  rounded-corners-bottom, spacing-3xl-bottom`, background #ffffff. No pictures, no video.
- **Link labels:** each link is authored `Read story | Read story about <title>`: Milo shows "Read
  story" and makes the rest the link's accessible name. On the live page, all three names describe
  a **different** story from the item (item 1's says "Adobe brings docs into focus like never
  before"). Content authoring, not code: reported, not fixed (d-news-link-names).
- **Milo:** `libs/c2/blocks/news/` 52 lines JS (918 B gzip), 83 lines CSS (582 B gzip). It wraps
  the headline (icon + eyebrow), puts the items in `news-items` with `two-up | three-up | four-up |
  six-up` by count and `parallax-stagger-ltr`; each item's text gets `heading 5`, body clamped to 3
  lines, the link `standalone-link label` (`quiet` from the block). Grid and stagger come from
  Milo's page styles.
- **Milo, measured live** (scripts/read-milo-block.mjs --slug=news; fixtures/milo-layout.json),
  items from the block's top:

  | Width | Inline padding | Item width | Title | Body | Link y |
  |---|---|---|---|---|---|
  | 1920 | 160 | 528 (copy 480) | 24/24 Black | 16/20, 64% black | 122 below item top |
  | 1440 | 120 | 394.7 (346.7) | 24/24 | 16/20 | 142 |
  | 1024 | 85.3 | 279.1 (231.1) | 20/20 | 16/20 | 154 |
  | 375 | 24 + 16 | 295, stacked, 40 apart | 18/20 | 16/20 | 134 |

  Headline: icon 24, gap 16, eyebrow 16/20 bold, 24 above the items (40 on phones). Section bottom
  padding 128 / 128 / 64 / 40. Hover changes nothing.
- **Milo's motion** (record-milo-block.mjs; fixtures/milo-scroll.json): `parallax-stagger-ltr`,
  the items start 72, 156 and 264 px low (index 1.5, 3.25, 5.5 x 48 px) and settle over the
  row's entry (view timeline, inset 40% 10%), at 768 and up; phones have no stagger (0 / 0 / 0). Nothing under reduced motion. Scroll
  cost: median frame 8.4 ms desktop, 8.2 phone.
- **Design** (read-figma-block.mjs; news.figma.evidence.json), Home — Final "Section - News":

  | Width | Inline padding | Item width | Item padding | Title | Eyebrow |
  |---|---|---|---|---|---|
  | 1920 | 220 | 488 (copy 440) | 24 | heading-5 | eyebrow 16/20 |
  | 1440 | 124 | 392 (344) | 24 | heading-5 | eyebrow |
  | 1024 | 88 | 277 (245) | 16 | heading-5 (20/20 in md) | eyebrow, header padding 16 |
  | 375 | 40 | 295 stacked, 40 apart | 0 | heading-5 | **label 14/18** |

  Items 8 apart; body body-md, 3 lines then cut; link label 14/18 with a chevron bound to
  content/label. Header 24 above the items (40 on phones).

## 2. Breakdown (2026-12-08)

- **What Milo does, piece by piece:** headline (icon + eyebrow), a row of items, each a title, a
  body cut at 3 lines and a quiet text link with a chevron. The row staggers in on scroll. 1.5 KB
  gzip in all; nothing to load but the icon.
- **Where the design differs from Milo** (design wins for looks, Milo for behavior):
  1. Width: the design uses the panel's container (1480 at 1920, 1192 at 1440, 848 at 1024), as
     every other block we rebuilt; Milo uses 1600 / 1200 / 853. Ours follows the design.
  2. Item padding 16 below 1280 (Milo 24 at every width). Ours follows the design.
  3. Phone eyebrow: the design sets it in label (14/18), Milo in eyebrow (16/20). A question for
     design (d-news-phone-eyebrow).
  4. Phone title: Milo 18/20; the design's heading-5 in the sm mode. The typography check decides.
  5. The design's link text box is 9 tall: Figma's vertical trim to the capitals, as What's New's
     link. Ours trims the same way (text-box), so the row is 11 px shorter than Milo's.
- **What exists:** the type roles (eyebrow, heading-5, body-md, label) are in the shared sheet; the
  stagger is a motion recipe already (`.acom-stagger`, tokens/motion.json); the quiet link with a
  chevron is What's New's link (`acom-wn-link`): its second use, so it becomes a shared part, not a
  copy (see the teardown).
- **New:** the block (`acom.news`) and its item (`acom.news-item`, a molecule).
- **Open questions:** d-news-phone-eyebrow (design), d-news-link-names (content authors).

## 3. Teardown (2026-12-08)

- **Tree:** `acom.news` (block) = icon, eyebrow (type role eyebrow), and items: `acom.news-item`
  (molecule, new) x 2 to 6 = title (heading-5), body (body-md, three lines), link (label, with the
  design's chevron). `check:composition` passes; the item's contract derives (news-item.contract.json).
- **Base library first:** Spectrum 2 has no text teaser (s2.card is a surface with media,
  s2.list-view-item a selectable row): no-s2-match on the item. The type roles and the stagger
  recipe exist already.
- **The quiet link** is now in two blocks, copied (12 lines): d-news-link-shared asks the owner
  whether to make it one shared part now or at the third use.

## 4. Build (2026-12-08)

- `src/blocks/news/news.{js,css}`, tokens `news-margin` (124), `-tablet` (88), `-phone`
  (spacing-600), `news-max` (1480), `news-icon`, `news-content`, `news-subtle-opacity`. Milo's
  classes `parallax-stagger-ltr` and the n-up class are kept on the row, so Milo's page styles
  stagger ours as they do Milo's.
- **Budget:** ours 930 B JS, 913 B CSS gzip. Milo's news files alone are 885 and 582, but they
  draw nothing on their own: their type and link come from decorate.js and the page styles. Like
  for like (Milo's files plus those) is 1312 and 1177: ours is lighter. That measure is the
  budget, pending the owner (d-news-budget). Two trims on the way: the link-name split (Milo's page
  already does it before blocks run) and the SVG-link reader (the page turns it into a picture).
- **Test pages:** harness/milo/news.html (ours under Milo's name) and news-milo.html, the live
  table unchanged. The icon is the hero's local Experience Cloud copy (the live SVG refuses
  scripts); Milo turns an authored SVG link into a picture only when its text is a full URL.
- **Fixed on the way:** Milo's `container` section padding shrank ours to 960 (ours now takes the
  design's width from the page edge); Milo's h2 tracking (-1.68px) reached the eyebrow (reset);
  Milo's n-up `align-items: start` kept the links from lining up in Storybook (the item stretches
  itself now).
- **Checks:** `check:a11y --slug=news` 10 of 10 (eyebrow and title levels, link names, the icon,
  focus and order, reduced motion, axe at desktop and phone, reflow at 320, nothing loaded but
  the icon, the three-line clamp); `node --test scripts/news.test.mjs` 4 of 4; Storybook
  News / Live adobe.com and Phone hold in the full Storybook (23 of 23 stories).

## 5. Overlays (2026-12-08)

`scripts/overlay-news.mjs` (in check:all): every piece's x, y, w, h against the design.
1920 48 of 57 within 1px, 1440 48 of 57, 1024 44 of 57, 375 50 of 56; every other one KNOWN: the
design's stories are older, so title and body heights differ (and what follows them); at 375 the
eyebrow is the open d-news-phone-eyebrow. Every x and width holds at every width; a row's links
line up (checked). Against Milo: the drift list (width, tablet padding, the trimmed link).

## 6. Motion (2026-12-08)

`scripts/check-news-motion.mjs` (in check:all): 239 of 239. At 10 points through each row's own
entry, every item's rise is within 1px (1% on the steepest part) of Milo's: 72 / 156 / 264 px at
the start, 0 once in, desktop; none on phones, as Milo. Only transform moves; nothing under
reduced motion. Compared by entry, not by scroll: our row is 11px shorter (the trimmed link), and
the timeline runs over the row's own height.

## 7. Speed, lab (2026-12-08)

`scripts/measure-block.mjs --slug=news --runs=9`: scrolling the block through costs the same as
Milo's (all work 16.2 vs 18.3 ms desktop, 18.3 vs 18.2 phone; no slow frames in either). Hover on
each link: 24.3 vs 42.8 ms (nothing changes on hover in either). Live (60 loads per arm, arms
milo, ours, ours-nonews): running.

## 8. Board chapter 11 and the Figma rebuild (2026-12-08)

- **Component:** `acom/NewsItem` 0.1.1 (16983:197800, in "acom — S2 wrappers"), from the design's
  own News Item frames: Breakpoint desktop | tablet | mobile, each pinned to its mode of S2A /
  Responsive / Container / Grid (where heading-5's size lives) and the S2C typography collection,
  so the title is 24 / 20 / 18 as the code. Layers `.text` > `.title`, `.body`; `.link` > `.label`,
  `.chevron`. Text properties Title, Body, Link. Body cut at three lines on every variant; the link
  sits at the foot (space between; the 24 above it is the text block's bottom padding, bound to
  spacing/lg), so a row's links line up.
- **Frames** in 11.2 (16983:197838): 1920 / 1440 / 1024 / 375 from the design's sections, each story
  an instance with the live copy, white panel fill, 40 above and below for the board. Against the
  code (generated/overlays/news.json): 224 of 224 measurements within 1px.
- **Chapter 11** (header 16983:197801): 11.1 how it is built 16983:197808, 11.2 16983:197838, 11.3
  overlays 16983:197859, 11.4 motion 16983:197886, 11.5 speed 16983:197913 (live numbers to come),
  11.6 decisions 16983:197940. Screenshot-checked.

## 9. Speed, live (2026-12-08, night)

The live adobe.com homepage, 60 loads per arm per width, arms interleaved, cold profile per load,
beacons blocked, headed Chrome, phone at 4x slower CPU (`scorecard/live-swap.mjs --loads=60
--arms=milo,ours,ours-nonews`). **ours**: all five blocks ours; **ours-nonews**: News Milo's, so
ours vs ours-nonews is News's own cost. No load dropped, no errors. Logs in
`generated/scorecard/live-swap/news-2026-12-08/` (gitignored). Hero on screen, median difference,
95% range:

| | desktop | phone |
|---|---|---|
| ours vs milo | +21 ms [-52, 106], none measurable | -41 ms [-106, 20], none measurable |
| ours vs ours-nonews (News's own) | +56 ms [-28, 120], none | -40 ms [-103, 57], none |
| ours-nonews vs milo | -35 ms [-74, 42], none | -2 ms [-94, 52], none |
| blocking time, every pair | 0 ms [0, 1] | -7 to -2 ms, none |

Medians: desktop 628 ours / 608 Milo (slower across the board than the Social Proof rerun, 576 for
Milo: the network that night); phone 953 / 997. News's own cost points opposite ways on the two
widths and sits far below the first screen: noise.

**Claim** (approved wording): with all five blocks ours, the homepage shows no measurable speed cost
against Milo's own blocks on the live adobe.com homepage, phone and desktop (60 loads each, lab
conditions). Not "faster". Board 11.5 updated.

## 10. Titles hidden under reduced motion: found and fixed; overlay pictures and a recording (2026-12-09, C2-38)

- **Found while shooting the overlay pictures:** under reduced motion the section's background
  (Milo's `.section-background`, `z-index: 0`, absolute) painted over the titles, the "Read story"
  links and the icon. Only the eyebrow and the body lines showed. With motion on, the stagger's
  animation gives each item its own layer above the background, so nobody saw it. Computed styles
  were all correct; only `elementFromPoint` and a picture show it.
- **Fix:** `position: relative` on `.acom-news` (the other five blocks already had it). CSS for Milo
  1011 → 1023 B gzip of 1177.
- **Check added:** `a11y-news-reduced-motion` now also asks, per piece, what is painted on top at
  its own spot. Fails before the fix (icon, titles, links, desktop and phone), passes after. The
  floor rule's wording in the defs says so. a11y 10/10, motion 239/239, overlays 0 open, unit 97/97.
- **Who was off:** us, since the build (2026-12-08). The existing reduced-motion check only asked
  whether anything moved. Revisit: the same question for any new block that sits in a section with
  a background.
- **Board:** 11.3 (16983:197859) has the pictures per width (design, ours at 50% over the design,
  ours, Milo's, ours at 50% over Milo's); 11.4 (16983:197886) has the recording, ours beside
  Milo's, desktop and phone.

## 11. The stagger on our motion tokens (C2-55, 2026-12-17)

The row's rise on scroll moved from Milo's page styles (`parallax-stagger-ltr` with an n-up class) to
our `stagger` recipe (`tokens/motion.json`, `.acom-stagger`). Each item sets `--acom-stagger-index` to
Milo's column index (1.5, 3.25, 5.5, 7.75, 10, 12.25; styles.css:1343-1362), 48 px a step; no stagger
on phones, as Milo. Proven unchanged: check-news-motion 239 of 239 steps hold; the overlay still has no
unnamed difference.

**Cost (lab):** the recipe sits in the shared sheet, 4,917 to 5,034 B gzip (+117); News JS +20 B, within
budget. Milo's page styles did this for free; the owner kept it to have the motion on our tokens.

**Found on the way:** the shared sheet's builder kept an `@supports` group whole when two blocks' parts
held the same condition with different rules, so the motion keyframes went in twice. It now drops
inner rules an earlier group on the same condition already holds, and keeps each group in place.
