# News: notes

## What I chose
- **Lit, light DOM, `lit/html.js` only.** `render()` lays out the block from the author's own nodes,
  so the h2 and h3 keep their element, level and id, and the links keep Milo's aria-label. I import
  lit-html alone (not `lit`) because the block needs no reactive element, so the bundle stays small.
- **Contract names:** `acom-news-headline / -icon / -eyebrow / -items / -item / -title / -body / -link`.
  The row keeps Milo's `parallax-stagger-ltr` and n-up class, and the items are its direct children,
  so Milo's page styles drive the stagger as they do today.
- **Width:** the block is `min(--acom-news-max, 100vw - 2 × margin)` centered in the section, giving
  1480 / 1192 / 848 / 295 at 1920 / 1440 / 1024 / 375 (d-news-width). Items are a grid, 8 apart;
  padding 24, 16 below 1280 (d-news-pad-tablet), 0 on phones; phones: one column, 40 apart.
- **Type:** the shared `--acom-type-*` roles (eyebrow, heading-5, body-md, label). Color is
  `--acom-news-content` (gray-1000), with `--acom-news-subtle-opacity` on the eyebrow and body.
- **Link:** quiet, label type, an inline SVG chevron (aria-hidden), trimmed to its capitals with
  `text-box`, sitting at the item's foot so links line up. Focus ring: Spectrum's focus tokens.
- **Reduced motion:** items lose any animation and transform under `reduce`.
- If the link still carries "Read story | …" (no Milo loader), the block splits it itself.

## Differences
- **Phone eyebrow** stays eyebrow (16/20), not label as the 375 frame draws (d-news-phone-eyebrow).
- **Title size** follows the heading-5 token: 18 on phones and 20 at 1024 (as Milo), where the design
  draws 24. The contract says "20 in the md mode"; I followed the token.
- **Link names** are the authored ones, which name the wrong stories (d-news-link-names). Content fix.
- **`--acom-news-pad`** is used by the item contract but missing from `news-tokens.css`; I defined it
  in news.css (24 / 16 / 0). The contract should list it.
- **Literals:** `letter-spacing: 0` on the eyebrow and link (marked `hardcoded:`) to undo the page's
  heading tracking; the design's tracking is 0. The icon is 24 via `--acom-news-icon`.
- **Size:** src/news.js is 1092 B gzip, src/news.css 1017 B, inside 1312 / 1177. But lit-html itself
  adds roughly 3 KB gzip to the bundle, so the JS is over budget once the framework counts. Plain DOM
  would meet it; Lit was the brief's requirement. Where I think the contract is wrong: the budget
  says nothing about a framework's cost, and it should.
