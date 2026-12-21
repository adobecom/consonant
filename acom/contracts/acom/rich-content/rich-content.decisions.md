# rich-content: decisions

Generated from `rich-content.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**5 waiting, 4 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For Will

### One gap for every section heading on phones?

- **What differs:** Phones: the design puts the paragraph 4 under the heading above What's New and 8 above the category router. Ours and Milo use 8 for both.
- **Recommendation:** go. Take 8 for every heading: Milo's value and the category router's design.
- **Answer:** ☐ go ☐ no-go
- `d-rc-phone-gap`

### Is the two-line heading at 1024 intended (a narrower box), or a Figma wrap?

- **What differs:** At 1024 the design wraps 'Everything you need to make anything.' to two lines in a 776 box; at 48px it fits on one line (774), as ours and Milo render it.
- **Recommendation:** go. Keep one line, as rendered: at 48px it fits in 774 of the 776 box, so the design's wrap is likely Figma's.
- **Answer:** ☐ go ☐ no-go
- `d-rc-heading-wrap-1024`

### Which measure for the product pages' headings: Milo's 680 or the design's ~740?

- **What differs:** narrow: ours takes Milo's measure (heading 680, 800 from 1440; paragraph 415, 515 from 1440). The Photoshop design (Product — A.com 7069:31820, lg) draws the heading 722-744 wide.
- **Recommendation:** go. Measure first: the overlay against the design and Milo's rendered boxes (next stage) shows whether the design's box is a wrap width or a text box.
- **Answer:** ☐ go ☐ no-go
- `d-rc-narrow-measure`

### One shading for the eyebrow and paragraph in dark sections at every width? Which?

- **What differs:** Dark sections, the product pages (Photoshop): the design draws the eyebrow white at 48% and the paragraph at 64% on phones, and both fully white on desktop. The 'Features and releases' eyebrow is drawn at 64% at every width. Ours and Milo: eyebrow at 48%, paragraph white, at every width.
- **Recommendation:** go. Keep Milo's (eyebrow 48%, paragraph white): it is live and matches the design's phones; the design changes between widths, likely by accident.
- **Answer:** ☐ go ☐ no-go
- `d-rc-dark-eyebrow`

### One eyebrow and one paragraph color for every section heading?

- **What differs:** Light sections, the product pages (Photoshop): the design draws the eyebrow #505050 (desktop) or black at 64% (phones), and the paragraph #131313 (1440) or black (375, 1920). Ours: eyebrow black at 64%, paragraph gray-900 (#131313), as the homepage's headings; Milo draws the paragraph black.
- **Recommendation:** go. Keep the homepage's (black at 64%, gray-900): one set of tones for every heading, and 1440 is the copy source of truth.
- **Answer:** ☐ go ☐ no-go
- `d-rc-light-tones`

## Answered

### Build the heading shape now and hand every other shape back to Milo's own block?

- **What differs:** Ours builds the section heading only; every other shape falls back to Milo's rich-content.
- **Recommendation:** go. Ours covers the two homepage headings; every other shape keeps Milo's behavior unchanged.
- **Answer:** go, owner (Matt), in chat ('go, fallback'), 2026-12-07
- `d-rc-fallback`

### One paragraph width for every section heading, or keep both?

- **What differs:** The design draws the paragraph 791 wide above the category router and 736 above What's New, same type and centering.
- **Recommendation:** go. Milo's 680 for now. Milo uses one paragraph limit, 680, for every centered rich-content, and no heading limit. The design's 791 and 736 are logged to revisit (backlog C2-9). Seen today: the category router's paragraph wraps at 680 instead of 791; What's New's is shorter than either.
- **Answer:** go, owner (Matt), in chat ('for now align with milo and log it'), 2026-12-07
- `d-rc-body-width`

### Build the fallback and measure it in the live swap?

- **What differs:** A handed-back block loads our file, then Milo's two: one more round trip (homepage: the 3 quotes and the dark hero, all below the first screen).
- **Recommendation:** go. Build it, then measure the extra round trip in the live swap.
- **Answer:** go, owner (Matt), in chat ('3 yes'), 2026-12-07
- `d-rc-fallback-cost`

### Read the viewport rows with Milo's reader or our own?

- **What differs:** The product pages write their section headings per screen size (mobile-viewport / tablet-viewport(center) rows, Milo's viewport protocol shared by 17 C2 blocks). Ours calls Milo's own decorateViewportContent (utils/decorate.js) and builds the heading inside each size's rows; it keeps a copy of Milo's row pattern only to decide whether it builds the block.
- **Recommendation:** go. Milo's reader: one shared rule set for every block, no copy to keep in step. Ours depends on Milo's utils/decorate.js, three folders above the block, where the drop-in sits.
- **Answer:** go, owner (Matt), Dec 17 (recorded as 'decided'; C2-67 put it in the decision format), 2026-12-17
- `d-rc-viewport-reader`
