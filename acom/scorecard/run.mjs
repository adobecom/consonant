#!/usr/bin/env node
// The acom scorecard: every check in checks/, run against Milo's own block and ours, written down,
// and compared with the last run. See README.md.
//   node scorecard/run.mjs [--only=performance,tokens] [--runs=5] [--no-history]
// Writes generated/scorecard/{latest.json, report.md, report.html, visual/}, appends one line to
// scorecard/history.jsonl, and exits 1 when a check fails or something got worse since last run.
import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const HERE = fileURLToPath(new URL('./', import.meta.url));
const OUT = join(HERE, '../generated/scorecard');
const HISTORY = join(HERE, 'history.jsonl');
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split('=')[1];
const only = arg('only')?.split(',');
const runs = Number(arg('runs') ?? 5);
// A tracked number that moves this much from the last run is flagged, even without a pass line.
const DRIFT = { '%': 1 };

const git = (cmd) => { try { return execSync(`git ${cmd}`, { cwd: HERE, encoding: 'utf8' }).trim(); } catch { return null; } };
const checks = [];
for (const f of readdirSync(join(HERE, 'checks')).filter((f) => f.endsWith('.mjs')).sort()) {
  const c = (await import(pathToFileURL(join(HERE, 'checks', f)))).default;
  if (!only || only.includes(c.id)) checks.push(c);
}

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const started = Date.now();
const results = [];
for (const c of checks) {
  process.stdout.write(`${c.title.padEnd(44)} `);
  const t = Date.now();
  try {
    const metrics = await c.run({ browser, runs, out: OUT });
    results.push({ id: c.id, title: c.title, what: c.what, metrics });
    console.log(`${metrics.filter((m) => m.status === 'fail').length ? 'FAIL' : 'ok  '} ${metrics.length} lines, ${Math.round((Date.now() - t) / 1000)} s`);
  } catch (e) {
    results.push({ id: c.id, title: c.title, what: c.what, error: String(e.stack ?? e), metrics: [] });
    console.log(`ERROR ${e.message}`);
  }
}
await browser.close();

// Compare with the last run that had the same metric.
const history = existsSync(HISTORY) ? readFileSync(HISTORY, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)) : [];
const last = new Map();
for (const h of history) for (const [k, v] of Object.entries(h.metrics ?? {})) last.set(k, v);
for (const r of results) for (const m of r.metrics) {
  const prev = last.get(`${m.check}/${m.id}`);
  if (!prev) continue;
  m.previous = prev.ours;
  if (prev.status === 'pass' && m.status === 'fail') m.regressed = 'was passing';
  const limit = DRIFT[m.unit];
  if (limit != null && typeof m.ours === 'number' && typeof prev.ours === 'number' && Math.abs(m.ours - prev.ours) > limit) m.regressed = `moved ${(m.ours - prev.ours).toFixed(2)} ${m.unit} since last run`;
}

const all = results.flatMap((r) => r.metrics);
const record = {
  at: new Date().toISOString(), commit: git('rev-parse --short HEAD'), dirty: Boolean(git('status --porcelain')), branch: git('rev-parse --abbrev-ref HEAD'),
  machine: `${process.platform} ${process.arch}, node ${process.version}`, runs, seconds: Math.round((Date.now() - started) / 1000),
  counts: { pass: all.filter((m) => m.status === 'pass').length, fail: all.filter((m) => m.status === 'fail').length, info: all.filter((m) => m.status === 'info').length, notRun: all.filter((m) => m.status === 'not-run').length, regressed: all.filter((m) => m.regressed).length, errors: results.filter((r) => r.error).length },
  results,
};
writeFileSync(join(OUT, 'latest.json'), `${JSON.stringify(record, null, 2)}\n`);
// A recorded run is also published in full for the dashboard (apps/scorecard), which can't rerun the tests.
// A partial run (--only) never replaces the published scorecard or joins the trend.
const record_ = !only && !process.argv.includes('--no-history');
if (record_) writeFileSync(join(HERE, 'published.json'), `${JSON.stringify(record, null, 2)}\n`);
if (record_) appendFileSync(HISTORY, `${JSON.stringify({ at: record.at, commit: record.commit, dirty: record.dirty, counts: record.counts, metrics: Object.fromEntries(all.map((m) => [`${m.check}/${m.id}`, { ours: m.ours, milo: m.milo, status: m.status }])) })}\n`);

// The report, for people.
const fmt = (v, unit) => (v == null ? '—' : typeof v === 'boolean' ? (v ? 'yes' : 'no') : `${v.toLocaleString('en-US')}${unit && unit !== '%' ? ` ${unit}` : unit}`);
const word = { pass: 'pass', fail: 'FAIL', info: 'tracked', 'not-run': 'not run' };
const md = [`# acom scorecard: router marquee`, '', `${record.at.slice(0, 16).replace('T', ' ')} UTC · commit ${record.commit}${record.dirty ? ' (with uncommitted changes)' : ''} · ${record.runs} loads per number, median · ${record.machine}`, '',
  `**${record.counts.pass} pass · ${record.counts.fail} fail · ${record.counts.info} tracked · ${record.counts.regressed} changed since last run${record.counts.notRun ? ` · ${record.counts.notRun} not run` : ''}**`, '',
  'Lab numbers on one machine. They compare pages under the same conditions; they are not field data.', ''];
for (const r of results) {
  const labels = r.metrics.find((m) => m.labels)?.labels ?? { ours: 'Ours', milo: "Milo's own" };
  md.push(`## ${r.title}`, '', r.what, '');
  if (r.error) { md.push('```', r.error.split('\n').slice(0, 6).join('\n'), '```', ''); continue; }
  md.push(`| | ${labels.ours} | ${labels.milo} | Result | Last run |`, '|---|---|---|---|---|');
  for (const m of r.metrics) md.push(`| ${m.label}${m.note ? `<br><small>${m.note.replace(/\|/g, '\\|')}</small>` : ''} | ${fmt(m.ours, m.unit)} | ${fmt(m.milo, m.unit)} | ${word[m.status]}${m.slack ? ` (within ${m.slack}${m.unit === '%' ? '' : ` ${m.unit}`})` : ''}${m.regressed ? ` · **${m.regressed}**` : ''} | ${fmt(m.previous, m.unit)} |`);
  md.push('');
}
writeFileSync(join(OUT, 'report.md'), `${md.join('\n')}\n`);

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>acom scorecard</title>
<style>
:root{--bg:#fff;--fg:#1d1d1d;--sub:#5c5c5c;--line:#dadada;--pass:#0a6e3c;--fail:#b40000;font:16px/1.5 system-ui,sans-serif;color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--bg:#1b1b1b;--fg:#f2f2f2;--sub:#b5b5b5;--line:#444;--pass:#6fd59b;--fail:#ff8a80}}
body{background:var(--bg);color:var(--fg);margin:0 auto;max-width:1100px;padding:24px 16px}
h1{font-size:28px;margin:0 0 4px}h2{font-size:21px;margin:32px 0 4px}p{color:var(--sub);margin:4px 0}
table{border-collapse:collapse;width:100%;margin-top:12px}th,td{border-bottom:1px solid var(--line);padding:8px;text-align:left;vertical-align:top}
th{font-size:14px;color:var(--sub)}td:nth-child(n+2){white-space:nowrap}small{color:var(--sub);white-space:normal;display:block;max-width:60ch}
.pass{color:var(--pass);font-weight:600}.fail,.regressed{color:var(--fail);font-weight:700}
@media (width<700px){td:nth-child(5),th:nth-child(5){display:none}td{white-space:normal!important}}
</style></head><body><main>
<h1>acom scorecard: router marquee</h1>
<p>${esc(record.at.slice(0, 16).replace('T', ' '))} UTC · commit ${esc(record.commit)}${record.dirty ? ' (with uncommitted changes)' : ''} · ${record.runs} loads per number, median</p>
<p><strong>${record.counts.pass} pass · ${record.counts.fail} fail · ${record.counts.info} tracked · ${record.counts.regressed} changed since last run</strong></p>
<p>Lab numbers on one machine. They compare pages under the same conditions; they are not field data.</p>
${results.map((r) => { const labels = r.metrics.find((m) => m.labels)?.labels ?? { ours: 'Ours', milo: "Milo's own" }; return `<section><h2>${esc(r.title)}</h2><p>${esc(r.what)}</p>${r.error ? `<pre>${esc(r.error)}</pre>` : `<table><thead><tr><th scope="col">Measure</th><th scope="col">${esc(labels.ours)}</th><th scope="col">${esc(labels.milo)}</th><th scope="col">Result</th><th scope="col">Last run</th></tr></thead><tbody>${r.metrics.map((m) => `<tr><th scope="row">${esc(m.label)}${m.note ? `<small>${esc(m.note)}</small>` : ''}</th><td>${esc(fmt(m.ours, m.unit))}</td><td>${esc(fmt(m.milo, m.unit))}</td><td class="${m.status}">${word[m.status]}${m.regressed ? ` <span class="regressed">· ${esc(m.regressed)}</span>` : ''}</td><td>${esc(fmt(m.previous, m.unit))}</td></tr>`).join('')}</tbody></table>`}</section>`; }).join('\n')}
</main></body></html>
`;
writeFileSync(join(OUT, 'report.html'), html);
console.log(`\n${record.counts.pass} pass · ${record.counts.fail} fail · ${record.counts.info} tracked · ${record.counts.regressed} changed since last run. Report: generated/scorecard/report.md`);
process.exit(record.counts.fail || record.counts.regressed || record.counts.errors ? 1 : 0);
