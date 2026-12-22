# category-router: decisions

Generated from `category-router.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**0 waiting, 1 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## Answered

### Add Korea's free-trial rule to the category router, raising its JS budget by about 64 B gzip (2,835 to about 2,900), or leave it out while its content has no buttons?

- **What differs:** Milo's elastic-carousel applies Korea's free-trial rule to authored buttons (decorateButtons); ours doesn't. The live content has no button in this block (only plain links), so nothing differs today.
- **Recommendation:** no-go. No button is authored in this block today, so the rule has nothing to remove; raising a budget for a case with no content isn't worth it. Revisit if authors add a CTA here.
- **Answer:** no-go, owner (Matt), Dec 22: no-go, 2026-12-22
- `d-cr-kr-rule`
