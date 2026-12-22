# Build a block for Milo with this

For a Milo engineer. What a page loads, what a block looks like, and the steps to make one.
Everything here is in this repo; paths are from `acom/`.

## The short version

- **A Milo page loads one script and one stylesheet per block. Same as today.**
- The small reusable parts (button, action button, progress bar, product lockup) are separate
  files only while we write them. The build folds them into each block's file.
- It is plain JavaScript and CSS. No React, no Lit, no web components, no Spectrum Web Components
  at runtime. We use Spectrum 2's tokens and shapes, not its code.
- Authors write the same tables they write now.
- Think of it as a shared stylesheet and a few helper functions, closer to Bootstrap than to a
  component library.

## What a page loads

`milo/` holds exactly what ships. Sizes are gzip, read 2026-12-09.

| Block (our name) | Replaces Milo's | Script | Styles |
|---|---|---|---|
| `acom-router-marquee` | router-marquee | 9.2 KB | 6.7 KB (2.6 its own, plus the shared layer) |
| `acom-category-router` | elastic-carousel | 2.9 KB | 2.5 KB |
| `acom-whats-new` | base-card | 3.2 KB | 1.4 KB |
| `acom-social-proof` | carousel-c2 | 3.5 KB | 2.0 KB |
| `acom-news` | news | 1.1 KB | 1.0 KB |
| `acom-products` | explore-card | 1.1 KB | 1.1 KB |
| `acom-rich-content` | rich-content (the dark hero shape) | 2.1 KB | 1.0 KB |

Each block is two files: `milo/blocks/<name>/<name>.js` and `<name>.css`. A built script has no
`import` at the top. The one exception: `acom-rich-content` loads Milo's own rich-content for
the authored shapes it does not handle.

**The shared layer.** Spectrum 2's tokens, our thin token layer and the parts more than one block
uses are in one sheet, `milo/styles/acom-shared.css`, 4.7 KB gzip. The hero's CSS file starts
with it, so on the homepage it costs no extra request. A page without the hero loads the sheet
once: each block's script checks for a marker (`--acom-shared`) and adds the link only if it is
missing.

**The budget.** Each block's contract holds a limit: the size of Milo's own files for the same
block, measured from the Milo repo. The build weighs what ships against it. A script over the
limit is refused. A stylesheet over the limit is a warning for now.

## What a block's code looks like

A block is a function that takes the element Milo hands it, as Milo's blocks do. This is the core
of News (`src/blocks/news/news.js`, 43 lines when built):

```js
export default function init(block) {
  const [head, ...rows] = block.querySelectorAll(':scope > div');
  if (!rows.length) return block;
  const headline = div('acom-news-headline');
  // ...read the authored rows, give each part a class...
  block.replaceChildren(headline, row);
  return block;
}
```

A reusable part is also a function. It upgrades the markup the author already wrote, the same
shape as Milo's `decorateButtons()`. From `generated/atoms/button/button.js`:

```js
export default function decorateButton(scope, options = {}) { /* strong > a, em > a ... */ }
```

A block that needs a button imports it while authoring (`src/blocks/rich-content/rich-content.js`):

```js
import decorateButton from '../../../generated/atoms/button/button.js';
const [button] = decorateButton(cta, { size: 'l', staticColor: 'white' });
```

At build time that import is replaced by the function's body, inside the block's one file. The
button's CSS goes into the shared sheet, once.

## The steps

1. **Read what Milo's block does and what the design draws.** Save the authored fragment; measure
   the live block at four widths.
2. **Write the contract**: `contracts/acom/<slug>/<slug>.defs.json`. It names the parts, which
   reusable parts it uses, the layout per width, the motion, the accessibility rules, the size
   limit, and every place we differ from the design or from Milo, with a reason.
3. **Write the block**: `src/blocks/<slug>/<slug>.js` and `<slug>.css`. Tokens only; a literal
   value needs a reason written beside it or the build refuses it.
4. **Build**: `npm run build`. Output goes to `generated/` and `milo/`. Never edit those.
5. **Add two test pages** in `harness/milo/`: `<slug>.html` (ours) and `<slug>-milo.html`
   (Milo's), same authored content. `npm run serve:milo` serves them on port 6020.
6. **Run the checks**: `npm test`, `npm run check:a11y`, the block's overlay and motion scripts,
   then `npm run check:all`.

## What changes in Milo

- **Milo's loader and scripts: nothing.** The test pages load Milo from an untouched checkout
  (`context/milo/libs`). `harness/milo/scripts.js` is a consumer site's `scripts.js`: it points at
  Milo's libs and calls `loadArea()`.
- **Milo's page styles: used as they are.** News and Products get their scroll motion from Milo's
  own classes (`parallax-stagger-ltr`, `three-up`), which our code puts on the row.
- **A swap page** asks for Milo's block by Milo's name and is answered with ours. The page keeps
  Milo's tables; only the code inside the block changes (`scripts/serve-milo.mjs`, `SWAPS`).
- **How these files would land in Milo itself is not decided.** Options are a folder in Milo, or a
  consumer's own `/blocks`. That is a call for Milo core.

## Questions engineers ask

**The built files say "Do not edit." What if one breaks at 2 a.m.?**
Fix the live file. Then record the fix in the block's contract as an exception with an owner, so it
goes back to the source and the next build keeps it. The steps are in
[`docs/decisions/exceptions-and-hotfixes.md`](../../docs/decisions/exceptions-and-hotfixes.md).
This is a proposal, and one piece is missing: today a rebuild replaces a hand edit without a warning.

**Milo already has the C2 blocks. Is this starting over?**
No. The homepage was rebuilt to prove the method works from end to end. Nothing here asks for the C2
blocks to be redone. It can start at any point:

1. Put contracts and drift checks on the blocks that exist. No block code changes.
2. Keep their styles in line with Spectrum 2.
3. Rebuild a block only when it is being redesigned anyway.

**Won't this add weight to the page?**
Not if every swap is a swap. When one of our blocks goes in, Milo's version of it stops loading on that page,
and once no page uses the old one, its code comes out of Milo. Measured on the homepage with all six
blocks ours: 108.3 KB of CSS against 107.9 KB with Milo's. A page with only some blocks swapped also
carries the shared sheet (4.7 KB gzip), so swapping a whole page at a time is the goal.

## What has been measured

- All six homepage blocks swapped into the live adobe.com homepage, 60 loads per width, phone and
  desktop: no measurable speed cost against Milo's own blocks (lab conditions).
- Whole-page CSS with all six ours: 108.3 KB against 107.9 KB with Milo's (gzip, desktop).
- 22 checks run on every block (`npm run check:all`): its accessibility rules, its motion against
  Milo's, its layout against the design, and that nothing moves under reduced motion.

## What is not done

- The hero's own CSS is 187 bytes over its limit (a warning, open).
- Checked in Chrome and Safari's engine; Firefox is not through yet.
- Light and dark switching is not wired.
- Six blocks on one page. The other redesign pages are not inventoried.
- One person built this. Nobody on Milo core has reviewed the code.

## Where to look

- What ships: [`milo/`](../milo)
- A small block, start to finish: [`src/blocks/news/`](../src/blocks/news),
  [`contracts/acom/news/news.defs.json`](../contracts/acom/news/news.defs.json),
  [`milo/blocks/acom-news/`](../milo/blocks/acom-news)
- A reusable part: [`generated/atoms/button/`](../generated/atoms/button)
- The build: [`scripts/build-blocks.mjs`](../scripts/build-blocks.mjs)
- The test pages: [`harness/milo/`](../harness/milo)
- The whole picture: [`README.md`](../README.md)
