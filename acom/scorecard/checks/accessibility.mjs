// Accessibility: axe-core (what Milo's Nala tests run, on 37 of their tests) on both blocks at
// both widths, plus our own floor of 10 items from production (check-blocks-browser.mjs, a gate).
import { AXE, PAGES, VIEWPORTS, load, metric, serve } from '../lib.mjs';

export default {
  id: 'accessibility',
  title: 'Accessibility',
  what: 'axe-core WCAG 2.2 A/AA on the block, at both widths. Rule: no serious or critical problems, and no more problems than Milo\'s own block.',
  async run({ browser }) {
    const server = await serve();
    const out = [];
    try {
      for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
        const got = {};
        for (const [name, page] of Object.entries(PAGES)) {
          const { page: p, ctx } = await load(browser, server.base, page, { ...viewport, cpu: 1 }, { keep: true, interact: false });
          await p.addScriptTag({ content: AXE });
          got[name] = await p.evaluate(async (sel) => {
            const r = await window.axe.run(document.querySelector(sel), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
            return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
          }, page.block);
          await ctx.close();
        }
        const severe = (v) => v.filter((x) => x.impact === 'serious' || x.impact === 'critical');
        const list = (v) => v.map((x) => `${x.id} (${x.impact}, ${x.nodes})`).join('; ');
        out.push(
          metric({ check: 'accessibility', id: `axe-severe-${vp}`, label: `Serious or critical problems (${vp})`, ours: severe(got.ours).length, milo: severe(got.milo).length, rule: 'zero', note: list(severe(got.ours)) }),
          metric({ check: 'accessibility', id: `axe-all-${vp}`, label: `All axe problems (${vp})`, ours: got.ours.length, milo: got.milo.length, rule: 'lte', note: `ours: ${list(got.ours) || 'none'} · Milo: ${list(got.milo) || 'none'}` }),
        );
      }
    } finally { server.close(); }
    return out;
  },
};
