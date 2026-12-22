// Shared chart frame and SVG helpers for the platform-proposal board charts.
// Static PNG output: no hover layer (the board image cannot carry one).
// Palette: dataviz reference dark steps, validated on #131313 (slots 1-3, all pairs).
/* eslint-disable no-unused-vars */
const C = {
  surface: '#131313',
  ink: '#efefef',
  ink2: '#9c9c9c',
  grid: '#2a2a2a',
  axis: '#474747',
  s1: '#338ced', // blue
  s2: '#e76624', // orange
  s3: '#00a888', // aqua
  muted: '#5e5e5e',
  line: '#d6d6d6',
};
const NS = 'http://www.w3.org/2000/svg';

function el(parent, tag, attrs = {}, text) {
  const n = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (text != null) n.textContent = text;
  parent.appendChild(n);
  return n;
}

function fmt(n) { return n.toLocaleString('en-US'); }

// Horizontal bar: square at the baseline (left), 4px rounded data end (right).
function hbar(parent, x, y, w, h, fill) {
  const r = Math.max(0, Math.min(4, w / 2, h / 2));
  const d = `M${x},${y} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${y + r} V${y + h - r} A${r},${r} 0 0 1 ${x + w - r},${y + h} H${x} Z`;
  return el(parent, 'path', { d, fill });
}
// Vertical column: square at the baseline (bottom), 4px rounded data end (top).
function vbar(parent, x, base, w, h, fill) {
  const r = Math.max(0, Math.min(4, w / 2, h / 2));
  const top = base - h;
  const d = `M${x},${base} V${top + r} A${r},${r} 0 0 1 ${x + r},${top} H${x + w - r} A${r},${r} 0 0 1 ${x + w},${top + r} V${base} Z`;
  return el(parent, 'path', { d, fill });
}

function text(parent, x, y, s, o = {}) {
  return el(parent, 'text', {
    x, y,
    fill: o.fill || C.ink,
    'font-size': o.size || 16,
    'font-weight': o.weight || 400,
    'text-anchor': o.anchor || 'start',
    'dominant-baseline': o.baseline || 'middle',
    ...(o.attrs || {}),
  }, s);
}

// Builds the page: title, subtitle, optional legend, plot SVG, source line.
// Returns { svg, W, H } sized to the space left for the plot.
function page({ title, subtitle, legend, source, note }) {
  document.body.innerHTML = `
    <main class="viz-root">
      <header>
        <h1></h1>
        <p class="sub"></p>
        <ul class="legend"></ul>
      </header>
      <div class="plot"></div>
      <footer><p class="note"></p><p class="source"></p></footer>
    </main>`;
  document.querySelector('h1').textContent = title;
  document.querySelector('.sub').textContent = subtitle || '';
  const ul = document.querySelector('.legend');
  if (!legend || !legend.length) ul.remove();
  else for (const item of legend) {
    const li = document.createElement('li');
    const sw = document.createElement('span');
    sw.className = `sw ${item.shape || 'box'}`;
    sw.style.setProperty('--c', item.color);
    li.appendChild(sw);
    li.appendChild(document.createTextNode(item.label));
    ul.appendChild(li);
  }
  const n = document.querySelector('.note');
  if (note) n.textContent = note; else n.remove();
  document.querySelector('.source').textContent = source;
  const plot = document.querySelector('.plot');
  const W = plot.clientWidth;
  const H = plot.clientHeight;
  const svg = el(plot, 'svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}` });
  svg.style.fontFamily = 'inherit';
  return { svg, W, H };
}

// Hairline vertical gridlines with tick labels along the bottom.
function xGrid(svg, scale, ticks, y0, y1, label = fmt) {
  for (const t of ticks) {
    const x = scale(t);
    el(svg, 'line', { x1: x, x2: x, y1: y0, y2: y1, stroke: C.grid, 'stroke-width': 1 });
    text(svg, x, y1 + 18, label(t), { fill: C.ink2, size: 14, anchor: 'middle', attrs: { 'font-variant-numeric': 'tabular-nums' } });
  }
}
