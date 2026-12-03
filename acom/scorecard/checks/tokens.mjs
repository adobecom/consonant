// Token overhead: does shipping the full token set (css/dev) instead of the minimal one (css/core)
// make adobe.com heavier, slower, or look different? Claim under test (MWPW-206973): the extra
// tokens are "redundant overhead (bad for performance and maintenance) and regression risk".
//
// Method: Milo's own token sync (update-s2a-styles.js, run unmodified in a sandbox) patches Milo's
// own styles.css from each token set, exactly as its automated PR would. The same Milo page (its own
// router marquee) is then served with each result and measured the same way.
//   milo-now   styles.css as committed in Milo today (0.0.21, synced from css/dev)
//   core       what the sync produces from tokens 0.0.24 css/core
//   dev        what the sync produces from tokens 0.0.24 css/dev
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import { PAGES, VIEWPORTS as BASE, diff, gz, load, median, metric, serve } from '../lib.mjs';

// The tablet fix moves tokens from the 1024 breakpoint to 768, so a width between them is where a
// change would show. 900 is inside it.
const VIEWPORTS = { desktop: BASE.desktop, tablet: { width: 900, height: 1200, cpu: 1 }, phone: BASE.phone };
import { syncStyles } from '../milo-sync.mjs';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const TOKENS = join(ROOT, 'dist/packages/tokens/css');
const MILO_LIBS = join(ROOT, 'context/milo/libs');
const STYLES = '/libs/c2/styles/styles.css';

/** Every --s2a-* declaration, keyed by where it applies (:root, .dark, a media query). */
function declarations(css) {
  const out = new Map();
  postcss.parse(css).walkDecls(/^--s2a-/, (d) => {
    const where = [];
    for (let n = d.parent; n && n.type !== 'root'; n = n.parent) where.unshift(n.type === 'atrule' ? `@${n.name} ${n.params}` : n.selector);
    out.set(`${where.join(' ')} ${d.prop}`, d.value);
  });
  return out;
}

/**
 * How many places in Milo's code read a token: any CSS or JS in libs, including the ordinary rules
 * of styles.css (.eyebrow reads --s2a-color-content-eyebrow), but not the token declarations
 * themselves, and not the copied token files (deps/, s2a-tokens.css).
 */
function readers(names) {
  const files = [];
  const walk = (dir) => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = join(dir, e.name); if (e.isDirectory()) { if (e.name !== 'deps') walk(p); } else if (/\.(css|js)$/.test(e.name) && !p.endsWith('s2a-tokens.css')) files.push(readFileSync(p, 'utf8')); } };
  walk(MILO_LIBS);
  // Drop token declarations (--s2a-x: …); what is left are the places that use a token.
  const all = files.join('\n').replace(/^\s*--s2a-[\w-]+\s*:[^;]*;/gm, '');
  return new Map(names.map((n) => [n, (all.match(new RegExp(`var\\(\\s*${n}\\b`, 'g')) ?? []).length]));
}

export default {
  id: 'tokens',
  title: 'Current Milo: the S2A token sets (Rares\'s claim, MWPW-206973)',
  what: 'About Milo as it is today, not acom (acom is Spectrum 2\'s tokens plus its own --acom-* layer). What Milo\'s own token sync would ship from each S2A set: bytes, tokens, page speed, pixels, and which value changes reach code Milo has. Rule: the full set no worse than the minimal set.',
  async run({ browser, runs }) {
    const variants = {
      'milo-now': readFileSync(join(MILO_LIBS, 'c2/styles/styles.css'), 'utf8'),
      core: syncStyles(join(TOKENS, 'core')).styles,
      dev: syncStyles(join(TOKENS, 'dev')).styles,
    };
    const decls = Object.fromEntries(Object.entries(variants).map(([k, v]) => [k, declarations(v)]));
    const out = [];
    const labels = { ours: 'css/dev 0.0.24', milo: 'css/core 0.0.24' };
    out.push(
      metric({ check: 'tokens', id: 'sync-note', label: 'How Milo\'s sync treats the 768px breakpoint', rule: 'info', ours: null, note: 'It moves the tablet tokens from the 1024 block to the 768 block in styles.css (the tablet fix). Its warning "No matching @media rule in target for deps breakpoint 768px" comes from its second pass, over s2a-tokens.css, which has no 768 block.' }),
      metric({ check: 'tokens', id: 'styles-bytes', label: 'Milo styles.css after the sync, gzip', unit: 'B', ours: gz(variants.dev), milo: gz(variants.core), rule: 'info', labels, note: `Milo today: ${gz(variants['milo-now'])} B.` }),
      metric({ check: 'tokens', id: 'token-declarations', label: 'Token declarations in styles.css', ours: decls.dev.size, milo: decls.core.size, rule: 'info', labels, note: `Milo today: ${decls['milo-now'].size}.` }),
    );

    // What would change on a live page: a token Milo already has that gets a different value.
    const changed = (from, to) => [...decls[from]].filter(([k, v]) => decls[to].has(k) && decls[to].get(k) !== v).map(([k, v]) => ({ key: k, name: k.split(' ').at(-1), from: v, to: decls[to].get(k) }));
    const added = (from, to) => [...decls[to].keys()].filter((k) => !decls[from].has(k));
    for (const to of ['core', 'dev']) {
      const ch = changed('milo-now', to);
      const used = readers([...new Set(ch.map((c) => c.name))]);
      const reached = ch.filter((c) => used.get(c.name) > 0);
      const newNames = [...new Set(added('milo-now', to).map((k) => k.split(' ').at(-1)))];
      const newUsed = readers(newNames);
      out.push(
        metric({ check: 'tokens', id: `changed-${to}`, label: `Values that change from Milo today (css/${to})`, ours: ch.length, rule: 'info', note: ch.map((c) => `${c.key}: ${c.from} → ${c.to} (read in ${used.get(c.name)} place${used.get(c.name) === 1 ? '' : 's'} in Milo)`).join('; ') || 'none' }),
        metric({ check: 'tokens', id: `changed-reached-${to}`, label: `…of those, read by Milo's code (css/${to})`, ours: reached.length, rule: 'info', note: reached.map((c) => `${c.name} (${used.get(c.name)})`).join(', ') || 'none' }),
        metric({ check: 'tokens', id: `added-${to}`, label: `Tokens added over Milo today (css/${to})`, ours: newNames.length, rule: 'info', note: `${[...newUsed.values()].filter((n) => n > 0).length} of them read anywhere in Milo's code. A token nothing reads is never resolved by the browser.` }),
      );
    }

    // Speed and pixels: the same Milo page with each styles.css.
    const shots = {};
    for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
      const got = {};
      for (const [name, css] of Object.entries(variants)) {
        const server = await serve({ overrides: { [STYLES]: css } });
        try {
          const all = [];
          for (let i = 0; i < runs; i++) all.push((await load(browser, server.base, PAGES.milo, viewport, { interact: false })).result);
          got[name] = { lcp: median(all.map((r) => r.lcp)), styleMs: median(all.map((r) => r.styleMs + r.layoutMs)), tbt: median(all.map((r) => r.tbt)), cssBytes: all.at(-1).cssBytes };
          const { page: p, ctx } = await load(browser, server.base, PAGES.milo, { ...viewport, cpu: 1 }, { keep: true, interact: false });
          await p.emulateMedia({ reducedMotion: 'reduce' });
          await p.locator(`${PAGES.milo.block} ${PAGES.milo.pause} >> visible=true`).first().click();
          await p.mouse.move(0, 0);
          await p.waitForTimeout(800);
          shots[`${name}-${vp}`] = await p.screenshot({ fullPage: true, animations: 'disabled' });
          await ctx.close();
        } finally { server.close(); }
      }
      const at = ` (${vp}${viewport.cpu > 1 ? `, ${viewport.cpu}x slower CPU` : ''})`;
      const r = (x, d = 1) => Number(x.toFixed(d));
      out.push(
        metric({ check: 'tokens', id: `lcp-${vp}`, label: `Largest contentful paint${at}`, unit: 'ms', ours: r(got.dev.lcp, 0), milo: r(got.core.lcp, 0), rule: 'lte', slack: Math.max(50, r(got.core.lcp * 0.1, 0)), labels, note: `Milo today: ${r(got['milo-now'].lcp, 0)} ms.` }),
        metric({ check: 'tokens', id: `style-${vp}`, label: `Style + layout, whole page${at}`, unit: 'ms', ours: r(got.dev.styleMs), milo: r(got.core.styleMs), rule: 'lte', slack: Math.max(2, r(got.core.styleMs * 0.15)), labels, note: `Milo today: ${r(got['milo-now'].styleMs)} ms.` }),
        metric({ check: 'tokens', id: `tbt-${vp}`, label: `Blocking time while loading${at}`, unit: 'ms', ours: r(got.dev.tbt, 0), milo: r(got.core.tbt, 0), rule: 'lte', slack: 20, labels, note: `Milo today: ${r(got['milo-now'].tbt, 0)} ms.` }),
        metric({ check: 'tokens', id: `pixels-dev-core-${vp}`, label: `Pixels that differ between css/dev and css/core (${vp})`, unit: '%', ours: r(diff(shots[`dev-${vp}`], shots[`core-${vp}`]).share * 100, 3), rule: 'info', note: 'The claim under test: does the full set change what people see, compared with the minimal one?' }),
        metric({ check: 'tokens', id: `pixels-core-now-${vp}`, label: `Pixels that change from Milo today with css/core (${vp})`, unit: '%', ours: r(diff(shots[`core-${vp}`], shots[`milo-now-${vp}`]).share * 100, 3), rule: 'info', note: 'Any change here comes with the minimal set too (the tablet fix, the dark eyebrow).' }),
      );
    }
    return out;
  },
};
