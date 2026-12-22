# router-marquee: decisions

Generated from `router-marquee.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**15 waiting, 6 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For Chip

### Spectrum 2's white button is 85% white, so over video it reads light gray. Take that, or keep solid white?

- **What differs:** S2 'Static white' fill is Palette/transparent-white/800 (white at 85%), not solid white; over video it reads light gray. Redesign and Milo use solid white.
- **Recommendation:** no-go. Solid white is what the redesign and production both show; the gray is visible over a dark video.
- **Open in Figma:** 16644:203691 (original), 16644:203381 (rebuild)
- **Answer:** ☐ go ☐ no-go
- `d-s2-white-fill`

### The two hero buttons get a bigger label and come out a little narrower. OK?

- **What differs:** S2 Button Large label is Adobe Clean Spectrum VF Bold 16/20; redesign label is 14/18. Button is 111px wide vs 117 (Learn more), 97 vs 105 (See plans).
- **Measured:** 2026-12-01 at 1920, 'See offers': Milo 110 x 40, 14px/18px, Adobe Clean, padding 24. Ours before: 111.3 x 40, 16px/20px, Spectrum VF, padding 16. Ours with the acom-cta override: see built-2026-12-01.
- **Recommendation:** no-go. The redesign and live Milo agree on 14/18 Adobe Clean with 24px side padding; only Spectrum's Large button differs (16/20, Spectrum variable font, 16px). The owner had leaned toward Spectrum's on 2026-11-30, then saw the overlays on 2026-12-01 and asked for a thin override.
- **Open in Figma:** 16644:203691 (original), 16644:203381 (rebuild)
- **Answer:** ☐ go ☐ no-go
- `d-s2-button-type`

### Spectrum 2's pause control is a rounded square. Take that, or keep the circle?

- **What differs:** S2 Action button is a rounded square (Corner radius/600 = 9px) on transparent-white/100; redesign and Milo use a circle on rgba(0,0,0,.44) with a 1px white/11% edge.
- **Measured:** Same 40px box in the same place either way.
- **Recommendation:** no-go. The circle on a dark scrim is the redesign's and production's look, and it is already built as acom/MediaControl.
- **Open in Figma:** 16644:203691 (original), 16644:203381 (rebuild)
- **Answer:** ☐ go ☐ no-go
- `d-s2-pause-shape`

### Spectrum 2's progress bar has no brand color. Take neutral, or keep the Adobe red timer?

- **What differs:** S2 Progress bar has no brand color. Static white vanishes on the white active tile; Static black is used in the rebuild. Redesign and Milo use Adobe red, 3–4px, no visible track.
- **Recommendation:** no-go. Red is the redesign's and production's timer; S2's white bar vanishes on the white active card.
- **Open in Figma:** 16644:203691 (original), 16644:203381 (rebuild)
- **Answer:** ☐ go ☐ no-go
- `d-s2-progress-color`

### The arrow on each nav card becomes Spectrum 2's chevron: heavier, with rounded ends. OK?

- **What differs:** The card arrow changes. The redesign drew a 3x6 hairline arrow. The rebuild uses Spectrum 2's S2_Icon_UIChevron_Size300_N (8x8 box, heavier, rounded ends), inside an S2A wrapper, S2a_Icon_Chevron_Right, that adds nothing but a color override (s2a/color/content/knockout).
- **Measured:** 3x6 before, 8x8 box now; it sits 5px further left and 2px higher.
- **Recommendation:** go. It is the S2 icon as is, and the redesign's arrow is a one-off drawing with no component behind it.
- **Open in Figma:** 16644:203691 (original), 16644:203381 (rebuild)
- **Answer:** ☐ go ☐ no-go
- `d-icon-chevron`

## For Chip, Mariah

### When six cards do not fit: stack the pause control like Milo (type jumps 56px on some slides), or keep it on the row (type stays put, cards narrower)?

- **What differs:** What happens when the row of router cards does not fit, or the copy would meet the controls. The redesign does not say: it draws five cards at 1440, which fit. The live page has six.
- **Recommendation:** no-go. No-go on Milo's stacking: keep the pause control on the row. The design draws it there, and stacking is what makes the hero type jump between slides.
- **Answer:** ☐ go ☐ no-go
- `d-controls-fit`

## For Will

### Side and top padding: the redesign's numbers or Milo's?

- **What differs:** Side and top padding disagree (see layout.open)
- **Measured:** Side: redesign 64px at 1024 to 1920, Milo 8.333% (120px at 1440). Top: redesign 160px, Milo 144 desktop and 88 below.
- **Answer:** ☐ go ☐ no-go
- `d-padding`

### Inside the hero copy (title to body, eyebrow to title, body width) and under the phone card row: the design's numbers or Milo's?

- **What differs:** Spacing inside the hero's copy and under the card row. The design: eyebrow to title 16 at 768 and up (8 on phones), title to body 8, body 500 wide at 1280 and up and 450 at 1024, 40 under the card row on phones. Ours, as Milo: title to body 16 at 1280 and up, eyebrow to title 8 below 1280, body 484 at every width, 80 under the row at every width.
- **Measured:** scripts/overlay-router-marquee.mjs, 2026-12-17 (C2-56)
- **Recommendation:** go. The design is explicit at each width. The same call as d-padding, so decide them together.
- **Answer:** ☐ go ☐ no-go
- `d-hero-copy-spacing`

### Below 1280, where does the pause control sit: above the cards (redesign) or first in the controls column (Milo)?

- **What differs:** Redesign puts pause above the tiles at 1024 and 375; Milo puts it first in the controls column below 1280. Check whether those agree.
- **Answer:** ☐ go ☐ no-go
- `d-pause-placement`

### Three raw layout numbers in the hero (229 gap, 24 gap, -40 overlap): are these intended, and what should they be tied to?

- **What differs:** Three layout numbers in the hero are raw, bound to no variable: a 229px gap between copy and cards, a 24px gap in the card row, and a -40px overlap on the hero frame. Same in the original and the rebuild.
- **Answer:** ☐ go ☐ no-go
- `d-layout-literals`

### At 1024, stacked desktop tiles (the design) or inline phone tiles (Milo and the code today)?

- **What differs:** At 1024 the design keeps the desktop tile: stacked (icon above label), tiles fill the row at 172.8px, row gap 8, row starts 64px in. The code switches to the phone tile at 1024: inline, hug width, row gap 4, 48px tall. Milo's breakpoints put 1024 with phone; the design puts it with desktop.
- **Measured:** design 1024: tile 172.8 x 67, vertical, gap 8, left 64. code 1024: inline, hug, 48 tall, gap 4, left 85.
- **Recommendation:** go. Figma is the design truth for our own pieces, and the design is explicit at 1024.
- **Answer:** ☐ go ☐ no-go
- `d-tile-tablet-layout`

## For owner

### App logos on the cards: place the library logo directly, or keep a wrapper as acom/AppIcon?

- **What differs:** Spectrum 2 has no app icon component (checked all 144 sets in S2 / Web, 2026-12-01; Thumbnail and Avatar are different jobs). The rebuild uses S2A's AppIcon, a sizing wrapper around the Adobe library logo (B_app_*).
- **Measured:** Logo is 18x18 in the rebuild, 18.7x18 in the redesign.
- **Recommendation:** go. The wrapper only sets a size. 'Go' here means drop it.
- **Answer:** ☐ go ☐ no-go
- `d-icon-app`

### Milo's white button carries an invisible 2px border that makes it 4px wider. Keep ours at the design's width?

- **What differs:** Milo's white hero button is 4px wider than ours and than the design's. Milo draws a 2px white border around the white fill; it cannot be seen, white on white, but it adds 2px to each side. Label and padding are identical on all three.
- **Measured:** 'See offers' at 1920: Milo 110 wide, ours 106, design's formula 106.
- **Recommendation:** go. Ours matches the design and Spectrum. The border is a side effect of how Milo styles its buttons, not something the design asks for.
- **Answer:** ☐ go ☐ no-go
- `d-button-border-width`

### Copy Milo's 66px minimum label width on checkout buttons?

- **What differs:** A hero button that is a checkout link gets a 66px minimum label width in Milo, from its commerce stylesheet. Short labels like "Free trial" make that button wider.
- **Recommendation:** no-go. It comes from Milo's commerce library, not the hero design, and only touches short labels. The design does not ask for it.
- **Answer:** ☐ go ☐ no-go
- `d-checkout-label-min-width`

## For owner, with analytics

### Take Milo position numbers on tablet and desktop (three copies, or numbers written to match), or keep ours (one copy, numbered from 1)?

- **What differs:** Analytics: Milo martech numbers each link by its place in the block (Learn more-42--<slide>). Milo router marquee keeps three copies of its slides (phone, tablet, desktop), so on desktop its links are numbered from 35, and its pause button and cards come before the slides. Ours builds one copy, slides first, numbered from 1. Same words, other numbers, on tablet and desktop; phone matches Milo first copy. check:wiring compares labels without the numbers (C2-70).
- **Recommendation:** no-go. The numbers come from hidden copies, not from what a visitor sees; the words that name each link match. Tell analytics the numbers change on tablet and desktop.
- **Answer:** ☐ go ☐ no-go
- `d-rm-link-positions`

## Answered

### Product lockup stays adobe.com's own piece, renamed acom/ProductLockup. OK?

- **What differs:** Spectrum 2 has nothing that pairs an app icon with a product name. ProductLockup — v2 is S2A's.
- **Recommendation:** go. It is real drift: S2 is built for apps and has no lockup.
- **Answer:** go, owner, 2026-12-02. "do it" (2026-12-02): built as adobe.com’s own atom, acom.product-lockup.
- `d-lockup-no-s2`

### Card labels: one line with an ellipsis, or wrap like Milo?

- **What differs:** Milo lets a long card label wrap to two lines at desktop ('PDF and document essentials'), which makes every card in the row taller than the pause control beside it. Ours keeps the label to one line and ends it with an ellipsis; a cut label shows the full text in the browser's tooltip.
- **Recommendation:** go. The owner asked for it: wrapped labels make the tiles too tall next to the pause control.
- **Answer:** go, owner, 2026-12-01. Browser tooltip for now; a real tooltip component later.
- `d-card-label-clamp`

### Add an adobe.com display font token, since Spectrum 2 has none?

- **What differs:** The title is set in Adobe Clean Display Black in the redesign and in Milo. Spectrum 2 has no display face. Our block never named the font, so outside a Milo page it fell back to Adobe Clean at weight 900, which is wider (first line 597px against 568px at 1920).
- **Answer:** go, owner, 2026-12-01. A clear divergence between Spectrum 2 and the redesign. Open: Milo swaps headings to the body font for some locales (styles.css:478-491); the token does not do that yet.
- `d-title-display-face`

### Match Milo's paragraph spacing where the design is silent?

- **What differs:** Space between body paragraphs at 1280 and up. Milo leaves 32px (router-marquee.css:112); under 1280 it leaves 8px. Ours left 8px at every width, so the price line and the button sat 24px higher than Milo's on slides with two paragraphs.
- **Answer:** go, owner, 2026-12-01. Owner: align with Milo on these.
- `d-body-paragraph-gap`

### Router card size: the design's 220 x 67, or Milo's 244 x 76?

- **What differs:** Milo's router card is bigger than the design's in both directions. The first major place where what Milo ships and what the redesign specifies disagree, and the design wins.
- **Measured:** Design 220 x 67.7, ours 220 x 67.2, Milo 244 x 76.
- **Recommendation:** go. The design is the source of truth where it speaks. Milo's size comes from how its CSS counts padding and line height, not from a design choice.
- **Answer:** go, owner, 2026-12-01. Owner: align with the design; this is our first major flag. Chip may still overturn it with his source-of-truth answer.
- `d-router-card-size`

### Fix the oval and size the pause and play glyphs to the redesign's?

- **What differs:** Two faults in our pause control, both ours. (1) It was 38.4 x 40, an oval: the card row squeezed it. (2) Its icon was drawn at Spectrum workflow-icon scale (bars 13px tall, glyph 10 x 13), about 60% bigger than the redesign's and Milo's.
- **Recommendation:** go. The redesign and Milo agree on a small glyph in a 40px circle. Ours differed by accident, not by choice.
- **Answer:** go, owner, 2026-12-01. Fixed under the standing rules of 2026-12-01: the design wins where it speaks; the owner asked what was off on this control.
- `d-pause-control-size-icon`
