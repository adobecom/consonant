# whats-new: decisions

Generated from `whats-new.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**4 waiting, 2 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For design

### The featured description is 567 wide at 1920 but 467 at 1440 and 1024. Keep one width, 467, at every screen size? (If not: from what width does it widen?)

- **What differs:** The featured description's width at 1920
- **Recommendation:** go. The design's two desktop frames disagree and no frame shows where it changes; one width keeps the line length steady.
- **Answer:** ☐ go ☐ no-go
- `d-wn-description-1920`

### Milo grows the featured card's corners from 0 to 16 as it scrolls in (a clip-path, repainted every frame). Keep them at 16 throughout, as the design draws them at rest?

- **What differs:** The featured card's corners rest at 16; Milo grows them from 0 as it scrolls in.
- **Recommendation:** go. Milo animates clip-path, which repaints every frame; our rule is transform and opacity only. The design draws 16 at rest.
- **Answer:** ☐ go ☐ no-go
- `d-wn-corner-grow`

### The design draws no hover. Keep Milo's slight picture zoom (1.03) when a three-up card is hovered or focused?

- **What differs:** Keep Milo's 1.03 picture zoom on the three cards' hover and focus.
- **Recommendation:** go. The design draws no hover; behavior follows the reference.
- **Answer:** ☐ go ☐ no-go
- `d-wn-hover`

### The design's heading has a hidden Buttons row, and the live page authors none. Leave it out?

- **What differs:** The design's hidden Buttons row under the heading isn't built.
- **Recommendation:** go. Hidden in the design, not authored on the live page.
- **Answer:** ☐ go ☐ no-go
- `d-wn-buttons`

## Answered

### One block for the heading, the featured card and the three cards (authors move them into one section), instead of a drop-in for each of Milo's base-cards?

- **What differs:** One block for the heading, the featured card and the three cards, not a drop-in for each of Milo's base-cards.
- **Recommendation:** go. Same as the category router's heading (owner, 2026-12-04): our type roles and our motion, in one place, measured as one thing. The stagger and the featured scale are section styles on Milo, written once in styles.css; ours belong to the block.
- **Answer:** go, owner (Matt), in chat, 2026-12-07
- `d-wn-one-block`

### Weigh this block against Milo's base-card plus rich-content (the two block files the section loads), not base-card alone?

- **What differs:** Budget against Milo's two block files this section loads (base-card + rich-content), not base-card alone.
- **Recommendation:** go. Ours replaces both here, and carries the video, pause control, viewport media and motion that Milo gets from page-wide files. Base-card alone (713 B JS) can't hold them. Rich-content still loads on the page while another section uses it.
- **Answer:** go, owner (Matt), in chat, 2026-12-07
- `d-wn-budget`
