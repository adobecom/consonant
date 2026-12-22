# tabs: decisions

Generated from `tabs.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**1 waiting, 8 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For owner, with analytics

### Take Milo panel labels (t1Ind on the Photo panel, a Milo bug, but what live reports have today), or keep ours (t1Pho, the tab the panel belongs to)?

- **What differs:** Analytics: Milo labels a tab panel for the blocks inside it (data-nested-lh, t<n><3 letters>). Milo scans every section on the page from every tabs block, so each inner tab set (Individuals, Students & Teachers, Businesses) overwrites the outer panel label with its own first tab: the Photo panel is labeled t1Ind, not t1Pho. Ours labels each panel by its own tab (t1Pho, t2Des, t3Vid). Every label inside a tab panel differs. Found by check:wiring (C2-70).
- **Recommendation:** no-go. Ours says which panel the visitor was in; Milo label says the same thing for all three panels, so reports cannot tell Photo from Design from Video. Tell analytics the labels change.
- **Answer:** ☐ go ☐ no-go
- `d-tabs-nested-label`

## Answered

### Take S2's tab label type on the text tabs, or keep the design's display type (heading-5)?

- **What differs:** Text tabs are the heading-5 type role (Adobe Clean Display Black, 24/24 desktop, 20/20 tablet, 18/20 phone, -0.48 tracking; the design's Text-Tab), not S2's tab label type. Milo draws heading-5 too.
- **Recommendation:** no-go. Keep the design's display type (heading-5) on the text tabs, not S2's tab label type: the design draws it and live ships it.
- **Answer:** no-go, owner (Matt), Dec 22: design calls taken as recommended for now; Will can revisit, 2026-12-22
- `d-tabs-type`

### Tablet text tabs: take live's 18/20, or keep the design's 20/20?

- **What differs:** The December design draws the text tabs 20/20 at tablet; live is 18/20 below 1280.
- **Recommendation:** no-go. Keep the design's 20/20 at tablet over live's 18/20: the design wins on looks.
- **Answer:** no-go, owner (Matt), Dec 22: design calls taken as recommended for now; Will can revisit, 2026-12-22
- `d-tabs-tablet-size`

### Take S2's neutral underline on the selected tab, or keep the design's blue (bound to an S2 blue token)?

- **What differs:** The selected text tab's underline is blue (#3b63fb design, rgb(75,117,255) live), not S2's neutral indicator.
- **Recommendation:** no-go. Keep the redesign's blue underline over S2's neutral indicator, bound to an S2 blue token at build.
- **Answer:** no-go, owner (Matt), Dec 22: design calls taken as recommended for now; Will can revisit, 2026-12-22
- `d-tabs-indicator`

### Tabs not selected: take the January spec's 48%, or keep the newer design's 64% (as live)?

- **What differs:** Tabs not selected: black at 64% (live, December design) or 48% (January spec).
- **Recommendation:** no-go. Keep 64% (the newer design, and live) over the January spec's 48%.
- **Answer:** no-go, owner (Matt), Dec 22: design calls taken as recommended for now; Will can revisit, 2026-12-22
- `d-tabs-unselected`

### Take S2's radio group as it ships (no container, regular labels), or keep the design's pill and bold labels around it?

- **What differs:** The radio set sits in a light pill (#f8f8f8, fully round, 458×44 in the design; live 468 wide), labels 14/18 bold; S2's radio group has no container and regular labels.
- **Recommendation:** no-go. Keep the design's pill and bold labels, as an acom treatment of s2.radio-group.
- **Answer:** no-go, owner (Matt), Dec 22: design calls taken as recommended for now; Will can revisit, 2026-12-22
- `d-tabs-radio-pill`

### Use our picker (native select) for the phone radio set?

- **What differs:** Below 768 Milo draws its own combobox and listbox; ours is the S2 picker (a native select).
- **Recommendation:** go. Take ours: the S2 picker (a native select) on phones; same choice, one control, the browser's own list.
- **Answer:** go, owner (Matt), Dec 22: design calls taken as recommended for now; Will can revisit, 2026-12-22
- `d-tabs-phone-picker`

### Take live's dark pill, or keep the design's text tabs on black?

- **What differs:** The product pages' dark set (Photoshop, Premiere, Firefly) is our text tabs on black: white words, the others at 64%, the blue underline, heading-4 (36/32, -1 tracking) from 768 and heading-5 on phones, as the design draws it (pdp-tabs.figma.evidence.json). Live draws a dark pill (a white highlight sliding on a black track).
- **Recommendation:** no-go. Keep the redesign's text tabs on black over live's dark pill: the design draws it.
- **Answer:** no-go, owner (Matt), Dec 17: "follow the design", 2026-12-17
- `d-tabs-dark`

### On phones: is a centered row that fits on screen right, and should the heading-to-tabs space follow the design (32 at tablet, 16 on phones)? Is the billing pill coming to live?

- **What differs:** Phones: the design's tab row is 354 wide in a 327 column, started at the column's left edge and running 3px off screen; ours centers it, so all three tabs stay on screen (10 from each edge). The space under the heading is the heading section's (rich-content spacing-xs-bottom), as on Milo: 24 at 1024 and on phones, where the design draws 32 and 16. The design's phone billing pill (Choose: Annual, billed monthly / Annual, prepaid / Monthly) is left out: live has no such content.
- **Recommendation:** go. Take ours: center the row so all three tabs stay on screen; take the heading-to-tabs spacing as a page-spacing change, not the tabs block's; the billing pill waits for live content.
- **Answer:** go, owner (Matt), Dec 22: design calls taken as recommended for now; Will can revisit, 2026-12-22
- `d-tabs-dark-phone`
