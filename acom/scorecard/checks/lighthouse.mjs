// Lighthouse on our machine (local lab): the standard score, run on both harness pages the same
// way. Lighthouse simulates a slow phone (mobile) or a desktop. Median of 5 runs per page. This is
// the number most people already know; the performance check has the finer measurements.
import { chromium } from 'playwright';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import { PAGES, median, metric, serve } from '../lib.mjs';

const PORT = 9333;
const CATEGORIES = ['performance', 'accessibility', 'best-practices'];

export default {
  id: 'lighthouse',
  title: 'Lighthouse on our machine (local lab)',
  what: 'Google Lighthouse, run here on both harness pages, simulated slow phone and desktop, median of 5. Rule: our score no lower than Milo\'s own, within 3 points; timings no worse, within 10%.',
  async run() {
    const server = await serve();
    const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
    const out = [];
    try {
      for (const [vp, config] of [['phone', undefined], ['desktop', desktopConfig]]) {
        const got = {};
        for (const [name, page] of Object.entries(PAGES)) {
          const runs = [];
          for (let i = 0; i < 5; i++) {
            const r = await lighthouse(`${server.base}/${page.file}`, { port: PORT, output: 'json', logLevel: 'error', onlyCategories: CATEGORIES }, config);
            runs.push(r.lhr);
          }
          const m = (f) => median(runs.map(f));
          got[name] = {
            score: m((l) => l.categories.performance.score * 100),
            a11y: m((l) => l.categories.accessibility.score * 100),
            bp: m((l) => l.categories['best-practices'].score * 100),
            lcp: m((l) => l.audits['largest-contentful-paint'].numericValue),
            tbt: m((l) => l.audits['total-blocking-time'].numericValue),
            cls: m((l) => l.audits['cumulative-layout-shift'].numericValue),
            si: m((l) => l.audits['speed-index'].numericValue),
            version: runs[0].lighthouseVersion,
          };
        }
        const { ours, milo } = got;
        const at = ` (${vp})`;
        const r = (x) => Math.round(x);
        out.push(
          metric({ check: 'lighthouse', id: `score-${vp}`, label: `Performance score${at}`, ours: r(ours.score), milo: r(milo.score), rule: 'lte', note: `Lighthouse ${ours.version}. Higher is better.`, slack: 0 }),
          metric({ check: 'lighthouse', id: `a11y-${vp}`, label: `Accessibility score${at}`, ours: r(ours.a11y), milo: r(milo.a11y), note: 'Higher is better.' }),
          metric({ check: 'lighthouse', id: `bp-${vp}`, label: `Best-practices score${at}`, ours: r(ours.bp), milo: r(milo.bp), note: 'Higher is better. Both pages carry the same harness errors.' }),
          metric({ check: 'lighthouse', id: `lcp-${vp}`, label: `Largest contentful paint, simulated${at}`, unit: 'ms', ours: r(ours.lcp), milo: r(milo.lcp), rule: 'lte', slack: r(milo.lcp * 0.1) }),
          metric({ check: 'lighthouse', id: `tbt-${vp}`, label: `Blocking time, simulated${at}`, unit: 'ms', ours: r(ours.tbt), milo: r(milo.tbt), rule: 'lte', slack: Math.max(20, r(milo.tbt * 0.1)) }),
          metric({ check: 'lighthouse', id: `cls-${vp}`, label: `Layout shift${at}`, ours: Number(ours.cls.toFixed(3)), milo: Number(milo.cls.toFixed(3)), rule: 'lte', slack: 0.01, note: 'Lighthouse desktop is 1350px wide, between our usual widths.' }),
          metric({ check: 'lighthouse', id: `si-${vp}`, label: `Speed index, simulated${at}`, unit: 'ms', ours: r(ours.si), milo: r(milo.si), rule: 'lte', slack: r(milo.si * 0.1) }),
        );
        // Scores: higher is better, so flip the comparison (ours must be at least Milo's minus 3).
        const s = out.find((m) => m.id === `score-${vp}`);
        s.status = s.ours >= s.milo - 3 ? 'pass' : 'fail';
        s.note += ' Rule: no lower than Milo\'s own, within 3 points.';
      }
    } finally {
      await browser.close();
      server.close();
    }
    return out;
  },
};
