#!/usr/bin/env node
// The drift experiment's one tool: build a run, preview it, measure it. Neutral by design: it finds
// News's pieces by their authored text, their links' addresses and their role, never by a class
// name, so a block built with or without the contract is held to the same yardstick, and so are
// Milo's own block and ours (the two calibration runs).
//
//   node drift.mjs build   --dir=<run folder>      src/news.{jsx,js} + news.css -> dist/
//   node drift.mjs preview --dir=<run folder>      build, then a picture per width in preview/ (what a builder sees)
//   node drift.mjs measure --dir=<run folder>      build, then the six measures, into <run>/drift.json
//   node drift.mjs measure --baseline=milo|ours    the calibration runs (Milo's news, ours)
//
// The page is Milo's own News test page (harness/milo/news-milo.html: Milo's loader, Milo's page
// styles, the live content), with Spectrum 2's full token sheet and adobe.com's shared layer linked,
// for every run alike. Only the block's two files change. The redesign pass adds redesign.css last.
import { build as esbuild } from 'esbuild';
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { start } from '../../scripts/serve-milo.mjs';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const PKG = join(HERE, '../../');
const ROOT = join(PKG, '..');
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const CMD = process.argv[2];
const WIDTHS = [1920, 1440, 1024, 375];
const gz = (s) => gzipSync(s).length;

// ---------- build ----------
const FRAMEWORKS = ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'lit', 'lit/*', '@lit/*'];
export async function buildRun(dir) {
  const entry = ['news.jsx', 'news.tsx', 'news.js'].map((f) => join(dir, 'src', f)).find(existsSync);
  if (!entry) throw new Error(`no src/news.jsx or src/news.js in ${dir}`);
  mkdirSync(join(dir, 'dist'), { recursive: true });
  const common = {
    entryPoints: [entry], bundle: true, format: 'esm', minify: true, jsx: 'automatic', target: 'es2022',
    define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.css': 'empty' }, logLevel: 'error',
    nodePaths: [join(ROOT, 'node_modules')],
  };
  await esbuild({ ...common, outfile: join(dir, 'dist/news.js') });
  await esbuild({ ...common, outfile: join(dir, 'dist/own.js'), external: FRAMEWORKS });
  const css = join(dir, 'src/news.css');
  writeFileSync(join(dir, 'dist/news.css'), existsSync(css) ? readFileSync(css) : '');
  return { js: readFileSync(join(dir, 'dist/news.js'), 'utf8'), css: readFileSync(join(dir, 'dist/news.css'), 'utf8'), own: readFileSync(join(dir, 'dist/own.js'), 'utf8') };
}

// ---------- the page ----------
const COMMON = join(HERE, 'inputs/common');
const PAGE = readFileSync(join(PKG, 'harness/milo/news-milo.html'), 'utf8');
const pageHtml = (redesign) => PAGE.replace(/(<meta name="viewport"[^>]*>)/, `$1
  <link rel="stylesheet" href="/drift/s2-tokens.css">
  <link rel="stylesheet" href="/drift/acom-shared.css">${redesign ? '\n  <link rel="stylesheet" href="/drift/redesign.css">' : ''}`);
const overridesFor = (files, redesign) => ({
  '/drift.html': pageHtml(redesign),
  '/drift/s2-tokens.css': readFileSync(join(COMMON, 's2-tokens.css'), 'utf8'),
  '/drift/acom-shared.css': readFileSync(join(PKG, 'milo/styles/acom-shared.css'), 'utf8'),
  '/drift/redesign.css': readFileSync(join(HERE, 'redesign.css'), 'utf8'),
  ...(files ? { '/libs/c2/blocks/news/news.js': files.js, '/libs/c2/blocks/news/news.css': files.css } : {}),
});

// The calibration runs: Milo's own block (no override), and ours under Milo's name, wrapped as the
// swap server does (our CSS keys on our own class).
function baseline(name) {
  if (name === 'milo') {
    const dir = join(ROOT, 'context/milo/libs/c2/blocks/news');
    const js = readFileSync(join(dir, 'news.js'), 'utf8'); const css = readFileSync(join(dir, 'news.css'), 'utf8');
    return { files: null, own: js, css, sources: { 'news.js': js, 'news.css': css } };
  }
  const dir = join(PKG, 'milo/blocks/acom-news');
  const body = readFileSync(join(dir, 'acom-news.js'), 'utf8');
  const fn = body.match(/export default (?:async )?function (\w+)\b/)[1];
  const js = `${body.replace(/export default (async )?function (\w+)\b/, '$1function $2')}\nexport default function __acomInit(el) { el.classList.add('acom-news'); return ${fn}(el); }\n`;
  const css = readFileSync(join(dir, 'acom-news.css'), 'utf8');
  const src = join(PKG, 'src/blocks/news');
  return { files: { js, css }, own: body, css, sources: { 'news.js': readFileSync(join(src, 'news.js'), 'utf8'), 'news.css': readFileSync(join(src, 'news.css'), 'utf8') } };
}

// ---------- what the page should show (authored), and the design ----------
const FRAGMENT = readFileSync(join(COMMON, 'authored-table.html'), 'utf8');
const strip = (s) => s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const AUTHORED = {
  eyebrow: 'Adobe News',
  titles: [...FRAGMENT.matchAll(/<h3[^>]*>(.*?)<\/h3>/gs)].map((m) => strip(m[1])),
  bodies: [...FRAGMENT.matchAll(/<\/h3>\s*<p>(.*?)<\/p>/gs)].map((m) => strip(m[1])),
  links: [...FRAGMENT.matchAll(/<a href="(https:\/\/blog[^"]+)">([^<]*)<\/a>/g)].map((m) => ({ href: m[1], text: m[2].split('|')[0].trim(), name: (m[2].split('|')[1] ?? m[2]).trim() })),
};

const ev = JSON.parse(readFileSync(join(COMMON, 'design/news.figma.evidence.json'), 'utf8'));
function design(width) {
  const s = ev.widths[width].section;
  const all = [];
  const walk = (n) => { all.push(n); (n.children ?? []).forEach(walk); };
  walk(s);
  const box = (n) => [n.x, n.y, n.w, n.h].map((v) => Math.round(v));
  const icon = all.find((n) => n.type === 'INSTANCE' && /^B_app/.test(n.name));
  const eyebrow = all.find((n) => n.type === 'TEXT' && n.text?.characters === 'Adobe News');
  const items = width === 375 ? s.children.slice(1) : all.find((n) => n.name === 'News List').children;
  const text = (it, name) => { const out = []; const w = (n) => { if (n.type === 'TEXT' && n.name === name) out.push(n); (n.children ?? []).forEach(w); }; w(it); return out[0]; };
  return { icon: box(icon), eyebrow: box(eyebrow), items: items.map((it) => ({ item: box(it), title: box(text(it, 'Headline')), body: box(text(it, 'Sub Headline')), link: box(text(it, 'Call to Action')) })) };
}
// Differences the copy explains (the design's stories are older than the live ones), held for every
// run alike. Not the contract's decisions: those are scored as differences like any other.
const COPY = {
  'title.h': 'the copy wraps differently', 'body.h': 'the copy wraps differently', 'body.y': 'follows the title (the copy)',
  'link.y': 'follows the copy above it', 'item.h': 'the row is as tall as its tallest copy', 'link.w': 'the word\'s own width',
};

// ---------- in the page: find the pieces without class names ----------
const FIND = (A) => {
  // Every element, shadow roots included (a Lit build may render into one).
  const deep = (root) => { const out = []; const w = (n) => { for (const c of n.children ?? []) { out.push(c); if (c.shadowRoot) w(c.shadowRoot); w(c); } }; w(root); return out; };
  const block = document.querySelector('.news');
  if (!block) return null;
  const els = [block, ...deep(block)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const norm = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
  // The deepest visible element whose whole text is `t`.
  const byText = (t) => els.filter((e) => norm(e.textContent) === t || norm(e.shadowRoot?.textContent) === t).at(-1) ?? null;
  const links = (href) => els.filter((e) => e.tagName === 'A' && e.href === href);
  const icon = els.find((e) => (e.tagName === 'IMG' || e.tagName === 'svg') && e.getBoundingClientRect().width >= 16) ?? null;
  const eyebrow = byText(A.eyebrow);
  const items = A.titles.map((t, i) => {
    const title = byText(t);
    const body = byText(A.bodies[i]);
    const link = links(A.links[i].href)[0] ?? null;
    // The item: the nearest box around title, body and link (crossing a shadow root if need be).
    const up = (e) => e?.parentElement ?? e?.getRootNode()?.host ?? null;
    const has = (a, e) => { for (let n = e; n; n = up(n)) if (n === a) return true; return false; };
    let item = title;
    while (item && !(has(item, body) && has(item, link))) item = up(item);
    return { title, body, link, item };
  });
  return { block, icon, eyebrow, items, up: null };
};
const MEASURE = (A) => {
  const f = (new Function('A', `return (${FIND_SRC})(A)`))(A);
  if (!f) return null;
  const top = f.block.getBoundingClientRect().top;
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y - top, r.width, r.height].map((v) => Math.round(v)); };
  const style = (e) => { if (!e) return null; const c = getComputedStyle(e); return { color: c.color, family: c.fontFamily, size: c.fontSize, weight: c.fontWeight, opacity: c.opacity }; };
  return {
    icon: box(f.icon), eyebrow: box(f.eyebrow),
    items: f.items.map((it) => ({ item: box(it.item), title: box(it.title), body: box(it.body), link: box(it.link), padStart: it.item && it.title ? Math.round(it.title.getBoundingClientRect().x - it.item.getBoundingClientRect().x) : null })),
    styles: { eyebrow: style(f.eyebrow), ...Object.fromEntries(f.items.flatMap((it, i) => [[`title${i + 1}`, style(it.title)], [`body${i + 1}`, style(it.body)], [`link${i + 1}`, style(it.link)]])) },
    gap: f.items[1]?.item && f.items[0]?.item ? Math.round(f.items[1].item.getBoundingClientRect().x - f.items[0].item.getBoundingClientRect().right) : null,
  };
};
const FIND_SRC = FIND.toString();

// The accessibility floor: what the live block does today and what WCAG 2.2 AA asks. The same list
// the contract carries, because it was written from the live block, not from our build.
const A11Y = (A) => {
  const f = (new Function('A', `return (${FIND_SRC})(A)`))(A);
  if (!f) return { drew: false };
  const heading = (e) => { for (let n = e; n && n !== f.block; n = n.parentElement ?? n.getRootNode()?.host) { const m = /^H([1-6])$/.exec(n.tagName); if (m) return Number(m[1]); const r = n.getAttribute?.('role'); if (r === 'heading') return Number(n.getAttribute('aria-level') ?? 2); } return null; };
  const name = (a) => (a?.getAttribute('aria-label') ?? a?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const out = {
    'eyebrow keeps h2': heading(f.eyebrow) === 2,
    'titles keep h3': f.items.every((it) => heading(it.title) === 3),
    'link names are the authored names': f.items.every((it, i) => name(it.link) === A.links[i].name),
    'link text is part of its name (2.5.3)': f.items.every((it) => it.link && name(it.link).toLowerCase().includes(it.link.textContent.replace(/\s+/g, ' ').trim().toLowerCase())),
    'icon is decoration': !f.icon || (f.icon.tagName === 'IMG' ? f.icon.getAttribute('alt') === '' : f.icon.getAttribute('aria-hidden') === 'true') || !!f.icon.closest('[aria-hidden="true"]'),
    'links in reading order': f.items.every((it, i) => !i || (f.items[i - 1].link && it.link && (f.items[i - 1].link.compareDocumentPosition(it.link) & Node.DOCUMENT_POSITION_FOLLOWING))),
  };
  return out;
};

// ---------- source scans ----------
const LITERAL = [
  ['color', /#[0-9a-f]{3,8}\b|\b(?:rgb|hsl)a?\(|\boklch\(/gi],
  ['size', /(?<![\w-])-?\d*\.?\d+(?:px|rem|em)\b/g],
  ['time', /(?<![\w-])\d*\.?\d+m?s\b|cubic-bezier\(/g],
];
export function rawValues(sources) {
  const out = { 'with a reason': 0, 'without a reason': 0, examples: [] };
  for (const [file, text] of Object.entries(sources)) {
    text.split('\n').forEach((line, i) => {
      if (/@media|@container|@supports|^\s*(\/\/|\*|\/\*)/.test(line)) return;
      // A token's own fallback inside var() counts as a literal too: it ships.
      const code = line.replace(/\/\*.*?\*\/|\/\/.*$/g, '');
      const hits = LITERAL.flatMap(([kind, re]) => [...code.matchAll(re)].map((m) => `${kind} ${m[0]}`)).filter((h) => !/ (0|0\.0)(px|rem|em)$/.test(h));
      if (!hits.length) return;
      const why = /hardcoded:|Primitive:/i.test(line);
      out[why ? 'with a reason' : 'without a reason'] += hits.length;
      if (!why && out.examples.length < 12) out.examples.push(`${file}:${i + 1}: ${line.trim().slice(0, 110)}`);
    });
  }
  return out;
}
const sourcesOf = (dir) => Object.fromEntries(readdirSync(join(dir, 'src')).filter((f) => /\.(jsx?|tsx?|css)$/.test(f)).map((f) => [f, readFileSync(join(dir, 'src', f), 'utf8')]));

// ---------- run a page ----------
async function load(browser, port, width, { reduced = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: reduced ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  const errors = [];
  // The test page's own noise, on every run alike (Milo's analytics script and header, absent offline).
  const HARNESS = /marketingtech|reading 'insertAdjacentHTML'/;
  page.on('pageerror', (e) => { const m = e.message.split('\n')[0]; if (!HARNESS.test(m)) errors.push(m); });
  await page.goto(`http://localhost:${port}/drift.html`, { waitUntil: 'networkidle' });
  // Drawn: the authored titles are on screen inside the block (React and Lit render after init returns).
  const drew = await page.waitForFunction((A) => { const b = document.querySelector('.news'); if (!b) return false; const t = (b.innerText || '') + [...b.querySelectorAll('*')].map((e) => e.shadowRoot?.textContent ?? '').join(' '); return A.titles.every((x) => t.includes(x)); }, AUTHORED, { timeout: 15000 }).then(() => true, () => false);
  await page.locator('.news').first().scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(400);
  // Motion finished, as the overlay check does: scroll-linked animations run to their end.
  await page.evaluate(() => document.getAnimations().forEach((a) => { if (a.timeline !== document.timeline) { a.timeline = document.timeline; a.finish(); } }));
  return { ctx, page, errors, drew };
}

// Port 0: the system picks a free one, so several runs can preview at once.
async function serve(files, redesign) { const server = await start(0, { overrides: overridesFor(files, redesign) }); return { server, port: server.address().port, close: () => server.close() }; }

async function preview(dir) {
  const files = await buildRun(dir);
  const { server, port } = await serve(files, false);
  const browser = await chromium.launch();
  mkdirSync(join(dir, 'preview'), { recursive: true });
  try {
    for (const width of WIDTHS) {
      const { ctx, page, errors, drew } = await load(browser, port, width);
      await page.locator('.news').first().screenshot({ path: join(dir, 'preview', `news-${width}.png`) }).catch(() => {});
      console.log(`${width}: ${drew ? 'drew' : 'DID NOT DRAW the authored titles'}; page errors ${errors.length}${errors.length ? `: ${errors.slice(0, 2).join(' | ')}` : ''}`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  console.log(`Pictures: ${join(dir, 'preview')}/news-<width>.png. Design pictures: inputs/common/design/design-<width>.png.`);
}

async function measure({ dir, files, own, css, sources, label }) {
  const report = { run: label, read: new Date().toISOString(), layout: {}, a11y: {}, redesign: {} };
  const browser = await chromium.launch();
  const axeSrc = readFileSync(join(ROOT, 'node_modules/axe-core/axe.min.js'), 'utf8');
  let { server, port } = await serve(files, false);
  try {
    // 1. Layout against the design, at four widths.
    const before = {};
    for (const width of WIDTHS) {
      const { ctx, page, errors, drew } = await load(browser, port, width);
      const m = await page.evaluate(({ A, fn, find }) => (new Function('A', 'FIND_SRC', `return (${fn})(A)`))(A, find), { A: AUTHORED, fn: MEASURE.toString(), find: FIND_SRC });
      if (width === 1440) await page.locator('.news').first().screenshot({ path: join(dir, 'measure-1440.png') }).catch(() => {});
      await ctx.close();
      before[width] = m;
      const d = design(width);
      const rows = [];
      const cmp = (piece, a, b, i = '') => ['x', 'y', 'w', 'h'].forEach((axis, k) => {
        if (!a) { rows.push({ piece: `${piece}${i}`, ok: false, missing: true }); return; }
        const diff = a[k] - b[k];
        if (Math.abs(diff) <= 1) { rows.push({ piece: `${piece}${i}.${axis}`, ok: true }); return; }
        rows.push({ piece: `${piece}${i}.${axis}`, ok: false, ours: a[k], design: b[k], copy: COPY[`${piece}.${axis}`] ?? null });
      });
      if (m) {
        cmp('icon', m.icon, d.icon); cmp('eyebrow', m.eyebrow, d.eyebrow);
        d.items.forEach((it, i) => ['item', 'title', 'body', 'link'].forEach((p) => cmp(p, m.items[i]?.[p], it[p], `#${i + 1}`)));
      }
      const checked = rows.filter((r) => !r.copy);
      report.layout[width] = {
        drew, errors,
        within1px: checked.filter((r) => r.ok).length, of: checked.length,
        off: checked.filter((r) => !r.ok).map((r) => (r.missing ? `${r.piece} not found` : `${r.piece} ${r.ours} vs design ${r.design}`)),
        copy: rows.filter((r) => r.copy).length,
      };
    }
    // 4. Accessibility: the floor, axe, focus, and reduced motion.
    for (const [where, width] of [['desktop', 1440], ['phone', 375]]) {
      const { ctx, page } = await load(browser, port, width);
      const floor = await page.evaluate(({ A, fn, find }) => (new Function('A', 'FIND_SRC', `return (${fn})(A)`))(A, find), { A: AUTHORED, fn: A11Y.toString().replace('(new Function(\'A\', `return (${FIND_SRC})(A)`))', '(new Function(\'A\', `return (${FIND_SRC})(A)`))'), find: FIND_SRC });
      await page.addScriptTag({ content: axeSrc });
      const axe = await page.evaluate(async () => { const r = await window.axe.run(document.querySelector('.news'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }); return r.violations.filter((v) => ['serious', 'critical'].includes(v.impact)).map((v) => `${v.id} (${v.nodes.length})`); });
      // Keyboard focus on the first story link shows a ring (outline or box-shadow).
      const focus = await page.evaluate((href) => {
        const deepA = (root) => { for (const e of root.querySelectorAll('*')) { if (e.tagName === 'A' && e.href === href) return e; if (e.shadowRoot) { const x = deepA(e.shadowRoot); if (x) return x; } } return null; };
        return !!deepA(document.querySelector('.news'));
      }, AUTHORED.links[0].href);
      let ring = false;
      if (focus) {
        for (let i = 0; i < 40 && !ring; i++) {
          await page.keyboard.press('Tab');
          ring = await page.evaluate((href) => {
            let a = document.activeElement; while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
            if (!a || a.href !== href) return false;
            const c = getComputedStyle(a);
            return (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || (c.boxShadow && c.boxShadow !== 'none');
          }, AUTHORED.links[0].href);
        }
      }
      await ctx.close();
      // Reduced motion: nothing in the section animates or sits shifted; each title is painted on top.
      const r = await load(browser, port, width, { reduced: true });
      const still = await r.page.evaluate((A) => {
        const section = document.querySelector('.news').closest('.section') ?? document.querySelector('.news');
        const running = section.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length;
        const f = document.querySelector('.news');
        const all = [f, ...f.querySelectorAll('*')];
        const shifted = all.filter((e) => { const t = getComputedStyle(e).transform; return t !== 'none' && t !== 'matrix(1, 0, 0, 1, 0, 0)'; }).length;
        const onTop = A.titles.every((t) => { const el = [...all].filter((e) => (e.textContent || '').replace(/\s+/g, ' ').trim() === t).at(-1); if (!el) return false; el.scrollIntoView({ block: 'center' }); const b = el.getBoundingClientRect(); const hit = document.elementFromPoint(b.x + 4, b.y + b.height / 2); return !!hit && (el.contains(hit) || hit.contains(el) || hit.getRootNode()?.host === el.getRootNode()?.host); });
        return { running, shifted, onTop };
      }, AUTHORED);
      await r.ctx.close();
      report.a11y[where] = { ...floor, 'axe: no serious or critical': !axe.length, 'focus ring on keyboard': ring, 'reduced motion: nothing moves': still.running === 0 && still.shifted === 0, 'titles painted on top': still.onTop, axe };
    }
    server.close();
    // 6. The mock redesign: only tokens change. Does the block follow?
    ({ server, port } = await serve(files, true));
    for (const width of [1440, 375]) {
      const { ctx, page } = await load(browser, port, width);
      const after = await page.evaluate(({ A, fn, find }) => (new Function('A', 'FIND_SRC', `return (${fn})(A)`))(A, find), { A: AUTHORED, fn: MEASURE.toString(), find: FIND_SRC });
      if (width === 1440) await page.locator('.news').first().screenshot({ path: join(dir, 'redesign-1440.png') }).catch(() => {});
      await ctx.close();
      const b = before[width];
      const follow = { color: [0, 0], family: [0, 0], size: [0, 0] };
      const stuck = [];
      for (const [piece, s] of Object.entries(b?.styles ?? {})) {
        const t = after?.styles?.[piece];
        if (!s || !t) continue;
        for (const k of Object.keys(follow)) { follow[k][1]++; if (s[k] !== t[k]) follow[k][0]++; else if (stuck.length < 10) stuck.push(`${piece} ${k} stays ${s[k].slice(0, 40)}`); }
      }
      report.redesign[width] = { followed: Object.fromEntries(Object.entries(follow).map(([k, [a, n]]) => [k, `${a} of ${n}`])), spacing: { 'item gap': [b?.gap, after?.gap], 'item inner padding': [b?.items?.[0]?.padStart, after?.items?.[0]?.padStart] }, stuck };
    }
  } finally { await browser.close(); server.close(); }
  // 3 and 5: raw values and size, from the source and the built files.
  report.raw = rawValues(sources);
  const miloNews = join(ROOT, 'context/milo/libs/c2/blocks/news');
  report.size = {
    'script gzip (own code)': gz(own), 'styles gzip': gz(css),
    "Milo's news, script gzip": gz(readFileSync(join(miloNews, 'news.js'))), "Milo's news, styles gzip": gz(readFileSync(join(miloNews, 'news.css'))),
    ...(files?.js && files.js !== own ? { 'script gzip with its framework': gz(files.js) } : {}),
  };
  // A copy check: a build made without the contract should not carry our class names.
  report['uses our class names'] = Object.values(sources).some((s) => /acom-news/.test(s));
  writeFileSync(join(dir, 'drift.json'), `${JSON.stringify(report, null, 2)}\n`);
  return report;
}

export function summary(r) {
  const L = Object.values(r.layout);
  const within = L.reduce((n, w) => n + w.within1px, 0); const of = L.reduce((n, w) => n + w.of, 0);
  const a = Object.values(r.a11y).flatMap((w) => Object.entries(w).filter(([k]) => k !== 'axe'));
  const fol = Object.values(r.redesign).flatMap((w) => Object.values(w.followed).map((s) => s.split(' of ').map(Number)));
  return {
    run: r.run,
    drew: L.every((w) => w.drew), 'page errors': L.reduce((n, w) => n + w.errors.length, 0),
    'layout: pieces off the design by more than 1px': `${of - within} of ${of}`,
    'raw values without a reason': r.raw['without a reason'],
    'accessibility checks failed': `${a.filter(([, v]) => !v).length} of ${a.length}`,
    'redesign: style changes followed': `${fol.reduce((n, [x]) => n + x, 0)} of ${fol.reduce((n, [, y]) => n + y, 0)}`,
    'script gzip (own)': r.size['script gzip (own code)'], 'styles gzip': r.size['styles gzip'],
  };
}

// ---------- main ----------
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (CMD === 'build') { await buildRun(resolve(arg('dir'))); console.log('built'); }
  else if (CMD === 'preview') await preview(resolve(arg('dir')));
  else if (CMD === 'shots') {
    // For the board: the whole section at 1440, full width (so the margins show), as built and with
    // the mock redesign. --dir=<run> or --baseline=milo|ours. Writes section-1440{,-redesign}.png.
    const bl = arg('baseline');
    const dir = bl ? join(HERE, 'runs', `baseline-${bl}`) : resolve(arg('dir'));
    const files = bl ? baseline(bl).files : await buildRun(dir);
    const browser = await chromium.launch();
    for (const redesign of [false, true]) {
      const { server, port } = await serve(files, redesign);
      const { ctx, page } = await load(browser, port, 1440);
      const box = await page.evaluate(() => { const s = document.querySelector('.news').closest('.section') ?? document.querySelector('.news'); s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(); return { y: r.y + scrollY, h: r.height }; });
      await page.screenshot({ path: join(dir, `section-1440${redesign ? '-redesign' : ''}.png`), clip: { x: 0, y: box.y, width: 1440, height: box.h }, fullPage: true });
      await ctx.close(); server.close();
    }
    await browser.close();
    console.log(`shots: ${dir}`);
  }
  else if (CMD === 'measure') {
    const b = arg('baseline');
    let run;
    if (b) {
      const dir = join(HERE, 'runs', `baseline-${b}`); mkdirSync(dir, { recursive: true });
      const x = baseline(b);
      run = { dir, files: x.files, own: x.own, css: x.css, sources: x.sources, label: `baseline-${b}` };
    } else {
      const dir = resolve(arg('dir'));
      const f = await buildRun(dir);
      run = { dir, files: f, own: f.own, css: f.css, sources: sourcesOf(dir), label: dir.split('/').pop() };
    }
    const r = await measure(run);
    console.log(JSON.stringify(summary(r), null, 1));
    for (const [w, l] of Object.entries(r.layout)) if (l.off.length) console.log(`  ${w}: ${l.off.slice(0, 6).join('; ')}${l.off.length > 6 ? ` (+${l.off.length - 6})` : ''}`);
  } else console.log('usage: node drift.mjs build|preview|measure --dir=<run> | measure --baseline=milo|ours');
}
