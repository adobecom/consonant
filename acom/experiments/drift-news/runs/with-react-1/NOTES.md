# News in React: notes

## What I chose
- **React reads, then renders.** `init(el)` reads the authored rows (heading tag and id, body, link href, visible text, aria-label, icon src), clears the block and renders with `createRoot` inside `flushSync`, so the block is drawn before Milo's `await` returns.
- **Names and classes from the contract** (`acom-news-headline`, `-icon`, `-eyebrow`, `-items`, `-item`, `-title`, `-body`, `-link`). The items row keeps Milo's `news-items parallax-stagger-ltr three-up` and each item keeps `news-item`, so Milo's page styles drive the scroll stagger exactly as on the live page.
- **Tokens.** Type from the shared layer's roles (`--acom-type-eyebrow/heading-5/body-md/label-*`); space, opacity, radius and focus from `--s2-*`; News's own `--acom-news-*` tokens are declared on the block, as `news-tokens.css` asks. The 64% black is `color-mix()` of `--acom-news-content` at `--acom-news-subtle-opacity`.
- **Width.** The block takes the design's container (`min(1480px, 100vw - 2 × margin)`, margin 124 / 88 below 1280 / 40 below 768), centered against Milo's section padding.
- **Accessibility.** Headings keep the author's element and level (h2, h3) and ids. Link names come from Milo's aria-label. If the loader has not split "Read story | …" yet, the code splits it the same way. The icon has an empty alt. Keyboard focus uses Spectrum's ring (`--s2-focus-indicator-*`). Under reduced motion the items' animation is turned off. Body is cut at three lines.
- **No Spectrum component used.** The contract rules out S2 Card and List view item (`no-s2-match`); Link is drawn as a quiet standalone link with Spectrum tokens, not the S2 web component.

## Where this differs, and why
- **From Milo:** container width and the 16 px item padding below 1280 come from the design (contract `d-news-width`, `d-news-pad-tablet`).
- **From the design:** the phone eyebrow stays in eyebrow (16/20), not label. The contract's recommendation, `d-news-phone-eyebrow`, is still pending.
- **Link names** are the authored ones, which name the wrong stories (`d-news-link-names`, a content fix).
- **Size: this misses the budget badly, and I think the brief is at odds with the contract here.** The block's own code is small (about 1 KB gzip each for JS and CSS, near the contract's 1312 / 1177 B budget). Bundling React 19 and react-dom adds about 60 KB gzip. That breaks the contract's budget and `mk-news-nothing-else` in spirit. A table with three static stories does not need a runtime framework. I followed the brief, but I would not ship this.
- **Literals:** only the chevron's drawn size and stroke (commented `hardcoded:`) and `letter-spacing: normal`, which undoes the page's heading tracking on the eyebrow, body and link, since there is no tracking token for those roles.
- **Icon URL:** the authored `/federal/...` path is used as given; Milo's `getFederatedUrl` mapping is not reproduced.
