# Category router: work log

A running record of what we looked at, what we found, and what was decided, in the order it
happened. Each entry says what we saw, who was off, what we did, and when to revisit.

The category router is the homepage section under the hero: a heading, then five category cards
(Creativity and design, Content creation, PDF and document essentials, Adobe for Business,
Students and teachers). In Milo it is `rich-content` plus `elastic-carousel`.

---

## 1. What Milo's category router does on the live page (2026-12-03)

Recorded with `node scripts/record-milo-category-router.mjs` (real Chrome, live adobe.com, analytics
calls blocked). Numbers: `src/blocks/category-router/fixtures/milo-scroll.json`. Pictures at 25 scroll
positions per run: `test-assets/screenshots/category-router-milo/` (gitignored). Milo's code read at
main (`context/milo`, 9a2df5410), which matches live.

### How it moves

All of it is CSS scroll-driven animation (`animation-timeline: view()`): the scroll position drives
each animation, with no script. Easing `cubic-bezier(0.42, 0, 0, 1)` (Milo's `--parallax-easing`).

**Desktop and tablet (768 px and up): the row slides in.**
- The row of cards starts 200 px to the right and invisible, then slides into place and fades in
  while the block crosses the first 40% of its scroll range.
- The gaps between cards start wide (44, 36, 28, 16, 8 px from the first card) and close to 4 px.
- Hover and focus widen a card to show its media.
- Measured: row offset 200 px at entry, 92 px at 12% of the scroll, 0 by 38%. Gaps 4 px by 38%.

**Phone (under 768 px): the cards stack.**
- Each card sticks near the top of the screen while the next one slides up over it.
- A covered card narrows (side margin 0 to 24-48 px), moves up (to -28 to -40 px), loses contrast
  (down to 0) and the first card fades to 20%.
- Each card's video plays when it is in view and rewinds when the next card covers it (script).

### Reduced motion

- **Milo's carousel stylesheet has no reduced-motion rule.** It is switched off by a site-wide rule
  in Milo's `styles.css`: anything inside an element whose class contains `parallax-` gets
  `animation: none`. The homepage section has such a class, so it works there. Placed in a section
  without one, the carousel would animate for people who asked it not to.
- **On desktop the reduced view freezes the starting state, not the finished one.** Gaps stay at
  44, 36, 28, 16 and 8 px instead of settling to 4 px. People who ask for less motion see a layout
  that never appears for anyone else.
- On phone the cards still stick (that is layout, not animation), and with no shrink or offset they
  sit exactly on top of each other: each one fully covers the last.

### What it costs (phone, 4x slower CPU, one scroll pass through the block)

| | Motion on | Reduced motion |
|---|---|---|
| Layout time | 137.5 ms | 9.0 ms |
| Frames slower than 33 ms (of 375) | 26 | 24 |
| Slowest 5% of frames | 52 ms | 40 ms |

- The scroll animation animates `margin` (layout) and `filter: contrast` (paint) on every frame.
  Turning it off cuts the block's layout work about fifteenfold.
- Slow frames happen with motion off too, so most of the jank is the page, not this block.
  Style time over the pass is about 1.1 s with motion and 0.75 s without; that is page-wide and not
  yet broken down.
- Desktop scrolls smoothly either way: 1 slow frame in 128.

### What this means for our version (to decide, not decided)

1. **Same look, cheaper motion.** Our build only lets `transform` and `opacity` move, which the
   browser can run without redoing layout. The row slide-in maps directly (translate instead of
   margin). The gap closing and the phone narrowing need a different technique (scaling, or
   clipping) that looks the same. Measure it against Milo's on the same scroll pass.
2. **The phone contrast fade** (`filter`) repaints every frame. Replace it with an overlay whose
   opacity changes, which looks the same and does not repaint.
3. **Reduced motion is part of the contract, not the section's class.** The block carries its own
   rule. Proposal: show the finished state (cards in place, 4 px gaps) on desktop, and on phone a
   plain list, or the stack with each card offset so the ones underneath still show. Design call
   (owner and design).
4. **Browsers without scroll-driven animation** (Firefox by default today) get the finished state.
5. The motion tokens go through the same path as the hero's: values in the contract, Figma keyframes
   written from them, a check that compares Figma, its video and the running code.

### Next

- The parts it needs first: typography and link atoms, the section heading, the elastic card.
- Then the block, in Storybook's homepage page story, measured against Milo's with this script's
  scroll pass added to the scorecard.

---

## 2. Type roles, from the design to Spectrum's tokens (2026-12-03)

The first part the category router needs. `contracts/acom/typography/` (tier `foundation`).

- **What Spectrum ships:** typography as classes named by size (`.swc-Heading--sizeXL`), no
  component and no roles. The design names roles (`s2a/typography/eyebrow`, `heading-2`, …). So the
  roles are ours, and each points at Spectrum's tokens.
- **No stylesheet of classes ships.** Each role is a set of tokens (`--acom-type-<role>-family`,
  `-size`, `-line`, `-weight`, and `-tracking` where the design sets one). A block uses the tokens,
  and the build trims away any it doesn't use.
- **Evidence:** `node scripts/read-figma-type.mjs` reads the text styles in the category router's
  frames at 375, 1024, 1440 and 1920 (Home — A.com, Home — Final) into
  `typography.figma.evidence.json`.
- **Check:** `npm run check:typography` resolves each role's tokens through our overrides and
  Spectrum's tokens to plain values and refuses any that differ from the design. Unit tests prove
  it refuses a drifted size. All five roles match in all 19 places the design uses them.

| Role | Design | Points at |
|---|---|---|
| eyebrow | Adobe Clean Bold 16/20 | font-size-200, line-height-font-size-200, bold |
| heading-2 | Adobe Clean Display Black 56/56, -1.68 | our display family; **56px, 56px and -1.68px are ours**: Spectrum has 51 or 58 |
| body-lg | Adobe Clean 20/24 | font-size-400, line-height-font-size-400 |
| body-md | Adobe Clean 16/20 | font-size-200, line-height-font-size-200 |
| label | Adobe Clean Bold 14/18 | font-size-100, line-height-font-size-100, bold |

**Design drift found (reported, not fixed; Figma is design's):**
- At 1024 the cards use `s2c/typography/*` styles: the description is 14px there, 16px everywhere
  else, and the title has 20.8 line height and -0.16 tracking. We follow the s2a styles at every
  width. Ask design.
- On phones, the cards behind the first are drawn scaled and partly in the retired `Desktop/*`
  styles. We follow the front card.
- `heading-2` stays 56px on phones in the design. Confirm with design before the block ships.

**Two fixes on the way:**
- The check first read Spectrum's two-scale values (`var(--swc-theme--sizeM, 20px)
  var(--swc-theme--sizeL, 24px)`) as text, got "not a number", and counted that as a match. Now it
  reads the medium (desktop) scale and refuses anything it can't read.
- The token build carried Spectrum's own value for tokens we override (`default-font-family`),
  which would have brought the Spectrum variable font's name back. It now leaves those out. The
  hero's built file has the same declarations as before, in a different order.

Next: the section heading (eyebrow, heading-2, body-lg, button), then the elastic card.

## 3 · 2026-12-03 · the contract, from the live content and the design

`category-router.defs.json`, status `planned` (the block build skips it until code exists).

- **What the block is.** On the live page the category router is Milo's `elastic-carousel`, five
  rows in the fragment `everything-you-need`. The heading above it is a separate `rich-content`
  block in its own section. Saved the fragment as `fixtures/live-fragment.plain.html`.
- **The heading stays Milo's for now** (proposed; owner to confirm). The page uses rich-content in
  other sections too, so rebuilding it here adds bytes and removes none. It moves when rich-content
  moves everywhere.
- **Budget:** Milo's carousel, 3,082 B JS and 3,087 B CSS (gzip -9). The lockup, type roles and
  Spectrum tokens come from the shared sheet, and the build refuses a repeat.
- **Content quirk:** each poster's alt text starts with the video's URL, then ` | `, then the
  description. Ours must split it off and never read the URL aloud.
- **Milo's hover rewinds the video with `setInterval`.** Our build refuses timers. Rewind on
  `requestAnimationFrame`, or drop it: a design question.
- **Open for design:** which card is active at rest (the design shows the second, wide and black);
  the card fill (#f5f5f5 at 1440/1920, #f8f8f8 at 1024); the copy gap (4 at 1440, 2 elsewhere).

Next: the card (lockup atom, title, description, media) as code, static, at all four widths. Then
the hover and the scroll motion on transform and opacity, with our own reduced-motion rule.

## 4 · 2026-12-03 · the static card, built

`src/blocks/category-router/category-router.{js,css}`, contract status `draft`. Test page:
`harness/milo/category-router.html` (the live page's five rows, local icons, flat posters).

- **Reads the rows as authored.** Milo hands the block cell 2 as `<a href="….mp4"
  data-video-poster="<picture>…">`, not a picture; the block reads that, a `<video>`, or a picture.
  The video's URL from the alt text never reaches the page (checked).
- **The lockup is the shared atom.** Nothing about it is repeated in the block's file; the build's
  repeat check passed with both blocks. The shared sheet grew 131 B (3,496 → 3,627 B) to cover the
  second block.
- **Tokens:** 12 component tokens (part `category-router`). Colors point at Spectrum: resting fill
  `background-layer-1-color` (#f8f8f8, the design's 1024 value), active `gray-1000` / `gray-25`,
  the description's 64% is `opacity-800`. Sizes are the design's (294/496, 243/409, media 394/325,
  icon 24).
- **Matches the design:** gaps, padding, radius, type roles at 1440, 1024 and 375. Card heights
  598 / 517 / 469 against the design's 577 / 510 / 464: the live copy is a line longer than the
  design's sample text. Milo's page styles give every h3 −1.44px tracking; the title resets it.
- **No card is active at rest** (as Milo). Hover (with a mouse) or keyboard focus makes a card
  wide and dark, shows the arrow and hides the lockup's chevron (design). The text keeps the
  resting width, so it never rewraps. Phones: dark cards, arrow always shown, text leaves it room.
- **Accessibility:** each card is one link named by its own text, in reading order. A title-only
  name failed axe's WCAG 2.5.3 Label in Name check (speech users say the words they see), so it
  was dropped. axe: no violations, light and dark, 1440 and 375.
- **Video:** plays only while hovered or focused, never under reduced motion, back to the start
  when left. No timer (Milo rewinds on `setInterval`).

| gzip | Ours | Milo's elastic-carousel |
|---|---|---|
| JS, for Milo (lockup atom included) | 3,336 B | 3,082 B |
| CSS, the block's file | 1,208 B | 3,087 B |

The JS is 254 B over Milo's: the lockup atom's script (about 690 B) is in it. The CSS is far under,
but ours has no motion yet; that comparison is only fair once it does.

Not yet: the scroll motion (desktop slide-in and gap close, phone sticky stack) on transform and
opacity; keeping the widened card in view (Milo's stick-left / stick-right); a long category is
cut with an ellipsis by the atom at 1024 (Milo wraps it); browser checks and the scorecard against
Milo's carousel; a Storybook story.

## 5 · 2026-12-03 · the scroll motion

Only transform and opacity move. Milo's carousel moves margins (layout every frame) and runs a
contrast filter (paint every frame).

- **Desktop:** each card starts where Milo's wide gaps (44, 36, 28, 16, 8px each side) put it and
  closes in by 40% of its pass across the screen. The row slides in from 200px and fades in on a
  range starting 20% later, as Milo's does. The widened card is kept in view (Milo's stick-left
  and stick-right), as `:has()` rules.
- **Phones:** Milo's sticky stack. Covered cards move up 50px and shrink (a scale, as the design
  draws them). A gray layer fades in for Milo's falling contrast. The first card fades to 20%.
- **Reduced motion:** the finished state. Milo's site-wide rule freezes the start (wide gaps).
- **Test page authored as the live page is** (`parallax-move-up` on the block). Milo's site-wide
  rule lifts the block as it enters. Without that class the comparison was off by up to 29px.
- **Check** (`npm run check:category-router-motion`, 9 of 9 hold):
  - the phone stack ends exactly where Milo's does (−40, −34, −28, −22, −16px; first card 20%);
  - reduced motion runs nothing;
  - only transform and opacity animate.
- **Known difference:** desktop runs about one recorded step ahead of Milo in the middle. The worst
  is step 2: gaps 22 vs 29px, fade 0.86 vs 0.69. It isn't the card height (tested at Milo's 622px).
  Cause not found. The check holds it to no worse than today; it doesn't claim a match.
- **Scroll cost** (`scripts/measure-category-router.mjs`, median of 7, lab, this machine; Milo's
  own carousel on a twin page with the same content):

| ms over the scroll | Style | Layout | All main-thread work |
|---|---|---|---|
| Desktop, ours / Milo | 10.3 / 18.2 | 0.2 / 4.3 | 41.4 / 71.3 |
| Phone (4× slower CPU), ours / Milo | 49.7 / 765.8 | 0 / 83 | 185.2 / 1,281.1 |

  No frame over 33ms in either. The twin page needs same-site video links: Milo leaves other links
  as links, and its cards then render 204px tall instead of 481px.
- **Tokens:** six more (`category-slide-from`, `-stack-gap`, `-stack-top`, `-stack-lift`,
  `-stack-dim` → gray-500, the first card's fade → opacity-350). The token linter now accepts
  viewport units (vh, svh, dvh, lvh, vw).
- **For Milo:** CSS 1,995 B against the carousel's 3,087 B, motion included. JS unchanged
  (3,336 vs 3,082 B, the lockup atom included).

Next: the scorecard and the live-page ledger, then a Storybook story. Ask design: on phones, the
arrow in the top row (Milo) or the bottom (ours).

## 6 · 2026-12-03 · on the live page, and in Storybook

- **Live adobe.com:** the ledger and the live swap now answer Milo's `elastic-carousel` files with
  ours (`scorecard/live-swap.mjs` `CR_*`). It renders with the real pictures and videos at 1440 and
  390, and the video's URL never reaches the page.
- **Ledger** (scorecard/FINDINGS, same date): the block's CSS is 2.0 KB vs Milo's 3.0 KB. The whole
  page is 109.8 vs 107.3 KB with both blocks, because the 3.6 KB shared sheet is paid once. That
  gap was 3 KB with the hero alone. Milo's site-wide sheet frees no rules: the page gets lighter
  only when the platform team retires Milo's tokens and rules.
- **Storybook:** `adobe.com/Blocks/Category router` (content only, live adobe.com, phone). The cards
  are on `adobe.com/Pages/Homepage` under the hero; the heading is a slot (stays Milo's
  rich-content, proposed). The live story loads adobe.com's pictures, so it needs a real browser:
  adobe.com refuses headless ones, as with the hero.
- **Scorecard:** not run for this block. The scorecard compares the hero's page load; the
  category router sits below the first screen, so its cost is scrolling.
  `scripts/measure-category-router.mjs` measures that (entry 5).

Open: owner on Milo's heading; design on card fill, copy gap, video rewind, phone arrow position;
the desktop timing difference; a long category cut at 1024.

## 7 · 2026-12-04 · the heading is ours; the block rebuilt in Figma

- **Owner:** "that should be our values". The heading above the cards ("Everything you need to make
  anything.") is now ours, with no component: two type roles, `heading-2` and `body-lg`, and
  `--acom-category-intro-*` tokens (color gray-1000 / gray-900, widths 984 / 791, side margin 124
  or 24 on phones, gap to the cards 64 / 40 / 32). Matches the design at 1440, 1024 and 375.
- **Authoring:** the heading is the block's first row, one cell (h2 and p). On the live page it is
  a separate rich-content block today, so moving it in is the one authoring change. The live swap
  rewrites the fragment to do this (`withIntro` in scorecard/live-swap.mjs).
- **Placed just above the block, not inside it.** Inside, Milo's site-wide lift
  (`parallax-move-up`, authored on the block) moved the heading too and threw the desktop motion
  off by 22-48 px. Outside, the block holds only the cards and the motion check is back to 9/9
  at yesterday's numbers.
- **Script trimmed to fit:** 2,994 B gzip, under Milo's 3,082 (the first version was 3,195 and
  the build refused it).
- **Figma** (branch file, page Homepage rebuild): `acom/CategoryCard` 0.1.0 (16776:202928), cloned
  from ElasticCard — v2, so it keeps its lockup, media and text styles. Width and media height
  are bound to `s2a/router-card/*`, the same numbers as the code. Variants: default and active
  (desktop), plus mobile. Three frames at 1440, 1024 and 375 (section 16776:202929): the heading
  in our text styles, the five live cards with their real icons and pictures, and the responsive
  mode per frame (lg, md, sm).
- **Found:** `s2a/router-card/padding` gives 24 at md, while the design frame and the code use 16.
  Left for design; S2A's variables are in maintenance.
- **Storybook:** the story and the homepage page show the heading. The smoke check refuses the two
  live stories because its headless browser can't load adobe.com's pictures (they load in a real
  browser).

## 8 · 2026-12-04 · step 1 again: the breakdown, design against live Milo

Owner: redo this block the router marquee's way: smallest piece up, overlays against the design
(Home — A.com, Home — Final: 8473:16613 / 18202 / 17134 / 17667) and against live Milo. Name stays
"category router" (design: Hub Router / Audience Router; Milo: elastic-carousel + rich-content).

- **Design, read:** `scripts/read-figma-category-router.mjs` (REST) writes
  `category-router.figma.evidence.json`: every layer at four widths, plus the page panel.
- **The REST API reports a text style's base size, not the size the design renders.** The design
  shrinks type through variable modes. So `scripts/figma/read-category-router-type.js` (plugin)
  reads the rendered sizes into `category-router.figma.type.json`. The heading is 56/48/32 and the
  paragraph 20/18/16. Ours uses the desktop size at every width: a real bug, now `d-cr-type-responsive`.
- **Milo, measured:** `scripts/read-milo-category-router.mjs` (headed Chrome) writes
  `fixtures/milo-layout.json` and screenshots in `test-assets/screenshots/category-router/`
  (resting, and card 2 hovered). On Milo's page the heading is in its own section above the cards;
  that section's style (rounded-corners-top) gives the rounded corners.
- **Rounded corners:** in the design they belong to the page's "Body" panel (32 desktop / 16
  phone, overlapping the hero), not to the cards. A page-level piece; to decide in step 2.
- **12 drift entries** in the defs (`drift`), each with design / Milo / ours and a fix. Biggest:
  responsive type; the description clamps to 2 lines in the design (Milo's narrower 182px copy
  makes 3-4, cards 623 tall); the tablet cards (Milo keeps desktop cards); the phone deck the
  design draws vs Milo's sticky stack; three different card grays.

## 9 · 2026-12-04 · step 2: the page panel, then the card, overlaid on the design

- **Page panel (owner: ours).** `src/page/panel.css`, tokens `--acom-panel-radius` (32px),
  `-radius-phone` (corner-radius-800, 16) and `-background` (gray-25). build-blocks now adds every
  `src/page/*.css` to the shared sheet. Keyed on Milo's `rounded-corners-top/-bottom` section
  styles, so authors change nothing; it overlaps the section above by its own radius. Measured on
  both test pages and in Storybook: 32 / 32 / 16 (Milo's twin: 32 / 22 / 22).
- **Type by width.** Theme tokens can carry `tablet` (768-1279) and `phone` (<768) values;
  build-tokens writes them as media blocks. heading-2 48/48/-1.44 and 32/32/-0.96; body-lg 18/24
  and 16/20, from the plugin readout. (The typography check still reads desktop values only.)
- **Card.** Description clamped to 2 lines at 1280 and up (`--acom-category-card-description-lines`).
  The row's 4px top padding is gone: overflow-x: clip leaves the focus ring visible.
- **Overlay numbers:** `scripts/overlay-category-router.mjs`, card 2 open as the design draws it.
  1440: 41 of 41 within 1px. 1920: the copy gap only (design 2 there, 4 at 1440). 1024: the
  design's own differences (heading wraps in Figma only; older tablet text styles; the open card's
  text). 375: heading and paragraph match; the deck is compared by hand. Screenshots for the Figma
  overlay: `test-assets/screenshots/category-router/ours-<width>.png`.
- **Regression caught against Milo:** ours anchored the row to its start whenever an early card
  opened; Milo (and the design) stay centered where the open row fits (1920). Now anchors only
  below 1704px.
- **Motion kept at Milo's pace.** The shorter cards shortened the scroll range (fade 0.21, gaps
  8.0px: past the guard). `--acom-category-motion-range-extra` (45px, Milo's 623 minus our 578)
  moves the range's end and the fade's start by Milo's share. 9 of 9 again (gaps 7.1, fade 0.18).
- New drift: d-cr-row-anchor (fixed), d-cr-copy-gap-1920, d-cr-heading-wrap-1024 (closed),
  d-cr-tablet-active-copy. Budget: JS 2,994 / 3,082 B, CSS 2,076 / 3,087 B.

## 10 · 2026-12-04 · the layers this block skipped: card and row contracts

Owner: "we're skipping a step". The router marquee was built atom → router card → card row →
block, each with a contract; this block went straight from the product lockup to the block.

- **S2 fit check first.** Spectrum 2's Card (`s2.card`, swc-card) ruled out: media first, a shadow
  on hover (no widening, dark state or video), content padding 12/16/20 against the design's 24.
  Kept from it: its secondary fill is Spectrum gray-50, the design's 1024 card fill; Milo's
  #f3f3f3 is gray-75. Recorded as the piece's `no-s2-match` proof.
- **`acom.category-card`** (molecule, built from acom.product-lockup) and **`acom.category-card-row`**
  (molecule: widths, anchoring, scroll motion). Both derive and pass the golden schema. The
  block's pieces point at them (`contract`), with a `composition` tree.
- Code, for the contracts: the lockup rule is `.acom-cr-lockup` (one class, as the card contract
  names it); the phone row is a flex column (the schema allows flex or inline-flex per
  breakpoint). No change in behavior: motion 9/9, overlay 41/41 at 1440, budget unchanged.
- **Figma, acom/CategoryCard 0.2.0:** tablet variants (md mode: 243 / 409, media 325, padding 16,
  three-line description as the 1024 design); resting desktop description clamped to 2 lines
  (576 tall); mobile variant is State=active. Tied to the contract in its description.
- **Board:** "acom: how the category router builds up (2026-12-04)" (16779:5808), beside the
  chapter 8 rebuild: s2.card (checked, not used) · product lockup · category card · card row ·
  block. And on "Start here", a card on how long the router marquee took (16779:5450).
- Open (card drift): d-cc-fill, d-cc-copy-gap, d-cc-tablet-type, d-cc-figma-breakpoint (now
  closed by 0.2.0), d-cc-figma-mobile-state (closed by 0.2.0).

## 11 · 2026-12-04 · overlays in Figma, and the phone deck

- **Overlays:** "Category router — the design, and our build over it, at each width" (16779:6367),
  under the rebuild: design · ours at 50% over it · ours, at 1920/1440/1024/375, plus live Milo and
  ours on a phone, 60% scrolled. The overlay script now shoots the viewport, not the full page: a
  full-page capture moved the phone's sticky cards (ours-375 showed a gap that isn't there).
- **The Figma rebuild's 375 frame** (16776:203818) was a plain column of five cards. It is now the
  design's deck: card 1 in front, the other four behind it, shrunk (259/291/318/337 wide) and
  faded (opacity 0.04/0.45/0.63/0.81 over white, the design's grays), content hidden.
- **What the design's 375 frame is:** a single still, no prototype on it. Its section is 696 tall,
  one card's worth. Milo (and ours) start as a plain column, five cards tall, and build the deck
  from the cards already passed as you scroll; card 1 is never in front of four others. Open for
  design: is the deck the resting state (and the section one card tall), or a moment of the
  scroll? The code is unchanged until that's answered.

## 12 · 2026-12-04 · hover motion in Figma

- **Section** "Category router — hover motion, from the code's layout" (16779:7522), under the
  overlays. Two frames, 1440 (16779:7526) and 1024 (16779:8614), 7.3s each: card 1 opens, then 2,
  3, 4, 5, then the pointer leaves. Rendered with export_video and checked frame by frame.
- **Positions and widths are our code's**, read by focusing each card in turn at both widths
  (reduced motion). Hover couldn't be used for card 4: when it opens, the row shifts left by 132px,
  the card moves out from under the pointer, and the test's hover never landed. With a real
  mouse this may flicker (open, shift, close, shift back). To check by hand, and against Milo.
- **Timing is Milo's** (elastic-carousel.css: `width .3s var(--paralax-easing)`, `background-color
  .2s ease`): slot width and position over 0.3s on motion-easing-expressive, the open card fading
  in over 0.2s ease. Figma can't grow a card inside an instance, so each card is a clipped slot
  that widens (WIDTH and TRANSLATION_X keyframes) while the resting card crossfades to the open one.
- **Our code has no transition on the widening**: the card snaps open. Milo animates width,
  which redoes layout every frame, and our motion recipes refuse layout properties. Open: animate
  it anyway as Milo does, or find a transform-only way (the media would need to scale or clip).
- **Fixed in Figma on the way:** acom/CategoryCard 0.2.1 (patch). The tablet variants' title and
  description weren't wired to the Title and Description properties, so an instance switched to
  tablet lost its own copy.
- The keyframe call now takes `{ type: 'PROPERTY', name }` as its field, not a bare string.
  scripts/figma-motion-keyframes.mjs (router marquee) updated to match.

## 13 · 2026-12-04 · hover grows from the center; scroll in and hover in Figma

- **Matt:** a middle card should grow from its center, pushing the cards on its left left and
  those on its right right; the first and last cards open fully on screen and push the rest off
  the far side. Smoothly, on one of our curves. And show the scroll-in motion too.
- **Live Milo, recorded (mouseenter on each card, 1440 and 1024):** pins the row left for cards
  1 to 3, centers for 4, pins right for 5 (`stick-left` / `stick-right`), within 4px of our old
  code. The design draws card 2 open with the row centered. Followed the design (d-cr-row-anchor).
- **Code:** the row stays centered (`justify-content: center`); the anchoring rules and the
  hardcoded 1704px query are gone. Items carry `translate: calc(var(--cr-overflow) * var(--cr-pin)
  * var(--cr-sign))`, where `--cr-overflow` is half of how far the open row runs past the screen
  (100cqw, the list is an inline-size container) and `--cr-pin` is 1 for the first card, -1 for
  the last. Width, fill, text color and the shift ease over motion-duration-control on
  motion-easing-expressive (Milo's curve). Reduced motion: no transitions.
- **Build:** a transition may move a layout property only with a `layout:` reason on its line;
  every property in a transition list is checked now, not only the first; `translate`, `scale`
  and `rotate` count as composited.
- **Checks:** motion 13 of 13 (new: card 2 grows from its center, the widening eases, card 1 and
  card 5 open fully on screen; the scroll checks now look at scroll animations only). Overlay
  compares absolute x at every width: 1440 41/41, 1024 24/41 (was 23), 1920 31/41. Budget: CSS
  2215 / 3087 B gzip.
- **Figma:** "Category router — scroll in, then hover, from the code" (16779:11283) replaces the
  hover section: 1440 (16779:11287) and 1024 (16779:12611), 9.8s each. 0–2.5s a steady scroll
  (the code's scroll motion sampled at 21 points: rise, slide in, gaps closing, fade); from 3s,
  cards 1 to 5 open in turn. Rendered and checked frame by frame.

## 14 · 2026-12-04 · the overlay with the real pictures; phone picture crop

- **Matt:** the overlay section (16779:6367) looks off and isn't using the actual assets.
- **Cause:** the test page carries flat placeholder posters, and the shots predated entry 13.
- **Real pictures:** `scripts/fetch-category-router-posters.mjs` saves adobe.com's five posters
  (headed Chrome; adobe.com answers scripted downloads with 403) to
  test-assets/category-router/posters/ (gitignored). The overlay script hands them to the page
  from disk and refuses to run without them. Card 2 opens by hover again (it grows from its
  center now, so it stays under the pointer; focus drew a ring the design doesn't have).
- **Found by the real pictures:** the posters are 992x788 with black bars built in at the sides,
  for the wide desktop card. Phones sized the picture to the poster's own shape, so the bars
  showed. Phones now use Milo's height (--acom-category-card-media-height, 394), which crops
  them. The design's phone picture (351x279, full-bleed) is a different crop of the artwork:
  an asset question, with the deck (d-cr-phone).
- **Figma:** every "ours" image in 16779:6367 replaced (four widths, the 50% overlays, the phone
  at 60%); caption updated. Overlay 1440 41/41, 1920 31/41, 1024 24/41; motion 13/13.
- Still off at 1024, design side: the design's older text styles (heading on two lines, card copy
  sizes), so the 1024 overlay doesn't line up from the heading down.

## 15 · 2026-12-04 · board notes in the board's own style

- **Matt:** the category router sections' notes don't match the style the board settled on.
- **Did:** the loose heading and caption text in the overlay section (16779:6367) and the motion
  section (16779:11283) became note cards cloned from the router marquee's motion parity card
  (16682:10128): eyebrow, title, body, then labeled blocks. The motion section has the "Play me"
  pill (cloned from 16680:218287). Width and column labels use that card's label and eyebrow
  text styles. The phone note moved into the overlay card. The motion section moved down 496 so
  the two don't overlap.
- Not changed: the build-up tree (16779:5808) and the "Start here" time card were already
  clones of settled pieces; the rebuild section (16776:202929) has no notes, as the router
  marquee's rebuild sections have none.

## 16 · 2026-12-04 · room above the heading: the panel's padding

- **Matt:** "Everything you need to make anything." sits right against the top of its section,
  in Storybook and in the Figma rebuild; the design has room above it.
- **Design:** the category router is the first section in the "Body" frame (the white panel),
  which is padded: 128 at 1440 and 1920 (s2a/layout/lg), 80 at 1024 and 375 (s2c/layout/sm).
  The section frames themselves start at the heading, so the room is the panel's, not the block's.
- **Code (src/page/panel.css, shared sheet):** the panel's first section gets
  `padding-block-start: var(--acom-panel-padding)` and its last `padding-block-end`; new token
  panel-padding (128px, its own value: Spectrum stops at 96; tablet and phone: spacing-900, 80).
  It replaces the section's own metadata spacing (Milo's spacing-xl-top, 40) rather than adding
  to it. Measured, Milo test page and Storybook: 128 at 1920 and 1440, 80 at 1024 and 375.
- **Figma:** the rebuild frames' top padding (16776:202930 / 203374 / 203818) is now bound to
  the design's own variables: s2a/layout/lg at 1440, s2c/layout/sm at 1024 and 375 (was 64).
- The overlay shots still crop from the heading's top on purpose: they compare positions from
  the heading down.

## 17 · 2026-12-04 · phone: cards cut off, and the hero roll-over

- **Matt:** on the phone homepage the cards' bottoms are cut off while scrolling, and the panel
  doesn't roll over the hero the way Milo's does.
- **Cards:** we copied Milo's sticky top as a flat 18% and dropped the other half of its rule:
  `min(18%, 100dvh - card height - 24px)`, so a card never sticks so low its bottom leaves the
  screen. Put back; the card height comes from a ResizeObserver in the block (as Milo's).
  Measured stuck at 375×667: every card's bottom at 643 (24 above the screen's bottom).
  JS 3053 / 3082 B gzip, inside Milo's budget after trimming two comments.
- **Hero roll-over:** Milo's section style parallax-move-up-fast (authored on the hero's section)
  pins the hero, raises it 35vh and darkens it to 0.75 over the first 80vh of scroll, under the
  panel. Storybook doesn't load Milo's site-wide sheet, so nothing did it. Now in our shared
  sheet (src/page/panel.css), kept by Milo's style name, on our hero-move-up and
  hero-fade-to-dark recipes (transform and opacity only), off under reduced motion. New token
  panel-hero-dim. The homepage story marks the hero's section with the style, as authored live.
- Videos: scratchpad phone-video/phone-scroll-milo-vs-ours(-fixed).mp4 (not kept in the repo).

## 18 · 2026-12-04 · phone cards at the design's size

- **Matt:** the phone cards are far too tall; align them with the contract and the design.
- **Cause:** entry 14 gave phones Milo's 394px picture to crop the posters' built-in side bars.
  The design's front card at 375 is 359x464: head 72, picture 351x279 (inset 4 each side, the
  posters' own shape), copy ~113. Ours was 551-578.
- **Now:** new token category-card-media-height-phone (279px), the picture inset by spacing-75
  (4) on phones. Measured at 375: every card 359x463, head 72, picture 351x279, copy 112. The
  bars stay in the picture; they are black on the black open card. Motion 13/13.
- **Also found in the recording:** the pinned hero showed behind the homepage story's
  not-built-yet sections, which had no panel under them. The story now puts them in a
  `section rounded-corners-bottom` (the panel's closing section), overlapped 1px to close a
  sub-pixel seam. Story only; on adobe.com those sections are Milo's, on the panel already.
- Video: scratchpad phone-video/phone-scroll-milo-vs-ours-v4.mp4.

## 19 · 2026-12-04 · ours against live Milo

- **Matt:** overlay ours against Milo at each width.
- **Script:** `scripts/overlay-category-router-milo.mjs` compares ours (Milo test page, real
  posters) with Milo's live measurements (fixtures/milo-layout.json, recorded this morning),
  both from the white panel's top edge, resting and with card 2 hovered. Differences chosen on
  purpose are named in the script; anything else is printed. Poster helper moved to
  `scripts/category-router-posters.mjs` (shared with the design overlay).
- **Result:** 1920 47/82 within 1px, 1440 42/82, 1024 22/82, 375 9/26; every other difference
  is the design over Milo: cards 64 below the intro (Milo 32); desktop card 576 tall (Milo
  stretches its copy to 157); the tablet card at 1024 (Milo keeps the desktop card); phone panel
  padding 80 (Milo 40) and picture 279 (Milo 394); centered hover.
- **Open:** at 1440 and 1920 our whole row sits 2.4px left of Milo's (widths and gaps match).
  Likely Milo's scroll motion not fully settled in the recording; not chased.
- **Figma:** section "Category router — ours against live Milo, at each width" below the motion
  section: note card, then Milo | 50% overlay | ours at 1920, 1440, 1440 hovered, 1024, 375.

## 20 · 2026-12-04 · phone videos autoplay, as Milo's

- **Matt:** autoplay the phone videos like Milo.
- **Milo (elastic-carousel.js handleMobileAutoplay):** below 768, a card plays once 60% of it is
  on screen and the next card isn't covering it; it rewinds when the next card covers it, and
  plays again when uncovered.
- **Ours:** one IntersectionObserver (threshold 0.6) over the cards; on phones the frontmost card
  at least 60% on screen plays, every other card stops and rewinds. play() still refuses under
  reduced motion and loads the video file only then. Desktop stays hover and focus.
  Checked in Storybook (live media): card 1, 2, 3 each play when in front with the rest paused
  at 0; nothing plays under reduced motion; nothing plays on desktop without the pointer.
- **Size:** the JS build now drops whole-line comments, as the CSS build already did ("what ships
  is what is weighed"); the reasons stay in the source. Both JS budgets re-measured from Milo's
  files the same way (37a5f8e5a): category router 2835 (was 3082 with comments), router marquee
  10382 (was 12163). Ours: 2223 and 7976. check:blocks, check:motion 16/16, category router
  motion 13/13.

## 21. Storybook against the test page (2026-12-04)

- **Who asked:** the owner ("do the Storybook check").
- **New check:** `npm run check:category-router-storybook` measures the "Content only" story and
  the Milo test page at 1920, 1440, 1024 and 375, at rest and with card 2 hovered: panel padding
  and corners, heading, paragraph, each card, and the type each one draws in. 45 of 46 the same at
  every width (within 1px; the fonts are identical).
- **One known difference:** the panel is 32px taller on the test page (24px at 1024 and below).
  The live page authors the section `spacing-xs-bottom`, Milo's section spacing from its
  site-wide sheet, which Storybook does not load. Recorded in the check, not copied into the story.
- **Found by check:storybook:** the "Live adobe.com" story and the Homepage page story were
  refused. Their pictures load from adobe.com, which answers headless browsers with 403. The
  story now uses a local copy when present (`src/blocks/category-router/fixtures/media/`,
  gitignored, as the hero's), and adobe.com otherwise, so the hosted Storybook is unchanged.
  `scripts/fetch-category-router-posters.mjs` now saves that copy too. **Open:** the owner runs
  it (headed Chrome); then check:storybook should pass all 15.

## 22. Speed, lab (2026-12-05)

- **Who asked:** the owner ("start the speed test"). Step 5, lab half; the live page and ledger
  are next.
- **Scroll cost** (`scripts/measure-category-router.mjs`, median of 7): desktop 45.9 vs Milo's
  51.4 ms of main-thread work; phone (4x slower CPU) 393.8 vs 1,720.5. No slow frames in either.
  The phone number is higher than 2026-12-03's 185 because this machine is slower today: the
  2026-12-03 build measures 406 today.
- **Fixed in the script:** it parked the pointer at the top-left, so a card scrolling under it
  opened mid-scroll, in both arms. That was half our desktop number (and Milo's). Scroll is now
  measured with no pointer; **hover** is its own number: opening each card in turn, 269.5 vs
  Milo's 317.2 ms. `--no-video` refuses video files in both arms (no difference: video is not
  the cost).
- **Page load** (new scorecard check `category-router-performance`, median of 7): 16 of 18 lines
  no worse than Milo's at both widths. Fails: DOM nodes, 87 vs 56. That is the design's card (one
  link, the lockup with its chevron, a video, the arrow); Milo builds its video only on hover.
  Open for the owner: accept as known, or trim.
- **Bug found, fixed:** the JS comment stripping (entry 20) applied to `generated/` but not to
  the file Milo loads (`milo/blocks/`, the block plus the lockup atom bundled in). That file was
  3,953 B, over Milo's 2,835; now 2,640. The build now weighs the bundle a Milo page loads:
  JS over budget refuses; CSS over budget warns, because the hero's shipped CSS is 2,572 vs
  Milo's 2,385 (open, router-marquee).
- **Open:** both blocks bundle their own copy of the lockup atom, so a page with both loads it
  twice. Against the shared-layer rule (no repeats): the atom's JS could load once, as the
  shared sheet does for CSS.

## 23. On the live page: live swap and ledger (2026-12-05)

- **Who asked:** the owner ("run the live swap and ledger"). Step 5, live half.
- **The live swap never swapped the category router** (only the ledger did). It does now, the same
  way as the hero; `--hero-only` and the arm `ours-hero` keep Milo's. `--check` now scrolls to the
  section, counts whose cards drew and takes pictures.
- **Live-only bug 1, fixed:** our heading was hidden. The live section authors `background #fff`;
  Milo draws it as an absolutely positioned layer that covers anything unpositioned (Milo's
  rich-content has a transform, so it paints above). `.acom-cr-intro` is now `position: relative`;
  both test pages author the background, so the checks would have caught it.
- **Live-only bug 2, fixed:** all five posters loaded at page start wherever the block was (a
  video's poster can't be lazy); Milo's are lazy pictures and load none until near. Posters now
  wait until the card is within a screen of view (an IntersectionObserver). JS for Milo 2,720 /
  2,835 B. Checked below the fold: ours 0 then 5, Milo's 0 then 5.
- **Desktop: ours draws the hero 35 to 60 ms later** in 4 of 5 runs (flagged real in 2). Not the
  category router: a three-arm run gave ours 528, our hero with Milo's category router 568, Milo
  493. First paint moves too, so the likeliest cause is the shared sheet in the head. Open;
  next test: an arm without the head link. Phone: no measurable difference.
- **Ledger:** whole page 111.0 vs 107.3 KB of CSS; block 2.5 vs 3.0 KB; shared 4.2 KB. Detail and
  table: scorecard/FINDINGS.md 2026-12-05.
- Checks: motion 13/13, 16/16, floor holds, Storybook check holds, overlays unchanged.

## 24. The desktop delay: the head link? (2026-12-05)

- **Who asked:** the owner ("test without the head link").
- Two arms in `scorecard/live-swap.mjs`: `milo+head` (Milo's blocks plus our shared-sheet link)
  and `ours-inline` (the sheet written into the head, no request). Desktop, 20 loads, four arms.
- **Result:** Milo 448, ours 473 (+21, noise), Milo + our link 486 (+42, p 0.058), ours inline
  464 (+25, noise; -4 against linked). The gap is at the edge of what 20 loads resolve. The head
  link is the likeliest contributor (it slows Milo's own page about as much); the request itself
  is not the cost. Not the category router (entry 23). Open: 60 loads per arm, or a smaller head
  sheet. Detail: scorecard/FINDINGS.md.

## 25. The claim, and the fix that earns it (2026-12-05)

- **Who asked:** the owner ("I DO want that claim").
- 60 loads per arm, both widths. As built today (shared sheet linked in the head): desktop +57 ms,
  phone +18 against Milo's blocks. With the sheet inside the hero's CSS file and no head link
  (arm `ours-onefile`): desktop -7, phone -14, neither measurable. One file against the head link:
  64 ms sooner on desktop (real).
- **Claim, as measured:** with the shared sheet loaded alongside the first block, our hero and
  category router show no measurable speed cost against Milo's own blocks on the live adobe.com
  homepage, phone and desktop, 60 loads each. Not yet true of the build as shipped: it still
  links the sheet in the head. **Open (owner, then platform through Mariah):** make one-file the
  way the sheet ships.
- Board 8.5 and 8.6 updated. FINDINGS 2026-12-05 (night).

## 26. The shared sheet ships with the first block (2026-12-05)

- **Who asked:** the owner ("ship the sheet with the first block").
- The hero's Milo CSS carries the sheet; every block's decorate checks for `--acom-shared` and loads
  the standalone file once if no block brought it. Test pages, live swap and ledger dropped the
  head link; arm `ours+head` keeps the old setup to compare.
- This block's Milo JS is exactly at budget (2835 B) after `splitAlt` became `altVideo`.
- Live, 60 loads, as built: desktop 568 against Milo's 586 ms, phone 862 against 915; neither
  measurable. The claim holds for what ships. FINDINGS 2026-12-05 (late night).
- Open: the hero's CSS-budget warning now reads its own styles only (2572 / 2385); with the sheet
  the file is 6303 B gzip. Whether the budget should count the carried sheet is the owner's call.

## 27 · 2026-12-15 · the overlay scripts run again (C2-46)

- **Broken since C2-6 (2026-12-07):** `scripts/overlay-category-router.mjs` and
  `overlay-category-router-milo.mjs` looked for `.acom-cr-heading` and `.acom-cr-intro-body`, gone
  once the heading became our rich-content. Not in check:all, so nothing caught it. Now
  `.acom-rc-heading` and `.acom-rc-body`, as `check-category-router-storybook.mjs`.
- **Against the design** now names its differences (a KNOWN list from the drift) and fails on any
  it can't name: 1920 26 of 41 within 1 px, 15 known; 1440 36, 5 known; 1024 24, 17 known; 375 6 of
  6. 0 open. Known: the cards sit 32 higher than drawn (64 at 1024) because Milo's section spacing
  now sets the heading-to-cards gap (new drift **d-cr-section-layout**, accepted: the owner's What's
  New call, d-wn-section-layout, keep Milo's section layout); the 1920 title gap
  (d-cr-copy-gap-1920); the 1024 heading wrap (d-cr-heading-wrap-1024); the 1024 open card's text
  (d-cr-tablet-active-copy) and the design's older tablet text styles.
- **Against Milo:** the reason "cards 64 below the intro; Milo 32" is gone (no longer true since
  C2-6). Left unnamed: every card 2 px higher than Milo's at 1920, 1440 and 1024, and the resting
  row 2.4 px further left at 1920 and 1440. Milo's numbers are from 2026-12-04
  (`fixtures/milo-layout.json`), before C2-6: re-read live Milo (`scripts/read-milo-category-router.mjs`,
  headed) before chasing them.
- The design overlay is now in check:all ("Category router against the design").
- **Milo re-read live (same day, twice, headed):** layout as on 2026-12-04 (sections 272 + 626.5 at
  1440 and 1920, 208 + 610.5 at 1024; same type and radius). The two fresh reads differ from each
  other by 1 to 3 px at rest, and the hover landed on card 1, then card 3, not card 2: Milo's row
  rests where its scroll-driven slide-in left it, and pins left on hover, moving cards under the
  pointer. Kept the 2026-12-04 read (card 2 opened at every width).
- **Both differences now named** in `overlay-category-router-milo.mjs`: cards 2 px lower on Milo
  (its row's `padding: 2px 0` from 768 up, dropped in ours in entry 9: the clip keeps the focus ring
  visible) and the resting row 2 to 3 px over at 1280 and up (where Milo's slide-in rests; ours is
  read with motion off). Every difference from Milo is now named at every width.

## 28 · 2026-12-15 · the lockup gap when the shared sheet loads last

Found by comparing every element's styles in a fresh story load and inside the full Storybook (router
marquee WORKLOG 38): the card's lockup gap went from 16 to 12 when the shared sheet loaded after this
block's sheet (the atom's `gap` won, same weight). Fix: `.acom-cr-lockup.acom-product-lockup`, two
classes. Milo page CSS 2,512 / 3,087 B, block 2,263 / 3,087; contracts derive. The new
`scripts/check-sheet-order.mjs` holds for every story.

## 29 · 2026-12-22 · analytics: Milo's labels and hover event, held for the budget (C2-70)

check:wiring now compares every link label and event. Milo's elastic-carousel labels each card `<title>-<n>--<category>` and sends one hover event per page (`user-hover|<section>|<block>`, e.g. `user-hover|s3|b1|elastic-carouse`); ours wrote `<category>-<n>--<title>` and sent none. The fix below makes ours match (the hover listener lives in the shared `milo/styles/acom-milo-analytics.js`, `hover(list)`), but brings the Milo page JS to 2,875 / 2,835 B gzip: refused. Held for decision d-cr-analytics-budget (owner, recommend go); check:wiring pins both differences until then. Fix to apply once decided:

```diff
@@ -64,9 +64,8 @@ function buildCard(card, index) {
   const link = el('a', {
     class: 'acom-cr-card',
     href: card.href,
-    // Named by its own text, in reading order: category, title, description (as Milo's is). A
-    // shorter name fails WCAG 2.5.3 Label in Name: someone using speech says the words they see.
-    'daa-ll': `${card.category.slice(0, 20)}-${index + 1}--${card.title.slice(0, 20)}`,
+    // Milo's analytics label (C2-70): title, then category. Milo's martech cleans and trims each part.
+    'daa-ll': `${card.title}-${index + 1}--${card.category}`,
   });
 
   // The shared product lockup atom: icon and category. The icon repeats nothing the card says
@@ -143,6 +142,8 @@ export default function init(block) {
     list.append(item);
   });
   block.replaceChildren(list);
+  // Milo's hover event, once per page (C2-70): the analytics helpers beside the shared sheet send it.
+  import(new URL('../../styles/acom-milo-analytics.js', import.meta.url)).then((m) => m.hover(list), () => {});
   // Phones have no hover: the frontmost card at least 60% on screen plays, as Milo's; a card the
   // next one covers stops and rewinds.
   const phone = matchMedia('(width < 768px)');
```

When applying: import the helpers only on a Milo page, as the router marquee and What's New now do (`performance.getEntriesByType('resource')` holds Milo's `utils.js`); without that guard, Storybook and the block-only test page get a 404 and fail their checks (check:all, Dec 22).
