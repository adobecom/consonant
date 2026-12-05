// Speed and weight: Milo's own router marquee against ours, same content, same Milo loader, same
// machine. The median of several loads at each width; the phone runs at 4x slower CPU.
// Milo logs LCP and CLS from real visits (libs/utils/logWebVitals.js); this adds blocking time,
// the interaction, style and layout time, and the block's own bytes, in the lab.
import { PAGES, VIEWPORTS, load, median, metric, serve } from '../lib.mjs';

export default {
  id: 'performance',
  title: 'Performance',
  what: 'LCP, CLS, blocking time, interaction, style and layout time, block bytes and requests. Rule: ours no worse than Milo\'s own block.',
  async run({ browser, runs }) {
    const server = await serve();
    const out = [];
    try {
      for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
        const got = {};
        for (const [name, page] of Object.entries(PAGES)) {
          const all = [];
          for (let i = 0; i < runs; i++) all.push((await load(browser, server.base, page, viewport)).result);
          const m = (k) => median(all.map((r) => r[k]));
          got[name] = { taskMs: m('taskMs'), scriptMs: m('scriptMs'), lcp: m('lcp'), cls: m('cls'), tbt: m('tbt'), interaction: m('interaction'), styleMs: m('styleMs'), layoutMs: m('layoutMs'), blockBytes: all.at(-1).blockBytes, sharedBytes: all.at(-1).sharedBytes, blockRequests: all.at(-1).blockRequests, nodes: all.at(-1).nodes, errors: [...new Set(all.flatMap((r) => r.errors))] };
        }
        const { ours, milo } = got;
        const at = ` (${vp}${viewport.cpu > 1 ? `, ${viewport.cpu}x slower CPU` : ''})`;
        const r = (x, d = 0) => Number(x.toFixed(d));
        out.push(
          metric({ check: 'performance', id: `main-thread-${vp}`, label: `All main-thread work while loading${at}`, unit: 'ms', ours: r(ours.taskMs, 1), milo: r(milo.taskMs, 1), rule: 'lte', slack: Math.max(3, r(milo.taskMs * 0.1, 1)), note: 'Script, style, layout and everything else the page did until it was ready, plus 1.5 s. The fairest single number.' }),
          metric({ check: 'performance', id: `script-${vp}`, label: `…of which script${at}`, unit: 'ms', ours: r(ours.scriptMs, 1), milo: r(milo.scriptMs, 1), rule: 'info' }),
          metric({ check: 'performance', id: `lcp-${vp}`, label: `Largest contentful paint${at}`, unit: 'ms', ours: r(ours.lcp), milo: r(milo.lcp), rule: 'lte', slack: Math.max(50, r(milo.lcp * 0.1)) }),
          metric({ check: 'performance', id: `cls-${vp}`, label: `Layout shift${at}`, ours: r(ours.cls, 4), milo: r(milo.cls, 4), rule: 'lte', slack: 0.001 }),
          metric({ check: 'performance', id: `tbt-${vp}`, label: `Blocking time while loading${at}`, unit: 'ms', ours: r(ours.tbt), milo: r(milo.tbt), rule: 'lte', slack: 20 }),
          metric({ check: 'performance', id: `interaction-${vp}`, label: `Pause control: input to next paint${at}`, unit: 'ms', ours: r(ours.interaction), milo: r(milo.interaction), rule: 'lte', slack: 16, note: 'The INP candidate. Under 16 ms is not recorded by the browser and reads as 0.' }),
          // Judged together: a change can move work between style and layout without saving any
          // (replacing 1cap with a fixed margin did exactly that, 2026-12-02). The parts are tracked.
          metric({ check: 'performance', id: `render-${vp}`, label: `Style + layout, whole page${at}`, unit: 'ms', ours: r(ours.styleMs + ours.layoutMs, 1), milo: r(milo.styleMs + milo.layoutMs, 1), rule: 'lte', slack: Math.max(2, r((milo.styleMs + milo.layoutMs) * 0.1, 1)) }),
          metric({ check: 'performance', id: `style-${vp}`, label: `…of which style recalculation${at}`, unit: 'ms', ours: r(ours.styleMs, 1), milo: r(milo.styleMs, 1), rule: 'info' }),
          metric({ check: 'performance', id: `layout-${vp}`, label: `…of which layout${at}`, unit: 'ms', ours: r(ours.layoutMs, 1), milo: r(milo.layoutMs, 1), rule: 'info' }),
          metric({ check: 'performance', id: `nodes-${vp}`, label: `DOM nodes in the block${at}`, ours: ours.nodes, milo: milo.nodes, rule: 'lte', slack: 0 }),
          // The harness runs offline, so both pages log the same errors from Milo's loader (marketing
          // scripts it can't reach). What counts is an error ours has and Milo's page does not.
          metric({ check: 'performance', id: `errors-${vp}`, label: `Script errors ours adds over Milo's page${at}`, ours: ours.errors.filter((e) => !milo.errors.includes(e)).length, rule: 'zero', note: `Both pages: ${milo.errors.filter((e) => ours.errors.includes(e)).join('; ') || 'none'}. Ours only: ${ours.errors.filter((e) => !milo.errors.includes(e)).join('; ') || 'none'}.` }),
        );
        if (vp === 'desktop') out.push(
          metric({ check: 'performance', id: 'block-bytes', label: 'Block JS + CSS, gzip', unit: 'B', ours: ours.blockBytes, milo: milo.blockBytes, rule: 'lte', note: 'The block\'s own files. Since 2026-12-05 the hero\'s CSS file also carries the shared sheet (Spectrum 2, the shared parts and the semantic layer), so ours includes it; Milo\'s block still leans on Milo\'s site-wide styles.css, not counted.' }),
          metric({ check: 'performance', id: 'shared-bytes', label: 'Shared Spectrum 2 sheet, gzip', unit: 'B', ours: ours.sharedBytes, rule: 'info', note: 'acom-shared.css as a separate file: none on this page, as the hero carries the sheet in its own CSS (2026-12-05); a page without the hero loads it once. Milo\'s equivalent is its site-wide c2/styles.css (11.6 KB gzip on the live homepage, scorecard/ledger.mjs), which the page loads either way.' }),
          metric({ check: 'performance', id: 'block-requests', label: 'Requests for the block\'s own files', ours: ours.blockRequests, milo: milo.blockRequests, rule: 'lte' }),
        );
      }
    } finally { server.close(); }
    return out;
  },
};
