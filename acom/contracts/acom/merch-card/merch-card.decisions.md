# merch-card: decisions

Generated from `merch-card.defs.json` by `scripts/decisions.mjs`. Change the contract, not this file.

**2 waiting, 0 answered.** "Go" means take the change. "No-go" means keep what the redesign has, as an adobe.com override.

## For design

### The top card's corners: take Spectrum's 16 (corner-radius-800, the shell's own) instead of the design's 12, which Spectrum's scale does not have?

- **What differs:** The top card's 12 px radius is a literal: Spectrum's scale has 10 and 16.
- **Measured:** design: Top of Card radius 12 (merch-card.figma.evidence.json, 1280)
- **Recommendation:** go. Spectrum's scale has 10 and 16; a 12 means a new acom token for one corner. Inside the shell's 4 px inset, 16 reads close to 12.
- **Answer:** ☐ go ☐ no-go
- `d-mc-radius`

### Should the add-on show its price (live shows US$34.99/mo beside 'Add a free trial of Adobe Stock.'), as M@S does, or the words alone, as designed?

- **What differs:** The add-on's price is not drawn. Live M@S writes three add-on prices (annual prepaid, monthly, annual billed monthly) and shows the one matching the card's plan beside the words; the design shows the words alone.
- **Recommendation:** go. Words alone, as designed; if the price comes back, the card shows only the one matching its plan, as M@S does.
- **Answer:** ☐ go ☐ no-go
- `d-mc-addon-price`
