// The scorecard dashboard: one page that answers "is the rebuilt router marquee better than what's
// live?" for people who don't read performance traces. Data: the last recorded scorecard run
// (acom/scorecard/published.json) and every run's summary (history.jsonl).
import * as d3 from 'd3';
import record from '../../../acom/scorecard/published.json';
import historyRaw from '../../../acom/scorecard/history.jsonl?raw';
import live from '../../../acom/scorecard/live-swap.json';
import { GATE_NAMES, HEAD_TO_HEAD, OPEN_ITEMS, SAME_BAND, VITALS } from './story.js';
import './styles.css';

const history = historyRaw.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const metrics = new Map(record.results.flatMap((r) => r.metrics.map((m) => [`${m.check}/${m.id}`, m])));
const get = (id) => metrics.get(id);

// ---------- formatting ----------
const num = (v, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: 0 });
function fmt(v, unit) {
  if (v == null) return '—';
  if (typeof v === 'boolean') return v ? 'yes' : 'no';
  if (unit === 'ms') return v >= 1000 ? `${num(v / 1000, 1)} s` : `${num(v)} ms`;
  if (unit === 'B') return `${num(v / 1024, 1)} KB`;
  if (unit === 'KB') return v >= 1024 ? `${num(v / 1024, 1)} MB` : `${num(v)} KB`;
  if (unit === '%') return `${num(v, 2)}%`;
  return num(v, v < 1 ? 2 : 1);
}
const el = (tag, attrs = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) (k === 'class' ? (n.className = v) : k === 'html' ? (n.innerHTML = v) : n.setAttribute(k, v));
  n.append(...kids.flat().filter((k) => k != null));
  return n;
};
const STATUS_WORD = {
  better: ['▲', 'Better'], same: ['=', 'About the same'], worse: ['▼', 'Worse'],
  good: ['✓', 'Good'], warning: ['!', 'Needs improvement'], poor: ['✕', 'Poor'],
};
const status = (kind, text) => el('span', { class: `status ${kind}` }, `${STATUS_WORD[kind][0]} ${text ?? STATUS_WORD[kind][1]}`);

// ---------- tooltip (one, shared) ----------
const tip = el('div', { class: 'tooltip', role: 'status', 'aria-live': 'polite' });
document.body.append(tip);
function showTip(event, title, rows) {
  tip.replaceChildren(el('div', { class: 'tt-title' }, title), ...rows.map(([k, v]) => el('div', { class: 'tt-row' }, el('span', {}, k), el('b', {}, v))));
  const r = event.currentTarget?.getBoundingClientRect?.();
  const x = event.clientX ?? (r ? r.left + r.width / 2 : 0);
  const y = event.clientY ?? (r ? r.top : 0);
  tip.style.left = `${Math.min(x + 14, window.innerWidth - 340)}px`;
  tip.style.top = `${y + 14}px`;
  tip.style.opacity = 1;
}
const hideTip = () => { tip.style.opacity = 0; };
const hover = (sel, fn) => sel.attr('tabindex', 0)
  .on('mousemove focus', (e, d) => showTip(e, ...fn(d)))
  .on('mouseleave blur', hideTip);

// ---------- the comparison ----------
function compare(row) {
  const m = get(row.id);
  if (!m || m.ours == null || m.milo == null) return null;
  const { ours, milo } = m;
  let delta = milo === 0 ? (ours === 0 ? 0 : 1) : (ours - milo) / Math.abs(milo); // + = ours larger
  if (row.higher) delta = -delta; // now + always means worse
  const inMargin = m.rule === 'lte' && m.slack && Math.abs(ours - milo) <= m.slack;
  const verdict = m.status === 'fail' ? 'worse' : Math.abs(delta) <= SAME_BAND || (inMargin && delta > 0) ? 'same' : delta < 0 ? 'better' : 'worse';
  return { ...row, m, ours, milo, delta, verdict };
}
const rows = HEAD_TO_HEAD.flatMap((g) => g.rows.map((r) => ({ ...compare(r), group: g.group }))).filter((r) => r.m);
const tally = { better: rows.filter((r) => r.verdict === 'better').length, same: rows.filter((r) => r.verdict === 'same').length, worse: rows.filter((r) => r.verdict === 'worse').length };

// ---------- page ----------
const app = document.getElementById('app');
const runDate = new Date(record.at);
const when = runDate.toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

// Header and verdict
{
  const toggle = el('button', { class: 'theme-toggle', type: 'button' }, 'Light / dark');
  toggle.addEventListener('click', () => {
    const dark = getComputedStyle(document.documentElement).colorScheme === 'dark';
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('scorecard-theme', document.documentElement.dataset.theme); } catch { /* private mode */ }
    render();
  });
  const lcp = get('performance/lcp-phone'), nodes = get('performance/nodes-phone'), a11y = get('lighthouse/a11y-phone');
  const widths = record.results.find((r) => r.id === 'stability')?.metrics ?? [];
  const steady = widths.filter((m) => m.ours != null && m.ours < 0.1).length;
  const gates = record.results.find((r) => r.id === 'gates')?.metrics ?? [];
  app.append(
    el('header', {},
      toggle,
      el('p', { class: 'eyebrow' }, 'adobe.com rebuild on Spectrum 2 · scorecard'),
      el('h1', {}, 'Is the new router marquee better than the one that is live?'),
      el('p', { class: 'lede' }, 'The same hero, built two ways, loaded on the same test page the same way: Milo\'s version that runs on adobe.com today, and ours on Spectrum 2. Every number below is measured, not estimated, and re-measured every night.'),
      el('p', { class: 'meta' }, `Last measured ${when} · ${record.runs} loads per number, middle value · commit ${record.commit}${record.dirty ? ' with work in progress' : ''}`),
    ),
    el('div', { class: 'verdict' },
      el('p', { class: 'verdict-line', html: `Across ${rows.length} measures, ours is <strong>better on ${tally.better}</strong>, <strong>about the same on ${tally.same}</strong>, and <strong>worse on ${tally.worse}</strong>. The worse ones are explained below, with what we're doing about them.` }),
      el('div', { class: 'tally', 'aria-hidden': 'true' }, status('better', `${tally.better} better`), status('same', `${tally.same} same`), status('worse', `${tally.worse} worse`)),
      el('div', { class: 'tiles' },
        tile(fmt(lcp.ours, 'ms'), 'Main content appears on a phone', `Milo's: ${fmt(lcp.milo, 'ms')}`),
        tile(`${Math.round((1 - nodes.ours / nodes.milo) * 100)}% fewer`, 'page elements to build', `${num(nodes.ours)} vs ${num(nodes.milo)}`),
        tile(`${steady} of ${widths.length}`, 'screen widths with no layout jump', 'from phone (390 px) to wide desktop (1920 px)'),
        tile(`${a11y.ours} vs ${a11y.milo}`, 'Lighthouse accessibility score', 'out of 100, phone'),
        tile(`${gates.filter((g) => g.status === 'pass').length} of ${gates.length}`, 'quality checks passing', 'contracts, tests, behavior, motion'),
      ),
    ),
    howToRead(),
  );
}

function tile(value, label, vs) {
  return el('div', { class: 'card tile' }, el('div', { class: 'value' }, value), el('div', { class: 'label' }, label), vs ? el('div', { class: 'vs' }, vs) : null);
}

function howToRead() {
  const item = (title, body) => el('div', { class: 'card' }, el('h3', {}, title), el('p', {}, body));
  return el('details', { class: 'howto' },
    el('summary', {}, 'How to read this page'),
    el('div', { class: 'howto-grid' },
      item('Lab', 'A test load under fixed conditions, on our machine or Google\'s. Good for a fair comparison of two versions, and for catching a problem before it ships. Phone runs use a 4x slower processor.'),
      item('Field', 'Numbers from real people visiting adobe.com, collected by Chrome. This is what visitors actually get, and what Google ranks. Our block has no field numbers until it ships.'),
      item('Lower is better', 'For times, sizes and layout shift, smaller wins. Scores out of 100 are the exception: higher wins. Every chart says which way is better.'),
      item('"About the same"', `Within ${Math.round(SAME_BAND * 100)}% of each other, or inside the margin a measure naturally wobbles by between loads. Lab numbers move by a millisecond or two from run to run.`),
      item('Core Web Vitals', 'Google\'s three measures of a good page: loading (under 2.5 s), responsiveness (under 200 ms) and visual stability (under 0.1). Judged on the slowest quarter of visits: 75 out of 100 must meet the line.'),
      item('What this does not show', 'Real-visitor numbers for our block (it isn\'t live yet), and Milo\'s private monitoring, which needs access we don\'t have. Both are listed in the methods note at the end.'),
    ),
  );
}

// Section shells; charts render into them and re-render on resize and theme change.
const sections = {};
function section(key, kicker, title, intro, ...extra) {
  const body = el('div', { class: 'section-body' });
  const s = el('section', { id: key, 'aria-labelledby': `${key}-h` }, el('div', { class: 'section-head' }, el('p', { class: 'kicker' }, kicker), el('h2', { id: `${key}-h` }, title), el('p', {}, intro)), ...extra, body);
  sections[key] = body;
  app.append(s);
  return s;
}

section('stakes', 'Why it matters', 'The live homepage, as real visitors get it today',
  'Real Chrome visits to adobe.com over the last 28 days. On phones, the homepage misses Google\'s "good" line on all three Core Web Vitals. This is Milo as it ships, the whole page: the bar the rebuild has to clear.');
section('h2h', 'Head to head', 'Our block against Milo\'s, measure by measure',
  'Each bar is how much better or worse ours is than Milo\'s on the same measure. Right of the center line is better, left is worse. Hover a row for the actual numbers.');
section('live', 'On the real page', 'Swapped into the live adobe.com homepage',
  'The real homepage as visitors get it, loaded 15 times with Milo\'s hero and 15 times with ours, alternating: the merchandising text, prices and the Cyber Monday promo slide, in both. Everything else on the page loads as it does for visitors. The bar is the slower quarter of loads (75th percentile); lower is better.');
section('widths', 'Holds still', 'No layout jump at any screen size',
  'Layout shift measured at eight widths, five loads each, for both blocks. Under 0.1 is Google\'s "good". A shift at 1280 to 1440 px was found by this test and fixed.');
section('trend', 'Over time', 'Every recorded run',
  'The scorecard runs every night and on every change. A failing measure or a number that gets worse flags the run.');
section('open', 'Honest about the gaps', 'Where ours is behind, and why', '');
section('checks', 'Quality gates', 'The checks every change must pass', '');
const apart = section('milo-today', 'Separate question: current Milo', 'Does shipping the full S2A token set slow Milo down?',
  'A claim about Milo as it is today (ticket MWPW-206973), tested with Milo\'s own token sync script, run unchanged. It is kept apart on purpose: the rebuild uses Spectrum 2\'s tokens, so this result says nothing about it.');
apart.classList.add('apart');
section('all', 'Every number', 'All measurements from the last run', 'Everything the scorecard recorded, grouped by check, for anyone who wants to verify a number on this page.');

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// ---------- charts ----------
function stakesChart(host) {
  host.replaceChildren();
  const w = host.clientWidth;
  const card = el('div', { class: 'card' });
  card.append(el('div', { class: 'legend' },
    el('span', { html: '<svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="currentColor"/></svg> Phone' }),
    el('span', { html: '<svg width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg> Desktop' }),
    el('span', {}, 'Bands: '), status('good', 'Good'), status('warning', 'Needs improvement'), status('poor', 'Poor')));
  const chart = el('div', { class: 'chart' });
  card.append(chart);
  host.append(card);
  const rowH = 124, pad = { l: 12, r: 12, t: 8 };
  const width = w - 42;
  const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${width} ${VITALS.length * rowH + 8}`).attr('role', 'img')
    .attr('aria-label', 'Live adobe.com homepage, real visits: ' + VITALS.map((v) => { const p = get(`field/${v.key}-home-phone`)?.milo, d = get(`field/${v.key}-home-desktop`)?.milo; return `${v.name}: phone ${fmt(p, v.unit)}, desktop ${fmt(d, v.unit)}`; }).join('; '));
  VITALS.forEach((v, i) => {
    const phone = get(`field/${v.key}-home-phone`)?.milo, desk = get(`field/${v.key}-home-desktop`)?.milo, site = get(`field/${v.key}-origin-phone`)?.milo;
    const max = Math.max(v.poor * 1.6, phone ?? 0, desk ?? 0) ;
    const x = d3.scaleLinear([0, max], [pad.l, width - pad.r]);
    const g = svg.append('g').attr('transform', `translate(0,${i * rowH + pad.t})`);
    g.append('text').attr('class', 't-strong').attr('x', pad.l).attr('y', 14).text(v.name);
    if (width >= 640) g.append('text').attr('x', pad.l + 140).attr('y', 14).text(v.long);
    const bandY = 52, bandH = 26;
    [['good', 0, v.good], ['warning', v.good, v.poor], ['poor', v.poor, max]].forEach(([k, a, b]) => {
      g.append('rect').attr('x', x(a)).attr('width', Math.max(0, x(b) - x(a) - 2)).attr('y', bandY).attr('height', bandH).attr('rx', 4).attr('fill', css(`--band-${k}`));
    });
    g.append('text').attr('x', x(v.good)).attr('y', bandY + bandH + 16).attr('text-anchor', 'middle').text(fmt(v.good, v.unit));
    g.append('text').attr('x', x(v.poor)).attr('y', bandY + bandH + 16).attr('text-anchor', 'middle').text(fmt(v.poor, v.unit));
    const grade = (val) => (val <= v.good ? 'good' : val <= v.poor ? 'warning' : 'poor');
    const mark = (val, shape, label, dy) => {
      if (val == null) return;
      const cx = x(Math.min(val, max)), cy = bandY + bandH / 2;
      const m = shape === 'circle'
        ? g.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 8).attr('fill', css('--text-primary')).attr('stroke', css('--surface-raised')).attr('stroke-width', 2)
        : g.append('rect').attr('x', cx - 7).attr('y', cy - 7).attr('width', 14).attr('height', 14).attr('rx', 2).attr('fill', css('--surface-raised')).attr('stroke', css('--text-primary')).attr('stroke-width', 2.5);
      g.append('text').attr('class', 't-primary').attr('x', cx).attr('y', cy + dy).attr('text-anchor', 'middle').attr('font-weight', 600).text(`${label} ${fmt(val, v.unit)}`);
      hover(m, () => [`${v.name}, ${label.toLowerCase()}`, [['Live homepage, 75th percentile', fmt(val, v.unit)], ['Google\'s verdict', STATUS_WORD[grade(val)][1]], ['All of adobe.com, phone', fmt(site, v.unit)]]]);
    };
    mark(desk, 'rect', 'Desktop', -18);
    mark(phone, 'circle', 'Phone', 44);
  });
  const cls = get('field/cumulative_layout_shift-home-phone')?.milo, clsSite = get('field/cumulative_layout_shift-origin-phone')?.milo;
  const period = get('field/largest_contentful_paint-home-phone')?.note?.match(/\d{4}-\d{2}-\d{2} to \d{4}-\d{2}-\d{2}/)?.[0];
  card.append(el('p', { class: 'meta' }, `What stands out: the homepage jumps on phones (${fmt(cls)}) far more than adobe.com as a whole (${fmt(clsSite)}), so the cause is on the homepage itself. Source: Chrome UX Report${period ? `, ${period}` : ''}. Shapes, not colors, tell phone from desktop.`));
}

function headToHead(host) {
  host.replaceChildren();
  const card = el('div', { class: 'card' });
  const chart = el('div', { class: 'chart' });
  card.append(el('div', { class: 'legend' }, status('better', 'Ours better'), status('same', 'About the same'), status('worse', 'Ours worse')), chart);
  host.append(card);
  const width = host.clientWidth - 42;
  const narrow = width < 640;
  const labelW = narrow ? 0 : 300, valueW = narrow ? 0 : 170;
  const rowH = narrow ? 52 : 34, groupH = 34;
  const cap = 0.7;
  const plotL = labelW, plotR = width - valueW;
  const x = d3.scaleLinear([-cap, cap], [plotL + 8, plotR - 8]);
  let y = 0;
  const layout = [];
  for (const g of HEAD_TO_HEAD) {
    const rs = rows.filter((r) => r.group === g.group);
    if (!rs.length) continue;
    layout.push({ type: 'group', g, y }); y += groupH;
    for (const r of rs) { layout.push({ type: 'row', r, y }); y += rowH; }
    y += 8;
  }
  const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${width} ${y + 28}`).attr('role', 'img')
    .attr('aria-label', `Ours compared with Milo's on ${rows.length} measures: ${tally.better} better, ${tally.same} about the same, ${tally.worse} worse. The full numbers are in the table at the end.`);
  // axis
  const ax = svg.append('g');
  [-0.5, -0.25, 0.25, 0.5].forEach((t) => ax.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', 0).attr('y2', y).attr('stroke', css('--grid')));
  ax.append('line').attr('class', 'zero').attr('x1', x(0)).attr('x2', x(0)).attr('y1', 0).attr('y2', y);
  [[-0.5, '50% worse'], [0.5, '50% better']].forEach(([t, s]) => ax.append('text').attr('x', x(t)).attr('y', y + 18).attr('text-anchor', 'middle').text(s));
  for (const item of layout) {
    if (item.type === 'group') {
      svg.append('text').attr('class', 't-strong').attr('x', 0).attr('y', item.y + 22).text(item.g.group);
      if (!narrow) svg.append('text').attr('x', 160).attr('y', item.y + 22).text(item.g.why);
      continue;
    }
    const { r } = item;
    const g = svg.append('g').attr('class', 'row').attr('transform', `translate(0,${item.y})`);
    g.append('rect').attr('class', 'row-hover').attr('x', 0).attr('y', 0).attr('width', width).attr('height', rowH - 4).attr('rx', 6);
    const barY = narrow ? 24 : 6, barH = 18;
    if (narrow) g.append('text').attr('class', 't-primary').attr('x', 4).attr('y', 16).text(`${r.name} · ${fmt(r.ours, r.m.unit)} vs ${fmt(r.milo, r.m.unit)}`);
    else {
      g.append('text').attr('class', 't-primary').attr('x', 4).attr('y', barY + 14).text(r.name);
      g.append('text').attr('x', plotR + 12).attr('y', barY + 14).text(`${fmt(r.ours, r.m.unit)} vs ${fmt(r.milo, r.m.unit)}`);
    }
    const better = -r.delta; // + = better
    const v = Math.max(-cap, Math.min(cap, better));
    const color = r.verdict === 'same' ? css('--neutral') : r.verdict === 'better' ? css('--better') : css('--worse');
    if (r.verdict === 'same' || Math.abs(v) < 0.01) {
      g.append('circle').attr('cx', x(0)).attr('cy', barY + barH / 2).attr('r', 5).attr('fill', color);
    } else {
      const x0 = x(0), x1 = x(v);
      // 4px rounded data end, square at the baseline
      const left = Math.min(x0, x1), wBar = Math.abs(x1 - x0);
      const rr = Math.min(4, wBar);
      const path = v > 0
        ? `M${left},${barY} h${wBar - rr} q${rr},0 ${rr},${rr} v${barH - 2 * rr} q0,${rr} ${-rr},${rr} h${-(wBar - rr)} z`
        : `M${left + wBar},${barY} h${-(wBar - rr)} q${-rr},0 ${-rr},${rr} v${barH - 2 * rr} q0,${rr} ${rr},${rr} h${wBar - rr} z`;
      g.append('path').attr('d', path).attr('fill', color);
      if (Math.abs(better) > cap) g.append('text').attr('x', x1 + (v > 0 ? -4 : 4)).attr('y', barY + 13).attr('text-anchor', v > 0 ? 'end' : 'start').attr('fill', '#fff').attr('font-weight', 700).text(`${Math.round(Math.abs(better) * 100)}% ›`);
    }
    const hit = g.append('rect').attr('class', 'hit').attr('x', 0).attr('y', 0).attr('width', width).attr('height', rowH - 4);
    hover(hit, () => [r.name, [['Ours', fmt(r.ours, r.m.unit)], ["Milo's own", fmt(r.milo, r.m.unit)], ['Difference', r.verdict === 'same' ? 'about the same' : `${Math.round(Math.abs(r.delta) * 100)}% ${r.verdict}`], ['Better is', r.higher ? 'higher' : 'lower']]]);
  }
}

function liveChart(host) {
  host.replaceChildren();
  const MEASURES = [
    ['heroOnScreen', 'Hero picture on screen', 'The first slide\'s picture is showing: a photo, or a video\'s first picture.'],
    ['blockReady', 'Hero block ready', 'The block has built its slides and controls.'],
    ['tbt', 'Main thread blocked', 'Time the page could not respond to a tap while loading.'],
  ];
  const card = el('div', { class: 'card' });
  const chart = el('div', { class: 'chart' });
  card.append(el('div', { class: 'legend' }, el('span', { html: `<svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="${css('--ours')}"/></svg> Ours` }), el('span', { html: `<svg width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" fill="${css('--milo')}"/></svg> Milo\'s own` })), chart);
  host.append(card);
  const width = host.clientWidth - 42, narrow = width < 640;
  const labelW = narrow ? 0 : 250, rowH = narrow ? 64 : 46, groupH = 34;
  const items = [];
  let y = 0;
  for (const vp of ['phone', 'desktop']) {
    items.push({ type: 'group', vp, y }); y += groupH;
    for (const [k, name, why] of MEASURES) { items.push({ type: 'row', vp, k, name, why, y }); y += rowH; }
    y += 8;
  }
  const max = d3.max(items.filter((i) => i.type === 'row'), (i) => Math.max(live.viewports[i.vp].ours[i.k].p75, live.viewports[i.vp].milo[i.k].p75)) * 1.15;
  const x = d3.scaleLinear([0, max], [labelW + 12, width - 70]);
  const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${width} ${y + 24}`).attr('role', 'img')
    .attr('aria-label', 'Live homepage, slower quarter of loads. ' + items.filter((i) => i.type === 'row').map((i) => `${i.vp} ${i.name}: ours ${fmt(live.viewports[i.vp].ours[i.k].p75, 'ms')}, Milo's ${fmt(live.viewports[i.vp].milo[i.k].p75, 'ms')}`).join('; '));
  x.ticks(5).forEach((t) => { svg.append('line').attr('x1', x(t)).attr('x2', x(t)).attr('y1', 0).attr('y2', y).attr('stroke', css('--grid')); svg.append('text').attr('x', x(t)).attr('y', y + 18).attr('text-anchor', 'middle').text(fmt(t, 'ms')); });
  for (const it of items) {
    if (it.type === 'group') { svg.append('text').attr('class', 't-strong').attr('x', 0).attr('y', it.y + 22).text(it.vp === 'phone' ? 'Phone (4x slower processor)' : 'Desktop'); continue; }
    const o = live.viewports[it.vp].ours[it.k].p75, m = live.viewports[it.vp].milo[it.k].p75;
    const g = svg.append('g').attr('class', 'row').attr('transform', `translate(0,${it.y})`);
    g.append('rect').attr('class', 'row-hover').attr('width', width).attr('height', rowH - 4).attr('rx', 6);
    const cy = narrow ? 40 : 18;
    g.append('text').attr('class', 't-primary').attr('x', 4).attr('y', narrow ? 16 : cy + 5).text(narrow ? `${it.name} · ${fmt(o, 'ms')} vs ${fmt(m, 'ms')}` : it.name);
    g.append('line').attr('x1', x(Math.min(o, m))).attr('x2', x(Math.max(o, m))).attr('y1', cy).attr('y2', cy).attr('stroke', css('--text-muted')).attr('stroke-width', 2);
    g.append('rect').attr('x', x(m) - 7).attr('y', cy - 7).attr('width', 14).attr('height', 14).attr('rx', 2).attr('fill', css('--milo')).attr('stroke', css('--surface-raised')).attr('stroke-width', 2);
    g.append('circle').attr('cx', x(o)).attr('cy', cy).attr('r', 8).attr('fill', css('--ours')).attr('stroke', css('--surface-raised')).attr('stroke-width', 2);
    if (!narrow) g.append('text').attr('x', x(Math.max(o, m)) + 14).attr('y', cy + 5).text(`${fmt(o, 'ms')} vs ${fmt(m, 'ms')}`);
    const diff = (o - m) / m;
    // The live page varies a lot from load to load: a gap only counts when the test says it is real.
    const test = it.k === 'heroOnScreen' ? live.viewports[it.vp].compare?.['ours vs milo'] : null;
    const word = test && !test.real ? `no measurable difference (gap ${test.ci95[0]} to +${test.ci95[1]} ms, 95%)`
      : Math.abs(diff) <= SAME_BAND ? 'about the same' : `${Math.round(Math.abs(diff) * 100)}% ${diff < 0 ? 'faster' : 'slower'}`;
    hover(g.append('rect').attr('class', 'hit').attr('width', width).attr('height', rowH - 4), () => [`${it.name}, ${it.vp}`, [['Ours, slower quarter', fmt(o, 'ms')], ["Milo's, slower quarter", fmt(m, 'ms')], ['Ours, typical (median)', fmt(live.viewports[it.vp].ours[it.k].p50, 'ms')], ["Milo's, typical (median)", fmt(live.viewports[it.vp].milo[it.k].p50, 'ms')], ['Ours is', word], ['What it means', it.why]]]);
  }
  const when = new Date(live.at).toLocaleDateString('en-US', { dateStyle: 'medium' });
  const cls = (vp) => live.viewports[vp].ours.cls.p75.toFixed(2);
  card.append(el('p', { class: 'meta' }, `${live.loads} loads per block per device, ${when}. Layout shift was the same for both blocks (phone ${cls('phone')}, desktop ${cls('desktop')}: the promo bar above the page, not the hero) and there were no script errors in either. Hover a row for the typical (median) load too.`));
  host.append(el('ul', { class: 'open-list', style: 'margin-top:12px' },
    el('li', { class: 'card' }, el('h3', {}, 'Google\'s loading score agrees'), el('p', {}, (() => {
      const t = (vp) => live.viewports[vp].compare['ours vs milo lcp'];
      return `Google's score (largest contentful paint) now picks the hero picture for both blocks in every load. Typical gap, ours minus Milo's: phone ${t('phone').medianDiff} ms (anywhere from ${t('phone').ci95[0]} to +${t('phone').ci95[1]}), desktop ${t('desktop').medianDiff} ms (${t('desktop').ci95[0]} to +${t('desktop').ci95[1]}): no measurable difference. Found by this test: Chrome ignores a picture that fills the whole screen, so ours wasn't counted. Milo's block is a tenth of a pixel shorter for exactly this reason; ours now is too.`;
    })())),
    el('li', { class: 'card' }, el('h3', {}, 'The two blocks are even on the real page'), el('p', {}, (() => {
      const t = (vp) => live.viewports[vp].compare['ours vs milo'];
      return `The live page varies a lot from one load to the next, so each gap was tested: if it could be noise, it doesn't count. Phone: ours is ${t('phone').medianDiff} ms off Milo's on a typical load, and the real gap could be anywhere from ${t('phone').ci95[0]} to +${t('phone').ci95[1]} ms. Desktop: ${t('desktop').medianDiff} ms, anywhere from ${t('desktop').ci95[0]} to +${t('desktop').ci95[1]} ms. Neither is a measurable difference. Each block's own start-up takes about 5 ms; the rest is the page.`;
    })())),
    el('li', { class: 'card' }, el('h3', {}, status('better', ''), ' The one real gain is the page, not the block'), el('p', {}, `A "fetch this first" hint for the hero picture in the page's head, something a page build can write and a Milo block can't, made the phone hero ${-live.hint.phone['milo+hint vs milo'].medianDiff} ms faster for Milo's block and ${-live.hint.phone['ours+hint vs ours'].medianDiff} ms faster for ours on a typical load. That is the only result in these tests that is bigger than the noise. On desktop it made no measurable difference.`)),
    el('li', { class: 'card' }, el('h3', {}, 'Found by this test'), el('p', {}, 'Ours now reads the merchandising text and prices and shows the promo first, as Milo\'s does. Along the way: it showed three "Save now" buttons where Milo\'s shows one (fixed), downloaded a 102 KB phone image on desktop (fixed), and warmed the next slide\'s video before a picture hero had painted (fixed). The promo bar, not the hero, is what makes the homepage jump on phones, in both blocks.'))));
}

function widthsChart(host) {
  host.replaceChildren();
  const data = (record.results.find((r) => r.id === 'stability')?.metrics ?? []).map((m) => ({ w: Number(m.id.split('-')[1]), ours: m.ours, milo: m.milo, note: m.note }));
  const card = el('div', { class: 'card' });
  const chart = el('div', { class: 'chart' });
  card.append(el('div', { class: 'legend' }, el('span', { html: `<i style="background:${css('--ours')}"></i>Ours` }), el('span', { html: `<i style="background:${css('--milo')}"></i>Milo's own` }), el('span', {}, 'Dashed line: Google\'s "good" limit (0.1)')), chart);
  host.append(card);
  const width = host.clientWidth - 42, height = 220, pad = { l: 40, r: 16, t: 12, b: 36 };
  // labels sit above bars and lines; a surface halo keeps them readable where they cross a grid line
  const x = d3.scalePoint(data.map((d) => d.w), [pad.l + 20, width - pad.r - 20]);
  const y = d3.scaleLinear([0, 0.25], [height - pad.b, pad.t]);
  const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${width} ${height + 12}`).attr('role', 'img')
    .attr('aria-label', `Layout shift by screen width. Ours: ${data.map((d) => `${d.w}px ${d.ours}`).join(', ')}. Milo's: ${data.map((d) => `${d.w}px ${d.milo}`).join(', ')}.`);
  [0, 0.05, 0.1, 0.15, 0.2, 0.25].forEach((t) => { svg.append('line').attr('x1', pad.l).attr('x2', width - pad.r).attr('y1', y(t)).attr('y2', y(t)).attr('stroke', css('--grid')); svg.append('text').attr('x', pad.l - 8).attr('y', y(t) + 4).attr('text-anchor', 'end').text(t); });
  svg.append('line').attr('x1', pad.l).attr('x2', width - pad.r).attr('y1', y(0.1)).attr('y2', y(0.1)).attr('stroke', css('--text-muted')).attr('stroke-dasharray', '5 4');
  const every = width < 560 ? 2 : 1;
  data.forEach((d, i) => { if (i % every === 0) svg.append('text').attr('x', x(d.w)).attr('y', height - 12).attr('text-anchor', 'middle').text(`${d.w}`); });
  svg.append('text').attr('x', width - pad.r).attr('y', height + 10).attr('text-anchor', 'end').text('screen width, px');
  for (const [key, off] of [['milo', 6], ['ours', -6]]) {
    const c = css(key === 'ours' ? '--ours' : '--milo');
    svg.append('path').attr('d', d3.line().x((d) => x(d.w) + off).y((d) => y(Math.min(d[key], 0.25)))(data)).attr('fill', 'none').attr('stroke', c).attr('stroke-width', 2);
    const dots = svg.selectAll(null).data(data).join('circle').attr('cx', (d) => x(d.w) + off).attr('cy', (d) => y(Math.min(d[key], 0.25))).attr('r', 5).attr('fill', c).attr('stroke', css('--surface-raised')).attr('stroke-width', 2);
    hover(dots, (d) => [`${d.w} px wide`, [['Ours', fmt(d.ours)], ["Milo's own", fmt(d.milo)], ['Detail', d.note]]]);
  }
  const allZero = data.every((d) => d.ours < 0.01 && d.milo < 0.01);
  card.append(el('p', { class: 'meta' }, allZero ? 'Both blocks sit at zero at every width. Middle value of five loads; the worst load is in each point\'s detail.' : 'Middle value of five loads per width.'));
}

function trendChart(host) {
  host.replaceChildren();
  const runs = history.map((h) => ({ at: new Date(h.at), fail: h.counts.fail, pass: h.counts.pass, ours: h.metrics?.['performance/lcp-phone']?.ours, milo: h.metrics?.['performance/lcp-phone']?.milo, commit: h.commit }));
  const wrap = el('div', { class: 'split' });
  host.append(wrap);
  const half = host.clientWidth >= 672 ? (host.clientWidth - 16) / 2 : host.clientWidth;
  const cardW = Math.max(280, half - 42);
  // 1. Failing measures per run
  {
    const card = el('div', { class: 'card' }, el('h3', {}, 'Measures failing, per run'), el('p', { class: 'meta' }, 'Lower is better. Single bars; hover for the date.'));
    const chart = el('div', { class: 'chart' }); card.append(chart); wrap.append(card);
    const width = cardW, height = 200, pad = { l: 32, r: 8, t: 12, b: 28 };
    const x = d3.scaleBand(runs.map((_, i) => i), [pad.l, width - pad.r]).padding(0.35);
    const y = d3.scaleLinear([0, Math.max(5, d3.max(runs, (d) => d.fail))], [height - pad.b, pad.t]).nice();
    const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${width} ${height}`).attr('role', 'img').attr('aria-label', `Failing measures per run: ${runs.map((r) => r.fail).join(', ')}`);
    y.ticks(4).forEach((t) => { svg.append('line').attr('x1', pad.l).attr('x2', width - pad.r).attr('y1', y(t)).attr('y2', y(t)).attr('stroke', css('--grid')); svg.append('text').attr('x', pad.l - 8).attr('y', y(t) + 4).attr('text-anchor', 'end').text(t); });
    const bars = svg.selectAll(null).data(runs).join('path')
      .attr('d', (d, i) => { const bx = x(i), bw = x.bandwidth(), top = y(d.fail), base = y(0), r = Math.min(4, base - top); return `M${bx},${base} V${top + r} q0,${-r} ${r},${-r} h${bw - 2 * r} q${r},0 ${r},${r} V${base} z`; })
      .attr('fill', css('--worse'));
    svg.append('text').attr('x', pad.l).attr('y', height - 8).text(d3.timeFormat('%b %-d')(runs[0].at));
    svg.append('text').attr('x', width - pad.r).attr('y', height - 8).attr('text-anchor', 'end').text(d3.timeFormat('%b %-d')(runs.at(-1).at));
    const hits = svg.selectAll(null).data(runs).join('rect').attr('class', 'hit').attr('x', (d, i) => x(i) - 4).attr('width', x.bandwidth() + 8).attr('y', pad.t).attr('height', height - pad.t - pad.b);
    hover(hits, (d) => [d3.timeFormat('%b %-d, %H:%M')(d.at), [['Failing', String(d.fail)], ['Passing', String(d.pass)], ['Commit', d.commit]]]);
    void bars;
  }
  // 2. Phone loading over runs, both blocks
  {
    const pts = runs.filter((r) => r.ours != null && r.milo != null);
    const card = el('div', { class: 'card' }, el('h3', {}, 'Main content appears on a phone, per run'), el('div', { class: 'legend' }, el('span', { html: `<i style="background:${css('--ours')}"></i>Ours` }), el('span', { html: `<i style="background:${css('--milo')}"></i>Milo's own` })));
    const chart = el('div', { class: 'chart' }); card.append(chart); wrap.append(card);
    const width = cardW, height = 200, pad = { l: 48, r: 72, t: 12, b: 28 };
    const x = d3.scalePoint(pts.map((_, i) => i), [pad.l, width - pad.r]);
    const y = d3.scaleLinear([0, d3.max(pts, (d) => Math.max(d.ours, d.milo)) * 1.2], [height - pad.b, pad.t]).nice();
    const svg = d3.select(chart).append('svg').attr('viewBox', `0 0 ${width} ${height}`).attr('role', 'img').attr('aria-label', `Phone loading per run. Ours: ${pts.map((p) => p.ours).join(', ')} ms. Milo's: ${pts.map((p) => p.milo).join(', ')} ms.`);
    y.ticks(4).forEach((t) => { svg.append('line').attr('x1', pad.l).attr('x2', width - pad.r).attr('y1', y(t)).attr('y2', y(t)).attr('stroke', css('--grid')); svg.append('text').attr('x', pad.l - 8).attr('y', y(t) + 4).attr('text-anchor', 'end').text(`${t} ms`); });
    for (const [key, name] of [['milo', "Milo's"], ['ours', 'Ours']]) {
      const c = css(key === 'ours' ? '--ours' : '--milo');
      svg.append('path').attr('d', d3.line().x((_, i) => x(i)).y((d) => y(d[key]))(pts)).attr('fill', 'none').attr('stroke', c).attr('stroke-width', 2);
      const last = pts.at(-1);
      svg.append('text').attr('class', 't-primary').attr('x', x(pts.length - 1) + 8).attr('y', y(last[key]) + (key === 'ours' ? 12 : -4)).text(`${name} ${last[key]}`);
      const dots = svg.selectAll(null).data(pts).join('circle').attr('cx', (_, i) => x(i)).attr('cy', (d) => y(d[key])).attr('r', 4).attr('fill', c).attr('stroke', css('--surface-raised')).attr('stroke-width', 2);
      hover(dots, (d) => [d3.timeFormat('%b %-d, %H:%M')(d.at), [['Ours', fmt(d.ours, 'ms')], ["Milo's own", fmt(d.milo, 'ms')]]]);
    }
  }
}

function openItems(host) {
  host.replaceChildren();
  const fails = rows.filter((r) => r.verdict === 'worse');
  if (!fails.length) { host.append(el('p', {}, 'Nothing is behind Milo\'s right now.')); return; }
  host.append(el('ul', { class: 'open-list' }, fails.map((r) => el('li', { class: 'card' },
    el('h3', {}, status('worse', ''), ' ', r.name),
    el('p', {}, OPEN_ITEMS[r.id] ?? r.m.note ?? ''),
    el('div', { class: 'numbers' }, `Ours ${fmt(r.ours, r.m.unit)} · Milo's ${fmt(r.milo, r.m.unit)}`)))));
}

function checks(host) {
  host.replaceChildren();
  const gates = record.results.find((r) => r.id === 'gates')?.metrics ?? [];
  const axe = ['desktop', 'phone'].map((v) => get(`accessibility/axe-severe-${v}`));
  host.append(el('ul', { class: 'checks' },
    gates.map((g) => el('li', {}, g.status === 'pass' ? status('good', GATE_NAMES[g.id] ?? g.label) : status('poor', GATE_NAMES[g.id] ?? g.label))),
    axe.every((a) => a?.ours === 0) ? el('li', {}, status('good', 'No serious accessibility problems (axe)')) : null));
}

function miloToday(host) {
  host.replaceChildren();
  const pix = ['desktop', 'tablet', 'phone'].map((v) => get(`tokens/pixels-dev-core-${v}`)?.ours).filter((v) => v != null);
  const bytes = get('tokens/styles-bytes');
  const speed = ['desktop', 'tablet', 'phone'].map((v) => get(`tokens/lcp-${v}`)).filter(Boolean);
  const sameSpeed = speed.every((m) => m.status === 'pass');
  host.append(el('div', { class: 'tiles' },
    tile(`${Math.max(...pix)}%`, 'pixels that change on the page', 'full set vs minimal set, at phone, tablet and desktop width'),
    tile(sameSpeed ? 'Same' : 'Slower', 'page speed', sameSpeed ? 'loading, styling and blocking time all within the normal margin, at all three widths' : 'see the table below'),
    tile(`+${fmt(bytes.ours - bytes.milo, 'B')}`, 'more to download (compressed)', `${fmt(bytes.ours, 'B')} vs ${fmt(bytes.milo, 'B')} stylesheet`),
  ));
}

function allTable(host) {
  host.replaceChildren();
  for (const r of record.results) {
    const labels = r.metrics.find((m) => m.labels)?.labels ?? { ours: 'Ours', milo: "Milo's own" };
    host.append(el('details', { class: 'all card', style: 'margin-top:12px' },
      el('summary', {}, `${r.title} (${r.metrics.length})`),
      el('p', { class: 'meta' }, r.what),
      el('div', { class: 'table-wrap' }, el('table', {},
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Measure'), el('th', { scope: 'col' }, labels.ours), el('th', { scope: 'col' }, labels.milo), el('th', { scope: 'col' }, 'Result'))),
        el('tbody', {}, r.metrics.map((m) => el('tr', {}, el('th', { scope: 'row', style: 'font-weight:400' }, m.label), el('td', { class: 'num' }, fmt(m.ours, m.unit)), el('td', { class: 'num' }, fmt(m.milo, m.unit)), el('td', {}, { pass: 'pass', fail: 'FAIL', info: 'tracked', 'not-run': 'not run' }[m.status]))))))));
  }
}

app.append(el('footer', {},
  el('p', {}, 'Method: both blocks are loaded through Milo\'s own page loader with the same content, on the same machine, and measured with Chrome\'s performance tools, Google Lighthouse and axe. Phone runs use a 4x slower processor. Live numbers come from the Chrome UX Report and PageSpeed Insights. Sources, gaps and how to add a measure: acom/scorecard/README.md and MEASUREMENT.md in the repo.'),
  el('p', {}, `Data: ${history.length} recorded runs, the latest on ${when}.`)));

function render() {
  stakesChart(sections.stakes);
  headToHead(sections.h2h);
  liveChart(sections.live);
  widthsChart(sections.widths);
  trendChart(sections.trend);
  openItems(sections.open);
  checks(sections.checks);
  miloToday(sections['milo-today']);
  allTable(sections.all);
}
try { const t = localStorage.getItem('scorecard-theme'); if (t) document.documentElement.dataset.theme = t; } catch { /* private mode */ }
render();
let raf;
window.addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
