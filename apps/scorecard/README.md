# Scorecard dashboard

The acom scorecard, drawn for people who don't read performance traces: stakeholders and leadership.
One page answers "is the rebuilt router marquee better than the one that is live?"

```
npm run scorecard:dev     # http://localhost:6040
npm run scorecard:build   # dist/apps/scorecard
```

## Where the numbers come from

- `acom/scorecard/published.json`: the last recorded run, in full. `npm run scorecard` (in `acom/`)
  writes it on every recorded run; `--no-history` runs leave it alone. The nightly job commits it.
- `acom/scorecard/history.jsonl`: one line per recorded run, for the trend charts.

The dashboard never measures anything itself. To change a number, rerun the scorecard.

## Where the words come from

`src/story.js` holds every sentence that explains a measure: which measures go in the head-to-head
chart, their plain names, which way is better, and why each open item is open. Add a check to the
scorecard, then add its row here if leadership should see it.

## Page order

1. The verdict: better / same / worse across the head-to-head measures, plus five headline tiles.
2. How to read this page (lab vs field, lower is better, Core Web Vitals).
3. The live homepage today (Chrome UX Report): the bar the rebuild has to clear. Milo's numbers, not ours.
4. Head to head: ours vs Milo's own block, % better or worse.
5. Layout shift at eight widths.
6. Every recorded run.
7. Where ours is behind, and why.
8. Quality gates.
9. Kept apart: the current-Milo token question (MWPW-206973).
10. Every number, as tables.

Colors are the dataviz reference palette (blue = ours / better, orange = Milo's, red = worse),
validated for color blindness in light and dark. Status always carries an icon and a word.
