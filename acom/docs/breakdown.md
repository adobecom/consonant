# The homepage, broken down

Step 0 of `docs/future-notes/homepage-from-spectrum2-plan.md`. Every section of
the adobe.com homepage, as Milo builds it today, split into blocks, molecules
and atoms. Each atom is marked by where it will come from. Read 2026-11-30
from `context/milo/libs/c2/` (submodule at `e524fd090`, October 13) and the
live-page motion inventory in
`apps/authoring-poc/reports/polish/live-adobe-com/motion-inventory-1440.json`.

## Sections

| # | Section | Milo block today | Molecules | JS / CSS | S2A tokens (primitive) |
|---|---|---|---|---|---|
| 1 | Global navigation | `global-navigation`: a loader for the shared navigation, built outside Milo's repo | — | 9.4 KB / 0.2 KB, plus the shared navigation | 0 |
| 2 | Router marquee | `router-marquee` | slide (background video, overlay, content); tab card (`a.rm-card[role=tab]`) | 41.1 KB / 11.1 KB | 78 (48) |
| 3 | Category router | `rich-content` heading + `elastic-carousel` | elastic card (header, media, footer; the whole card is a link) | 9.3 KB / 12.6 KB | 34 (10) |
| 4 | Features | `rich-content` heading + `base-card` ×3 | media card (media, foreground); featured variant | 1.8 KB / 3.6 KB | 31 (0) |
| 5 | Social proof | `carousel-c2`, each slide a `rich-content` section | quote slide | 16.9 KB / 11.1 KB | 25 (15) |
| 6 | News | `news` | news headline; news item | 2.2 KB / 1.7 KB | 16 (7) |
| 7 | Products | **not confirmed.** The motion data points at `base-card`; `explore-card` and `hover-list` are the other candidates | product tile | — | — |
| 8 | Footer | `global-footer`: the shared footer, same family as the navigation | link column (accordion on mobile), featured products, legal row | 69.4 KB / 23.3 KB | 111 (35) |

`rich-content` (6.8 KB / 23.8 KB, 99 tokens, 35 primitive) heads sections 3, 4
and 5, so it is a shared block. The shared stylesheet `libs/c2/styles/styles.css`
adds 452 token references (117 primitive) and 126 raw color values.

## Atoms

| Atom | Where it's used | Spectrum 2 | Source for us |
|---|---|---|---|
| Typography: heading, body, eyebrow, label | every section (`decorateBlockText`) | ships (`typography.css`), **not contracted** | S2, contract next |
| Button, fill and outline (`a.con-button`) | marquee, rich-content, carousel | ships, **contracted**, Milo atom built | S2, done |
| Link with chevron (`a.standalone-link`) | features, news, rich-content, products | ships (`link.css`), **not contracted** | S2, contract next |
| Icon (chevron, arrows, play, pause) | marquee, carousel, link | ships, **contracted** | S2, done |
| Icon button: play/pause, previous/next | marquee, features, carousel | ships as action button, **not contracted** | S2, contract |
| Progress bar (the tab card's timer) | marquee | ships, **not contracted** | S2, contract |
| Divider | footer | ships, **contracted** | S2, done |
| Accordion (mobile footer menu) | footer | ships, **not contracted** | S2, if the footer is in scope |
| App icon | marquee, category, features, news, footer | **none** | ours; S2A has a contract to port |
| Adobe logo | navigation, footer | **none** | ours |
| Media: image or video, with a pause control | marquee, category, features, carousel | **none** | ours |
| Pagination dots | carousel | **none** | ours; S2A has the component, no contract |

Twelve atoms. Spectrum 2 already covers eight, and three of those are
contracted. We build four.

## Molecules (all ours)

Spectrum 2 has nothing at this level that fits, except `card` (contracted),
which might be the frame for the media card and news item. That's worth
testing before we build our own.

| Molecule | Made of | S2A today |
|---|---|---|
| Section heading (`rich-content`) | eyebrow, heading, body, button | no contract |
| Router tab card | app icon, label, chevron icon, progress bar | `router-nav-item`, no contract |
| Elastic card | app icon, heading, media, link text | `elastic-card`, no contract |
| Media card | media, app icon, eyebrow, heading, body, link | `media-card`, no contract |
| Quote slide | heading, body, eyebrow, button, background media | `quote-card`, no contract |
| News item | app icon, heading, body, link | `text-card`, **contracted** |
| Product tile | app icon, label (artwork on hover) | `product-card`, no contract |

## Motion

Most scroll motion isn't in the blocks. It lives in shared classes in
`styles.css`: `parallax-move-up`, `parallax-scale-down`, `parallax-stagger-*`,
`parallax-scale-down-grid`, with one easing, `cubic-bezier(0.42, 0, 0, 1)`.
These become motion tokens and recipes in the token layer, not per-block code.

Two findings:

- **Milo's category rail animates margins.** `elastic-carousel.css`'s
  `elasticCarouselSlideIn` animates `margin-left`, and `elasticItemsGapShrink`
  animates `margin-inline`. That's the same layout animation the measure kit
  failed in our port, so the original almost certainly fails too. This is read
  from the code, not measured on adobe.com.
- **The same block misspells its easing variable** as `--paralax-easing`. It
  defines it itself, so it still works, but it's a second copy of the shared
  curve.

## Scope suggestion

The navigation and footer are loaded from the shared navigation that every
adobe.com page uses, not built in Milo's repo. Rebuilding them is its own
project. Suggested: keep them as they are for the proof, and rebuild sections
2 to 7.

## Build order

1. **Tokens:** Spectrum 2 tokens, our bindings, and motion tokens (the one
   easing curve and the parallax recipes).
2. **Atoms to contract from Spectrum 2:** typography, link, action button,
   progress bar. Button, icon and divider are done.
3. **Our atoms:** app icon (port the S2A contract), media with pause control,
   pagination dots. Logo only if the footer is in scope.
4. **Molecules:** section heading first (three sections use it), then news item
   (already contracted in S2A), media card, elastic card, router tab card,
   quote slide, product tile.
5. **Blocks:** news and features first (small, few parts), then category
   router, social proof, products, and router marquee last (largest, video,
   autoplay).

## Open

- Which block renders Products on the live page.
- Whether the navigation and footer are in scope.
- Whether Spectrum 2's `card` can be the frame for the media card and news item.
