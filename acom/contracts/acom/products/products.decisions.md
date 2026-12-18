# products: decisions

Generated from `products.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**6 waiting, 0 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For Will

### Phone margin 8 (design) or 24 (Milo and the page's other blocks' 16 to 40)?

- **What differs:** The design's phone grid is 8 from the edge, cards padded 16; Milo 24, padded 24. Ours follows the design.
- **Recommendation:** no-go. Every other block on the page keeps 16 or more from the edge on phones; 8 looks like a leftover.
- **Answer:** ☐ go ☐ no-go
- `d-pc-phone-margin`

### Hero copy top: the design's 160 (1440) or Milo's 128?

- **What differs:** The hero's copy starts 160 / 124 / 80 below the section's top (design at 1440, 1024, 375); Milo's authored spacing-4xl-top gives 128 / 80 / 64. Ours follows the design.
- **Recommendation:** go. The design draws it at every width; the section's height is the same either way.
- **Answer:** ☐ go ☐ no-go
- `d-pc-hero-top`

## For design

### Card height: the design's 254 (1440) or Milo's 300?

- **What differs:** The design's cards are 254 / 217 / 172 tall; Milo's at least 300 / 240 / 240 (360 from 1920). Ours follows the design.
- **Recommendation:** go. The design draws every card at 254 and the copy fits; the picture still fills the card.
- **Answer:** ☐ go ☐ no-go
- `d-pc-height`

### Is the older 'Hero' frame a leftover?

- **What differs:** The design draws two heroes at 1920, 1440 and 1024: 'Hero' (no picture, shorter) and 'Desktop Wide' / 'Tablet' (1040, the picture, as live). Ours builds the second.
- **Recommendation:** go. 'Desktop Wide' matches the live page.
- **Answer:** ☐ go ☐ no-go
- `d-pc-hero-frame`

### Should the All products arrow be 24 (design) or 32 like the app icons (Milo)?

- **What differs:** The All products card's arrow: the design draws it at 24, Milo and ours at the app icons' 32. Also, one 1920 card (Creative Cloud) has a small label beside its icon that the live content has not.
- **Recommendation:** no-go. One size for every card's icon keeps the row even; the live page draws 32.
- **Answer:** ☐ go ☐ no-go
- `d-pc-arrow-icon`

## For owner

### Keep the card to the homepage's shape (within Milo's budget), or add the hand-back to Milo's explore-card for other shapes (276 B over)?

- **What differs:** Ours builds one explore-card shape (the homepage's); Milo's builds videos, foreground rows, screen-size rows, show-link and center too. Another shape is left as authored.
- **Recommendation:** go. Only the homepage swaps explore-card; a Milo page opts in by authoring acom-products, so no other page meets an unsupported shape.
- **Answer:** ☐ go ☐ no-go
- `d-pc-shapes`
