# News block: notes

## What I chose
- **React 19, rendered once.** `init` reads the authored rows (header icon and heading; per story:
  headline, body, link-only paragraph), clears the block and renders with `createRoot` inside
  `flushSync`, so the markup is in place when Milo's `await init()` returns.
- **Same structure and class hooks as Milo** for the parts the page styles act on:
  `news-items parallax-stagger-ltr three-up` and `news-item`. Milo's page styles run the scroll
  motion (`enable-parallax-stagger`, ViewTimeline) and its reduced-motion opt-out from those
  classes, so the motion comes with them and I added no motion code.
- **Accessibility kept:** the h2 and h3 levels and ids from authoring; the link keeps its
  `href` and the `aria-label` Milo's loader set ("Read story about …"), so link names are the
  same; the header icon is decorative (`alt=""`) because the h2 names the section; the chevron is
  `aria-hidden`. The S2 focus ring (`--s2-focus-indicator-*`) shows on `:focus-visible`.
- **Spectrum 2:** every color and space is an `--s2-*` token; type uses adobe.com's shared
  roles (`--acom-type-heading-5 / body-md / eyebrow / label`), which are responsive and match
  the design's styles by name. The link follows S2 **Link, secondary + quiet** (no underline at rest,
  underline on hover). No S2 Card: the design has no card surface, so Card's anatomy would add
  nothing. S2's Heading/Body/Detail map onto the type roles above. No S2 component package is
  on the page, so these are applied as tokens/styles, not imported.

## Tokens that did not resolve on the page
The S2 sheet on the page is missing many tokens that `s2-tokens.css` and `available-tokens.txt`
list. I checked each in the browser (computed values) and used only ones that resolve:
- Missing: `--s2-gray-600/700`, `--s2-heading-color`, `--s2-body-color`, `--s2-detail-color`,
  `--s2-neutral-content-color-default`, `--s2-neutral-subdued-content-color-default`,
  `--s2-transparent-static-black-800`, `--s2-focus-ring-gap`, `--s2-corner-radius-75`,
  `--s2-spacing-25/50/85`.
- So: subtle text uses `--s2-transparent-neutral-800` (rgba 0,0,0,.64, the design's value, and it
  flips in dark); heading and link use `--s2-gray-1000` (black, as designed) rather than
  `--s2-heading-color`; focus offset uses `--s2-spacing-75` (4px) rather than the 2px ring gap.

## Where I differ
- **From the design:**
  - Side margins come from Milo's section container (120 / 160 / 85 at 1440 / 1920 / 1024), not the design's
    124 / 220 / 88. That belongs to the page, not the block.
  - Heading size follows the `heading-5` role (18 at 375, 20 at 1024, 24 at 1440+), as Milo does. The
    design names heading-5 24/24 at every width, but its 375 and 1024 text boxes (40px for two lines)
    measure as the smaller size.
  - The icon is the authored SVG (red Experience Cloud mark); the design shows a different instance.
  - The chevron is an inline SVG sized with tokens. S2's UI chevron icon is not on the page.
- **From Milo's block:**
  - At 768–1279 column padding is 16 (design) rather than Milo's 24.
  - At phone width the eyebrow uses the label role (14/18) as designed; Milo keeps it at 16/20.
  - Grid columns are set in the block's CSS, not left to page `three-up` rules.
  - The eyebrow's letter-spacing is reset to `normal` because the page's h2 rule tightened it.
- **Size:** React and react-dom add about 60 KB gzipped for a static three-link block. Milo's own block
  is about 1 KB of JS. That is the cost of the React requirement. Plain DOM would be the small choice.
