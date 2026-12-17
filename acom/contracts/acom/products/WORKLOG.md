# Products: work log

The homepage's product section, the last block on the page: "Tools that work for you." over a
picture, then nine product cards. Milo: a dark rich-content hero (page section, garage-door reveal)
and the `all-products-card` fragment of nine `explore-card` blocks. The design calls it "Product
Router" (Home — Final: 1920 `8473:17861`, 1440 `8473:17328`, 1024 `8473:18445`, 375 `8473:16828`).

## 1. Evidence (2026-12-08, night, owner: "start products")

- **Which Milo block:** read on the live page (headed Chrome, beacons blocked). After News come the
  Brand Concierge floating button (a test fragment, `ace1165v2`, not ours), then two sections:
  1. the page's own section `spacing-4xl-top parallax-garage-door-reveal`, background picture,
     `rich-content center dark hero container`: h2 "Tools that work for you.", a body-lg line, an
     outline "See all products" button;
  2. fragment `all-products-card`: section `three-up container dark parallax-stagger-ltr product-grid`,
     nine `explore-card`: Firefly, Adobe Acrobat, Photoshop, Premiere, Creative Cloud, GenStudio,
     Business Products, Illustrator, All products. Each card is one link (icon, h3 heading-5, body-md
     line, an empty p and `content-aux`) over a background picture.
- **Files:** `src/blocks/products/fixtures/live-fragment.plain.html` (the fragment; the hero is
  authored in the page, not the fragment), `media/` (9 card pictures, gitignored),
  `milo-layout.json` (4 widths, rest and hover), `milo-scroll.json` (desktop and phone, with and
  without reduced motion), `contracts/acom/products/products.figma.evidence.json` (design, 4 widths).
  `scripts/blocks.mjs` has the `products` entry (heading "Tools that work for you.", cards
  `.explore-card`).
- **Milo, measured** (card box, title size):

  | width | hero section | card | columns at x | title |
  |---|---|---|---|---|
  | 1920 | 1040 | 528 x 360 | 160 / 696 / 1232 | 24 |
  | 1440 | 1040 | 394.7 x 300 | 120 / 523 / 925 | 24 |
  | 1024 | 1040 | 279.1 x 240 | 85 / 372 / 660 | 20 |
  | 375 | 640 | 327 x 240, one column at 24 | | 18 |

  Radius 16 at every width. Heading 56 / 56 / 48 / 32 px, Adobe Clean Display Black, centered.
- **Hover:** only the card's background picture fades in (opacity 0 to 1). Nothing else changes.
- **Motion** (7 animations, all scroll-driven view timelines): the garage door on the hero section
  (`garage-door-section-parallax`, entry to cover), its picture (`garage-door-bg-parallax`), its
  content (`garage-door-content-drift`), and a text reveal on the heading, the line and the button
  (`garage-door-text-reveal`); the cards stagger (`parallax-stagger-ltr`, as News). Reduced
  motion: none run.
- **Scroll cost, Milo:** desktop median frame 8.3 ms, p95 12.6, 0 slow, style 158.8 ms; phone (4x
  slower CPU) p95 39.1, **20 slow frames**, style 847.2 ms (13 slow and 606 ms even with reduced
  motion).

## 2. Breakdown: design against Milo (2026-12-08, night)

- **The design draws two heroes at 1920, 1440 and 1024:** "Hero" (860 tall at 1440, 700 at 1024,
  no picture) and a newer "Desktop Wide" / "Tablet" (1040 tall, with "Product Router Hero Image").
  Live matches the newer one (1040, picture). At 375 there is one ("Hero", 640, as live). Design
  question: is the older "Hero" frame leftover?
- **Cards, design against Milo:**

  | width | design card | Milo card | design grid (margin) | Milo grid (margin) |
  |---|---|---|---|---|
  | 1920 | 488 x 255 | 528 x 360 | 1480 (220) | 1592 (160) |
  | 1440 | 392 x 254 | 394.7 x 300 | 1192 (124) | 1200 (120) |
  | 1024 | 277 x 217 | 279.1 x 240 | 848 (88) | 853 (85) |
  | 375 | 359 x 172 | 327 x 240 | 359 (8) | 327 (24) |

  Gaps 8 in the design. The grid widths are the same system as News and Social Proof (124 / 88,
  max 1480): C2-13. The design's cards are shorter at every width (no room for the background
  picture's art below the copy?) and the phone card is wider (8 margin, not 24). One phone card is
  367 wide (design slip).
- **Copy:** the design's cards are older (Experience Cloud, Experience Platform, a generic icon;
  live has GenStudio, Business Products, All products). Copy differences are KNOWN, as in every
  block.
- **Pieces, first look (teardown decides):**
  - the hero: rich-content's hero shape. Ours today covers only the section heading; every other
    shape falls back to Milo's own (contract `acom.rich-content`, `fallback`). Building this block
    means building the hero shape, with the garage-door motion.
  - the card: a new molecule `acom.product-card` (icon, title, body, background picture, one link).
    Base library first: `s2.card` has a `quiet` variant and `titleAsLink` (the title's link covers
    the card), which fits the one-link card; the app icons are the same as the lockup's.
  - the grid: three-up, as Milo's n-up (the stagger is Milo's page styles, as News).
  - Out of scope: the Brand Concierge button (a test) and the footer (shared, every page).
- **Open questions, whose call:**
  1. Owner: does Products include the hero ("Tools that work for you" and the garage door), as the
     design's Product Router does? Recommend yes: the design draws them as one.
  2. Design: which hero is current, "Hero" or "Desktop Wide"? Recommend "Desktop Wide" (matches live).
  3. Design or Will: card height (design 254 vs Milo 300 at 1440) and the phone margin (8 vs 24).
  4. Owner: base the card on `s2.card` (quiet, titleAsLink), or our own molecule? Recommend
     `s2.card` if its quiet variant draws no border or fill of its own; decide in the teardown.
- **Next:** stage 1b teardown, after the owner answers 1.

## 3. Teardown (2026-12-08, night, owner: hero in)

- **Owner:** the hero is in ("Tools that work for you" and the garage door), as the design's
  Product Router draws it.
- **The tree:**

  ```
  acom.products (block)
  ├─ hero                → acom.rich-content, NEW shape "hero" (today: falls back to Milo's)
  │   ├─ background picture    internal (section background; garage-door parallax)
  │   ├─ heading               internal, heading-2 (white, content/knockout)
  │   ├─ line                  internal, body-lg (white)
  │   └─ "See all products"    → acom.button (outline, the cta treatment: label 14/18, padding 24)
  └─ product grid        internal (Milo's three-up section; the stagger is Milo's page styles, as News)
      └─ card ×9         → acom.product-card (NEW molecule)
          ├─ app icon            icon, 32 px, decorative
          ├─ title               internal, heading-5 (24 / 20 / 18)
          ├─ body                internal, body-md (white at 64%)
          ├─ background picture  internal (Milo: fades in on hover)
          └─ link                internal (the whole card, named by its visible text)
  ```

- **Reused:** `acom.rich-content` (grows a hero shape), `acom.button` (outline + cta), the type
  roles and Spectrum 2 tokens. The grid's stagger is Milo's page styles, unchanged.
- **New:** `acom.product-card`. Base library checked (`s2Fit`): `s2.card` quiet with titleAsLink is
  the closest, kept as the idea (the link covers the card, its name is the visible text), not as
  code: different anatomy (icon top, copy at the foot, picture behind), different hover (picture
  fade vs drop shadow), smaller padding and type, and a web component script Milo's card doesn't
  need. Draft at `contracts/acom/products/teardown/product-card.defs.json`; it moves to
  `contracts/acom/product-card/` at build, with the block's contract (the composition and
  derivation checks refuse a card whose block and code don't exist yet).
- **Authoring:** unchanged from Milo. The hero stays a rich-content table in the page (style
  `spacing-4xl-top, parallax-garage-door-reveal`, background picture); the grid stays the
  `all-products-card` fragment, one `explore-card` table per card. Drop-ins: our code runs inside
  rich-content (hero shape) and inside explore-card (one block per card, as What's New's base-card).
- **New design question found here:** the design's card is frosted glass (white at 8%, background
  blur 33) with no picture; Milo's is transparent with a picture that fades in on hover
  (d-pc-surface, design). A 33 px backdrop blur on nine cards costs paint on every scroll frame;
  measure before building to it.
- **Next:** build (stage 2), after the owner signs off the tree.

## 4. Build (2026-12-08, night, owner: "Frosted glass can be made into a token. Unless S2 already has one, and go")

- **Owner:** tree signed off ("go"); the design's frosted glass becomes a token unless Spectrum 2
  has one. It doesn't: Spectrum 2's blurs are drop shadows only, and its transparent-white scale has
  no 8% step (75 is 7%, 100 is 11%). Two new **semantic** tokens, so any block can use glass on a
  dark surface: `--acom-surface-glass` (white at 8%) and `--acom-surface-glass-blur` (16.5px, the
  design's Figma blur 33 halved for CSS).
- **Built:**
  - `src/blocks/products/products.{js,css}`: our drop-in for Milo's `explore-card`, one block per
    card, as What's New is for base-card. One link around the icon and the copy; the picture
    behind, faded in on hover or keyboard focus under the design's scrim; frosted glass.
  - rich-content grows a second shape, the **dark hero** (`isHero`, `buildHero`): heading, line,
    one button (our `acom.button`, Large, static white, cta). It keeps Milo's `.foreground` and
    `.content` classes as hooks, so Milo's garage-door page styles move it unchanged. Ours now
    carries the hero's section height (640 / 1040) and the overlay on its picture, which lived in
    Milo's rich-content.css. Its other shapes still go back to Milo.
  - Tokens: `products-*` (margins 124 / 88 / 8, max 1480, gap 8), `product-card-*` (height
    254 / 217 / 172, padding 24 / 16, radius, icon, white, 64% line, scrim),
    `rich-content-hero-*` (height, overlay, white, 40 above the button),
    `motion-duration-reveal` (Spectrum's duration-1000, 500 ms: Milo's hover fade).
  - Contracts: `products.defs.json` (block), `product-card` (molecule, derived contract written),
    rich-content gains the hero (composition: `acom.button`), `acom.button` usedBy rich-content.
  - Test pages `harness/milo/products.html` and `products-milo.html` (the live hero and fragment;
    media and icons fetched to the gitignored `fixtures/media/`). Swap: `explore-card` →
    `acom-products` in serve-milo.
  - Story `adobe.com/Blocks/Products`; the homepage story's last placeholder is gone (every block
    is ours). Three more app icons committed beside the router marquee's (Photoshop, Illustrator,
    All products), with their source in that README.
- **Budget (Milo's explore-card files alone, @ a49d45b1a):** JS 1106 of 1181 B gzip, CSS 1074 of
  1100 B (the Milo page file, shared-sheet loader included). The first build was 1241 B JS:
  the hand-back to Milo's explore-card for other shapes cost 276 B, so it went (d-pc-shapes, owner:
  only the homepage swaps explore-card, and all nine cards are ours). rich-content with the hero:
  JS 2059 of 3033, CSS 861 of 4628.
- **First look against the design (test page, reduced motion):**

  | width | card ours | design | Milo |
  |---|---|---|---|
  | 1920 | 488 x 254 at 220 | 488 x 255 at 220 | 528 x 360 at 160 |
  | 1440 | 392 x 254 at 124 | 392 x 254 at 124 | 394.7 x 300 at 120 |
  | 1024 | 277 x 217 at 88 | 277 x 217 at 88 | 279 x 240 at 85 |
  | 375 | 359 x 172 at 8 | 359 x 172 at 8 | 327 x 240 at 24 |

  Hero: heading at the same place as Milo's at 1440 and 375; the button 40 below the line
  (design), Milo's 24.
- **Checks:** unit tests 97 of 97 (5 new for the card, 2 for the hero); `check-a11y --slug=products`
  10 of 10 (one link per card named by its text, h3s kept, decorative pictures, lazy loading,
  tracking labels, the hero's h2 and button, focus ring inside the card, axe, reflow at 320,
  nothing moves under reduced motion); composition, coverage and derivation pass.
- **Open, whose call:** d-pc-height (design: 254 or Milo's 300), d-pc-phone-margin (Will: 8 looks
  like a leftover; recommend no), d-pc-hero-frame (design: is the older "Hero" frame a leftover),
  d-pc-shapes (owner: keep the card to the homepage's shape). The glass blur costs paint while the
  page scrolls: measure it in the speed stage (stage 5) before calling it free.
- **Next:** overlays (stage 3) against the design at four widths, then motion (stage 4).

## 5. Overlays (2026-12-08, night, owner: "Go")

- **Script:** `scripts/overlay-products.mjs` (in `check:all` as "Products against the design").
  Hero heading, line and button, then every card's box, icon, title and line, from the hero
  section's top, at 1920, 1440, 1024 and 375, motion off (the garage door's copy drift has no
  resting point; the design is a still). The design's current hero frame ('Desktop Wide' /
  'Tablet'; the phone's 'Hero'). Writes `generated/overlays/products.json`.
- **Result:** 0 open at every width.

  | width | within 1px | known | open |
  |---|---|---|---|
  | 1920 | 148 of 156 | 8 | 0 |
  | 1440 | 154 of 156 | 2 | 0 |
  | 1024 | 154 of 156 | 2 | 0 |
  | 375 | 149 of 156 | 7 | 0 |

- **Fixed on the way:**
  1. The hero's button sat 40 below the line; the design and Milo both draw 24. The build read the
     button's label top (288), not the button's (272). `rich-content-hero-cta-gap` is now
     spacing-300 (8 + 16); drift d-pc-hero-cta-gap removed: there was no difference.
  2. The phone grid now pads 8 top and bottom as well as the sides, as the design.
  3. The hero copy now starts where the design draws it: 160 / 124 / 80 (1440, 1024, 375); Milo's
     authored spacing-4xl-top gives 128 / 80 / 64. Tokens `rich-content-hero-top*`; drift
     d-pc-hero-top (Will, recommend go).
  4. The story drew the hero copy at Milo's 128: our padding rule and Milo's spacing class tied, and
     the story loads Milo's sheet after ours. Keyed one class deeper; story and test page now agree
     (160 / 124 / 80).
- **KNOWN:** the All products arrow (design 24, Milo and ours 32: d-pc-arrow-icon, design, recommend
  no-go); one 375 card is 367 wide in the design (a slip); one 375 title wraps (older copy); at 1920
  the design's cards are 255 tall (254 at 1440), so the third row's copy sits 2 higher in ours. Also
  seen: one 1920 card (Creative Cloud) has a small label beside its icon that live has not (in
  d-pc-arrow-icon).
- **Against Milo (test pages, 1440 and 390):** hero 1040 / 640 both; every difference is a named
  drift (width, card size, hero top, phone margin). Hover: the picture fades in on both.
- **Story against the test page:** the same at 1440, 1024 and 390 (hero top, card box, title).
- **Not done here:** the design-tool overlays (design, ours at 50%, ours alone per width) go with
  board chapter 12 (stage 6), once the bridge plugin is open.
- **Next:** motion (stage 4): the garage door and the stagger against Milo's recording.

## 6. Motion (2026-12-08, night, owner: "Go")

- **Script:** `scripts/check-products-motion.mjs` (in `check:all` as "Products motion"). Ours
  (products.html) against Milo's (products-milo.html), desktop 1440 and phone 390, both running
  Milo's page styles:
  - the hero's garage door: the section's rise and its picture's drift, at the same point of the
    section's view; the copy's drift and the heading, line and button's fade-and-rise, at the same
    point of the `.foreground`'s view (ours starts 32 lower, d-pc-hero-top);
  - the grid's stagger, every card, at the same point of the section's entry.
- **Result: 577 of 577 hold.** The hero rises 100 px (60 on phones) as it enters, as Milo's; the
  cards start 72 / 156 / 264 px low in the first row and settle with Milo's at every step; phones
  don't stagger (Milo neither). Only transform, translate and opacity move (and Milo's own section
  margin, which rides with its rise). Under reduced motion nothing moves and the copy is fully
  shown.
- **Hover:** the picture's fade is ours, on Milo's numbers (500 ms, Milo's parallax easing:
  `motion-duration-reveal`, `motion-easing-expressive`); none under reduced motion (check-a11y,
  a11y-pc-reduced-motion).
- **What the check taught (kept in its header):**
  1. View timelines read the layout box: the hero section's rise is a transform, so the check
     takes it away before placing anything inside the hero.
  2. Scrolling moves the hero's animated bottom margin, which moves the grid: place, let a frame
     run, place again until it holds still.
  3. Milo's stagger runs over the grid's entry into a window from 40% to 90% of the screen; a grid
     taller than that window (both are) enters over the window's height, so the same scroll is the
     same point for both, even though ours is shorter.
- **Design tool:** no motion in the design for this block; the Figma mirror waits for the board
  chapter (and Figma Motion can't keyframe inside instances).
- **Next:** speed (stage 5): lab first (load, scroll, hover, weight), with the glass blur's scroll
  cost in view; then live at 60 loads per arm.

## 7. Speed, lab (2026-12-08, night, owner: "Go")

`scripts/measure-block.mjs --slug=products` (added; scrolls the hero and the grid through in 12px
steps, one frame each; hover rests on each card in turn). Median of 5 to 7 runs. Phone at 4x slower
CPU. Lab numbers on this machine.

- **Real Chrome with its GPU (`--headed`), the numbers that count:**

  | run | style | all work | p95 frame | slow frames |
  |---|---|---|---|---|
  | desktop ours | 74 | 208 | 9.1 | 0 |
  | desktop Milo | 54 | 241 | 9.1 | 0 |
  | phone ours | 39 | 205 | 9.3 | 0 |
  | phone Milo | 43 | 234 | 9.3 | 0 |

  Hover (headless): all work 169 vs 184 ms. No measurable scroll or hover cost.
- **The glass blur (the question from the build):** headless Chromium draws blur in software;
  there the grid's slowest frames were 24 ms against Milo's 9, and turning the glass off brought
  them to 9. In real Chrome with the GPU, glass on or off makes no difference (p95 9.1 ms both,
  all work 208 vs 223 ms). Kept.
- **Style, ruled out one cause at a time:** ours does more style work on desktop (74 vs 54 ms over
  the whole scroll, about 0.08 ms a frame) while all work is lower. Not the glass, not the `:has()`
  selectors (rewritten to classes in the page: no change), not the token sheet (added to Milo's
  arm: no change), not lazy images (all eager: no change), not the hover transition. Both pages run
  the same seven animations (Milo's page styles). Left as found; no cost in all work or frames.
- **Weight:** card JS 912 / 1181 B gzip, CSS 883 / 1100 (explore-card's); the hero is
  rich-content's (JS 1424 / 3033, CSS 765 / 4628).
- `measure-block.mjs` gained `--css`, `--script` and `--arm` (one cause at a time), `--span` (one
  part) and `--headed` (real Chrome with its GPU).
- **Live:** `scorecard/live-swap.mjs` gained the explore-card swap and arm `ours-nopc` (ours with
  Milo's cards; the hero stays ours, it is rich-content). `--check`: every arm draws (ours 9 cards
  and our hero; ours-nopc Milo's 9), no failed blocks. 60 loads per arm per width running
  (milo, ours, ours-nopc); logs in `generated/scorecard/live-swap/products-2026-12-08/`.

## 8. Speed, live (2026-12-08, night)

The live adobe.com homepage, 60 loads per arm per width, arms interleaved, cold profile per load,
beacons blocked, headed Chrome, phone at 4x slower CPU (`scorecard/live-swap.mjs --loads=60
--arms=milo,ours,ours-nopc`). **ours**: all six blocks ours (the dark hero is rich-content's);
**ours-nopc**: Milo's cards, so ours vs ours-nopc is the cards' own cost. 360 loads, none dropped,
no errors. Log in `generated/scorecard/live-swap/products-2026-12-08/` (gitignored). Hero on
screen, median difference, 95% range:

| | desktop | phone |
|---|---|---|
| ours vs milo | -22 ms [-43, 11], none measurable | -35 ms [-91, 60], none measurable |
| ours vs ours-nopc (the cards' own) | -7 ms [-38, 33], none | -30 ms [-107, 35], none |
| ours-nopc vs milo | -15 ms [-52, 22], none | -5 ms [-76, 90], none |
| largest paint, ours vs milo | -28 ms [-52, 4], none | -40 ms [-98, 54], none |
| blocking time, every pair | -1 to 0 ms, none | -6 to -1 ms, none |

**Claim (approved wording):** with the cards swapped in for explore-card and the dark hero in our
rich-content, our six blocks show no measurable speed cost against Milo's own blocks on the live
adobe.com homepage, phone and desktop (60 loads each, lab conditions).

**Next:** board chapter 12 (stage 6), with the Figma overlays; then handoff.

## 9. Whole-page CSS and board chapter 12 (2026-12-09)

- **Whole-page CSS (C2-17):** `scorecard/ledger.mjs` now swaps News and Products too. With all six
  blocks ours the page's CSS is 108.3 KB against 107.9 KB with Milo's (gzip, desktop; phone 108.1
  against 107.7): 0.4 KB more. Our seven block files 15.1 KB against 14.7. FINDINGS 2026-12-09.
- **Board chapter 12** (page 16660:210055, below chapter 11, from y 115832): header 16995:198181;
  12.1 built 16995:198188; 12.2 design file 16995:198209 (says not rebuilt in the design file yet);
  12.3 against the design 16995:198230; 12.4 motion 16995:198251; 12.5 speed 16995:198272 (lab, the
  glass, live, whole page, claim); 12.6 decisions 16995:198296 (six calls, plus Safari/Firefox and
  light/dark as still to prove). Cloned from chapter 11; every section checked by screenshot.
- **Cover card** (16751:202545) rewritten for six blocks, 22 checks, the 0.4 KB, what is not yet
  proven, 33 open calls, and the plan to March 5. Chapter 9's trade-offs note (16949:199683/4) now
  says 0.4 KB heavier with all six blocks (it was 2.5 with three).
- **Not on the board yet:** the Figma rebuild (acom/ProductCard, the section at four widths), the
  design-tool overlays, a motion recording, and the plan's 15 gaps as their own card.

## 10. The design-file rebuild, overlay pictures and a motion recording (2026-12-09, C2-38)

- **Component:** `acom/ProductCard` 0.1.0 (17001:198544) in "acom — S2 wrappers": desktop, tablet,
  mobile (392 x 254, 277 x 217, 359 x 172), each pinned to its breakpoint mode and the dark theme
  mode. Glass fill bound to transparent/white/08, blur 33 (the design's; 16.5 px in CSS), radius md,
  padding spacing/lg (md on mobile), copy gap spacing/xs. Properties: Icon (swap), Title, Body.
  The hover picture is not drawn.
- **Frames at four widths** in board 12.2 (16995:198209): the dark hero (drawn in place, S2's
  Large outline static-white button) over nine card instances. Against the code's own boxes
  (`generated/overlays/products.json`): 619 of 624 within 1px. The five: S2's button is 140 wide
  in Figma, 142 in the browser.
- **Overlay pictures** in 12.3 (16995:198230): per width, design, ours at 50% over the design,
  ours, Milo's, ours at 50% over Milo's. Milo's reshot with reduced motion (the earlier shots were
  mid-stagger).
- **Motion recording** in 12.4 (16995:198251): ours beside Milo's, scrolled at the same pace,
  desktop and phone, with a "Play me" pill. New `scripts/record-motion-pair.mjs` (any block with a
  `<slug>.html` / `<slug>-milo.html` pair; needs ffmpeg).

## 11. The stagger stays Milo's, for now (C2-55, 2026-12-17)

News moved onto our `stagger` recipe; Products could not the same way. Each product card is its own
block in Milo's `three-up … parallax stagger ltr` section, so the stagger belongs to the section, not
to our block. Moving it means the block changing its section, or authored section metadata changing.
Logged as C2-60.
