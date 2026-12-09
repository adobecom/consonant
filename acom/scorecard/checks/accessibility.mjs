// Accessibility: axe-core (what Milo's Nala tests run, on 37 of their tests) on every block, ours
// and Milo's, at both widths. The contracts' floors are proven item by item elsewhere
// (check-blocks-browser.mjs for the router marquee, check-a11y.mjs for the rest; gates).
// The router marquee keeps its first ids (axe-severe-desktop …) so its history carries on.
import { AXE, PAGES, CR_PAGES, WN_PAGES, SP_PAGES, VIEWPORTS, load, metric, serve } from '../lib.mjs';

const SETS = { '': ['Router marquee', PAGES], 'cr-': ['Category router', CR_PAGES], 'wn-': ["What's New", WN_PAGES], 'sp-': ['Social Proof', SP_PAGES] };

export default {
  id: 'accessibility',
  title: 'Accessibility',
  what: 'axe-core WCAG 2.2 A/AA on each block, at both widths. Rule: no serious or critical problems, and no more problems than Milo\'s own block.',
  async run({ browser }) {
    const server = await serve();
    const out = [];
    try {
      for (const [prefix, [title, PAGES]] of Object.entries(SETS)) for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
        const got = {};
        for (const [name, page] of Object.entries(PAGES)) {
          const { page: p, ctx } = await load(browser, server.base, page, { ...viewport, cpu: 1 }, { keep: true, interact: false });
          await p.addScriptTag({ content: AXE });
          got[name] = await p.evaluate(async (sel) => {
            const r = await window.axe.run(document.querySelectorAll(sel), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
            return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
          }, page.block);
          await ctx.close();
        }
        const severe = (v) => v.filter((x) => x.impact === 'serious' || x.impact === 'critical');
        const list = (v) => v.map((x) => `${x.id} (${x.impact}, ${x.nodes})`).join('; ');
        out.push(
          metric({ check: 'accessibility', id: `${prefix}axe-severe-${vp}`, label: `${title}: serious or critical problems (${vp})`, ours: severe(got.ours).length, milo: severe(got.milo).length, rule: 'zero', note: list(severe(got.ours)) }),
          metric({ check: 'accessibility', id: `${prefix}axe-all-${vp}`, label: `${title}: all axe problems (${vp})`, ours: got.ours.length, milo: got.milo.length, rule: 'lte', note: `ours: ${list(got.ours) || 'none'} · Milo: ${list(got.milo) || 'none'}` }),
        );
      }
    } finally { server.close(); }
    return out;
  },
};
