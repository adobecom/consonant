# Tokens: Spectrum 2 against S2A, every category

Companion to `s2-vs-s2a-typography.md`. Same method: read from the vendored
packages (`@adobe/spectrum-design-data` tokens and `@adobe/spectrum-wc/dist/tokens.css`
under `packages/spectrum2/node_modules/@adobe/`) and from `packages/tokens/json/`.
Spectrum values are desktop scale, light scheme unless both are given.
Date: 2 November 2026.

## 0. Coverage at a glance

| category | Spectrum 2 | S2A | where they meet |
|---|---|---|---|
| Typography | 108 tokens, 5 roles | 15 styles × 4 breakpoints | sizes alias; line-height, weight, tracking stay ours (see the typography doc) |
| Spacing | 15 steps, 1–96 px, plus ~400 component paddings and gaps | 18 primitives 0–240, 10 semantic, 5 layout, section rhythm per breakpoint | semantic xs–4xl alias 1:1; layout 124–240 and section rhythm are ours |
| Corner radius | 11 steps 0–16 px + 50%; semantic small/medium/large/extra-large | 11 primitives 0–32 + 999; 9 semantic | 0 · 4 · 6 · 8 · 16 shared; 2 · 12 · 22 · 24 · 32 ours; "full" means 50% there, 999 px here |
| Border width | 1 · 2 · 4 | 0 · 1 · 2 · 4 | exact |
| Shadow | 3 three-layer stacks (emphasized, elevated, dragged), alphas change in dark | 4 single-layer levels, same in dark | level-1 and level-2 equal Spectrum's legacy 100/200 exactly |
| Opacity | 18 steps, disabled 0.3, overlay 0.4 light / 0.6 dark | 8 steps, disabled 0.48, scrim 0.32 / 0.64 | all 8 of ours exist there; disabled and scrim differ |
| Colour palette | 20 hue families, 1,115 tokens, light-dark() in one token | 6 families + 5 brand + 26 transparents, 124 tokens | same palette: gray and blue are identical hex for hex; ours is a subset |
| Colour semantics | background base/layer-1/layer-2/pasteboard, neutral content gray-800, disabled, accent blue, 4 status roles, focus blue-800 | background/surface/page/section/content/border/divider/focus, 141 button tokens | surfaces and disabled align; text (black vs gray-800), accent (none vs blue), status (error only) differ |
| Motion | 14 durations (0–3000 ms), 4 easings | none | adopt theirs |
| Sizing | component heights 20–64, icon sizes 8–32, 124 per-icon sizes | none (button height lives in CSS) | adopt theirs for atoms |
| Breakpoints, grid, container | none | sm / md / lg / xl, 12 or 6 columns, margins, container max, section rhythm | entirely ours |
| Theming axes | light / dark / wireframe · contrast regular / high · scale desktop / mobile | Light / Dark · xl / lg / md / sm · container default / fixed / fluid | dark flips the grey ramp there and re-aliases semantics here; no contrast or wireframe here |

## 1. Spacing

Spectrum `spacing-25 … 1000`: 1 · 2 · 4 · 6 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 px.
Everything else in Spectrum's layout file is component-local: `container-padding` 6–40,
`container-gap` 6–32, `group-gap` 2–24, `list-*`, `text-gap` 1–2, `window-to-edge` 40.
Nothing describes a page.

S2A primitives: 0 · 2 · 4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 124 · 128 · 160 · 240.
Semantic `spacing/{none,3xs,2xs,xs,sm,md,lg,xl,2xl,3xl,4xl}` = 0 · 2 · 4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64.
Layout `layout/{sm,md,lg,xl,2xl}` = 80 · 96 · 128 · 160 · 240. `section-spacing/5xs…5xl` and
`viewport-vertical-padding` pick from those per breakpoint.

| S2A | Spectrum | note |
|---|---|---|
| spacing 3xs 2 → 4xl 64 | spacing-50 → 800 | every value exists; alias 1:1 |
| layout sm 80, md 96 | spacing-900, 1000 | exist |
| layout lg 128, xl 160, 2xl 240; primitive 124 | — | nothing above 96 there |
| — | 1, 6, 20 | we have 20 as a primitive only |
| section-spacing, viewport-vertical-padding | — | page rhythm is ours |

## 2. Corner radius

Spectrum `corner-radius-{0,75,100,200,300,400,500,600,700,800,1000}` = 0 · 3 · 4 · 5 · 6 · 7 · 8 · 9 · 10 · 16 · 50%.
Semantic: small 4 · medium 8 · large 10 · extra-large 16 · full 50%; size-dependent variants 3–10.

S2A primitives 0 · 2 · 4 · 6 · 8 · 12 · 16 · 22 · 24 · 32 · 999. Semantic `none 0 · 3xs 2 · 2xs 4 · xs 8 · sm 12 · md 16 · lg 22 · xl 32 · round 999`.
Also button corner 20, focus radius 22, segmented-control track 16 / 24.

| S2A | Spectrum | |
|---|---|---|
| none 0, 2xs 4, xs 8, md 16 | 0, small 4, medium 8, extra-large 16 | exact |
| primitive 6 | 300 | exact |
| 3xs 2, sm 12, lg 22, xl 32, button 20, 24 | — | no step; Spectrum tops out at 16 before "full" |
| round 999 | full 50% | not the same thing: 50% draws an ellipse on anything not square |

## 3. Border width

Spectrum 1 · 2 · 4 (`border-width-100/200/400`); divider thickness 1 · 2 · 4; focus indicator 2 with a 2 px gap.
S2A 0 · 1 · 2 · 4; semantic sm 1 · md 2 · lg 4. Exact.

## 4. Shadow

Spectrum S2 shadows are three layers each: ambient + transition + key.

- emphasized: 0 2 8 + 0 1 4 + 0 0 1, ambient alpha 0.08 light / 0.24 dark
- elevated: 0 4 12 + 0 2 6 + 0 0 2
- dragged: 0 12 16 + 0 6 8 + 0 0 6

Legacy single-layer `drop-shadow-{100,200,300}`: 0 1 6 · 0 2 8 · 0 6 16 with colour 0.12 / 0.16 / 0.20 (dark 0.36 / 0.48 / 0.60).

S2A `shadow/level-1…4`: 0 1 6 black-12 · 0 2 8 black-16 · 0 4 12 black-16 · 0 6 16 black-16. Same in dark.

| S2A | Spectrum | |
|---|---|---|
| level-1 | drop-shadow-100 | exact |
| level-2 | drop-shadow-200 | exact |
| level-3 | elevated's ambient layer | geometry only |
| level-4 | drop-shadow-300 | geometry; alpha 0.16 vs 0.20 |

Spectrum's shadows get darker in dark mode (up to 0.6); ours do not change.

## 5. Opacity

Spectrum: 0 · .02 · .03 · .04 · .06 · .08 · .12 · .16 · .20 · .24 · .32 · .40 · .48 · .56 · .64 · .80 · .96 · 1; disabled 0.3;
overlay 0.4 light / 0.6 dark; background hover/down 0.1.
S2A: 0 · 8 · 16 · 24 · 32 · 48 · 64 · 100 (%); disabled 48; scrim-subtle 32, scrim-strong 64.
Every S2A step exists in Spectrum. Disabled (0.48 vs 0.3) and scrim (0.32 / 0.64 vs 0.4 / 0.6) differ, and Spectrum's overlay flips with the colour scheme.

## 6. Colour

**Palette.** Same palette. Spectrum `gray-25…1000` light = 255 · 248 · 243 · 233 · 225 · 218 · 198 · 143 · 113 · 80 · 41 · 19 · 0,
which is S2A `gray/25…1000` hex for hex. Spectrum blue-900 rgb(59,99,251) = S2A blue/900 #3B63FB.
Spectrum carries 20 hue families × 16 steps, static colours, and 13-step transparent black/white; S2A carries
gray, blue, green, red, orange, yellow, 5 brand colours, and 13 alpha steps of transparent black/white.
Spectrum's transparent-black-200/300 are our transparent black 12/16.

**Dark mode works differently.** Spectrum's `gray-25` is `light-dark(255, 17)`: the ramp itself flips and
semantics stay put. S2A keeps the ramp fixed and re-aliases each semantic (background/default = gray-25 light,
gray-900 dark). Spectrum dark gray-25 (#111) and our dark gray-900 (#131313) land within two points of each other.

**Semantics that line up**

| S2A | Spectrum | |
|---|---|---|
| background/default gray-25 | background-base-color gray-25 | exact |
| surface/subtle gray-50 | background-layer-1-color gray-50 | exact |
| content/disabled gray-400 | disabled-content-color gray-400 | exact |
| border/disabled gray-400 | disabled-border-color gray-300 | one step off |
| background/disabled gray-50 | disabled-background-color gray-100 | two steps off |
| focus-ring/default blue-900 (dark blue-500) | focus-indicator-color blue-800, 2 px, 2 px gap | one step off; they also token the thickness and gap |
| divider/subtle transparent-black-12 | — (divider is a component) | |

**Semantics that do not**

- Text: S2A content/default is gray-1000 (pure black); Spectrum neutral-content is gray-800 (#292929), subdued gray-700.
- Accent: Spectrum's accent is blue-900 and drives every primary control; S2A has no accent role. Our buttons are black / white and brand is Adobe red (#EB1000), which Spectrum does not have.
- Status: Spectrum has informative, positive, notice, negative with visual, background and border colours; S2A has `utility/error` red-900 only.
- Backgrounds: Spectrum has layer-2, elevated (gray-25 light / gray-75 dark) and pasteboard (gray-100 / gray-25); S2A has page, section, surface and background families with knockout and inverse variants Spectrum does not model.
- Component colour: S2A spends 141 tokens on button, icon-button, control-button and promo-cta (on-light / on-dark × style × state); Spectrum does this per component in CSS, not in tokens.

## 7. Motion

Spectrum: `animation-duration-{0,100…1000,2000,4000,6000}` = 0 · 130 · 160 · 190 · 220 · 250 · 300 · 350 · 400 · 450 · 500 · 1000 · 2000 · 3000 ms;
easings ease-in `cubic-bezier(0.5,0,1,1)`, ease-out `(0,0,0.4,1)`, ease-in-out `(0.45,0,0.4,1)`, linear.
S2A: none. Chip's motion-tokens ask is open; Spectrum's set can be adopted as is.

## 8. Sizing

Spectrum: `component-height-{50…500}` = 20 · 24 · 32 · 40 · 48 · 56 · 64 (mobile scale larger);
`workflow-icon-size` 14–32; `ui-icon` 8–18; 124 per-icon size tokens (chevron, checkmark, cross …).
S2A: no component height or icon size tokens; a handful of component dimensions (router-card widths, app-card
heights, hover-list number width). Button height is in component CSS. For atoms, adopt theirs.

## 9. Breakpoints, grid, container

Spectrum has none; its only size axis is density (desktop / mobile).
S2A: sm (<768, 375 static) · md · lg · xl (1440–2560, 1920 static); 12 columns at xl, 6 at sm; gutter spacing/xs 8;
side margins 120 (xl) / 24 (sm); container max 1920; min-max gutter reflow 64–240; section-spacing and
viewport-vertical-padding per breakpoint; container modes default / fixed / fluid. Entirely ours and must stay so.

## 10. Theming axes

| axis | Spectrum 2 | S2A |
|---|---|---|
| colour scheme | light · dark · wireframe, in one token via light-dark() | Light · Dark modes on the semantic collection |
| contrast | regular · high | — |
| scale / density | desktop · mobile (touch, bigger) | — |
| viewport | — | xl · lg · md · sm (smaller) |
| container | — | default · fixed · fluid; min · max |

## 11. Things easy to forget (the ones that were not on the list)

Motion · opacity · shadow and elevation · focus ring colour, thickness and gap · icon sizes · component heights ·
disabled treatment (opacity vs grey) · overlay and scrim · status colours · high-contrast and wireframe modes ·
density scale · font fallback stacks (`sans-font-family-stack`) · transparent black/white ramps · dividers ·
text underline thickness and gap · gradient stops (premium, genai) · drop-target dashes · and the whole layout layer
(breakpoints, grid, container, section rhythm), which Spectrum has nothing for. Neither side tokens z-index.

## 12. What this means for the thin token layer (ours)

- **Alias outright:** spacing xs–4xl, border width, radius 0/4/6/8/16, opacity steps, the grey and blue ramps,
  shadow level-1 and level-2, background/default, surface/subtle, content/disabled.
- **Adopt from Spectrum:** motion (all of it), component heights and icon sizes for atoms, status colours if the
  redesign needs them, the focus ring thickness and gap.
- **Keep as ours:** layout 128–240 and section rhythm, radius 12 / 22 / 32 and the pill, the breakpoint and
  container system, brand red, knockout and inverse variants, the button colour matrix.
- **Decide:** text colour (black or gray-800), disabled opacity (0.48 or 0.3), scrim alphas, whether dark mode
  flips the ramp (their way) or re-aliases (ours). The ramp flip is the cleaner model if Milo adopts
  `light-dark()`; it also makes the 141 button tokens mostly unnecessary.
