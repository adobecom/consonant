# News, in React: notes

## What I chose

- `src/news.jsx` reads the authored rows (the eyebrow heading, the icon, and each story's heading, paragraph and link), empties the block, and renders it once with React 19 (`createRoot` + `flushSync`, so the block is painted when `init` returns).
- The parts and class names follow the contract: `acom-news-headline`, `-icon`, `-eyebrow`, `-items`, `-item`, `-title`, `-body`, `-link`. The items row keeps Milo's `news-items parallax-stagger-ltr three-up` classes (`two-up` to `six-up` by count), so Milo's page styles drive the scroll stagger as they do today. The items are direct children of that row.
- Headings keep the author's element, level and id (h2 eyebrow, h3 titles). Links keep their href and the aria-label Milo's loader set. If no aria-label is set, the text after the bar becomes the name.
- The icon is the author's SVG: `alt=""`, 24 px, lazy-loaded. The chevron is inline SVG with `aria-hidden`, so the block loads nothing but its icon.
- Every color, space and type value is an S2 token (`--s2-*`), a shared type role (`--acom-type-*`), or a News token (`--acom-news-*`, copied into the CSS from `news-tokens.css`). I added `--acom-news-pad` (24, then 16 below 1280, then 0 on phones) and `--acom-news-gap` (8), which the contract names but does not define. The only raw values are the contract's own px tokens and the chevron's em size.
- Width: `min(--acom-news-max, 100vw - 2 × margin)`, centered. This gives the design's 1480 / 1192 / 848 / 295 inside Milo's container section. The preview measured exactly those widths.
- Focus: Spectrum's ring (`--s2-focus-indicator-thickness` / `-color` / `--s2-focus-ring-gap`) on `:focus-visible`.
- Reduced motion: under `reduce`, any animation or transform on the row and items is removed. (Milo's styles already only run under no-preference.)
- Body: three lines, then cut, as Milo (`line-clamp: 3`).
- Spectrum components: none, as the contract says. Its no-s2-match covers the item (Card needs a surface and media), and the quiet link is the contract's own part. I followed the S2 type roles and tokens instead.

## Where it differs

- **From Milo:** the design's container (1480 / 1192 / 848), not Milo's (1600 / 1200 / 853) (`d-news-width`). Items pad 16 below 1280, where Milo pads 24 (`d-news-pad-tablet`).
- **From the design:** the phone eyebrow stays in the eyebrow role (16/20), not label (14/18) (`d-news-phone-eyebrow`, recommend no-go, pending).
- **Content:** the link names describe the wrong stories. I pass them through as authored, as Milo does (`d-news-link-names`, a fix for authors).

## Where I think the contract is wrong (followed anyway)

- **Size budget versus React.** The brief asks for React. The contract's budget is 1312 B JS gzip (885 B for Milo's file alone). My own code is 982 B gzip and the CSS is 1119 B, so both are under budget. But the bundle that ships, with React and react-dom, is about 61 KB gzip (196 KB raw). That is roughly 47 times the budget, for a block that renders static text once. React gives nothing here that the DOM does not. Unless React is already on the page and shared, the contract's "stays small" and the brief's "use React" cannot both hold.
- The contract says the link's gap is `{swc.spacing.100}`. I used `--s2-spacing-100` (the same 8 px), since only `--s2-*` names are on the page.
- The design's 1024 frame reports the title as 24/24 while its picture shows about 20. I used the `heading-5` role as the shared layer sets it per width.
