# Drift with and without a contract: News (2026-12-09)

Seven fresh agents (same model) built adobe.com's News block for Milo from the same brief. Three
in React without the contract, three in React with it, one in Lit with it. Every input was the
same except `inputs/contract/` (see `inputs/README.md`, `BRIEF.template.md`). Each build was then
scored by `drift.mjs`, which finds the pieces by text, link and role, never by class name, and was
first calibrated on Milo's own block and ours. Builds and scores: `runs/<run>/`.

| Run | Layout points off the design (>1px) | Redesign changes followed | Accessibility failures | Raw values, no reason | Own script gzip | With framework |
|---|---|---|---|---|---|---|
| Milo's News (calibration) | 82 of 176 | 0 of 60 | 0 of 20 | 0 | 913 B | — |
| Ours (calibration) | 3 of 178 | 57 of 60 | 0 of 20 | 0 | 1,125 B | — |
| with contract, React 1 | 19 of 173 | 57 of 60 | 0 of 20 | 6 | 988 B | 61.3 KB |
| with contract, React 2 | 21 of 173 | 57 of 60 | 0 of 20 | 1 | 974 B | ~61 KB |
| with contract, React 3 | 19 of 177 | 57 of 60 | 0 of 20 | 0 | 1,056 B | ~61 KB |
| with contract, Lit | 19 of 173 | 57 of 60 | 0 of 20 | 4 | 793 B | 3.9 KB |
| without, React 1 | 75 of 176 | 49 of 60 | 0 of 20 | 0 | 1,087 B | 61.4 KB |
| without, React 2 | 75 of 176 | 37 of 60 | 0 of 20 | 1 | 1,058 B | ~61 KB |
| without, React 3 | 75 of 173 | 57 of 60 | 0 of 20 | 0 | 1,182 B | ~61 KB |

## What it shows

- **Layout drift: about 11% of points with the contract, 43% without, every run.** All three
  builds without the contract kept Milo's section container, so the block sits at Milo's widths
  and margins, not the design's (1920: 184 vs 220 px from the edge). The contract carries the
  design's widths as a decision; without it, every build drifted back to what Milo already does.
- **The four contract builds landed within 2 points of each other, in React and in Lit.** The
  same contract held two frameworks to the same layout. This is the "same result in any
  framework" claim shown for one block, by building, not by generating.
- **The redesign:** contract builds followed 57 of 60 every time; builds without, 57, 49 and 37.
  See the caveat below before quoting this one.
- **No difference** in accessibility (all 0 of 20) or in the size of each build's own code
  (~0.8 to 1.2 KB). The accessibility floor may be too easy on a block this small to separate them.
- **Framework cost:** React adds about 60 KB gzip to a block whose budget is 1.3 KB; Lit (html
  only) adds about 3 KB. Every React builder flagged it.

## Caveats

- **The token sheet was broken while the builds ran.** 1,692 of 1,772 Spectrum tokens did not
  resolve on the page (a script cut multi-line values; found by two builders, fixed, and every run
  re-measured on the fixed page). Builds without the contract reached for raw Spectrum tokens, hit
  the missing ones and used substitutes; contract builds used the shared and contract tokens,
  which resolved. So the redesign gap is partly this fault. The layout gap is not: it comes from
  the block's width.
- Three runs per arm, one block, one model. A direction, not a rate.
- "Raw values" for contract builds include the contract's own component tokens copied into CSS
  (`--acom-news-margin: 124px`): the contract's literals, not the builder's.
- Contract builds use our class names because the contract names them; builds without do not
  (checked).
- Motion was not scored beyond reduced motion. No builder could watch the stagger run.

## Found along the way

- Live adobe.com: the three News links' screen-reader names describe three other stories
  (authored "Read story | Read story about Adobe brings docs into focus…" under the Firefly story).
- The contract lacks `--acom-news-pad` in its token list (two contract builders found it).
- The shared type role sets heading-5 to a typed-in 24px at desktop, so no build followed the
  redesign's type change there (the 3 of 60 every build missed, ours included).
