// The live /pricing.html opened with Milo's filter bar ('milo') or ours in its place ('ours'), for
// scorecard/pricing-swap.mjs and scripts/check-pricing.mjs. Ours goes in where Milo builds its bar:
// Milo's merch-card-collection-autoblock.js is served with its call to buildProductPricingBar()
// replaced by our buildBar() (same groups, placeholders and translated names); our CSS and the
// shared sheet go in the head as a page carrying our block links them. Beacons blocked; the
// browser's own user agent.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BEACONS } from './live-swap.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
export const PRICING_URL = 'https://www.adobe.com/pricing.html';
export const bundle = (await build({
  stdin: { contents: "import { buildBar } from './src/blocks/pricing/pricing.js'; window.acomPricingBar = buildBar;", resolveDir: PKG },
  bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, logLevel: 'warning',
})).outputFiles[0].text;
export const css = `${readFileSync(join(PKG, 'milo/styles/acom-shared.css'), 'utf8')}\n${readFileSync(join(PKG, 'milo/blocks/acom-pricing/acom-pricing.css'), 'utf8')}`;
const CALL = 'const bar = buildProductPricingBar(collection, groups);';
const OURS = "const bar = window.acomPricingBar(barGroups(groups), collection.data.placeholders || {}, (k) => replaceKey(k, getFedsPlaceholderConfig()));";


export async function openPricing(browser, arm, width, observe) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, isMobile: width < 800, hasTouch: width < 800 });
  let swapped = false;
  await ctx.route('**/*', async (r) => {
    const u = r.request().url();
    if (BEACONS.some((re) => re.test(u))) return r.abort();
    if (arm === 'ours' && u.includes('/merch-card-collection-autoblock/merch-card-collection-autoblock.js')) {
      const res = await r.fetch(); const body = await res.text();
      if (!body.includes(CALL)) throw new Error('Milo changed: the bar call is not where the swap expects it');
      swapped = true;
      return r.fulfill({ response: res, body: body.replace(CALL, OURS) });
    }
    return r.continue();
  });
  const page = await ctx.newPage();
  if (observe) await page.addInitScript(observe);
  await page.addInitScript(() => { navigator.sendBeacon = () => true; });
  if (arm === 'ours') {
    await page.addInitScript(bundle);
    await page.addInitScript((text) => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = text; document.head.append(s); }); }, css);
  }
  return { ctx, page, swapped: () => swapped };
}
