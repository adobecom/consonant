# News (React) — notes

## What I built
- `src/news.jsx` reads the authored table (icon, eyebrow heading, one story per row), clears the block, and renders it with React 19 using `flushSync`. That way the markup is in place before Milo's loader shows the section, and nothing shifts.
- Part names follow the contract: `acom-news-headline`, `-icon`, `-eyebrow`, `-items`, `-item`, `-title`, `-body`, `-link`.
- Headings keep the author's element, level and id (h2 eyebrow, h3 titles). Links keep the href and the loader's aria-label. If the loader has not split "Read story | …" yet, the code splits it the same way. The icon is `alt=""`, and the chevron is an inline SVG marked `aria-hidden`, so the block loads only its icon.
- Motion: the items row keeps Milo's classes (`news-items parallax-stagger-ltr three-up`, plus `news-item` on each story), so Milo's page styles stagger ours exactly as they do Milo's. Under `prefers-reduced-motion: reduce`, nothing in the block animates or transforms.
- Focus: Spectrum's ring on `:focus-visible` (`--s2-focus-indicator-thickness/-color`, offset `--s2-focus-ring-gap`).
- Type: the `--acom-type-*` roles (eyebrow, heading-5, body-md, label). Color: `--acom-news-content` (`--s2-gray-1000`). Body and eyebrow use `--acom-news-subtle-opacity`, as the contract says. Spacing uses `--s2-spacing-*`.
- Width: the block sizes itself from the viewport (`min(100vw - 2*margin, 1480px)`) and centers itself inside Milo's section padding. That gives the design's container at every width: 1480 / 1192 / 848 / 295, checked against the preview picture widths.
- Link: the "Read story" text is trimmed to its capitals (`text-box: trim-both cap alphabetic`, on an inner span, because a flex container is not trimmed). The item heights match the design: 200 at 1440.

## Where I differ, and why
- **Width and margins vs Milo** (d-news-width): the design's container, not Milo's 1600 / 1200 / 853.
- **Item padding vs Milo** (d-news-pad-tablet): 16 below 1280, as the design. Milo pads 24 everywhere.
- **Phone eyebrow vs design** (d-news-phone-eyebrow, pending): the eyebrow role at every width, not the 375 frame's label.
- **Title size at 1024 and 375**: heading-5 comes from the shared role token. The contract says 20 in the md mode; the design draws 24 at 1024. I followed the token and did not pin a size.
- **Link names** (d-news-link-names, pending): I read the authored names, which name the wrong stories. That is a content fix.
- **Quiet link copied, not shared** (d-news-link-shared, pending).

## Where I think the contract is wrong or incomplete (followed anyway)
- **Size budget vs React.** The contract budgets 1312 B JS gzip. React 19 plus react-dom bundled is about 60 KB gzip, roughly 45 times the budget. The brief requires React, so this build cannot meet "stays small" or the contract's budget. My own code is well under 1 KB gzip. React only pays off if the page already ships it.
- **`--acom-news-pad` is missing.** The contract uses it but `news-tokens.css` does not define it. I defined it in the block: `--s2-spacing-400` (24), then `--s2-spacing-300` (16) below 1280, then 0 below 768.
- **Literal px tokens.** `--acom-news-margin` (124), `-margin-tablet` (88), `-max` (1480) and `-icon` (24) are literal px in the contract's token file. I kept them as given and marked them `hardcoded:`.
- **Opacity instead of color alpha.** The contract puts the 64% on `opacity` for the body and eyebrow. A color with alpha would avoid fading anything nested inside, but I followed the contract.
