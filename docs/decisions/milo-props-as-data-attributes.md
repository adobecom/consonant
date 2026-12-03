# Milo props are data attributes, named for the contract's props

Decided 2026-12-02 by the owner. Applies to acom (Spectrum 2 rendered for Milo). S2A keeps
classes: it is in maintenance and its output must not move.

## What

Every prop a contract declares reaches the element as one data attribute with the prop's name:

| Contract prop | React | Spectrum 2 element | Milo (acom) |
|---|---|---|---|
| size = l | `size="l"` | `<swc-button size="l">` | `data-size="l"` |
| staticColor = white | `staticColor="white"` | `static-color="white"` | `data-static-color="white"` |
| treatment = cta | `treatment="cta"` | (adobe.com only) | `data-treatment="cta"` |
| orientation, responsive | `orientation={{ base: 'horizontal', xl: 'vertical' }}` | — | `data-orientation-xl="vertical"` |
| state = active (a tab) | `selected` | `selected` | `aria-selected="true"` |

States that have an ARIA or native attribute use it, and CSS keys on that same attribute, so what
assistive tech reads and what the page paints can't disagree.

Authors still type options as words in the document, as Milo blocks always have. The decorator
translates each word into its prop once, before the block shows (for example `vertical-xl` →
`data-orientation-xl="vertical"`). That translation is the one place Milo's spelling drift gets
normalized.

## Why

Milo has no shared prop vocabulary. Each block turns the author's words into classes and picks its
own words. Measured in `context/milo` (2026-12-02):

- Button size is `button-l`, `button-xl` in some blocks and `l-button`, `xl-button` in others.
- Size elsewhere is words (`large` 158 uses, `small` 72, `medium` 21) beside letters
  (`s-spacing`, `xl-spacing`).
- Type size is `heading-xl`, `body-m` and also `m-heading`.
- Theme is a bare global `.dark` (300 uses).

With bare classes, a prop's name disappears: on `.l` you can't tell which prop it sets, nothing
checks it, and it can collide with a global class. Our own generated atoms had the same problem
(`class="s2a-button primary l white acom-cta"`). With data attributes the markup says what each
value means, the names match the contract, Figma and React, and Spectrum's own elements already
style this way.

## Performance

Measured with `acom/scripts/measure-prop-attributes.mjs` (Chromium, the same rules spelled both
ways, plus 3,000 unrelated rules, about the size of Milo's CSS):

| Atoms on the page | Change one prop on every atom | Restyle the whole page |
|---|---|---|
| 300 (a heavy real page) | class 0.30 ms, attribute 0.30 ms | class 0.7 ms, attribute 0.8 ms |
| 5,000 (stress) | class 4.8 ms, attribute 4.2 ms | class 11.3 ms, attribute 13.3 ms |

- No difference anyone could see at a real page's size.
- Same specificity: `.l` and `[data-size="l"]` weigh the same, so override order doesn't change.
- The shipped router marquee bundle, before → after: CSS 5,405 → 5,442 B gzip (+37 B, the longer
  selectors). JS 9,336 → 9,685 B gzip; almost all of that is longer doc comments, which the bundle
  keeps. Both stay under the block's budget (Milo's own: 12,163 / 2,385 B for the block alone).
- The real cost is setting attributes after the page paints (layout shift). The same is true of
  classes. Decorators set them once, before the block shows.
- Not yet measured in Firefox and WebKit (not installed for this Playwright version).

## Checked

Same rules ship, spelled as attributes (rule-for-rule diff of the bundle). `check:milo-trim`: no
difference across 7,774 element snapshots (rest, slide change, hover, press, focus; 2 widths; light
and dark). `check:blocks` 10/10 floor items, `check:motion` 16/16, atom overrides match Milo in
light and dark, all 9 adobe.com stories hold in Storybook, acom tests 47/47, contracts 5/5.
S2A's generated output is unchanged.

## Where

- Renderer: `packages/spec-dictionary/lib/renderers/milo.mjs` (`propsAsData`, the `s2` system only).
- Overrides: `acom/scripts/build-atoms.mjs` (`[data-treatment="…"]`).
- Own atom: `acom/scripts/own-atom.mjs` and the product lockup defs (`orientations[].attr`).
- Router card: `state` = `aria-selected` (`contracts/acom/router-card/router-card.defs.json`).
- Block bundle: `code.atoms` in the router marquee defs lists attribute selectors.
- Still classes, on purpose: the marquee's own slide state (`.is-active` on slides, block-internal,
  not a contract prop).
