#!/usr/bin/env node
// The motion eval. A block contract's motion.checks says what moves, how far, when, for how
// long and on what curve. This holds three things to it:
//   figma   the keyframes Figma reports (fixtures/figma-motion.json, read from the file)
//   video   Figma's own render of those keyframes (fixtures/*.mp4), sampled at fixed moments
//   code    the built block running in a browser, read from the animations themselves
// A half that cannot run (no video, no ffmpeg) is reported as not run, never as passed.
//   node scripts/check-motion.mjs [--only=figma,video,code]
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const SLUG = 'router-marquee';
const DIR = join(PKG, 'contracts/acom', SLUG);
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const only = (process.argv.find((a) => a.startsWith('--only='))?.slice(7) ?? 'figma,video,code').split(',');
const { checks: contract } = json(join(DIR, `${SLUG}.defs.json`)).motion;
const tol = contract.tolerance;
const results = [];
const hold = (half, id, ok, detail) => results.push({ half, id, ok, detail });
const near = (a, b, t) => Math.abs(a - b) <= t;
const bezier = (s) => s.replace(/\s+/g, '');
const sameCurve = (a, b) => bezier(a) === bezier(b) || (a === 'linear' && bezier(b) === 'cubic-bezier(0,0,1,1)') || (b === 'linear' && bezier(a) === 'cubic-bezier(0,0,1,1)');

// The contract's tracks name tokens instead of writing numbers out: "{acom-motion-duration-dwell}",
// "{acom-marquee-stagger-base} + 1 * {acom-marquee-stagger-step}", or "use": a motion recipe
// (a duration and a curve). They are resolved from the built tokens (out/tokens.css), the same
// values the block runs on, so a token change moves the code and the contract together and only
// Figma, whose keyframes cannot bind to variables, is left to fail the check.

/** Every custom property in a tokens stylesheet, first definition wins. */
export function readTokens(css) {
  const map = new Map();
  for (const m of css.matchAll(/(--[a-z0-9_-]+)\s*:\s*([^;]+);/g)) if (!map.has(m[1])) map.set(m[1], m[2].trim());
  return map;
}

/** A token's value with every var() followed to its end. */
export function tokenValue(name, map, seen = new Set()) {
  const key = name.startsWith('--') ? name : `--${name}`;
  if (!map.has(key)) throw new Error(`motion: the contract names ${key}, which the built tokens do not define`);
  if (seen.has(key)) throw new Error(`motion: ${key} refers to itself`);
  seen.add(key);
  return map.get(key).replace(/var\(\s*(--[a-z0-9_-]+)\s*\)/g, (_, ref) => tokenValue(ref, map, new Set(seen)));
}

// "1000ms" → 1000, "0.3s" → 300, "60px" → 60. Anything else stays a string (curves, percentages).
const number = (v) => { const m = /^(-?\d*\.?\d+)(ms|s|px)?$/.exec(v.trim()); return m ? Number(m[1]) * (m[2] === 's' ? 1000 : 1) : null; };

// Sums and products of numbers only: "60 + 1 * 20". No other syntax is accepted.
function arithmetic(expr) {
  if (!/^[\d.\s+*-]+$/.test(expr)) throw new Error(`motion: cannot work out "${expr}"`);
  return expr.split(/(?=[+-])/).reduce((sum, term) => {
    const t = term.replace(/\s+/g, '');
    const sign = t.startsWith('-') ? -1 : 1;
    return sum + sign * t.replace(/^[+-]/, '').split('*').reduce((p, f) => p * Number(f), 1);
  }, 0);
}

function resolveField(v, map) {
  if (typeof v !== 'string' || !v.includes('{')) return v;
  const parts = v.replace(/\{([a-z0-9-]+)\}/g, (_, n) => { const raw = tokenValue(n, map); return String(number(raw) ?? raw); });
  const n = number(parts);
  if (n != null) return n;
  return /^[\d.\s+*-]+$/.test(parts) ? arithmetic(parts) : parts;
}

/** The contract's tracks with every token name replaced by its value. Pure, so it can be tested. */
export function resolveTracks(tracks, map) {
  return tracks.map((t) => {
    const out = { ...t };
    if (t.use) {
      const [duration, ...curve] = tokenValue(t.use, map).split(/\s+(?![^(]*\))/);
      out.duration ??= number(duration);
      out.easing ??= curve.join(' ');
    }
    for (const k of ['from', 'to', 'start', 'duration', 'easing']) out[k] = resolveField(out[k], map);
    return out;
  });
}

const tokens = readTokens(readFileSync(join(PKG, 'milo', 'tokens.css'), 'utf8'));
const checks = { ...contract, tracks: resolveTracks(contract.tracks, tokens) };

/** Contract tracks against Figma's keyframes. Pure, so it can be tested. */
export function checkFigma(tracks, layers, snap) {
  const out = [];
  for (const c of tracks) {
    const want = layers[c.id];
    const t = snap.tracks.find((x) => x.node === want) ?? snap.tracks.find((x) => want?.endsWith(x.name) && x.node.startsWith('I'));
    if (!t) { out.push({ id: c.id, ok: false, detail: `no keyframes in Figma for ${want}` }); continue; }
    const [a, b] = [t.keyframes[0], t.keyframes.at(-1)];
    const problems = [];
    if (!near(a.t * 1000, c.start, tol['time-ms'])) problems.push(`starts at ${a.t * 1000}ms, contract ${c.start}ms`);
    if (!near((b.t - a.t) * 1000, c.duration, tol['time-ms'])) problems.push(`runs ${Math.round((b.t - a.t) * 1000)}ms, contract ${c.duration}ms`);
    if (t.timelineDuration * 1000 + tol['time-ms'] < c.start + c.duration) problems.push(`its timeline is ${t.timelineDuration}s, so it stops before ${c.start + c.duration}ms`);
    if (!sameCurve(b.easing, c.easing)) problems.push(`curve ${b.easing}, contract ${c.easing}`);
    // Distances: px as written; "-100%" is the stage's width; progress is a share of the card.
    const scale = c.property === 'progress' ? snap.activeCard.width : 1;
    const px = (v) => (typeof v === 'string' ? (parseFloat(v) / 100) * snap.stage.width : v * scale);
    const slack = c.property === 'progress' ? snap.activeCard.width * 0.01 : tol['distance-px'];
    if (!near(a.value, px(c.from), slack)) problems.push(`from ${a.value}, contract ${px(c.from)}`);
    if (!near(b.value, px(c.to), slack)) problems.push(`to ${b.value}, contract ${px(c.to)}`);
    out.push({ id: c.id, ok: !problems.length, detail: problems.join('; ') || `${a.value} → ${b.value}, ${a.t}s–${b.t}s, ${b.easing}` });
  }
  return out;
}

/** How full the red timer is in one video frame, 0 to 1. */
function timerInFrame(video, seconds, snap, size) {
  const k = size.width / snap.stage.width, c = snap.activeCard;
  const [x, y, w, h] = [c.x * k, (c.y + c.height - 4) * k, c.width * k, 4 * k].map(Math.round);
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-ss', String(seconds), '-i', video, '-frames:v', '1', '-vf', `crop=${w}:${Math.max(h, 2)}:${x}:${y}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 24 });
  const rows = raw.length / 3 / w;
  let red = 0;
  for (let col = 0; col < w; col++) {
    let hits = 0;
    for (let row = 0; row < rows; row++) { const i = (row * w + col) * 3; if (raw[i] > 150 && raw[i + 1] < 90 && raw[i + 2] < 90) hits++; }
    if (hits) red++;
  }
  return red / w;
}

async function checkCode(port) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`http://localhost:${port}/src/blocks/${SLUG}/fixtures/default.html`);
  await page.waitForSelector('.acom-rm-viewport.is-running');
  const got = await page.evaluate(async () => {
    const tx = (el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;
    const read = (el, name, at) => {
      const a = el.getAnimations().find((x) => x.animationName === name);
      if (!a) return null;
      // A CSS animation's curve lives on its keyframes; the effect's own easing is always linear.
      const t = a.effect.getComputedTiming();
      a.pause(); a.currentTime = at === 'end' ? t.duration : 0;
      const value = tx(el);
      a.currentTime = at === 'end' ? t.duration : 0;
      return { duration: t.duration, delay: t.delay, easing: a.effect.getKeyframes()[0].easing, value, props: [...new Set(a.effect.getKeyframes().flatMap((k) => Object.keys(k)))].filter((k) => !['offset', 'easing', 'composite', 'computedOffset'].includes(k)) };
    };
    const out = {};
    const fill = document.querySelector('.acom-rm-card[aria-selected="true"] .fill');
    const track = fill.closest('.track') ?? fill.parentElement;
    out.timer = read(fill, 'acom-rm-timer', 'start');
    // A missing animation stays null: the comparison reports it ("no animation found"), never a crash.
    if (out.timer) {
      out.timer.from = 1 + out.timer.value / track.getBoundingClientRect().width;
      const end = read(fill, 'acom-rm-timer', 'end'); out.timer.to = 1 + end.value / track.getBoundingClientRect().width;
    }
    const leaving = document.querySelector('.acom-rm-slide.is-active');
    window.marquee.show(1);
    await new Promise((r) => requestAnimationFrame(r));
    out['slide-out'] = read(leaving, 'acom-rm-slide-out', 'end');
    if (out['slide-out']) out['slide-out'].width = leaving.getBoundingClientRect().width || innerWidth;
    const now = document.querySelector('.acom-rm-slide.is-active');
    for (const [id, sel] of [['copy-eyebrow', '.acom-rm-eyebrow'], ['copy-title', '.acom-rm-title'], ['copy-body', '.acom-rm-body'], ['copy-ctas', '.acom-rm-ctas']]) out[id] = now ? read(now.querySelector(sel), 'acom-rm-stagger', 'start') : null;
    return out;
  });
  await browser.close();
  const out = [];
  for (const c of checks.tracks) {
    const g = got[c.id];
    if (!g) { out.push({ id: c.id, ok: false, detail: 'no animation found in the running block' }); continue; }
    const problems = [];
    if (!near(g.duration, c.duration, tol['time-ms'])) problems.push(`runs ${g.duration}ms, contract ${c.duration}ms`);
    if (!sameCurve(g.easing, c.easing)) problems.push(`curve ${g.easing}, contract ${c.easing}`);
    if (g.props.some((p) => !['transform', 'opacity'].includes(p))) problems.push(`animates ${g.props.join(', ')}`);
    if (c.property === 'progress') { if (!near(g.from, c.from, 0.01) || !near(g.to, c.to, 0.01)) problems.push(`fills ${g.from.toFixed(2)} → ${g.to.toFixed(2)}, contract ${c.from} → ${c.to}`); }
    else if (typeof c.to === 'string') { if (!near(g.value, (parseFloat(c.to) / 100) * g.width, tol['distance-px'])) problems.push(`ends at ${g.value}px, contract ${c.to} of ${g.width}px`); }
    else if (!near(g.value, c.from, tol['distance-px'])) problems.push(`starts ${g.value}px out, contract ${c.from}px`);
    out.push({ id: c.id, ok: !problems.length, detail: problems.join('; ') || `${g.duration}ms, ${g.easing}` });
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const notRun = [];
  const snapPath = join(DIR, checks.figma.snapshot), videoPath = join(DIR, checks.figma.video);
  const snap = existsSync(snapPath) ? json(snapPath) : null;
  if (only.includes('figma')) {
    if (!snap) notRun.push('figma: no snapshot; read it from the file with figma_execute');
    else for (const r of checkFigma(checks.tracks, checks.figma.layers, snap)) hold('figma', r.id, r.ok, r.detail);
  }
  if (only.includes('video')) {
    let ffmpeg = true; try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); } catch { ffmpeg = false; }
    if (!snap || !existsSync(videoPath)) notRun.push('video: no export beside the snapshot');
    else if (!ffmpeg) notRun.push('video: ffmpeg is not installed');
    else {
      const [width, height] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', videoPath]).toString().trim().split(',').map(Number);
      const timer = checks.tracks.find((t) => t.id === 'timer');
      for (const share of [0.2, 0.5, 0.8, 0.96]) {
        const at = (timer.start + timer.duration * share) / 1000;
        const full = timerInFrame(videoPath, at, snap, { width, height });
        hold('video', `timer at ${at}s`, near(full, share, tol['video-progress']), `${Math.round(full * 100)}% full, contract ${Math.round(share * 100)}%`);
      }
    }
  }
  if (only.includes('code')) {
    const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
    const server = createServer((req, res) => {
      const file = join(PKG, normalize(decodeURIComponent(req.url.split('?')[0])));
      if (!file.startsWith(PKG) || !existsSync(file)) { res.writeHead(404).end(); return; }
      res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
    });
    await new Promise((r) => server.listen(6012, r));
    try { for (const r of await checkCode(6012)) hold('code', r.id, r.ok, r.detail); } finally { server.close(); }
  }
  for (const r of results) console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.half.padEnd(6)} ${r.id.padEnd(16)} ${r.detail}`);
  for (const n of notRun) console.log(`NOT RUN ${n}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nMotion: ${results.length - failed} of ${results.length} hold${notRun.length ? `, ${notRun.length} half not run` : ''}.`);
  // 1: something failed. 2: nothing failed, but a half could not run here (the scorecard reports
  // that as not run, not as a failure; it is still not a pass).
  process.exit(failed ? 1 : notRun.length ? 2 : 0);
}
