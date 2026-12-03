# Typography: Spectrum 2 against S2A

What Spectrum 2 ships for type, what S2A has, and the closest match for each.
Read from the vendored packages, not from memory:

- Spectrum 2: `@adobe/spectrum-design-data/tokens/typography.tokens.json` (108 tokens) and
  `@adobe/spectrum-wc/dist/tokens.css` (the `--swc-*` ramps per role), both under
  `packages/spectrum2/node_modules/@adobe/`.
- S2A: `packages/tokens/json/` — the responsive collection (`s2a-responsive-container-grid`,
  modes xl/lg/md/sm) holds the styles; the static dimension collections hold the scale.
  Built names are in `dist/packages/tokens/css/dev/`.

Date: 2 November 2026.

## 1. What Spectrum 2 has

### Primitives (108 tokens in design-data)

| group | tokens | values |
|---|---|---|
| font-size-25 … font-size-1500 | 18 steps, each with a `desktop` and a `mobile` value | desktop 10 · 11 · 12 · 14 · 16 · 18 · 20 · 22 · 25 · 28 · 32 · 36 · 40 · 45 · 51 · 58 · 65 · 73 px; mobile is about 1.2× (12 … 88 px) |
| line-height-font-size-25 … 1500 | a px line-height per size step, desktop and mobile | 12 … 84 px desktop (about 1.15× to 1.3× the size) |
| line-height-100 / line-height-200 | ratios | 1.3 (headings, detail, title) / 1.5 (body, code) |
| cjk-line-height-100 / 200 | ratios for CJK scripts | 1.5 / 1.7 |
| font weights | light · regular · medium · bold · extra-bold · black | 300 · 400 · 500 · 700 · 800 · 900 |
| font families | sans-serif · serif · cjk · code | Adobe Clean Spectrum VF · Adobe Clean Serif · Adobe Clean Han · Source Code Pro |
| letter-spacing | one token | 0em (CJK aliases it) |
| font-style | normal · italic | |
| text-align | start · center · end | |
| component-{xs,s,m,l,xl}-{regular,medium,bold} | 15 composite tokens for text inside components | sizes 50 · 75 · 100 · 200 · 300 (11 · 12 · 14 · 16 · 18 px) |

The `mobile` scale is *larger* than desktop. It is a touch scale for product UI, not a
small-screen scale. S2A's `sm` mode goes the other way (smaller).

### Styles (the `--swc-*` ramps in spectrum-wc, desktop px)

All in Adobe Clean Spectrum VF, letter-spacing 0.

| role | weight | line-height | sizes |
|---|---|---|---|
| heading | extra-bold 800 (light · default · heavy = 900) | 1.3 | xs 18 · s 20 · m 22 · l 28 · xl 36 · xxl 45 · xxxl 58 · xxxxl 73 |
| title (spectrum-wc only) | bold 700 | 1.3 | xs 12 · s 14 · m 16 · l 18 · xl 20 · xxl 22 · xxxl 25 |
| body | regular 400 | 1.5 | xxs 11 · xs 12 · s 14 · m 16 · l 18 · xl 20 · xxl 22 · xxxl 25 |
| detail | medium 500 (light · default) | 1.3 | xs 11 · s 12 · m 14 · l 16 · xl 18 |
| code | Source Code Pro regular | 1.5 | xs 12 · s 14 · m 16 · l 18 · xl 20 |

Mobile sizes for the same steps: heading xs 22 … xxxxl 88; body xxs 13 … xxxl 31.

## 2. What S2A has

Two static families: Adobe Clean Display (headings, Black 900) and Adobe Clean
(everything else: body Regular 400; eyebrow, label, caption Bold 700).

Scale: `s2a.font.size.{xs…11xl}` = 12 · 14 · 16 · 18 · 20 · 24 · 32 · 36 · 40 · 48 · 56 · 64 · 72 · 80 · 96 px.
Line-height `{2xs…6xl}` = 16 · 18 · 20 · 24 · 32 · 40 · 48 · 56 · 69 · 76 · 92 px.
Letter-spacing `{xs…6xl}` = −3.84 · −3.2 · −2.88 · −1.68 · −1.44 · −1 · −0.96 · −0.48 · −0.2 · 0 px.

Styles, as size / line-height / tracking per breakpoint (xl and lg are the same):

| style | family · weight | xl, lg | md | sm |
|---|---|---|---|---|
| super | Display Black | 96 / 92 / −3.84 | 72 / 69 / −2.88 | 56 / 56 / −1.68 |
| heading-1 | Display Black | 80 / 76 / −3.2 | 56 / 56 / −1.68 | 40 / 40 / −1.68 |
| heading-2 | Display Black | 56 / 56 / −1.68 | 48 / 48 / −1.44 | 32 / 32 / −0.96 |
| heading-3 | Display Black | 48 / 48 / −1.44 | 32 / 32 / −0.48 | 24 / 24 / −0.48 |
| heading-4 | Display Black | 36 / 32 / −1 | 24 / 24 / −0.48 | 20 / 20 / −0.48 |
| heading-5 | Display Black | 24 / 24 / −0.48 (lg: −0.96) | 20 / 20 / −0.48 | 18 / 20 / −0.2 |
| heading-6 | Display Black | 18 / 18 / −0.2 | 16 / 18 / −0.2 | 16 / 18 / −0.2 |
| body-lg | Clean Regular | 20 / 24 / 0 | 18 / 24 / 0 | 16 / 20 / 0 |
| body-md | Clean Regular | 16 / 20 / 0 | same | same |
| body-sm | Clean Regular | 14 / 18 / 0 | same | same |
| body-xs | Clean Regular | 14 / 18 / 0 | same | 12 / 18 / 0 |
| eyebrow | Clean Bold | 16 / 20 / 0 | same | same |
| label | Clean Bold | 14 / 18 / 0 | same | same |
| caption | Clean Bold | 12 / 16 / 0 | same | same |
| legal | Clean Regular | 16 / 20 / 0 | same | 14 / 20 / 0 |

Built names: `--s2a-typography-{font-size,line-height,letter-spacing}-<style>`, plus
`--s2a-font-family-{heading,subheading,body,eyebrow,label,caption,default}` and
`--s2a-font-weight-{heading,body,eyebrow,label,caption}`.

## 3. Closest matches (S2A xl against Spectrum desktop)

| S2A | Spectrum 2 | size | what differs |
|---|---|---|---|
| super 96 | — (heading xxxxl 73 is the top) | gap | Spectrum has nothing above 73 px desktop / 88 mobile |
| heading-1 80 | heading xxxxl 73 | close | 7 px smaller; 800 not 900; line-height 1.3 not 0.95; no tracking |
| heading-2 56 | heading xxxl 58 | close | 2 px larger; same weight/line-height/tracking gaps |
| heading-3 48 | heading xxl 45 | close | 3 px smaller |
| heading-4 36 | heading xl 36 | exact size | line-height 47 vs 32; 800 vs 900; tracking 0 vs −1 |
| heading-5 24 | heading m 22 | close | 2 px smaller |
| heading-6 18 | heading xs 18 | exact size | line-height 23 vs 18 |
| body-lg 20 | body xl 20 | exact size | line-height 30 vs 24 |
| body-md 16 | body m 16 | exact size | line-height 24 vs 20 |
| body-sm 14 | body s 14 | exact size | line-height 21 vs 18 |
| body-xs 14 (sm 12) | body s 14 / xs 12 | exact size | same |
| eyebrow 16 bold | detail l 16 medium | role match | 500 not 700; detail is Spectrum's overline/eyebrow role |
| label 14 bold | component-m-bold 14 | exact | Spectrum's "text inside a component" token; also detail m 14 medium |
| caption 12 bold | detail s 12 medium / component-s-bold 12 | exact size | weight 500 or 700 |
| legal 16 regular | body m 16 | exact | |
| — | title xs–xxxl (12–25, bold) | Spectrum only | S2A has no bold mid-size role between heading-6 and label |
| — | code xs–xl | Spectrum only | S2A has no code style |

## 4. The five real differences

1. **Family.** Spectrum is one variable font (Adobe Clean Spectrum VF) with a weight axis.
   S2A uses two static families and switches family for headings (Adobe Clean Display).
2. **Heading weight.** Spectrum default is extra-bold 800, "heavy" is 900. S2A headings are
   always 900. Spectrum's heavy is S2A's default.
3. **Line-height.** Spectrum is a ratio: 1.3 for headings, 1.5 for body. S2A is a px
   value per style and runs much tighter on headings (0.89 to 1.0) and body (1.25).
4. **Tracking.** Spectrum has one letter-spacing token, 0. S2A tracks every heading negative,
   down to −3.84 px at super.
5. **Scale direction.** Spectrum's second scale (mobile) is bigger, for touch. S2A's sm
   is smaller, for narrow screens. The two "mobile" ideas are not the same thing and a
   token adapter must not map one onto the other.

Everything else is naming: Spectrum's numeric size steps (25 … 1500) and t-shirt sizes per role
against S2A's t-shirt scale (xs … 11xl) and heading-1 … 6. Sizes 12 to 20 line up exactly.

## 5. What this means for the thin token layer (ours)

- Body, label, caption, legal and heading-4/6 can alias straight onto a Spectrum size step.
  Line-height and weight cannot: they need the layer to own the value, not alias it.
- super and heading-1 have no Spectrum step. The layer has to add sizes above 73 px.
- Negative tracking is an S2A decision Spectrum does not model. The layer keeps it as its own token.
- The responsive axis should map S2A xl/lg/md/sm onto Spectrum's *desktop* values only, and
  leave Spectrum's mobile (touch) scale alone.
