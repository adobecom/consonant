---
name: scorecard
description: Run the acom scorecard (our blocks against Milo's own: speed, weight, accessibility, pixels, existing checks, and the separate current-Milo token section), read what changed since the last run, log findings, and refresh the Figma panel. Use after a change to an acom block, atom, token or the pipeline, before a leadership update, or to check the nightly trend. Arg: --quick (1 load, no history, no Figma) | --only=<check> | nothing for the full routine.
---

# scorecard: measure, record, show

The scorecard lives in `acom/scorecard/` (read its `README.md` once). It compares our block with
Milo's own as it ships, in the same harness. This skill is the routine around it, so every run
ends with the same records: `history.jsonl`, `published.json` (feeds the stakeholder dashboard,
`apps/scorecard`, `npm run scorecard:dev`), `FINDINGS.md`, and the Figma panel. If a new check or
open item should reach leadership, add its plain-language row in `apps/scorecard/src/story.js`.

## Two states, never mixed

- **Future state: acom** (Spectrum 2 + `--acom-*`). Performance, accessibility, visual, gates.
- **Current Milo on S2A tokens** (the token section, MWPW-206973). It answers claims about Milo
  today. It never decides which tokens acom carries.

Write findings factually: what was measured, what changed, what is open. No heat, no names.

## Lab and field, both

`acom/scorecard/MEASUREMENT.md` is the map of every way adobe.com's speed is measured (local lab,
remote lab, field / RUM) and who owns each. Keep it current: when a new tool shows up on the live
page or in Milo, add a row. Re-check the live homepage's scripts and beacons now and then with a
headed Chrome (headless is blocked), as that file describes. A number from the field check is
Milo's live page, a baseline; never present it as ours.

## Steps

1. **Build.** `cd acom && npm run build`. The scorecard measures what is built.
2. **Run.**
   - Full: `npm run scorecard` (5 loads per number; ~5 min; adds one line to `history.jsonl`).
   - `--quick`: `npm run scorecard -- --runs=1 --no-history`. Stop after step 3; no records.
   - `--only=<check>`: add `--no-history` too, so a partial run never sits in the trend.
3. **Read** `acom/generated/scorecard/latest.json`. For every `fail`, every `regressed`, and every
   `error`: say what moved, by how much, and since which commit. Re-run a surprising number once
   at `--runs=9 --no-history` before calling it real; lab timings wobble by a millisecond or two.
4. **Investigate before fixing.** Measure a fix with overrides (`serve({ overrides })` in
   `lib.mjs`) and judge the whole quantity (style + layout, all main-thread work), never one
   bucket: a change can move work without saving any. Keep a fix only if pixels hold (0.000%
   against the previous build) and the gates still pass.
5. **Log** in `acom/scorecard/FINDINGS.md`: a new `## <date> · <what>` section at the top when
   something changed (Fixed / Better than Milo's own / Open / Current Milo), full sentences, real
   numbers. If nothing changed, leave it.
6. **Refresh Figma** (full runs only). `node scorecard/figma-panel.mjs > <scratchpad>/panel.js`,
   then pass that file's whole text to `figma_execute` (figma-console; open the s2a-toolkit
   plugin in file `BbK14RqKK7Cz1NoXl8AVnj` first, timeout 120000). It rebuilds the section tagged
   `acom-scorecard=panel` in place on the "Homepage rebuild" page. Screenshot the frame to check.
   Never edit the panel by hand.
7. **Records.** One line in `acom/STATUS.md` if a finding changed; a WORKLOG entry under the
   block's contract when the block itself changed. Don't commit unless asked.
8. **Report** with a TL;DR: pass / fail / changed counts, then each fail or change in a sentence.

## Adding a block or a check

- A new block: add it to `PAGES` in `lib.mjs` and to the harness, then extend the checks.
- A new check: a file in `scorecard/checks/` (shape in the README). Add its section to
  `figma-panel.mjs` so the board shows it.
