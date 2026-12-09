// The pause control's input-to-paint time (the INP candidate), repeated: N loads of each block per
// width, alternating, on the scorecard's harness pages. The scorecard runs one load per block; this
// says whether a gap is real. Usage: node scorecard/pause-repeat.mjs [loads per block, default 20]
import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'node:fs';
import { PAGES, VIEWPORTS, load, median, serve } from './lib.mjs';

const N = Number(process.argv[2] ?? 20);
const q = (xs, p) => { const s = [...xs].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
function ci(a, b, reps = 4000) {
  const d = [];
  for (let i = 0; i < reps; i++) {
    const ra = a.map(() => a[Math.floor(Math.random() * a.length)]);
    const rb = b.map(() => b[Math.floor(Math.random() * b.length)]);
    d.push(median(ra) - median(rb));
  }
  return [q(d, 0.025), q(d, 0.975)];
}
const browser = await chromium.launch();
const server = await serve();
const out = { date: new Date().toISOString(), loads: N, viewports: {} };
try {
  for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
    const got = { milo: [], ours: [] };
    for (let i = 0; i < N; i++) for (const name of i % 2 ? ['ours', 'milo'] : ['milo', 'ours']) got[name].push((await load(browser, server.base, PAGES[name], viewport)).result.interaction);
    const [lo, hi] = ci(got.ours, got.milo);
    out.viewports[vp] = { ours: got.ours, milo: got.milo, oursMedian: median(got.ours), miloMedian: median(got.milo), oursP75: q(got.ours, 0.75), miloP75: q(got.milo, 0.75), gapMedian: median(got.ours) - median(got.milo), gap95: [lo, hi] };
    console.log(`${vp.padEnd(8)} ours median ${median(got.ours)} ms (p75 ${q(got.ours, 0.75)})  milo median ${median(got.milo)} ms (p75 ${q(got.milo, 0.75)})  gap ${median(got.ours) - median(got.milo)} ms, 95% ${lo} to ${hi}`);
  }
} finally { server.close(); await browser.close(); }
mkdirSync('generated/scorecard', { recursive: true });
writeFileSync('generated/scorecard/pause-repeat.json', `${JSON.stringify(out, null, 2)}\n`);
