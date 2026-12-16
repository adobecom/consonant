# Social Proof — work log

The fourth homepage block: the customer-testimonial carousel. Milo builds it as `carousel-c2`, with
each slide a section holding a background picture and a dark `rich-content` quote. The design
calls it "Social Proof". Numbered entries, newest last.

## 1. Evidence (2026-12-08, owner: "go")

**Read:**
- the live fragment `customer-testimonials`, saved to `src/blocks/social-proof/fixtures/` (6 pictures, gitignored);
- the design at 1920 / 1440 / 1024 / 375 (`social-proof.figma.evidence.json`, `scripts/read-figma-block.mjs --slug=social-proof`);
- Milo on adobe.com at the same widths (`social-proof.milo.evidence.json`, new `scripts/read-milo-social-proof.mjs`).

**How authors write it.** The first section holds a one-row `carousel-c2` table naming the carousel
(`homepage-carousel`, "Customer testimonials"). Each slide is its own section: a
`rich-content dark button-lg` with a blockquote heading (h3, or h4 on the third slide), the name in
bold, the title, and an italic link (the button). Its section metadata holds a background (two
pictures: phone, then tablet and desktop) and `carousel: homepage-carousel`. That's 3 slides live.

**What Milo does:**
- **Scroll-driven entry:** as the section scrolls in, the slide starts full width and shrinks to its
  card, the neighbors slide in from the sides, the arrows fly in and the quote rises. This is CSS
  scroll timelines, with no JS on scroll.
- **Arrows and dots:** prev and next buttons (40 px, round) from 768 up; none on phones, where you
  swipe. Three slide dots, with a live region announcing "slide n of 3". The slides loop, with clones
  at both ends.
- **Reduced motion turns off every carousel animation and transition.** The rest layout below comes
  from that run.
- Source: `context/milo/libs/c2/blocks/carousel-c2/` (16.9 KB JS, 11.1 KB CSS before stripping).

**Rest layout, design vs Milo:**

| width | design slide (x, w×h) | Milo slide | design quote | Milo quote | arrows (design / Milo x) |
|---|---|---|---|---|---|
| 1920 | 220, 1480×824 | 160, 1600×890 | 56/56 | 56/56 | 132, 1748 / 72, 1808 |
| 1440 | 124, 1192×664 | 120, 1200×668 | 56/56 | 56/56 | 56, 1344 / 32, 1368 |
| 1024 | 88, 848×472 | 85, 853×542 | 40/40 | 48/48 | 20, 964 / 17, 967 |
| 375 | 24, 327×542 | 24, 327×542 | (see open questions) | 32/32 | none / none |

Same in both: 16 px corners, 8 px between slides, neighbors peeking, the name as eyebrow 16 bold, the
title as body-md 16, a 40 px white pill button (label 14 bold), and 8 px dots 8 apart near the bottom.

**The differences:**
1. **Slide width.** Milo's slide is the page minus its side margins (8.333%, so 120 at 1440), with
   a 1600/890 shape at 1280 and up. The design uses 124 and 88 sides and a 1480 cap at 1920. This is
   the same container question Will has on the other blocks (C2-13). His call.
2. **Height at 1024.** The design draws 472; Milo holds a 542 minimum from 768 up. Will or design.
3. **Quote at 1024.** The design uses 40 px; Milo 48. The design wins for looks unless design says otherwise.
4. **Arrows.** The design puts them on the peeking neighbors (56 from the edge at 1440); Milo's sit
   40 from the edge at 1280 and up and 20 below. The design wins for looks.
5. **Content padding.** The design uses 80 at the sides from 1024 up; Milo uses 64 at 768–1279 and 80 at 1280 and up.

**Pieces (for the teardown, stage 1b):**
- **Reused, ours:** the button (`acom.button`, white pill on dark) and the action button
  (`acom.action-button`, a new "carousel-nav" glass override beside media-control).
- **Reused, ours, extended:** rich-content. Ours handles only the section heading today; the quote
  shape falls back to Milo. Either the slide gets its own molecule or rich-content gains a quote shape.
- **New:**
  - the slide dots (Spectrum 2 has no carousel or page-indicator; checked `@adobe/spectrum-design-data`,
    whose closest is coach-indicator, a different thing);
  - the testimonial slide (background, quote, attribution, button);
  - the carousel itself (track, loop, arrows, dots, swipe, live region), reusable for the Offer page's
    roller carousel later.
- **The design's own components:** only the arrow, "Global / Carousel" (Direction, Material=Glass,
  State). The slide, button and dots are plain frames.

**Open questions, with whose call:**
- Slide width and side margins per width: **Will** (same as C2-13).
- 1024 slide height, 472 vs 542: **Will / design**.
- The 375 design frame's active slide reads "cc" in a 56 px title (a placeholder?), while the other
  phone slides use a smaller quote. Which phone quote size is intended: **design**.
- The design's slides are other testimonials (Noah Spence, Michelle Phan); live has three others.
  Content, not layout; we build to the live fragment.

**Not yet trustworthy:** the scroll recording with motion on. The "settled" width it read at 1440
(1440, full width) contradicts the reduced-motion rest (1200). It will be redone properly in stage 4,
with the block's position stepped through the animation range (entry 10% to contain 60%).

Next: stage 1b, the teardown, from the smallest piece up. Owner signs off the tree before build.

## 2. Teardown (2026-12-08, owner: "go")

The tree, smallest piece up (`node scripts/composition.mjs`):

```
acom.social-proof (block)
  carousel: acom.carousel (molecule, new)
    previous and next arrows ×2: acom.action-button, carousel-arrow treatment (exists, now used)
    dot pagination: acom.dot-pagination (atom, new: S2A's DotPagination brought over)
    slides (one per slide): internal
    live region: internal
  slides (3 live): acom.testimonial-slide (molecule, new)
    background: internal (picture per width + the design's dark gradient)
    quote: type role title-2 (new role)
    name: type role eyebrow
    title: type role body-md
    button: acom.button, cta + cta-solid treatments (exists)
```

**Looked for first, in order:**
- **Spectrum 2:** no carousel, pagination or page indicator (`spectrum-design-data`'s 97 components;
  coach-indicator is something else). Its action button and button are reused.
- **Our contracts:** the action button already had a `carousel-arrow` treatment, written from Milo's
  carousel-c2 CSS but never used; the button's `cta-solid` is the hero's white pill.
- **S2A (our earlier system):** has `DotPagination` (Figma 8350:234686), `SocialProofCarousel` and
  `QuoteCard`. The dots come over as our own atom, named as S2A names them, the same way the product
  lockup did on 12-02. The carousel and slide are compared against S2A's in the build before ours
  are finalized.

**New contracts (drafts, `planned` until the build writes code):** `dot-pagination`, `carousel`,
`testimonial-slide`, and the block's `social-proof.defs.json`. `usedBy` was updated on the button
and the action button. Typography gets a `title-2` role in the build.

**Tooling:** the atom build and the contract derivation now skip a contract marked `planned`
(scripts/build-atoms.mjs, scripts/derive-contracts.mjs), so a teardown can write contracts before
code exists. Checks: composition OK, `npm test` 79/79, `derive:contracts --check` OK.

**Authoring doesn't change.** Authors keep writing the carousel table and one section per slide;
the drop-in swaps only the code, as the other blocks.

**Calls for the owner before build:**
1. The carousel stays generic (any slide), so the Offer page's roller carousel can use it. Yes / no.
2. The slide is its own molecule, built by the carousel from the slide's rich-content table, rather
   than our rich-content block gaining a quote shape. Yes / no.
3. The design's arrow is glass (a background blur); the carousel-arrow treatment is solid white,
   as Milo. Design wins for looks, so the build adds the blur unless you say otherwise.

Open with others: slide width (Will), 1024 height (Will or design), phone quote size (design).

## 3. Build (2026-12-08, owner: "yes, yes, yes")

**What exists now:** `src/blocks/social-proof/social-proof.{js,css}`, a drop-in for Milo's
carousel-c2 (`serve-milo` SWAPS `'carousel-c2': 'acom-social-proof'`). Authors change nothing.
Test pages `harness/milo/social-proof.html` (ours) and `social-proof-milo.html` (Milo), story
`adobe.com/Blocks/Social Proof`, unit tests `scripts/social-proof.test.mjs` (6).

**How it works:**
- The carousel gathers the sections whose metadata says `carousel: homepage-carousel`, as Milo
  does, and builds each slide's copy itself (quote in title-2, name in eyebrow, title in body-md,
  the button atom with cta-solid). It marks each rich-content table `data-acom-built`; our
  rich-content now returns early on a built table, so it must ship with this block.
- A move takes one slide from one end of the track to the other, holds the picture still, then
  glides it home on one 500 ms translate (`--acom-motion-duration-move`, the expressive curve).
  No timers: a busy flag clears on `transitionend`/`transitioncancel`. No glide under reduced
  motion, or when the carousel isn't drawn.
- Three slides are copied once on the first move (aria-hidden, ids removed), so the peek never
  opens onto nothing. Milo clones three at each end on load.
- Arrows (action button, carousel-arrow) and dots show from 768 up; phones swipe (over 100 px), as
  Milo. Left and right arrow keys move it. A polite live region says "Slide n of 3". Slides that
  aren't showing are inert.
- The slide owns its photo layer (position, cover, phone picture below 768): Milo's base sheet
  does this on a Milo page, but the block no longer depends on it.

**Tokens:** 22 `--acom-carousel-*` in theme.json, each with its part (carousel,
testimonial-slide, dot-pagination) and the design or Milo value it came from; per-width values
are their own tokens (`-tablet`, `-phone`), as the token build requires.

**Budget (gzip, Milo carousel-c2 @ 8128ea41b):** JS 2,474 / 4,758 own, 3,176 for Milo with
atoms. CSS 1,328 / 2,180 own, 1,540 for Milo with atoms. Nothing refused.

**Checks:** build clean, `npm test` 85/85, composition OK, `derive-contracts --check` OK
(carousel and testimonial-slide no longer `planned`). The story and the test page match box for
box at 1440, 1024 and 390.

**Measured at 1440 against the design:** slide 1192 × 663 at x 124 (design 1192 × 664), arrows
at 56 and 1344 (design: slide edge − 68), quote 56. At 1024: slide 848 × 472 at 88 (design
exact), quote 40. At 375: slide 327 × 542, quote 32.

**Not done here:**
- `acom.dot-pagination` is still `planned`: the dots are built inside the carousel for now, not
  as S2A's DotPagination brought over. Do it when a second block needs dots.
- Scroll-driven entry motion (Milo's slide-spread and the rest): stage 4.
- Overlays against the design and Milo at every width: stage 3.
- carousel-c2 on other pages (Offer page) not checked.

**Waiting on others (unchanged):** slide width (Will, C2-13), height at 1024 (Will or design),
phone quote size (design), arrow offset and copy width at 1920 (design).

## 4. Overlays (2026-12-08, owner: "go")

**Script:** `acom/scripts/overlay-social-proof.mjs`. Ours (`social-proof.html`) against the design
evidence and against Milo's carousel-c2 (`social-proof-milo.html`, same live content), at 1920,
1440, 1024 and 375, motion off. Positions from the active slide's top-left. The design shows older
copy (Michelle Phan), so the quote compares by where it starts and how wide it may run, the copy
below by the gap above each piece, and the button by its padding (its width less its label).
Exits non-zero when a difference is neither within 1px nor named.

**Against the design:** 1920 19/22, 1440 22/22, 1024 22/22, 375 15/16. Named: arrows 88 outside
the slide at 1920 (d-sp-arrow-1920) and copy 532 at 1920 (d-sp-copy-1920), both for design; on
phones the design's slide frame carries 2 px of padding (d-sp-figma-phone-padding).

**Against Milo:** phones 14/16 (the name's gap and the button, both the design's values). From 768
up the slide follows the design's margins, so the slide, arrows, dots, copy start and copy width
differ, all from d-sp-width (Will, C2-13).

**Fixed on the way:**
- The solid button had Spectrum's 16/20 label and 16 padding. `cta-solid` lacked `cta`'s label and
  padding, and a button carries one treatment. The button contract now gives `cta-solid` both. This
  changes the hero's solid buttons too, toward their design (the hero's CTA evidence says 14 and 24);
  `check:blocks` holds 10/10, and the hero's CSS size is unchanged (2,572 B, its old warning).
- The opening quotation mark now hangs outside the text, as the design and Milo draw it
  (`hangOpeningQuote`, a span shifted by its own width; mirrored right to left). Unit test added.

**Budget after:** JS 3,353 / 4,758, CSS 1,563 / 2,180 gzip for Milo. Tests 86/86.

**Board:** chapter 10 header 16976:200153, 10.3 header 16976:200156, section 16976:200159 (note
card 16976:200160; per width: design, ours at 50% over it, ours, Milo, ours at 50% over Milo).
The design images are the four section frames exported from Home — A.com and cropped to the frame.

**Not checked again:** the story against the test page after the button change (both load the same
built CSS, so it moves both alike).

## 5. Motion (2026-12-08, owner: "back to the homepage")

**Check:** `acom/scripts/check-social-proof-motion.mjs`. Ours and Milo's carousel-c2 scrolled through
the same 16 steps at 1440 and 375, each motion read as how far it has run (0 at its start, 1 at
rest), so the different slide sizes compare. Within 0.05 is a match.

**Built:** Milo's scroll-in on our carousel, transform and opacity only, on the carousel's view
timeline (entry 10% to contain 60%, the expressive curve): the showing slide narrows from the
carousel's width (its photo counter-scaled), the neighbors close in from half a screen out, the
arrows fly in from 70% of the screen, the copy rises in on its own view (entry 0% to cover 30%).
Two values come from the JS: each slide's side (-1, 0, 1, mirrored right to left) and how much wider
the carousel is than the slide (ResizeObserver). Also: the neighbors' copy is hidden, as Milo's (the
overlay missed it), fading on change.

**Results:** slide, spread and arrow within 0.01 of Milo at every step, both widths. Copy: KNOWN,
same rule, started sooner because our box is taller (1440: the quote wraps one more line in the
design's 510 column, 504 vs 448 tall, d-sp-copy-wrap; 375: the design's 16 under the quote, 0.05).
Reduced motion: nothing moves, at both widths, ours and Milo's.

**Changed on the way:** the copy's padding moved to the slide's table, so the copy's box is the text
alone (the rise is timed on it, as Milo's .content). Overlay rerun: every difference within 1px or
named. Not copied: Milo grows the quote's line height from 200% (moves layout).

**Budget:** JS 3,441 / 4,758, CSS 1,947 / 2,180 gzip for Milo. Tests 86/86 (jsdom gets a
ResizeObserver stub).

**Not done:** the motion mirrored in Figma (keyframes from the tokens, recorded and checked).

## 6. Speed (2026-12-08)

**Lab** (`scripts/measure-block.mjs --slug=social-proof`, `scorecard/checks/social-proof-performance.mjs`):
load 18/18 pass. Desktop main-thread work 54.6 vs Milo 77.4 ms, phone 212.9 vs 214.8; style + layout
15.1 vs 19.5 (desktop), 60.5 vs 70.2 (phone); 111 vs 120 nodes; block JS + CSS 5,421 vs 7,178 B gzip.
Scroll: ours +4 ms desktop, +10 ms phone, no slow frames either side. Arrow hover 43 vs 112.5 ms.

**Live** (`scorecard/live-swap.mjs`, now swapping carousel-c2; new arm `ours-nosp`): check passed
(our 3 slides and 2 arrows draw, desktop and phone). 60 loads per arm per width: ours (all four
blocks) vs Milo's, desktop +29 ms (-30 to +84), phone -52 ms (-122 to +13); Social Proof's own cost
desktop +30 ms (-3 to +72), phone -21 ms (-83 to +57). Every range includes zero.

**Claim** (approved wording): with the shared sheet inside the hero's CSS, our four homepage
blocks, Social Proof included, show no measurable speed cost against Milo's own blocks on the live
homepage, phone and desktop (60 loads each, lab conditions). Watch item: Social Proof's desktop
range only just includes zero; a rerun would settle it.

**CSS ledger** (`scorecard/ledger.mjs`, extended to all four blocks): 112.0 vs 107.9 KB gzip on the
page; Social Proof's sheet 1.9 vs carousel-c2's 2.1 KB. Details: `scorecard/FINDINGS.md` 2026-12-08.

**Then, scroll tuned (owner: "do 1 and 3"):** the rise runs on the showing slide's copy only (the
neighbors' copy is hidden), and each slide gets `contain: paint`. Scroll work, median of 9: desktop
35.7 vs Milo 40.1 ms, phone 33.2 vs 38.8 (was +4 and +10 over Milo); no slow frames. Hover 42.8 vs
103.4. Motion check, overlays and tests unchanged (86/86); copy at rest after every slide change.
CSS 1,964 / 2,180 B gzip for Milo. Live numbers above are from before this change.

**Desktop rerun (2026-12-08, late, the tuned block, 60 loads per arm):** hero on screen ours 569 ms,
Milo 576, ours without Social Proof 550. Ours vs Milo −7 ms (95% range −47 to +38); Social Proof's own
cost +20 (−23 to +62, p 0.29). Not real either way: the earlier +30 near-miss is settled.

**Rules and checks (2026-12-08, late):** a11y floor (12 items, each with its check) and must-keep (3)
written into the contract; `scripts/check-a11y.mjs` proves 14 in a browser at 1440 and 390, plus
right to left and reduced motion; contrast over the photo stays manual (axe can't read text on a
photo). Pending calls moved onto the drift list, so `decisions.mjs` now lists them (they were
invisible to it). Found by the check: the arrows keep Spectrum's 0.13s press and hover feedback under
reduced motion (Spectrum's atom as shipped; not the block's motion).

**Board (2026-12-08):** chapter 10 complete on "↳ Homepage rebuild": 10.1 how it is built (16982:6034),
10.2 design file, not rebuilt yet (16982:6073), 10.3 overlays (16976:200159, moved down), 10.4 motion
(16982:6103), 10.5 speed (16982:6142), 10.6 decisions (16982:6184). Screenshot-checked. 10.5 says
"a desktop rerun" nowhere yet: update it when the rerun lands.

## 7. The block rebuilt in Figma (2026-12-08, late)

- **Component:** `acom/TestimonialSlide` 0.1.1 (16982:197471, in "acom — S2 wrappers"): Breakpoint
  desktop (1440 and 1920) | tablet | mobile, each pinned to its mode of S2C / Responsive / Grid /
  Typography, so the quote is title-2 at 56 / 40 / 32 as the code. Built from the design's own slide
  frames (this file's copy of Home — Final, page "Current Progress"), which keep their bound text
  styles and colors. Layers `.copy` > `.said` > `.quote`, `.who` > `.name`, `.title`; `.cta` > `.label`.
  Text properties Quote, Name, Title, Button.
- **Frames:** in board section 16982:6073 (10.2), 1920 / 1440 / 1024 / 375, from the design's
  sections with each slide swapped for the component (each slide's own photo kept), live copy from
  the test page, side slides' copy hidden as the code does, dots as S2A's Dot component (where our
  dot-pagination atom came from), arrows the design's carousel buttons named `.prev` / `.next` (a
  stray third arrow in the design's 1440 frame removed).
- **Against the code** (`scripts/measure-social-proof-code.mjs`, the showing slide's pieces from its
  top left): 1920, 1440 and 1024 24 of 24 within 1px; 375 every text and the button within 1px after
  name and title were set to fill the column (the design frame hugged them at 196; the code is 279).
  The phone copy box differs only in where its 24 padding sits (on the copy in Figma, on its wrapper
  in code).
- **Changed from the design frames:** the phone frame's 2px padding dropped (d-sp-figma-phone-padding);
  desktop and tablet buttons take the phone button's bound white (the design left them unbound).
- **Not done:** the motion in Figma (optional; What's New's and the category router's exist).

## 8. The dots are their own atom now, brought over from S2A (2026-12-16)

Asked by: owner (audit: every built piece gets a contract that is checked for drift; C2-50, option 1).
The dots were drawn by this block's CSS. Now `acom.dot-pagination` is adobe.com's own atom, the way
the product lockup is: shape from S2A's DotPagination spec (copied to
`contracts/acom/dot-pagination/from-s2a/`; S2A has no contract for it and stays untouched), values
from the final design, each an `--acom-dot-pagination-*` token pointing at Spectrum 2 (size and gap
spacing-100, current transparent-static-white-1000, others -800 at 64%; the design draws 60%,
Spectrum has no such step: d-dp-dim). Kept as a list, not S2A's buttons, as Milo (d-dp-not-buttons,
open). `own-atom.mjs` now picks a generator per atom; `derive-contracts` reads an own atom's
contract from its built CSS when S2A has only a spec. This block keeps only the placement (over the
slide's bottom, hidden on phones), scoped with two classes.

Checks: motion matches Milo; a11y floor holds; design overlay within 1px or named; Storybook 42 of
42; sheet order 42 of 42 (it caught the story missing the atom's CSS: the dots drew unstyled while
check-storybook passed, so that check misses unstyled parts: C2-52). Planted a dot radius change:
`derive-contracts --check` refused (exit 1). Milo JS 3,441 to 3,566 B gzip (budget 4,758), CSS
1,964 to 1,861 (budget 2,180).
