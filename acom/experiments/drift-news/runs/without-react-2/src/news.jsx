import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

const isSvg = (url) => /\.svg(\?.*)?$/i.test(url || '');
const isUrl = (s) => /^https?:\/\//i.test(s || '');

// Read the authored table into plain data before React takes the element over.
function readHeader(row) {
  const heading = row.querySelector('h1, h2, h3, h4, h5, h6, p:not(:has(picture, a))');
  const img = row.querySelector('img');
  let icon = img?.getAttribute('src') || null;
  if (!icon) {
    const a = [...row.querySelectorAll('a')].find((l) => isSvg(l.getAttribute('href')));
    if (a) icon = isUrl(a.textContent.trim()) ? a.textContent.trim() : a.href;
  }
  return {
    tag: heading?.tagName.toLowerCase() || 'p',
    id: heading?.id || undefined,
    text: heading?.textContent.trim() || '',
    icon,
  };
}

function readItem(row) {
  const nodes = [...row.querySelectorAll('h1, h2, h3, h4, h5, h6, p')];
  const [head, ...rest] = nodes;
  const item = {
    tag: head?.tagName.toLowerCase() || 'p',
    id: head?.id || undefined,
    title: head?.textContent.trim() || '',
    body: [],
    link: null,
  };
  rest.forEach((n) => {
    const a = n.querySelector('a');
    if (a && a.textContent.trim() === n.textContent.trim()) {
      item.link = {
        href: a.getAttribute('href'),
        text: a.textContent.trim(),
        label: a.getAttribute('aria-label') || undefined,
        target: a.getAttribute('target') || undefined,
        rel: a.getAttribute('rel') || undefined,
      };
    } else item.body.push(n.textContent.trim());
  });
  return item;
}

function Chevron() {
  return (
    <svg className="news-chevron" viewBox="0 0 4 8" aria-hidden="true" focusable="false">
      <path d="M.75.75 3.25 4 .75 7.25" />
    </svg>
  );
}

function News({ header, items, ups }) {
  const H = header.tag;
  return (
    <>
      <div className="news-headline">
        <div className="headline">
          {header.icon && (
            <img className="icon" src={header.icon} alt="" width="24" height="24" loading="lazy" />
          )}
          <H id={header.id} className="eyebrow">{header.text}</H>
        </div>
      </div>
      <div className={`news-items parallax-stagger-ltr ${ups}`}>
        {items.map((item, i) => {
          const T = item.tag;
          return (
            <div className="news-item" key={i}>
              <div className="foreground">
                <T id={item.id} className="news-item-headline">{item.title}</T>
                {item.body.map((b, j) => <p className="news-item-body" key={j}>{b}</p>)}
                {item.link && (
                  <p className="news-item-link">
                    <a
                      href={item.link.href}
                      aria-label={item.link.label}
                      target={item.link.target}
                      rel={item.link.rel}
                    >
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
  if (rows.length <= 1) return;
  const [head, ...tail] = rows;
  const header = readHeader(head);
  const items = tail.map(readItem);
  const ups = { 2: 'two-up', 3: 'three-up', 4: 'four-up', 6: 'six-up' }[items.length] || 'three-up';
  el.textContent = '';
  const root = createRoot(el);
  flushSync(() => root.render(<News header={header} items={items} ups={ups} />));
}
