# Merch card rebuilt from S2 components

Written 2026-11-04. Figma: file `BbK14RqKK7Cz1NoXl8AVnj`, page Playground,
section "MerchCard: S2 rebuild" (`15738:44593`). The original card is
`15633:27663` and was not edited. The rebuild uses stock S2 components, text
styles and variables with no thin layer.

## What S2 covers

| Part | S2 used | Fit |
|---|---|---|
| Card container | plain frame | none; Card (Product) has a slot, tops out at 400 wide, not tried |
| Product lockup | icon + text | none |
| Plan name, description | text styles | text only |
| Pricing display | text styles | none |
| Select | Picker, Large | close; not in the web package |
| Helper text | Picker help text | partial; no panel, no inline link |
| Primary button | Button, Accent, Large | close |
| Secondary button | Button, Secondary Outline, Large | close |
| Trust badge | icon + text | none |
| Feature title | icon + text, in `List — updated` | none |
| Feature list | S2 List view item, in `List — updated` | poor; 40 tall with dividers hidden by override, ours is 22 and plain |

## Measured differences

| Property | S2A | S2 as rebuilt |
|---|---|---|
| Card height | 658 | 705 |
| Card padding | 28 | 24, S2 has no 28 |
| Plan name, price | Display Black 24/24 | Spectrum ExtraBold 22/26 |
| Body | Adobe Clean 14/18 | Spectrum 14/21 |
| Button height | 40 | 40 |
| Button text | 14/18 | 16/20 |
| Button side padding | 24 | 16 |
| Picker field | white, 1px #DADADA | #E9E9E9, no border |
| Helper text | 12/16 | 16/20 |
| Main text | #000000 | #292929 |
| Subtle text | black at 64% | #505050 |

Accent fill, both card surfaces and gaps of 2, 4, 8, 12, 16 and 24 are the same.
S2 publishes no radius variables to Figma, though its code has them.

## List — updated

`List — updated` (`15743:28125`) is a small wrapper around real S2 parts: S2
Divider, the S2 icon, a Title/S title, and a slot of S2 List view item instances.
Properties: `.items` slot, Show Divider, Icon, Title. It is 205 tall with the
divider, against the original's 157, because List view item is a 40-tall row. The
original's 32 indent and 8 gap are gone, since those rows set their own spacing.
S2 has no list title, so the title row is the wrapper's own.

The row dividers are hidden. S2 has no property for them; each is a bottom stroke
on the item's `List view contents` layer, so we clear that stroke as an instance
override. The items stay real S2 instances and row height stays 40. The override
is per item: an item added to the slot later shows its divider until it is cleared
too, and the card and comparison instances each carry their own copy.

## Contracts and code

Built 2026-11-04 from the owner's light and dark cards (`15806:28508`, `15806:28630`).
Contracts live in `packages/spectrum2/src`: `picker`, `list-view-item`, `list-updated`
and the block `s2-merch-card`, on the existing `button`, `divider` and `icon`. Milo
code is in `packages/spectrum2/out/<slug>/milo/`. No Adobe code loads. Run
`npm run eval:visual:s2-card` to compare it with Figma.

Contrast in the default state, both modes: all text passes AA, the tightest being
the accent button label at 4.81 light and 4.51 dark. The outline button's edge is
1.40 and 1.38, and the picker's field 1.21 and 1.14, against the 3:1 for control
boundaries; both are identified by their text as well. The S2A originals fail on 8
text lines: 2.91 to 2.94 light, 3.79 to 3.96 dark, plus the light lock icon at 2.94.

## Grid

S2 has no page grid, breakpoints or section spacing. S2A has 6 and 12 columns,
an 8 gutter and breakpoints at 768, 1280 and 1441 (`packages/grid`). They do not
overlap: the grid places blocks and atoms sit inside them. The open point is
touch size, which S2 sets by a desktop or mobile scale and S2A by breakpoint.

## Can a thin layer close the gap?

Tested on Adobe's real `<swc-button>` against the S2A Button sheet, four states
across six styles, with focus left out:

| Render | Cells within 8% | Mean difference |
|---|---:|---:|
| Our atom, the noise floor | 24 of 24 | 0.6% |
| Stock S2, Large | 13 of 24 | 15.3% |
| Stock S2, Medium | 11 of 24 | 16.6% |
| S2 element with its `--swc-button-*` hooks set | 24 of 24 | 0.1% |

The hooks also reached fill, text size and height on the variants and sizes
tried. Limits: values were read off our atom and set inline, so this proves the
hooks, not a finished layer; Adobe's hooks are not a published promise until
checked; and it covers Button only. Milo does not mount this element today.

## Method

Repeat per organism, following `docs/future-notes/decompose-wizard.md`: list the
parts, match each to an S2 component or mark none, rebuild stock, measure, then
decide one rule per difference and put it in the token map.

## On a real Milo page

Tested 2026-11-04 on Milo's real C2 boot (`foundation: c2`, its own scripts and
styles) at upstream `2a2ffb222`, in a separate clone, with adobe.com services
blocked. Both buttons were injected after boot into plain sections at 1440 and
375 wide. The composed card was not tested, because it has no Milo code yet.

- Milo's CSS changed nothing on either button: size, type, radius, colours,
  real hover and keyboard focus ring all held.
- Dark sections do not flip the generated atom, and primary outline's label
  disappears. Adding `.dark { color-scheme: dark; }` fixed it for every look
  tried. Side effects across Milo were not checked.
- Adobe's element flipped by itself through its own theme class.
- Milo's Typekit kit has `adobe-clean` and `adobe-clean-display`, not
  `adobe-clean-spectrum-vf`, so S2 text falls back to another font.
- Nothing changes at 375: the button stays 40 tall in both paths.
- Read from code, not run: 19 of 41 C2 blocks call Milo's `decorateButtons`,
  which removes the `strong` and adds `.con-button`. Our decorator looks for
  `strong > a`, so if Milo's runs first it would find nothing.
