// Layout shift at every width that matters, not just the two the performance check loads. The
// router marquee's controls shifted 0.18 between 1280 and ~1440px while 1440 itself read 0 (found
// 2026-12-02 by Lighthouse at 1350). Median of 5 loads per width, judged; the worst load is shown.
// About 1 load in 12, on either block, the harness paints the authored rows before any block has
// decorated them (a 0.3-0.4 shift at ~12 ms). That is the loader, not a block, so the median rules.
import { PAGES, median, metric, serve } from '../lib.mjs';

const WIDTHS = [390, 768, 1024, 1280, 1350, 1440, 1600, 1920];

async function cls(browser, base, page, width) {
  const ctx = await browser.newContext({ viewport: { width, height: 940 } });
  const p = await ctx.newPage();
  await p.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await p.goto(`${base}/${page.file}`);
  await p.waitForTimeout(2000);
  const v = await p.evaluate(() => window.__cls);
  await ctx.close();
  return v;
}

export default {
  id: 'stability',
  title: 'Layout shift at every width',
  what: 'Median layout shift of 5 loads at 8 widths from phone to wide desktop, for both blocks. Rule: ours under 0.1 (Google\'s "good") at every width, and no worse than Milo\'s own.',
  async run({ browser }) {
    const server = await serve();
    const out = [];
    try {
      for (const width of WIDTHS) {
        const med = {}, worst = {};
        for (const [name, page] of Object.entries(PAGES)) {
          const all = [];
          for (let i = 0; i < 5; i++) all.push(await cls(browser, server.base, page, width));
          med[name] = Number(median(all).toFixed(3));
          worst[name] = Number(Math.max(...all).toFixed(3));
        }
        const m = metric({ check: 'stability', id: `cls-${width}`, label: `Layout shift at ${width}px`, ours: med.ours, milo: med.milo, rule: 'lte', slack: 0.01, note: `Median of 5. Worst load: ours ${worst.ours}, Milo's ${worst.milo}.` });
        if (med.ours >= 0.1) { m.status = 'fail'; m.note += ' Over 0.1, Google\'s line for "good".'; }
        out.push(m);
      }
    } finally { server.close(); }
    return out;
  },
};
