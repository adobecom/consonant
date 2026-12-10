import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

const HEADING = 'h1, h2, h3, h4, h5, h6';
const UPS = { 2: 'two-up', 3: 'three-up', 4: 'four-up', 6: 'six-up' };

// Read the authored table before React takes the element over.
function readIcon(row) {
  const img = row.querySelector('img');
  if (img) return img.getAttribute('src');
  const a = [...row.querySelectorAll('a')].find((l) => /\.svg(\?.*)?$/i.test(l.href));
  return a?.getAttribute('href') || null;
}

function readHead(row) {
  const h = row.querySelector(`${HEADING}, p:not(:has(a, picture))`);
  return { icon: readIcon(row), tag: h?.tagName.toLowerCase() || 'p', id: h?.id, text: h?.textContent.trim() };
}

function readItem(row) {
  const title = row.querySelector(HEADING);
  const a = row.querySelector('a');
  const body = [...row.querySelectorAll('p')].find((p) => !p.contains(a) || p.textContent.trim() !== a.textContent.trim());
  // The loader has already split "Read story | …" into text + aria-label; split here too in case it has not.
  const [text, name] = (a?.textContent || '').split('|').map((s) => s.trim());
  return {
    tag: title?.tagName.toLowerCase() || 'h3',
    id: title?.id,
    title: title?.textContent.trim(),
    body: body?.textContent.trim(),
    link: a && { href: a.getAttribute('href'), text, label: a.getAttribute('aria-label') || name },
  };
}

const Chevron = () => (
  <svg className="acom-news-chevron" viewBox="0 0 8 12" aria-hidden="true" focusable="false">
    <path d="M2.5 2l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Item({ tag: T, id, title, body, link }) {
  return (
    <div className="news-item acom-news-item">
      <T id={id} className="acom-news-title">{title}</T>
      {body && <p className="acom-news-body">{body}</p>}
      {link && (
        <a className="acom-news-link" href={link.href} aria-label={link.label || undefined}>
          <span className="acom-news-link-text">{link.text}</span><Chevron />
        </a>
      )}
    </div>
  );
}

function News({ head, items }) {
  const H = head.tag;
  return (
    <>
      <div className="acom-news-headline">
        {head.icon && <img className="acom-news-icon" src={head.icon} alt="" width="24" height="24" loading="lazy" />}
        <H id={head.id} className="acom-news-eyebrow">{head.text}</H>
      </div>
      <div className={`news-items parallax-stagger-ltr ${UPS[items.length] || 'three-up'} acom-news-items`}>
        {items.map((it, i) => <Item key={i} {...it} />)}
      </div>
    </>
  );
}

export default function init(el) {
  const rows = [...el.querySelectorAll(':scope > div')];
  if (rows.length < 2) return;
  const [head, ...tail] = rows;
  const data = { head: readHead(head), items: tail.map(readItem) };
  el.classList.add('acom-news');
  el.replaceChildren();
  const root = createRoot(el);
  flushSync(() => root.render(<News {...data} />));
}
