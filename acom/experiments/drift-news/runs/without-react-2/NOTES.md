# News block (React) — notes

## What I chose
- `src/news.jsx` reads the authored table into plain data (header heading + icon, then per item:
  heading, body paragraphs, link-only paragraph), clears the block, and renders it with React 19.
  `flushSync` makes the DOM exist before `init` returns, as Milo's loader expects.
- Same markup and class names as Milo's block (`news-headline`, `headline`, `eyebrow`, `icon`,
  `news-items parallax-stagger-ltr three-up`, `news-item`, `foreground`, `news-item-*`), so Milo's
  page styles still drive the scroll motion. The preview confirms `enable-parallax-stagger` runs on
  each card. Reduced motion is left to those page styles; the block adds no motion of its own.
- Headings keep their authored level and id (h2 eyebrow, h3 titles). The link keeps the href,
  the "Read story" text and the aria-label Milo's loader set, so each link has a unique name. The
  chevron is an inline SVG with `aria-hidden`. Focus: S2 focus indicator (2px, blue-800) on
  `:focus-visible`.
- Type comes from adobe.com's shared type roles (`--acom-type-heading-5/body-md/eyebrow/label-*`),
  the same roles the design names. Spacing, focus and opacity come from `--s2-*` tokens.
- Colors: the section paints a static white surface, so text uses S2's static-black ramp:
  `--s2-transparent-static-black-1000` for titles/links, 64% for eyebrow/body.
- Link styled as S2 Link, quiet + static black (no underline at rest, underline on hover). No S2
  component package is installed, so this is S2's Link rendered by hand, not the component.
- Layout from the design: 3-column grid with an 8px gap, 24px inline padding per item (16px below
  1280), 24px header-to-list, 8px title-to-body, 24px above the link, link pinned to the bottom so
  all three line up. Under 768px: one column, 40px between header and items, eyebrow uses the label
  role (as the design does at 375), 16px block padding inline (as Milo).
- Body clamps to 3 lines (design and Milo both truncate).

## Where I differ, and why
- **Tokens missing on the page.** Several tokens listed in `available-tokens.txt` do not resolve on
  the preview page: `--s2-transparent-static-black-600..900`, `--s2-gray-600/700`,
  `--s2-neutral-subdued-content-color-default`, `--s2-corner-radius-small-default`,
  `--s2-corner-radius-100`, `--s2-spacing-50`, `--s2-text-underline-thickness`. I checked with
  computed styles. For the 64% black I use the real token first, then a fallback built from tokens:
  `rgb(from var(--s2-transparent-static-black-1000) r g b / var(--s2-opacity-800))`. Underline and
  focus offset fall back to `--s2-border-width-100` / `--s2-focus-indicator-thickness`. The link's
  focus ring has no corner radius, because no radius token resolved.
- **Section padding** (124px at 1440, 220px at 1920, 88px at 1024 in the design vs 120/160/85 on the
  page) belongs to Milo's section container, not the block. Left as the page sets it.
- **Grid alignment**: Milo's page styles set `align-items: start` on the parallax grid; I set it
  back to `stretch` so the links line up, as on the live block and the design.
- **Gap between cards**: design has 8px; Milo's live block has 0. I followed the design.
- **Chevron stroke 1.5px** is a literal (no S2 stroke-width token).
- **Icon URL**: Milo rewrites `/federal/...` through `getFederatedUrl`; I can't import Milo utils
  into the bundle, so I use an existing `img` src, or the authored link's full URL text, or its href.
- **Size**: React + react-dom go into the bundle, which is far heavier than Milo's ~2 KB script. That
  is the cost of the React requirement; the block code itself is ~4 KB.
