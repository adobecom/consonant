// The live adobe.com homepage, measured the two ways that happen off our machine:
//   field   real Chrome visits, from the Chrome UX Report (CrUX): 75th percentile, last 28 days.
//           The same numbers Google Search and PageSpeed Insights show.
//   remote lab   Lighthouse run by PageSpeed Insights on Google's servers, one load, simulated
//           slow phone or desktop. Not our machine, not our network.
// This is Milo as it ships today (whole page: tags, personalization, every block). It is the
// baseline the rebuild has to beat once it is live; our block has no field data until then.
// Needs GOOGLE_API_KEY (in .env or the environment) with the Chrome UX Report API and the
// PageSpeed Insights API enabled. Without it, PageSpeed is tried on Google's shared quota and CrUX
// is marked not run. See MEASUREMENT.md for every other source and who owns it.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { metric } from '../lib.mjs';

const URL_HOME = 'https://www.adobe.com/';
const ORIGIN = 'https://www.adobe.com';
const ENV = fileURLToPath(new URL('../../../.env', import.meta.url));
const key = process.env.GOOGLE_API_KEY
  ?? (existsSync(ENV) ? readFileSync(ENV, 'utf8').match(/^GOOGLE_API_KEY=["']?([^"'\n]+)/m)?.[1] : undefined);

// Google's "good" thresholds (web.dev/vitals). Field metrics are tracked, not judged: they describe
// Milo's live page, which this repo doesn't ship.
const FIELD = {
  largest_contentful_paint: { label: 'Largest contentful paint', unit: 'ms', good: 2500, poor: 4000 },
  interaction_to_next_paint: { label: 'Interaction to next paint', unit: 'ms', good: 200, poor: 500 },
  cumulative_layout_shift: { label: 'Layout shift', unit: '', good: 0.1, poor: 0.25 },
  first_contentful_paint: { label: 'First contentful paint', unit: 'ms', good: 1800, poor: 3000 },
  experimental_time_to_first_byte: { label: 'Time to first byte', unit: 'ms', good: 800, poor: 1800 },
};
const grade = (v, t) => (v <= t.good ? 'good' : v <= t.poor ? 'needs improvement' : 'poor');

async function crux(body) {
  const r = await fetch(`https://chromeuxreport.googleapis.com/v1/records:queryRecord?key=${key}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (r.status === 404) return null; // not enough traffic for this URL / form factor
  if (!r.ok) throw new Error(`CrUX ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return (await r.json()).record;
}

async function psi(strategy) {
  const q = new URLSearchParams({ url: URL_HOME, strategy, category: 'performance', ...(key ? { key } : {}) });
  // Google runs a full Lighthouse load; adobe.com can take minutes. One retry, then not run.
  let last = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const r = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`, { signal: AbortSignal.timeout(300000) });
      if (r.ok) return (await r.json()).lighthouseResult;
      last = `${r.status} ${r.status === 429 ? '(shared quota used up; add GOOGLE_API_KEY)' : (await r.text()).slice(0, 160)}`.trim();
      if (r.status === 429) break;
    } catch (e) { last = e.name === 'TimeoutError' ? 'timed out after 5 minutes' : e.message; }
  }
  return { error: last };
}

export default {
  id: 'field',
  title: 'Live adobe.com homepage: field and remote lab (Milo today)',
  what: 'Real Chrome visits from the Chrome UX Report (75th percentile, 28 days) and Lighthouse run by PageSpeed Insights on Google\'s servers. Milo as it ships, whole page. The baseline the rebuild must beat once live; tracked, not judged.',
  async run() {
    const out = [];
    const where = { PHONE: 'phone', DESKTOP: 'desktop' };

    // Field: CrUX, for the homepage URL and the whole origin.
    for (const [scope, body] of [['homepage', { url: URL_HOME }], ['all of www.adobe.com', { origin: ORIGIN }]]) {
      for (const [ff, vp] of Object.entries(where)) {
        const id = `${scope === 'homepage' ? 'home' : 'origin'}-${vp}`;
        if (!key) { out.push({ ...metric({ check: 'field', id: `crux-${id}`, label: `Real visits, ${scope} (${vp})`, ours: null, rule: 'pass', note: 'not run: needs GOOGLE_API_KEY with the Chrome UX Report API enabled' }), status: 'not-run' }); continue; }
        const rec = await crux({ ...body, formFactor: ff });
        if (!rec) { out.push(metric({ check: 'field', id: `crux-${id}`, label: `Real visits, ${scope} (${vp})`, ours: null, note: 'CrUX has no data for this (too little traffic).' })); continue; }
        const period = `${rec.collectionPeriod?.firstDate?.year}-${String(rec.collectionPeriod?.firstDate?.month).padStart(2, '0')}-${String(rec.collectionPeriod?.firstDate?.day).padStart(2, '0')} to ${rec.collectionPeriod?.lastDate?.year}-${String(rec.collectionPeriod?.lastDate?.month).padStart(2, '0')}-${String(rec.collectionPeriod?.lastDate?.day).padStart(2, '0')}`;
        for (const [name, t] of Object.entries(FIELD)) {
          const p75 = rec.metrics?.[name]?.percentiles?.p75;
          if (p75 == null) continue;
          const v = Number(p75);
          out.push(metric({ check: 'field', id: `${name}-${id}`, label: `${t.label}, real visits, ${scope} (${vp})`, unit: t.unit, ours: null, milo: v, note: `75th percentile, ${grade(v, t)}. ${period}.`, labels: { ours: 'Ours (not live)', milo: 'adobe.com today' } }));
        }
      }
    }

    // Remote lab: Lighthouse on Google's servers.
    for (const strategy of ['mobile', 'desktop']) {
      const lh = await psi(strategy);
      const vp = strategy === 'mobile' ? 'phone' : 'desktop';
      if (lh.error) { out.push({ ...metric({ check: 'field', id: `psi-${vp}`, label: `Lighthouse on Google's servers (${vp})`, ours: null, rule: 'pass', note: `not run: PageSpeed Insights ${lh.error}` }), status: 'not-run' }); continue; }
      const a = (k) => lh.audits[k]?.numericValue;
      const r = (x, d = 0) => (x == null ? null : Number(x.toFixed(d)));
      const labels = { ours: 'Ours (not live)', milo: 'adobe.com today' };
      out.push(
        metric({ check: 'field', id: `psi-score-${vp}`, label: `Lighthouse performance score, remote (${vp})`, ours: null, milo: r(lh.categories.performance.score * 100), labels, note: `One simulated load on Google's servers, Lighthouse ${lh.lighthouseVersion}.` }),
        metric({ check: 'field', id: `psi-lcp-${vp}`, label: `Largest contentful paint, remote lab (${vp})`, unit: 'ms', ours: null, milo: r(a('largest-contentful-paint')), labels }),
        metric({ check: 'field', id: `psi-tbt-${vp}`, label: `Blocking time, remote lab (${vp})`, unit: 'ms', ours: null, milo: r(a('total-blocking-time')), labels }),
        metric({ check: 'field', id: `psi-cls-${vp}`, label: `Layout shift, remote lab (${vp})`, ours: null, milo: r(a('cumulative-layout-shift'), 3), labels }),
        metric({ check: 'field', id: `psi-bytes-${vp}`, label: `Page weight, remote lab (${vp})`, unit: 'KB', ours: null, milo: r(a('total-byte-weight') / 1024), labels }),
      );
    }
    return out;
  },
};
