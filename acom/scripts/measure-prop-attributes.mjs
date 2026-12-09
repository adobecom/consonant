// Class props vs data-attribute props: style recalculation cost, in three engines.
// Same DOM, same rules, same declarations; only how a prop value is spelled differs.
import { chromium, firefox, webkit } from 'playwright';

const PROPS = { size: ['s', 'm', 'l', 'xl'], variant: ['primary', 'secondary', 'accent', 'negative'], 'static-color': ['white', 'black'], treatment: ['none', 'cta', 'cta-solid'], state: ['default', 'active'] };

function page(mode, n, noise) {
  const sel = (p, v) => mode === 'class' ? `.atom.${p}-${v}` : `.atom[data-${p}="${v}"]`;
  let css = '.atom{display:inline-flex;padding:4px;border:1px solid}\n';
  for (const [p, vs] of Object.entries(PROPS)) vs.forEach((v, i) => {
    css += `${sel(p, v)}{padding-inline:${i + 2}px;color:rgb(${i * 40},0,0)}\n${sel(p, v)}:hover{color:blue}\n`;
  });
  // Milo-sized background of unrelated rules.
  for (let i = 0; i < noise; i++) css += `.block-${i} .part-${i % 50}{margin:${i % 7}px}\n.v-${i}[data-x="${i}"]{gap:1px}\n`;
  const attrs = (i) => Object.entries(PROPS).map(([p, vs]) => [p, vs[i % vs.length]]);
  const el = (i) => mode === 'class'
    ? `<span class="atom ${attrs(i).map(([p, v]) => `${p}-${v}`).join(' ')}">x</span>`
    : `<span class="atom" ${attrs(i).map(([p, v]) => `data-${p}="${v}"`).join(' ')}>x</span>`;
  return `<!doctype html><style>${css}</style><body>${Array.from({ length: n }, (_, i) => el(i)).join('')}</body>`;
}

async function run(browserType, mode, n, noise) {
  const b = await browserType.launch();
  const p = await b.newPage();
  await p.setContent(page(mode, n, noise));
  const r = await p.evaluate(({ mode }) => {
    const els = [...document.querySelectorAll('.atom')];
    const flip = (k) => {
      for (let i = 0; i < els.length; i++) {
        const v = (i + k) % 2 ? 'l' : 's';
        if (mode === 'class') { els[i].classList.remove('size-s', 'size-l', 'size-m', 'size-xl'); els[i].classList.add(`size-${v}`); }
        else els[i].dataset.size = v;
      }
    };
    const times = [];
    for (let k = 0; k < 40; k++) {
      const t = performance.now(); flip(k); void document.body.offsetHeight; getComputedStyle(els[0]).paddingInline; times.push(performance.now() - t);
    }
    times.sort((a, b) => a - b);
    // Cold: full style recalc of the whole page.
    const cold = [];
    for (let k = 0; k < 15; k++) { document.body.style.display = 'none'; void document.body.offsetHeight; const t = performance.now(); document.body.style.display = ''; void document.body.offsetHeight; cold.push(performance.now() - t); }
    cold.sort((a, b) => a - b);
    return { flip: times[20], cold: cold[7] };
  }, { mode });
  await b.close();
  return r;
}

const out = [];
for (const [name, bt] of [['chromium', chromium], ['firefox', firefox], ['webkit', webkit]]) {
  try { await bt.launch().then((x) => x.close()); } catch { out.push({ engine: name, note: 'not installed' }); continue; }
  for (const [n, noise] of [[300, 3000], [5000, 3000]]) {
    const c = await run(bt, 'class', n, noise), a = await run(bt, 'attr', n, noise);
    out.push({ engine: name, atoms: n, 'class: change all (ms)': c.flip.toFixed(2), 'data-attr: change all (ms)': a.flip.toFixed(2), 'class: full restyle (ms)': c.cold.toFixed(2), 'data-attr: full restyle (ms)': a.cold.toFixed(2) });
  }
}
console.table(out);
