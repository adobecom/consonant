import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

// Milo's page styles drive the scroll motion off these class names; keep them.
const UPS = { 2: 'two-up', 3: 'three-up', 4: 'four-up', 6: 'six-up' };
const SVG_RE = /\.svg(\?.*)?$/i;

function readIcon(cell) {
  const img = cell.querySelector('img');
  if (img) return img.getAttribute('src');
  const a = [...cell.querySelectorAll('a')].find((l) => SVG_RE.test(l.getAttribute('href') || ''));
  if (!a) return null;
  // The link text carries the absolute (federated) URL; the href may be site-relative.
  const text = a.textContent.trim();
  return /^https?:\/\//.test(text) && SVG_RE.test(text) ? text : a.getAttribute('href');
}

function readHeader(row) {
  const heading = row.querySelector('h1, h2, h3, h4, h5, h6') || row.querySelector('p:not(:has(a, picture, img))');
  return {
    icon: readIcon(row),
    level: /^H[1-6]$/.test(heading?.tagName) ? heading.tagName.toLowerCase() : 'p',
    id: heading?.id || undefined,
    text: heading?.textContent.trim() || '',
  };
}

function readItem(row) {
  const nodes = [...row.querySelectorAll('h1, h2, h3, h4, h5, h6, p')];
  const item = { level: 'h3', id: undefined, title: '', body: [], link: null };
  nodes.forEach((node, i) => {
    const a = node.querySelector('a');
    if (i === 0) {
      item.level = /^H[1-6]$/.test(node.tagName) ? node.tagName.toLowerCase() : 'p';
      item.id = node.id || undefined;
      item.title = node.textContent.trim();
    } else if (a && a.textContent.trim() === node.textContent.trim()) {
      const [text, label] = a.textContent.split('|').map((s) => s.trim());
      item.link = {
        href: a.getAttribute('href'),
        text,
        label: a.getAttribute('aria-label') || label || undefined,
        target: a.getAttribute('target') || undefined,
        rel: a.getAttribute('rel') || undefined,
      };
    } else {
      item.body.push(node.textContent.trim());
    }
  });
  return item;
}

function Chevron() {
  return (
    <svg className="news-chevron" viewBox="0 0 6 10" aria-hidden="true" focusable="false">
      <path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function News({ header, items }) {
  const Eyebrow = header.level;
  return (
    <>
      <div className="news-headline">
        {header.icon && <img className="news-icon" src={header.icon} alt="" width="24" height="24" loading="lazy" />}
        {header.text && <Eyebrow id={header.id} className="news-eyebrow">{header.text}</Eyebrow>}
      </div>
      <div className={`news-items parallax-stagger-ltr ${UPS[items.length] || 'three-up'}`}>
        {items.map((item, i) => {
          const Title = item.level;
          return (
            <div className="news-item" key={i}>
              <div className="foreground">
                <Title id={item.id} className="news-item-headline">{item.title}</Title>
                {item.body.map((t, j) => <p className="news-item-body" key={j}>{t}</p>)}
                {item.link && (
                  <p className="news-item-link">
                    <a href={item.link.href} aria-label={item.link.label} target={item.link.target} rel={item.link.rel}>
                      <span>{item.link.text}</span>
                      <Chevron />
                    </a>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default function init(el) {
  const rows = [...el.querySelectorAll(':scope > div')];
  if (rows.length < 2) return;
  const [head, ...tail] = rows;
  const data = { header: readHeader(head), items: tail.map(readItem) };
  el.replaceChildren();
  const root = createRoot(el);
  flushSync(() => root.render(<News {...data} />));
}
