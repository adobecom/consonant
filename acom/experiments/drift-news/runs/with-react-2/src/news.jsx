import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

const UPS = { 2: 'two-up', 3: 'three-up', 4: 'four-up', 6: 'six-up' };
const HEADING = 'h1,h2,h3,h4,h5,h6';

function Chevron() {
  return (
    <svg className="acom-news-chevron" viewBox="0 0 6 10" aria-hidden="true" focusable="false">
      <path d="M1.5 2 4.5 5 1.5 8" />
    </svg>
  );
}

function Item({ title, body, link }) {
  const T = title?.tag || 'h3';
  return (
    <div className="acom-news-item">
      {title && <T className="acom-news-title" id={title.id || undefined}>{title.text}</T>}
      {body && <p className="acom-news-body">{body}</p>}
      {link && (
        <a className="acom-news-link" href={link.href} aria-label={link.label || undefined}>
          {link.text}
          <Chevron />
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
        {head.icon && (
          <img className="acom-news-icon" src={head.icon} alt="" width="24" height="24" loading="lazy" />
        )}
        <H className="acom-news-eyebrow" id={head.id || undefined}>{head.text}</H>
      </div>
      <div className={`acom-news-items news-items parallax-stagger-ltr ${UPS[items.length] || 'three-up'}`}>
        {items.map((it, i) => <Item key={i} {...it} />)}
      </div>
    </>
  );
}

function readHead(row) {
  const h = row.querySelector(`${HEADING}, p:not(:has(picture, a))`);
  const img = row.querySelector('img');
  const svg = [...row.querySelectorAll('a')].find((a) => /\.svg(\?.*)?$/i.test(a.getAttribute('href') || ''));
  return {
    tag: h ? h.tagName.toLowerCase() : 'p',
    id: h?.id,
    text: h?.textContent.trim() || '',
    icon: img?.getAttribute('src') || svg?.getAttribute('href') || null,
  };
}

function readItem(row) {
  const t = row.querySelector(HEADING);
  const a = row.querySelector('a');
  const p = [...row.querySelectorAll('p')].find((x) => !x.contains(a) && x.textContent.trim());
  const [text, label] = (a?.textContent || '').split('|').map((s) => s.trim());
  return {
    title: t && { tag: t.tagName.toLowerCase(), id: t.id, text: t.textContent.trim() },
    body: p?.textContent.trim(),
    link: a && {
      href: a.getAttribute('href'),
      text,
      label: a.getAttribute('aria-label') || label,
    },
  };
}

export default function init(el) {
  const rows = [...el.querySelectorAll(':scope > div')];
  if (rows.length < 2) return;
  const [head, ...tail] = rows;
  const data = { head: readHead(head), items: tail.map(readItem) };
  el.textContent = '';
  el.classList.add('acom-news');
  flushSync(() => createRoot(el).render(<News {...data} />));
}
