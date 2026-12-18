#!/usr/bin/env node
// Tabs' motion against Milo's (staggered-intro-merch-cards, C2-22): when a panel opens, its merch
// cards rise 16px and fade in over 0.5s, each 0.1s after the one before (Milo tabs.css:492-513).
// On the test pages (harness/milo/tabs.html and tabs-dark.html, ours under Milo's name; *-milo.html,
// Milo's), whose panels hold three stand-in merch-card elements, at 1440 and 375:
//   - a tab switch: every shown card's rise (transform y) and opacity, with all the panel's card
//     animations frozen at the same moments, within 0.5px and 0.02 of Milo's;
//   - the first panel at load moves too, as Milo's does;
//   - only transform and opacity animate; the entering mark goes when the cards are done;
//   - reduced motion: nothing animates and every card rests where the motion ends.
//   node scripts/check-tabs-motion.mjs
import { chromium } from 'playwright';
import { start } from './serve-milo.mjs';

const PORT = 6087;
const WIDTHS = { desktop: { width: 1440, height: 900 }, phone: { width: 375, height: 800 } };
const MOMENTS = [0, 50, 150, 250, 350, 450, 600, 750, 900];
const CASES = [
  { page: 'tabs', tab: '#tab-filter-3', panel: '#tab-panel-filter-3' },
  { page: 'tabs-dark', tab: '#tab-compare-plans-2', panel: '#tab-panel-compare-plans-2' },
];

const server = await start(PORT);
const browser = await chromium.launch();
const problems = [];
let checks = 0;
const expect = (ok, what) => { checks++; if (!ok) problems.push(what); };

async function open(file, viewport, reduced = false) {
  const phone = viewport.width < 768;
  const ctx = await browser.newContext({ viewport, reducedMotion: reduced ? 'reduce' : 'no-preference', isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${PORT}/${file}`);
  await page.locator('.tabs[data-block-status="loaded"]').first().waitFor({ state: 'attached' });
  await page.waitForTimeout(300);
  return { ctx, page };
}

/** Click the tab, then freeze the opened panel's card animations at each moment and read the cards. */
const sampleSwitch = (page, { tab, panel }, moments) => page.evaluate(({ tab, panel, moments }) => {
  document.querySelector(tab).click();
  const root = document.querySelector(panel);
  const cards = [...root.querySelectorAll('merch-card')].filter((c) => c.getClientRects().length);
  const anims = cards.flatMap((c) => c.getAnimations());
  anims.forEach((a) => a.pause());
  const read = () => cards.map((c) => ({ y: Math.round(new DOMMatrixReadOnly(getComputedStyle(c).transform).m42 * 10) / 10, opacity: Math.round(parseFloat(getComputedStyle(c).opacity) * 100) / 100 }));
  const steps = moments.map((t) => { anims.forEach((a) => { a.currentTime = t; }); return read(); });
  const props = [...new Set(anims.flatMap((a) => a.effect.getKeyframes().flatMap((k) => Object.keys(k).filter((x) => !['offset', 'easing', 'composite', 'computedOffset'].includes(x)))))];
  anims.forEach((a) => a.play());
  return { cards: cards.length, running: anims.length, steps, props };
}, { tab, panel, moments });

for (const [where, viewport] of Object.entries(WIDTHS)) {
  for (const c of CASES) {
    const at = `${c.page} ${where}`;
    const ours = await open(`${c.page}.html`, viewport);
    const milo = await open(`${c.page}-milo.html`, viewport);
    // At load: the first panel's cards move in both.
    const load = await Promise.all([ours, milo].map(({ page }) => page.evaluate(() => document.querySelectorAll('merch-card').length && [...document.querySelectorAll('merch-card')].filter((m) => m.getClientRects().length).some((m) => m.getAnimations().length || parseFloat(getComputedStyle(m).opacity) < 1))));
    expect(load[0] === load[1], `${at}: at load ours moves ${load[0]}, Milo ${load[1]}`);
    await Promise.all([ours, milo].map(({ page }) => page.waitForTimeout(1200)));
    const [o, m] = [await sampleSwitch(ours.page, c, MOMENTS), await sampleSwitch(milo.page, c, MOMENTS)];
    expect(o.cards > 0 && o.cards === m.cards, `${at}: ${o.cards} cards shown, Milo ${m.cards}`);
    expect(o.running === o.cards && m.running === m.cards, `${at}: animating ${o.running} of ${o.cards}, Milo ${m.running} of ${m.cards}`);
    expect(m.steps[0].some((x) => x.y > 1), `${at}: Milo's cards did not start low (${JSON.stringify(m.steps[0])})`);
    MOMENTS.forEach((t, i) => (m.steps[i] ?? []).forEach((mc, k) => {
      const oc = o.steps[i]?.[k];
      expect(oc && Math.abs(oc.y - mc.y) <= 0.5 && Math.abs(oc.opacity - mc.opacity) <= 0.02, `${at}: card ${k + 1} at ${t}ms: ours y ${oc?.y} opacity ${oc?.opacity}, Milo y ${mc.y} opacity ${mc.opacity}`);
    }));
    expect(o.props.every((p) => ['transform', 'opacity'].includes(p)), `${at}: animates ${o.props}`);
    await ours.page.waitForTimeout(1200);
    const after = await ours.page.evaluate((panel) => ({ marked: document.querySelector(panel).classList.contains('acom-tabs-entering'), moving: [...document.querySelectorAll(`${panel} merch-card`)].filter((x) => x.getAnimations().length).length }), c.panel);
    expect(!after.marked && !after.moving, `${at}: after the rise, marked ${after.marked}, ${after.moving} cards still animating`);
    await ours.ctx.close(); await milo.ctx.close();
    // Reduced motion: nothing animates, the cards rest where the motion ends.
    const r = await open(`${c.page}.html`, viewport, true);
    const still = await r.page.evaluate(({ tab, panel }) => {
      document.querySelector(tab).click();
      const cards = [...document.querySelectorAll(`${panel} merch-card`)].filter((x) => x.getClientRects().length);
      return { cards: cards.length, moving: cards.filter((x) => x.getAnimations().length).length, off: cards.filter((x) => getComputedStyle(x).transform !== 'none' || getComputedStyle(x).opacity !== '1').length };
    }, c);
    expect(still.cards > 0 && !still.moving && !still.off, `${at} reduced: ${JSON.stringify(still)}`);
    await r.ctx.close();
  }
}
await browser.close(); server.close();
if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); console.log(`\n${problems.length} of ${checks} checks fail`); process.exitCode = 1; }
else console.log(`Tabs' motion holds against Milo's: ${checks} checks at 1440 and 375, CC Pro plans and Photoshop.`);
