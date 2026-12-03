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
