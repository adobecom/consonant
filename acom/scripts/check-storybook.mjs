#!/usr/bin/env node
// Smoke check: every adobe.com story, loaded the way a person sees it, inside the full
// Storybook with every other component's stylesheet in the page.
//
// The other browser checks load a block on a page of its own. That is how a class-name
// collision with an older component got through on 2026-12-01: each check passed while the
// story was visibly broken. This one refuses a story when:
//   - it shows Storybook's error screen, or logs a console or page error
//   - a request it makes fails, an image does not load, or a video errors
//   - a link, button or tab has no name, or a label, title or eyebrow is empty
//   - a stylesheet that is not ours styles one of our elements by class (a collision)
//   - a block story (layout: fullscreen) does not fill the width it is given, or has
//     visible elements past the right edge that are not in a sideways-scrolling row
//   - it renders nothing
// It needs Storybook running (npm run storybook at the repo root, port 6006).
//   node scripts/check-storybook.mjs               check, and save a picture of each story
//   node scripts/check-storybook.mjs --url=http://localhost:6006
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BASE = (process.argv.find((a) => a.startsWith('--url=')) ?? '--url=http://localhost:6006').slice(6);
const OUT = fileURLToPath(new URL('../generated/storybook/', import.meta.url));
// Stylesheets allowed to style our elements by class: ours, Spectrum's atoms, Storybook's own.
const OURS = ['acom/', '/.storybook/'];
const NOISE = /Download the React DevTools|\[vite\]|Lit is in dev mode|favicon/;

/** Runs in the story's frame. Returns what the page looks like and every problem in it. */
function inspect({ ours }) {
  const root = document.querySelector('#storybook-root');
  const els = [...root.querySelectorAll('*')];
  const problems = [];
  if (document.body.classList.contains('sb-show-errordisplay')) problems.push(`error screen: ${(document.querySelector('#error-message')?.textContent ?? '').trim().slice(0, 160)}`);
  if (!els.length) problems.push('renders nothing');

  // A video that is on screen must have a poster or a decoded frame; one that errored is refused anywhere.
  for (const v of root.querySelectorAll('video')) {
    if (v.error) problems.push(`video failed: ${v.error.message || v.error.code}`);
    else if (v.closest('.is-active') && !v.poster && v.readyState < 2) problems.push('the active slide\'s video has no poster and no frame');
  }
  for (const img of root.querySelectorAll('img')) {
    if (!img.getAttribute('src')) continue;
    if (!(img.complete && img.naturalWidth > 0)) problems.push(`image did not load: ${img.getAttribute('src').slice(0, 90)}`);
  }

  // A control nobody can read: a link, button or tab with no text and no label. One hidden from
  // assistive tech on purpose (aria-hidden, out of the tab order) has no name to give, as in axe.
  const unnamed = [...root.querySelectorAll('a[href], button, [role="tab"], [role="button"]')].filter((e) => !e.closest('[aria-hidden="true"]') && !(e.getAttribute('aria-label') || e.getAttribute('aria-labelledby') || e.getAttribute('title') || e.textContent.trim() || e.querySelector('img[alt]:not([alt=""])')));
  if (unnamed.length) problems.push(`${unnamed.length} controls have no name or text, first: .${String(unnamed[0].className).split(' ')[0]}`);

  // Something that should be text but drew nothing: an element whose class says label, title or eyebrow.
  const blank = [...root.querySelectorAll('[class*="label"], [class*="title"], [class*="eyebrow"]')].filter((e) => !e.children.length && !e.textContent.trim() && getComputedStyle(e).display !== 'none');
  if (blank.length) problems.push(`${blank.length} text elements are empty, first: .${String(blank[0].className).split(' ')[0]}`);

  // A rule from someone else's stylesheet that reaches one of our elements through a class.
  const hits = new Map();
  for (const sheet of document.styleSheets) {
    const id = sheet.ownerNode?.dataset?.viteDevId ?? sheet.href ?? '';
    if (!id || ours.some((o) => id.includes(o))) continue;
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    const walk = (list) => {
      for (const rule of list) {
        if (rule.cssRules && !rule.selectorText) { walk(rule.cssRules); continue; }
        if (!rule.selectorText || !rule.selectorText.includes('.')) continue;
        for (const sel of rule.selectorText.split(',')) {
          if (!sel.includes('.')) continue;
          let el = null; try { el = els.find((e) => e.matches(sel)); } catch { /* a selector this browser cannot parse */ }
          if (el) hits.set(`${sel.trim()} (${id.split('/').slice(-3).join('/')})`, el.className);
        }
      }
    };
    walk(rules);
  }
  for (const [rule, cls] of [...hits].slice(0, 6)) problems.push(`another stylesheet styles ours: ${rule} matches .${String(cls).split(' ')[0]}`);
  if (hits.size > 6) problems.push(`…and ${hits.size - 6} more collisions`);

  // Skip <style> and <script>: the Milo-section stories start with Milo's page sheet, 0px wide
  // (it read as "does not fill the page" from 2026-12-07 until this was fixed on 2026-12-08).
  const shown = (el) => [...(el?.children ?? [])].find((c) => !/^(STYLE|SCRIPT|LINK)$/.test(c.tagName));
  const first = shown(root);
  const block = shown(first) ?? first;
  const fullscreen = document.body.classList.contains('sb-main-fullscreen');
  const width = block ? Math.round(block.getBoundingClientRect().width) : 0;
  if (fullscreen && block && Math.abs(width - innerWidth) > 1) problems.push(`does not fill the page: ${width}px of ${innerWidth}px`);
  // Anything of ours wider than the page, or pushed off it, is a layout break.
  // A row the visitor scrolls sideways, or one its parent clips, is meant to run past the edge; anything else is not.
  const scrolls = (e) => { for (let p = e.parentElement; p && p !== root.parentElement; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) return true; return false; };
  const stray = fullscreen ? els.filter((e) => { const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none' && r.width > 0 && r.height > 0 && r.left >= innerWidth && !scrolls(e); }) : [];
  if (stray.length) problems.push(`${stray.length} visible elements sit past the right edge, first: .${String(stray[0].className).split(' ')[0]}`);
  return { nodes: els.length, images: root.querySelectorAll('img').length, width, page: innerWidth, problems };
}

async function main() {
  let index;
  try { index = await (await fetch(`${BASE}/index.json`)).json(); } catch { console.error(`Storybook is not answering at ${BASE}. Start it with "npm run storybook" at the repo root.`); process.exit(2); }
  const stories = Object.values(index.entries).filter((e) => e.type === 'story' && e.importPath.includes('/stories/dotcom/'));
  if (!stories.length) { console.error('No adobe.com stories found in Storybook.'); process.exit(2); }
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const report = [];
  for (const story of stories) {
    const page = await browser.newPage({ viewport: { width: 1640, height: 1100 } });
    const problems = [];
    page.on('pageerror', (e) => problems.push(`page error: ${e.message.slice(0, 160)}`));
    page.on('console', (m) => { if (m.type() === 'error' && !NOISE.test(m.text())) problems.push(`console error: ${m.text().slice(0, 160)}`); });
    page.on('requestfailed', (r) => { if (!/typekit|fonts\./.test(r.url()) && !(r.failure()?.errorText === 'net::ERR_ABORTED' && /\.(mp4|webm)(\?|$)/.test(r.url()))) problems.push(`request failed: ${r.url().slice(0, 110)}`); });
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) problems.push(`${r.status()}: ${r.url().slice(0, 110)}`); });
    await page.goto(`${BASE}/?path=/story/${story.id}`, { waitUntil: 'load' });
    const frame = await (await page.waitForSelector('#storybook-preview-iframe')).contentFrame();
    await frame.waitForFunction(() => document.querySelector('#storybook-root')?.childElementCount > 0 || document.body.classList.contains('sb-show-errordisplay'), null, { timeout: 30000 }).catch(() => {});
    // Let entrance motion finish and lazy images arrive, so the picture and the checks see the settled story.
    await frame.evaluate(async () => {
      const finite = () => document.getAnimations().filter((a) => a.playState === 'running' && Number.isFinite(a.effect?.getComputedTiming().endTime ?? Infinity) && (a.effect?.getComputedTiming().endTime ?? 0) < 4000);
      for (let i = 0; i < 40 && finite().length; i += 1) await new Promise((r) => setTimeout(r, 100));
      await Promise.all([...document.images].map((img) => { img.loading = 'eager'; return img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; setTimeout(r, 4000); }); }));
    });
    await page.waitForTimeout(500);
    const seen = await frame.evaluate(inspect, { ours: OURS });
    problems.push(...seen.problems);
    await page.screenshot({ path: join(OUT, `${story.id}.png`) });
    const unique = [...new Set(problems)];
    report.push({ id: story.id, title: `${story.title} / ${story.name}`, nodes: seen.nodes, images: seen.images, width: seen.width, page: seen.page, problems: unique });
    console.log(`${unique.length ? 'REFUSED' : 'ok     '} ${`${story.title} / ${story.name}`.padEnd(58)} ${seen.nodes} nodes, ${seen.images} images, ${seen.page}px wide${unique.length ? `\n  - ${unique.join('\n  - ')}` : ''}`);
    await page.close();
  }
  await browser.close();
  writeFileSync(join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  const bad = report.filter((r) => r.problems.length);
  console.log(bad.length ? `\n${bad.length} of ${report.length} stories refused. Pictures in generated/storybook/.` : `\nAll ${report.length} adobe.com stories hold inside the full Storybook. Pictures in generated/storybook/.`);
  process.exit(bad.length ? 1 : 0);
}
main();
