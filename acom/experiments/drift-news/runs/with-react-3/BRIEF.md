# Build adobe.com's News block for Milo, in React

You are one run of an experiment. Work only inside this folder: `/private/tmp/claude-503/-Users-mhuntsberry-Desktop-consonant-2/a5298aaa-6db9-4f95-8f53-b7a5c8ad49bf/scratchpad/drift-runs/with-react-3`. Do not open, list or
search any other file or folder on this computer, and do not use the network. The one command
from outside you may run is the preview below (run it; do not read the script).

## The job

Milo is the framework adobe.com pages run on. A page is authored as tables; Milo's loader finds a
table named `news`, loads `news.js` and `news.css` for it, and calls the script's default export
with the block's element. Your files replace Milo's own News block on the adobe.com homepage.

Build it so it:
1. looks like the design at every width (1920, 1440, 1024, 375);
2. keeps everything the live block does for people: headings, link names, keyboard focus,
   reduced motion, and the scroll motion Milo's page styles give it;
3. uses Spectrum 2: its tokens for every color, size, space and type value, and its components
   where one fits the part;
4. stays small.

## What you have (inputs/)

- `common/authored-table.html`: the live page's News table, as authors write it. By the time your
  code runs, Milo's loader has already turned each link's text "Read story | Read story about …"
  into the text "Read story" and an aria-label.
- `common/design/`: the design, read from Figma's API (`news.figma.evidence.json`: every layer's
  box, text style and color per width) and a picture per width.
- `common/milo/`: Milo's live block: its `news.js` and `news.css`, its measured layout
  (`milo-layout.json`) and scroll motion (`milo-scroll.json`), and a picture per width.
- `common/s2-tokens.css`: Spectrum 2's tokens (named `--s2-*`), already on the page;
  `available-tokens.txt` lists them. `common/shared-layer.txt` lists adobe.com's shared layer,
  also already on the page (its `--acom-*` tokens, including type roles).
- `common/spectrum-components/`: Spectrum 2's own descriptions of Link, Card, Heading, Body, Detail.

## The contract (inputs/contract/)

News has a contract. Follow it.
- `news.defs.json`: the judgment for the block: its pieces and their names, the layout per width,
  the motion, the accessibility floor, the size budget, what must keep working, and every place it
  differs from the design or from Milo, each with a reason or a decision.
- `news-item.defs.json` and `news-item.contract.json`: the same for one story.
- `news.decisions.md`: the decisions behind it, and whose call each was.
- `news-tokens.css`: News's own `--acom-news-*` tokens. They are not on the page: put them in your CSS.

Where you think the contract is wrong, follow it anyway and say so in NOTES.md.

## What to write

- `src/news.jsx`: an ES module whose default export takes the block element. Use React 19 (`react`, `react-dom/client` are installed). JSX is fine.
- `src/news.css`: the block's styles. Any other file in `src/` is yours to add.
- `NOTES.md`: what you chose and why, and every place you differ from the design or from Milo's
  block, with the reason. Short.

## Preview

    node /Users/mhuntsberry/Desktop/consonant-2/acom/experiments/drift-news/drift.mjs preview --dir=/private/tmp/claude-503/-Users-mhuntsberry-Desktop-consonant-2/a5298aaa-6db9-4f95-8f53-b7a5c8ad49bf/scratchpad/drift-runs/with-react-3

It bundles your code (framework included), loads Milo's own News test page with your block in
place of Milo's, and saves a picture per width to `preview/news-<width>.png`, with any page errors.
Compare those pictures with `inputs/common/design/design-<width>.png`. Run it as often as you like.

Stop when you are satisfied or after about 45 minutes of work. Your last message: one line saying
you are done, and the three things you are least sure of.
