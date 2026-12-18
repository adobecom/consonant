# rich-content: decisions

Generated from `rich-content.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**2 waiting, 3 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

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
