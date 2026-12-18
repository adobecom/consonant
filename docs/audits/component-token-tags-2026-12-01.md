# Component token tags: list for review

2026-12-01. Read from S2A / Foundations (main file, no branch). The tagging below was done the same day; see Decisions.

**Proposal:** put `COMPONENT TOKEN` at the start of the description of each variable below. The build would send tagged tokens to the component files and leave them out of the core files Milo consumes. `DESIGN ONLY` stays as it is and keeps its meaning: never shipped at all.

- 219 variables match. 192 of them ship today; the other 27 are already `DESIGN ONLY` or private, so the tag changes nothing for them.
- A tag changes only the description. No value, name or binding changes.
- Not tagged on purpose: `color/surface` (6). It shares a name with the Surface component but these are semantic tokens.

## By family

| Family | Variables | Ships today | Why it is on the list |
|---|---|---|---|
| `color/button` | 62 | 62 | name matches Button |
| `color/control-button` | 51 | 51 | name matches ControlButton |
| `color/icon-button` | 43 | 43 | name matches IconButton |
| `color/promo-cta` | 11 | 11 | name matches PromoCTA |
| `router-card` | 8 | 0 | listed by hand: RouterCard (not in this file) |
| `rich-media` | 8 | 0 | listed by hand: Media |
| `app-card` | 7 | 0 | listed by hand: AppCard (not in this file) |
| `color/divider` | 6 | 6 | name matches Divider |
| `product-lockup` | 4 | 0 | name matches ProductLockup |
| `side-by-side` | 4 | 4 | listed by hand: a layout pattern, no component |
| `color/merch-card` | 4 | 4 | name matches MerchCard |
| `play-pause` | 3 | 3 | listed by hand: PlayButton |
| `hover-list` | 2 | 2 | listed by hand: a layout pattern, no component |
| `segmented-control` | 2 | 2 | name matches SegmentedControl |
| `color/router-nav-item` | 2 | 2 | name matches RouterNavItem |
| `tab` | 1 | 1 | name matches _tab |
| `cards` | 1 | 1 | listed by hand: ImmersiveCard |

## Decisions (owner, 2026-12-01) and what was done

Tagged in S2A / Foundations on 2026-12-01 through the Figma console: 190 variables now have a description that starts `COMPONENT TOKEN.` Only descriptions changed. The library was not published. To undo, strip that prefix (and the dated note on the two flagged ones).

1. `side-by-side` and `hover-list`: layout patterns, but not core. Tagged, so they leave Milo's files.
2. `cards/immersive/padding`: origin unknown (first shipped in 0.0.22). Tagged, with a dated note in its description.
3. `side-by-side/padding/padding-reflow (32, 24, 16)`: tagged, with a dated note. Never released. Rename or remove before the next release.
4. `play-pause`: name stays. Tagged as a component token.
5. `DESIGN ONLY` and `COMPONENT TOKEN` stay separate. The 27 design-only component variables were not tagged; design-only also covers things like the Boolean toggles used in designs.

The console counted 217 and REST 219: the two extra are deleted variables something still references (`button/background/primary/solid/on-dark`, `button/background/primary/outlined/on-dark/default`).

Not found: motion tokens. There are none in S2A / Foundations and none in the published package.

## Every variable

### `color/button` (62)

- `s2a/color/button/background/accent/active`
- `s2a/color/button/background/accent/default`
- `s2a/color/button/background/accent/hover`
- `s2a/color/button/background/accent/solid/on-light/active`
- `s2a/color/button/background/accent/solid/on-light/default`
- `s2a/color/button/background/accent/solid/on-light/hover`
- `s2a/color/button/background/knockout/active`
- `s2a/color/button/background/knockout/default`
- `s2a/color/button/background/knockout/hover`
- `s2a/color/button/background/outline-inverse/active`
- `s2a/color/button/background/outline-inverse/default`
- `s2a/color/button/background/outline-inverse/hover`
- `s2a/color/button/background/outlined/active`
- `s2a/color/button/background/outlined/default`
- `s2a/color/button/background/outlined/hover`
- `s2a/color/button/background/primary/outlined/on-dark/active`
- `s2a/color/button/background/primary/outlined/on-dark/default`
- `s2a/color/button/background/primary/outlined/on-dark/hover`
- `s2a/color/button/background/primary/outlined/on-light/active`
- `s2a/color/button/background/primary/outlined/on-light/default`
- `s2a/color/button/background/primary/outlined/on-light/hover`
- `s2a/color/button/background/primary/solid/on-dark`
- `s2a/color/button/background/primary/solid/on-dark/active`
- `s2a/color/button/background/primary/solid/on-dark/default`
- `s2a/color/button/background/primary/solid/on-dark/hover`
- `s2a/color/button/background/primary/solid/on-light/active`
- `s2a/color/button/background/primary/solid/on-light/default`
- `s2a/color/button/background/primary/solid/on-light/hover`
- `s2a/color/button/background/primary/transparent/on-dark/active`
- `s2a/color/button/background/primary/transparent/on-dark/default`
- `s2a/color/button/background/primary/transparent/on-dark/hover`
- `s2a/color/button/background/primary/transparent/on-light/active`
- `s2a/color/button/background/primary/transparent/on-light/default`
- `s2a/color/button/background/primary/transparent/on-light/hover`
- `s2a/color/button/background/solid/active`
- `s2a/color/button/background/solid/default`
- `s2a/color/button/background/solid/hover`
- `s2a/color/button/background/transparent/active`
- `s2a/color/button/background/transparent/default`
- `s2a/color/button/background/transparent/hover`
- `s2a/color/button/border/knockout/default`
- `s2a/color/button/border/outline-inverse/default`
- `s2a/color/button/border/outlined/default`
- `s2a/color/button/border/primary/outlined/on-dark/default`
- `s2a/color/button/border/primary/outlined/on-light/default`
- `s2a/color/button/border/primary/solid/on-dark/default`
- `s2a/color/button/border/primary/solid/on-dark/hover`
- `s2a/color/button/border/primary/solid/on-light/default`
- `s2a/color/button/border/solid/default`
- `s2a/color/button/content/accent/default`
- `s2a/color/button/content/knockout`
- `s2a/color/button/content/outline-inverse`
- `s2a/color/button/content/outlined/active`
- `s2a/color/button/content/outlined/default`
- `s2a/color/button/content/primary/outlined/default`
- `s2a/color/button/content/primary/outlined/knockout`
- `s2a/color/button/content/primary/solid/default`
- `s2a/color/button/content/primary/solid/inverse`
- `s2a/color/button/content/primary/transparent/default`
- `s2a/color/button/content/primary/transparent/knockout`
- `s2a/color/button/content/solid/default`
- `s2a/color/button/content/transparent/default`

### `color/control-button` (51)

- `s2a/color/control-button/background/media/active`
- `s2a/color/control-button/background/media/default`
- `s2a/color/control-button/background/media/disabled`
- `s2a/color/control-button/background/media/focus`
- `s2a/color/control-button/background/media/hover`
- `s2a/color/control-button/background/on-image/active`
- `s2a/color/control-button/background/on-image/default`
- `s2a/color/control-button/background/on-image/disabled`
- `s2a/color/control-button/background/on-image/focus`
- `s2a/color/control-button/background/on-image/hover`
- `s2a/color/control-button/background/on-solid/active`
- `s2a/color/control-button/background/on-solid/default`
- `s2a/color/control-button/background/on-solid/disabled`
- `s2a/color/control-button/background/on-solid/focus`
- `s2a/color/control-button/background/on-solid/hover`
- `s2a/color/control-button/background/on-video/active`
- `s2a/color/control-button/background/on-video/default`
- `s2a/color/control-button/background/on-video/disabled`
- `s2a/color/control-button/background/on-video/focus`
- `s2a/color/control-button/background/on-video/hover`
- `s2a/color/control-button/background/solid/active`
- `s2a/color/control-button/background/solid/default`
- `s2a/color/control-button/background/solid/disabled`
- `s2a/color/control-button/background/solid/focus`
- `s2a/color/control-button/background/solid/hover`
- `s2a/color/control-button/background/transparent/active`
- `s2a/color/control-button/background/transparent/default`
- `s2a/color/control-button/background/transparent/disabled`
- `s2a/color/control-button/background/transparent/focus`
- `s2a/color/control-button/background/transparent/hover`
- `s2a/color/control-button/border/media`
- `s2a/color/control-button/border/on-image/default`
- `s2a/color/control-button/border/on-image/disabled`
- `s2a/color/control-button/border/on-solid/active`
- `s2a/color/control-button/border/on-solid/default`
- `s2a/color/control-button/border/on-solid/disabled`
- `s2a/color/control-button/border/on-solid/focus`
- `s2a/color/control-button/border/on-solid/hover`
- `s2a/color/control-button/border/on-video`
- `s2a/color/control-button/border/solid/active`
- `s2a/color/control-button/border/solid/default`
- `s2a/color/control-button/border/solid/disabled`
- `s2a/color/control-button/border/solid/focus`
- `s2a/color/control-button/border/solid/hover`
- `s2a/color/control-button/border/transparent`
- `s2a/color/control-button/border/transparent/disabled`
- `s2a/color/control-button/icon/on-image/active`
- `s2a/color/control-button/icon/on-image/disabled`
- `s2a/color/control-button/icon/on-solid/active`
- `s2a/color/control-button/icon/on-solid/disabled`
- `s2a/color/control-button/icon/on-video/disabled`

### `color/icon-button` (43)

- `s2a/color/icon-button/background/accent/solid/on-light/active`
- `s2a/color/icon-button/background/accent/solid/on-light/default`
- `s2a/color/icon-button/background/accent/solid/on-light/hover`
- `s2a/color/icon-button/background/knockout/active`
- `s2a/color/icon-button/background/knockout/default`
- `s2a/color/icon-button/background/knockout/hover`
- `s2a/color/icon-button/background/primary/outlined/on-dark/active`
- `s2a/color/icon-button/background/primary/outlined/on-dark/default`
- `s2a/color/icon-button/background/primary/outlined/on-dark/hover`
- `s2a/color/icon-button/background/primary/outlined/on-light/active`
- `s2a/color/icon-button/background/primary/outlined/on-light/default`
- `s2a/color/icon-button/background/primary/outlined/on-light/hover`
- `s2a/color/icon-button/background/primary/solid/on-dark/active`
- `s2a/color/icon-button/background/primary/solid/on-dark/default`
- `s2a/color/icon-button/background/primary/solid/on-dark/hover`
- `s2a/color/icon-button/background/primary/solid/on-light/active`
- `s2a/color/icon-button/background/primary/solid/on-light/default`
- `s2a/color/icon-button/background/primary/solid/on-light/hover`
- `s2a/color/icon-button/background/primary/transparent/on-dark/active`
- `s2a/color/icon-button/background/primary/transparent/on-dark/default`
- `s2a/color/icon-button/background/primary/transparent/on-dark/hover`
- `s2a/color/icon-button/background/primary/transparent/on-light/active`
- `s2a/color/icon-button/background/primary/transparent/on-light/default`
- `s2a/color/icon-button/background/primary/transparent/on-light/hover`
- `s2a/color/icon-button/background/solid/active`
- `s2a/color/icon-button/background/solid/default`
- `s2a/color/icon-button/background/solid/hover`
- `s2a/color/icon-button/background/transparent/active`
- `s2a/color/icon-button/background/transparent/default`
- `s2a/color/icon-button/background/transparent/hover`
- `s2a/color/icon-button/border/primary/outlined/default`
- `s2a/color/icon-button/border/primary/outlined/on-dark/default`
- `s2a/color/icon-button/border/primary/solid/on-dark/default`
- `s2a/color/icon-button/border/primary/solid/on-light/default`
- `s2a/color/icon-button/content/knockout`
- `s2a/color/icon-button/content/primary/outlined/default`
- `s2a/color/icon-button/content/primary/outlined/knockout`
- `s2a/color/icon-button/content/primary/solid/default`
- `s2a/color/icon-button/content/primary/solid/inverse`
- `s2a/color/icon-button/content/primary/transparent/default`
- `s2a/color/icon-button/content/primary/transparent/knockout`
- `s2a/color/icon-button/content/solid`
- `s2a/color/icon-button/content/transparent`

### `color/promo-cta` (11)

- `s2a/color/promo-cta/background`
- `s2a/color/promo-cta/button/background/active`
- `s2a/color/promo-cta/button/background/default`
- `s2a/color/promo-cta/button/background/hover`
- `s2a/color/promo-cta/button/background/neutral/on-image/on-dark/active`
- `s2a/color/promo-cta/button/border/active`
- `s2a/color/promo-cta/button/border/default`
- `s2a/color/promo-cta/button/border/hover`
- `s2a/color/promo-cta/button/icon`
- `s2a/color/promo-cta/button/icon/active`
- `s2a/color/promo-cta/label`

### `router-card` (8)

- `s2a/router-card/gap` (DESIGN ONLY, not shipped)
- `s2a/router-card/height/max` (DESIGN ONLY, not shipped)
- `s2a/router-card/media/height` (DESIGN ONLY, not shipped)
- `s2a/router-card/padding` (DESIGN ONLY, not shipped)
- `s2a/router-card/width/expanded` (DESIGN ONLY, not shipped)
- `s2a/router-card/width/max` (DESIGN ONLY, not shipped)
- `s2a/router-card/width/min` (DESIGN ONLY, not shipped)
- `s2a/router-card/width/resting` (DESIGN ONLY, not shipped)

### `rich-media` (8)

- `s2a/rich-media/content/_body-max-width` (DESIGN ONLY, not shipped)
- `s2a/rich-media/content/_max-width` (DESIGN ONLY, not shipped)
- `s2a/rich-media/content/measure/none` (DESIGN ONLY, not shipped)
- `s2a/rich-media/content/measure/wide` (DESIGN ONLY, not shipped)
- `s2a/rich-media/content/narrow/body/narrow` (DESIGN ONLY, not shipped)
- `s2a/rich-media/content/narrow/body/narrow-xs` (DESIGN ONLY, not shipped)
- `s2a/rich-media/content/narrow/heading/narrow` (DESIGN ONLY, not shipped)
- `s2a/rich-media/content/narrow/heading/narrow-xs` (DESIGN ONLY, not shipped)

### `app-card` (7)

- `s2a/app-card/border-radius` (DESIGN ONLY, not shipped)
- `s2a/app-card/gap` (DESIGN ONLY, not shipped)
- `s2a/app-card/max-height` (DESIGN ONLY, not shipped)
- `s2a/app-card/min-height` (DESIGN ONLY, not shipped)
- `s2a/app-card/padding` (DESIGN ONLY, not shipped)
- `s2a/app-card/padding-horizontal` (DESIGN ONLY, not shipped)
- `s2a/app-card/padding-vertical` (DESIGN ONLY, not shipped)

### `color/divider` (6)

- `s2a/color/divider/default`
- `s2a/color/divider/inverse`
- `s2a/color/divider/knockout`
- `s2a/color/divider/strong`
- `s2a/color/divider/subtle`
- `s2a/color/divider/subtle-inverse`

### `product-lockup` (4)

- `s2a/product-lockup/gap-block` (DESIGN ONLY, not shipped)
- `s2a/product-lockup/gap-block-start` (DESIGN ONLY, not shipped)
- `s2a/product-lockup/gap-inline` (DESIGN ONLY, not shipped)
- `s2a/product-lockup/gap-inline-start` (DESIGN ONLY, not shipped)

### `side-by-side` (4)

- `s2a/side-by-side/max-width-overlay`
- `s2a/side-by-side/padding-overlay`
- `s2a/side-by-side/padding-underlay`
- `s2a/side-by-side/padding/padding-reflow (32, 24, 16)`

### `color/merch-card` (4)

- `s2a/color/merch-card/highlight/features/background`
- `s2a/color/merch-card/highlight/features/content`
- `s2a/color/merch-card/highlight/features/content-subtle`
- `s2a/color/merch-card/pro/surface`

### `play-pause` (3)

- `s2a/play-pause/button size`
- `s2a/play-pause/focus ring`
- `s2a/play-pause/icon size`

### `hover-list` (2)

- `s2a/hover-list/number-container-width`
- `s2a/hover-list/padding-vertical`

### `segmented-control` (2)

- `s2a/segmented-control/segment-padding-x`
- `s2a/segmented-control/track-radius`

### `color/router-nav-item` (2)

- `s2a/color/router-nav-item/background/active`
- `s2a/color/router-nav-item/content/active`

### `tab` (1)

- `s2a/tab/side-padding`

### `cards` (1)

- `s2a/cards/immersive/padding`

