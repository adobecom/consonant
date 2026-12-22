# Proposal: fetch the homepage hero picture from the page head

Draft, 2026-12-03. For whoever owns Milo's page head and the homepage build. Not sent.

## TL;DR

- On phones, a "fetch this first" hint for the hero picture, written into the page's `<head>`,
  makes the homepage hero appear about 0.4 s sooner (typical load 1.27 s to 0.86 s).
- It is the only change in our tests that beat the load-to-load noise. Changing the hero block
  itself (Milo's or our Spectrum 2 rebuild) made no measurable difference.
- It works because the hero image is authored `loading="lazy"`, so today the browser only asks for
  it after Milo's script has run.
- The catch: the head has to name the right picture. When a promotion replaces the first slide
  (Cyber Monday today), a hint for the authored slide would fetch the wrong image.

## What we measured

The live adobe.com homepage in Chrome, 15 loads per version, alternating, analytics calls blocked.
Phone: 390 x 844, processor slowed 4x. Desktop: 1440 x 900. Promotion switched off so every load
started on the same hero. December 3, 2026.

| Hero picture on screen, typical load | Without hint | With hint | Change |
|---|---|---|---|
| Phone, Milo's block | 1.27 s | 0.86 s | 0.41 s sooner (range 0.23 to 0.56 s, 95%) |
| Phone, Spectrum 2 rebuild | 1.17 s | 0.89 s | 0.28 s sooner (range 0.09 to 0.43 s, 95%) |
| Desktop, either block | | | no measurable difference |

Slower quarter of loads on phone: Milo's block 1.40 s to 0.98 s. Layout shift stayed at 0.

The hint we tested, placed right after the viewport meta tag (before it, phones evaluate the
media query at 980 px and skip the hint):

```html
<link rel="preload" as="image" fetchpriority="high"
      href="/…/media_<hero>.png?width=750&format=webply&optimize=medium"
      media="(max-width: 599px)">
```

The address must match exactly what the hero's `<picture>` will request (same width, format and
query string), or the browser downloads the picture twice.

## Why it helps

The homepage HTML authors the hero image as `<img loading="lazy" …>`. The browser's early scanner
does not fetch lazy images, so the request waits until Milo's script decorates the block and
switches it to eager. The head hint starts that request while the HTML is still arriving.

Milo already warms the first section's code early (MWPW-206311, `preloadLcpCodeFiles`, September
2026). This does the same for the first section's picture, and earlier, since it sits in the HTML
rather than in a script.

## What has to be true for it to ship

1. **The head knows the first slide's picture.** Only something that builds the page (the page
   template, or an edge step) can write it. A block can't, because blocks run too late.
2. **Personalization and promotions.** When MEP or a promo campaign puts another slide first, the
   hint must name that slide's picture, or be left out. A wrong hint costs a wasted download of
   about 100 KB on phones, ahead of everything else.
3. **One hint per screen size,** each with its own `media`, matching the `<picture>` sources. On
   desktop the first picture is often a video poster; we saw no gain there, so phone-only is a
   reasonable first step.
4. **Check it in real-visitor data** after release: the homepage's phone LCP in Milo's own
   monitoring, before and after.

## Limits of this evidence

- Lab loads in Chrome on one network, not real visitors.
- The promotion was off. With it on, the first slide is the promo's picture, which arrives through
  MEP; we did not test a hint for that case.
- The homepage's real phone LCP is about 3.5 s. Saving 0.4 s on the hero helps, but most of that
  time is elsewhere on the page.

## Where the evidence lives

- Test tool: `acom/scorecard/live-swap.mjs` (the `milo+hint` and `ours+hint` arms).
- Loads and summary: `acom/generated/scorecard/live-swap/loads-run5-fair.json`,
  `summary-run5-fair.json`.
- Write-up: `acom/scorecard/FINDINGS.md`, 2026-12-03 entries.
