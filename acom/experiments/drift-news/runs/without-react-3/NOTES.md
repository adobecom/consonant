# News block: notes

## What I chose
- **React 19, as the brief asks.** `init(el)` reads the authored rows into plain data (icon, eyebrow, items), clears the block and renders one `<News>` tree. It uses `flushSync`, so the block is fully laid out before `init` returns, the same as Milo's block.
- **Same markup Milo's page styles need for motion.** The cards sit in `.news-items.parallax-stagger-ltr.three-up > .news-item`. That's the hook Milo's page styles use for the stagger-on-scroll (desktop) and the parallax (phone). I add no motion of my own, so reduced motion is whatever Milo's page styles already do (both recorded runs show none).
- **Same headings and links as the live block.** The eyebrow stays `h2`, card titles stay `h3`, and authored `id`s are kept. Each link keeps the `href` and `aria-label` from the loader ("Read story about …"). If the loader hasn't run, the label falls back to the text after `|`. The chevron is an inline SVG with `aria-hidden`, so it adds nothing to the link's name.
- **Spectrum 2 tokens:**
  - Space: `--s2-spacing-*` (8 / 16 / 24 / 40).
  - Color: `--s2-gray-1000` for ink. The 64% "subtle" text is `--s2-gray-1000` mixed at `--s2-opacity-800` (0.64), which matches the design exactly.
  - Focus: `--s2-focus-indicator-*` and `--s2-focus-ring-gap`.
  - Underline and radius: `--s2-text-underline-thickness` and `--s2-corner-radius-75`.
- **Type comes from adobe.com's shared roles** (`--acom-type-heading-5 / body-md / label / eyebrow`). Spectrum 2 has no Adobe Clean Display Black heading role and no 24px size, and those shared roles are built on top of Spectrum 2.
- **Spectrum components:** Link fits the CTA, in its quiet, standalone form. I styled it with Spectrum 2 tokens: no underline at rest, underline on hover, and a Spectrum focus ring. `@react-spectrum/s2` isn't installed, and pulling it in would break "stays small". Card doesn't fit: these items have no media and no surface. Heading, Body and Detail are covered by the type roles.

## Where I differ
- **1920 width.** The design narrows the content to 1480px (220px sides). I keep Milo's section container (1600px, 160px sides). That container belongs to the section, not the block, and narrowing only News would misalign it with the sections around it. Columns come out about 40px wider than the design.
- **Link alignment.** The links sit at the bottom of equal-height cards, as Milo does. In the design at 1920, the first card's link sits higher because its body is shorter. I treat that as a design artifact.
- **Card gutters.** I use 16px between 768 and 1279 and 24px from 1280 up, following the design. Milo uses 24px at 1024.
- **Eyebrow.** It uses the label role (14/18) below 768 and the eyebrow role (16/20) above, following the design. Milo uses one style.
- **Chevron.** It's my own SVG drawn in `currentColor`, close to the design's 3×6 stroke. It isn't the Milo or Spectrum icon asset.
- **Icon URL.** I use the loader's `img` if there is one. Otherwise I use the absolute URL in the link text, so I don't need Milo's `getFederatedUrl`. Running from a different origin could resolve it differently.
- **Size.** The bundle includes React and ReactDOM, about 60KB gzipped. Milo's block is about 1KB of plain DOM code. That cost comes from the brief's choice of framework, not from the block.
