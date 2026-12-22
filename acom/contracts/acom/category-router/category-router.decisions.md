# category-router: decisions

Generated from `category-router.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**1 waiting, 1 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For owner

### Raise the category router JS budget by about 40 B gzip (2,835 to about 2,875) to match Milo analytics labels and hover event, or keep ours?

- **What differs:** Analytics: Milo elastic-carousel labels each card <title>-<n>--<category> and sends one hover event per page (user-hover|<section>|<block>). Ours labels <category>-<n>--<title> and sends no hover event. The fix (category-router WORKLOG 29, C2-70) adds about 40 B gzip and the block is at its JS budget (2,835; 2,875 with the fix). Until decided, check:wiring pins the two differences.
- **Recommendation:** go. Reports would split on every card label and lose the hover event, and nothing on the page shows it. 40 B is 1.4% of the block.
- **Answer:** ☐ go ☐ no-go
- `d-cr-analytics-budget`

## Answered

### Add Korea's free-trial rule to the category router, raising its JS budget by about 64 B gzip (2,835 to about 2,900), or leave it out while its content has no buttons?

- **What differs:** Milo's elastic-carousel applies Korea's free-trial rule to authored buttons (decorateButtons); ours doesn't. The live content has no button in this block (only plain links), so nothing differs today.
- **Recommendation:** no-go. No button is authored in this block today, so the rule has nothing to remove; raising a budget for a case with no content isn't worth it. Revisit if authors add a CTA here.
- **Answer:** no-go, owner (Matt), Dec 22: no-go, 2026-12-22
- `d-cr-kr-rule`
