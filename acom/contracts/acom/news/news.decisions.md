# news: decisions

Generated from `news.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**4 waiting, 0 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For content authors

### Fix the three link names in the news fragment so each names its own story (WCAG 2.4.4)?

- **What differs:** The live page's link names describe a different story from each item ('Read story about Adobe brings docs into focus…' under 'Create and edit videos…'). Ours, like Milo, reads the authored name.
- **Recommendation:** go. A screen-reader user hears the wrong story's name; the fix is authoring only.
- **Answer:** ☐ go ☐ no-go
- `d-news-link-names`

## For design

### Should the phone eyebrow be label (14/18) as the 375 frame draws, or eyebrow (16/20) as every other width and Milo?

- **What differs:** The design's phone frame sets 'Adobe News' in label (14/18); every other width, and Milo, in eyebrow (16/20). Ours keeps eyebrow.
- **Recommendation:** no-go. One role at every width, as the other widths and the live page; the phone frame looks like a leftover.
- **Answer:** ☐ go ☐ no-go
- `d-news-phone-eyebrow`

## For owner

### Make the quiet link one shared part (an own atom in the shared sheet) now, or when a third block needs it?

- **What differs:** The quiet link with a chevron is now in two blocks (What's New's acom-wn-link, News's acom-news-link), copied: about 12 lines.
- **Recommendation:** go. Make it shared when a third block needs it (the profile's rule for scripts): today's copy is 12 lines, and moving What's New's link means re-running its overlays.
- **Answer:** ☐ go ☐ no-go
- `d-news-link-shared`

### Measure News against Milo's news files plus the shared code and page styles they use (1312 JS, 1177 CSS), as What's New's budget was (d-wn-budget)?

- **What differs:** Ours is 930 B JS and 868 B CSS gzip; Milo's news files alone are 885 and 582, but they lean on decorate.js and the page's type and link styles for every part.
- **Recommendation:** go. Like for like: those rules are what draw Milo's news. Against them ours is 382 B lighter in JS and 309 B in CSS; against the files alone it is 45 and 286 B heavier.
- **Answer:** ☐ go ☐ no-go
- `d-news-budget`
