// Speed and weight of What's New: Milo's own four blocks (rich-content and base-card x4, three
// sections) against ours, same content, same Milo loader, same machine (harness/milo/whats-new-milo.html
// and whats-new.html).
// The median of several loads at each width; the phone runs at 4x slower CPU. Scroll and hover
// cost are measured by scripts/measure-block.mjs --slug=whats-new (they need a scroll, not a load).
import { WN_PAGES, VIEWPORTS, load, median, metric, serve } from '../lib.mjs';

export default {
  id: 'whats-new-performance',
  title: 'What\'s New performance',
  what: 'LCP, CLS, blocking time, style and layout time, block bytes and requests, on load. Rule: ours no worse than Milo\'s own block.',
  async run({ browser, runs }) {
    const server = await serve();
    const out = [];
    try {
      for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
        const got = {};
        for (const [name, page] of Object.entries(WN_PAGES)) {
          const all = [];
          for (let i = 0; i < runs; i++) all.push((await load(browser, server.base, page, viewport)).result);
          const m = (k) => median(all.map((r) => r[k]));
          got[name] = { taskMs: m('taskMs'), lcp: m('lcp'), cls: m('cls'), tbt: m('tbt'), interaction: m('interaction'), styleMs: m('styleMs'), layoutMs: m('layoutMs'), blockBytes: all.at(-1).blockBytes, blockRequests: all.at(-1).blockRequests, nodes: all.at(-1).nodes, errors: [...new Set(all.flatMap((r) => r.errors))] };
        }
        const { ours, milo } = got;
        const at = ` (${vp}${viewport.cpu > 1 ? `, ${viewport.cpu}x slower CPU` : ''})`;
        const r = (x, d = 0) => Number(x.toFixed(d));
        const c = 'whats-new-performance';
        out.push(
          metric({ check: c, id: `main-thread-${vp}`, label: `All main-thread work while loading${at}`, unit: 'ms', ours: r(ours.taskMs, 1), milo: r(milo.taskMs, 1), rule: 'lte', slack: Math.max(3, r(milo.taskMs * 0.1, 1)) }),
          metric({ check: c, id: `lcp-${vp}`, label: `Largest contentful paint${at}`, unit: 'ms', ours: r(ours.lcp), milo: r(milo.lcp), rule: 'lte', slack: Math.max(50, r(milo.lcp * 0.1)), note: !ours.lcp && !milo.lcp ? 'Neither page paints its largest element on load: the block starts below the first screen (1028 px down), as on the live homepage. Nothing to compare here; the live swap measures the page.' : undefined }),
          metric({ check: c, id: `cls-${vp}`, label: `Layout shift${at}`, ours: r(ours.cls, 4), milo: r(milo.cls, 4), rule: 'lte', slack: 0.001 }),
          metric({ check: c, id: `tbt-${vp}`, label: `Blocking time while loading${at}`, unit: 'ms', ours: r(ours.tbt), milo: r(milo.tbt), rule: 'lte', slack: 20 }),
          metric({ check: c, id: `interaction-${vp}`, label: `Click on the featured card's pause: input to next paint${at}`, unit: 'ms', ours: r(ours.interaction), milo: r(milo.interaction), rule: 'lte', slack: 16, note: 'Under 16 ms is not recorded by the browser and reads as 0.' }),
          metric({ check: c, id: `render-${vp}`, label: `Style + layout, whole page${at}`, unit: 'ms', ours: r(ours.styleMs + ours.layoutMs, 1), milo: r(milo.styleMs + milo.layoutMs, 1), rule: 'lte', slack: Math.max(2, r((milo.styleMs + milo.layoutMs) * 0.1, 1)) }),
          metric({ check: c, id: `nodes-${vp}`, label: `DOM nodes in the block (Milo: all four of its blocks)${at}`, ours: ours.nodes, milo: milo.nodes, rule: 'lte', slack: 8, note: 'Slack is the 8 chevron nodes (an SVG and its path on 4 links), kept by owner decision d-wn-nodes, 2026-12-07.' }),
          metric({ check: c, id: `errors-${vp}`, label: `Script errors ours adds over Milo's page${at}`, ours: ours.errors.filter((e) => !milo.errors.includes(e)).length, rule: 'zero', note: `Ours only: ${ours.errors.filter((e) => !milo.errors.includes(e)).join('; ') || 'none'}.` }),
        );
        if (vp === 'desktop') out.push(
          metric({ check: c, id: 'block-bytes', label: 'Block JS + CSS, gzip (Milo: rich-content + base-card)', unit: 'B', ours: ours.blockBytes, milo: milo.blockBytes, rule: 'lte', note: 'The block\'s own files. The shared sheet is counted once, on the router marquee\'s lines.' }),
          metric({ check: c, id: 'block-requests', label: 'Requests for the block\'s own files', ours: ours.blockRequests, milo: milo.blockRequests, rule: 'lte' }),
        );
      }
    } finally { server.close(); }
    return out;
  },
};
