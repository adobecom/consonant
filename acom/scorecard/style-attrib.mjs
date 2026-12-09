// Where the style and layout time goes: loads Milo's block and ours, plus variants of ours with one
// CSS change each, alternating, and reports Chrome's own counters.
// Usage: node scorecard/style-attrib.mjs [loads, default 9] [phone|desktop]
import { chromium } from 'playwright';
import { PAGES, VIEWPORTS, median, serve } from './lib.mjs';

const N = Number(process.argv[2] ?? 9), vp = process.argv[3] ?? 'phone', viewport = VIEWPORTS[vp];
const VARIANTS = {
  milo: { page: PAGES.milo },
  ours: { page: PAGES.ours },
  ...Object.fromEntries((process.env.VARIANTS ?? '').split(';').filter(Boolean).map((v) => { const [name, from, to] = v.split('=>'); return [name, { page: PAGES.ours, css: (t) => t.split(from).join(to) }]; })),
};
const extra = process.env.ADD_CSS ? { 'ours+css': { page: PAGES.ours, css: (t) => `${t}\n${process.env.ADD_CSS}` } } : {};
Object.assign(VARIANTS, extra);

async function one(browser, base, { page, css }) {
  const ctx = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, reducedMotion: 'no-preference' });
  const p = await ctx.newPage();
  if (css) await p.route(`**${page.own}*.css`, async (route) => { const r = await route.fetch(); await route.fulfill({ response: r, body: css(await r.text()) }); });
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Performance.enable');
  if (viewport.cpu > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: viewport.cpu });
  await p.goto(`${base}/${page.file}`);
  await p.locator(`${page.block} ${page.pause} >> visible=true`).first().waitFor({ timeout: 30000 });
  await p.waitForTimeout(1500);
  const c = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  const dom = await p.evaluate(() => ({ nodes: document.querySelectorAll('*').length, rules: [...document.styleSheets].reduce((n, s) => { try { return n + s.cssRules.length; } catch { return n; } }, 0) }));
  await ctx.close();
  return { style: c.RecalcStyleDuration * 1000, layout: c.LayoutDuration * 1000, styles: c.RecalcStyleCount, layouts: c.LayoutCount, task: c.TaskDuration * 1000, script: c.ScriptDuration * 1000, ...dom };
}
const browser = await chromium.launch(); const server = await serve();
const got = Object.fromEntries(Object.keys(VARIANTS).map((k) => [k, []]));
try { for (let i = 0; i < N; i++) for (const k of (i % 2 ? Object.keys(VARIANTS).reverse() : Object.keys(VARIANTS))) got[k].push(await one(browser, server.base, VARIANTS[k])); }
finally { server.close(); await browser.close(); }
const f = (x) => String(Math.round(x * 10) / 10).padStart(7);
console.log(`${vp}, ${N} loads, medians\n${'variant'.padEnd(14)}  style  layout  style+layout  recalcs layouts    task  script  nodes  rules`);
for (const [k, rs] of Object.entries(got)) { const m = (key) => median(rs.map((r) => r[key])); console.log(`${k.padEnd(14)}${f(m('style'))}${f(m('layout'))}${f(m('style') + m('layout'))}      ${f(m('styles'))}${f(m('layouts'))}${f(m('task'))}${f(m('script'))}${f(m('nodes'))}${f(m('rules'))}`); }
