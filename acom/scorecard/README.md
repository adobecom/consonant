# acom scorecard

Every claim about the S2 rebuild, measured the same way every time, against Milo's own block.
Starts with the router marquee.

```
cd acom
npm run build
npm run scorecard                     # everything, 5 loads per number
npm run scorecard -- --only=tokens    # one check
npm run scorecard -- --runs=1 --no-history   # a quick look that doesn't go in the record
```

It writes `generated/scorecard/report.md` and `report.html` (for people), `latest.json` (for
tools) and `visual/` (the pictures). Each full run adds one line to `history.jsonl` in this
folder, so the trend is kept in git. The run exits 1 when a check fails or something got worse
since the last recorded run. CI runs it every night and on every PR that touches acom
(`.github/workflows/acom-scorecard.yml`).

## Two states, kept apart

- **Future state: acom.** The rebuild on Spectrum 2, its tokens plus the `--acom-*` layer. The
  performance, accessibility, visual and gates sections compare it with Milo's block as it ships.
- **Current state: Milo on S2A tokens.** Only the token section looks at this, to test what is
  claimed about Milo today. Its results say nothing about which tokens acom should carry.

## Keeping track

- `history.jsonl`: one line per full run (nightly in CI). The trend.
- `FINDINGS.md`: what the runs taught us, newest first, in plain sentences.
- Figma: the panel "acom scorecard: router marquee vs Milo" on the Homepage rebuild page of the
  board file, rebuilt from the results by `figma-panel.mjs`. Never edited by hand.
- In Claude Code, `/scorecard` runs the whole routine (`.claude/skills/scorecard/SKILL.md`).

## How it compares

`harness/milo` serves two pages with the same authored content, through Milo's own loader
(`context/milo/libs`, untouched): Milo's own `router-marquee`, and ours. Same machine, same
conditions, median of several loads. Phone runs at 4x slower CPU. These are lab numbers. They
compare the two blocks with each other; they are not field data.

## What Milo measures today

Read from `context/milo` on 2026-12-02:

| Area | Milo | This scorecard |
|---|---|---|
| Real-user speed (field) | AEM RUM on every page, 1 in 100 views, Core Web Vitals incl. INP (`samplerum.js`); plus LCP and CLS to Lana on pages that opt in (`pageperf=on`; the homepage, 20% of Chrome visits) | CrUX for the live homepage and origin (`field.mjs`). The full list of sources, inside and outside Milo's repo, is in `MEASUREMENT.md` |
| Lab speed in CI | None. `lighthouse` is a dependency, nothing runs it. | Local lab: LCP, CLS, blocking time, interaction, style + layout, main thread, both widths; Lighthouse on both blocks; layout shift at 8 widths. Remote lab: PageSpeed Insights on the live homepage |
| Weight | None | The block's gzip bytes and requests |
| Visual regression | None: 0 of the Nala tests compare pictures | Pixel diff against Milo's own block |
| Accessibility | axe in 37 Nala tests | axe on both blocks, both widths, plus our 10-item floor |
| Token changes | Their sync's PR summary lists what changed | What their own sync would ship from each token set: bytes, speed, pixels, which changed values Milo's code reads |

## The checks

Each file in `checks/` is one section of the report:

| File | What it answers |
|---|---|
| `performance.mjs` | Is ours as fast and as light as Milo's own block? |
| `accessibility.mjs` | Does axe find anything in ours that it doesn't in Milo's? |
| `visual.mjs` | How far does ours look from Milo's own, and did that change? |
| `tokens.mjs` | **Current Milo only.** Does Milo shipping the full S2A set (css/dev) instead of the minimal one (css/core) cost anything? This answers a claim about Milo today (MWPW-206973). It is not about acom, whose tokens are Spectrum 2's plus its own thin `--acom-*` layer, added to as the rebuild needs them. |
| `lighthouse.mjs` | Lighthouse on our machine, both blocks: scores and simulated timings, phone and desktop |
| `stability.mjs` | Layout shift at 8 widths, both blocks (one width missed a real shift) |
| `field.mjs` | The live homepage today: real visits (CrUX) and Lighthouse on Google's servers (PageSpeed Insights). Needs `GOOGLE_API_KEY` |
| `gates.mjs` | Do acom's existing checks still pass (contracts, tests, floor, trim, motion, atoms, Storybook)? |

The token check runs Milo's own sync script (`.github/workflows/update-s2a-styles.js`) unmodified
in a sandbox (`milo-sync.mjs`), so it measures exactly what Milo's automated PR would ship.

## Add a check

Add a file to `checks/` that exports:

```js
import { metric } from '../lib.mjs';

export default {
  id: 'my-check',
  title: 'What the report calls it',
  what: 'One sentence: what it measures and the rule it holds to.',
  async run({ browser, runs, out }) {
    return [
      metric({ check: 'my-check', id: 'thing', label: 'What a person reads', unit: 'ms',
               ours: 12, milo: 15, rule: 'lte', slack: 2 }),
    ];
  },
};
```

Judge whole quantities. A change can move work from one bucket to another without saving any:
replacing the card label's `1cap` trim with a fixed margin cut style time and raised layout time
by the same amount (2026-12-02). So the rule is on style + layout and on all main-thread work;
the parts are tracked, not judged.

Rules: `lte` (ours no worse than Milo's, within `slack`), `zero`, `pass` (true or false), and
`info` (tracked; a `%` number that moves more than 1 point from the last run is flagged).
`lib.mjs` has the shared pieces: `serve()` (the harness, with optional file overrides), `load()`
(one measured page load), `diff()` (pixels), `PAGES`, `VIEWPORTS`.

## Not yet

- Live adobe.com. Its CDN blocks headless browsers; a nightly run against the live page needs
  headed Chrome or a self-hosted runner.
- Firefox and WebKit (not installed for this Playwright version).
- Private field data: AEM RUM, Lana, Contentsquare, Analytics, Akamai. Each needs access; see `MEASUREMENT.md`.
- The other homepage blocks, as they're built.
