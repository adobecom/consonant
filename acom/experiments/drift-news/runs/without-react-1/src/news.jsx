import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';

const isSvg = (url) => /\.svg(\?.*)?$/i.test(url || '');

// Read the header row: an icon (picture, img, or a link to an .svg) and the heading.
function readHeader(row) {
  const heading = row.querySelector('h1, h2, h3, h4, h5, h6') || row.querySelector('p:not(:has(picture, img, a))');
  const img = row.querySelector('img');
  let icon = img?.getAttribute('src') || null;
  if (!icon) {
    const svgLink = [...row.querySelectorAll('a')].find((a) => isSvg(a.getAttribute('href')));
    icon = svgLink?.getAttribute('href') || null;
  }
  return {
    level: heading ? Number(heading.tagName[1]) || 2 : 2,
    id: heading?.id || undefined,
    text: heading?.textContent.trim() || '',
    icon,
  };
}

// Read one story row: first text is the headline, a paragraph holding only a link is the
// call to action, anything else is the body.
function readItem(row) {
  const nodes = [...row.querySelectorAll('h1, h2, h3, h4, h5, h6, p')];
  const item = { level: 3, title: '', body: [], link: null };
  nodes.forEach((node, i) => {
    const a = node.querySelector('a');
    if (i === 0) {
      item.title = node.textContent.trim();
      item.id = node.id || undefined;
      if (/^H\d$/.test(node.tagName)) item.level = Number(node.tagName[1]);
    } else if (a && a.textContent.trim() === node.textContent.trim()) {
      item.link = {
        href: a.getAttribute('href'),
        text: a.textContent.trim(),
        label: a.getAttribute('aria-label') || undefined,
      };
    } else {
      item.body.push(node.textContent.trim());
    }
  });
  return item;
}

function News({ header, items }) {
  const H = `h${header.level}`;
  const upsMap = { 2: 'two-up', 3: 'three-up', 4: 'four-up', 6: 'six-up' };
  return (
    <>
      <div className="news-headline">
        {header.icon && (
          <img className="news-icon" src={header.icon} alt="" width="24" height="24" loading="lazy" />
        )}
        <H id={header.id} className="news-eyebrow">{header.text}</H>
      </div>
      {/* parallax-stagger-ltr + news-item: Milo's page styles drive the scroll motion off these. */}
      <div className={`news-items parallax-stagger-ltr ${upsMap[items.length] || 'three-up'}`}>
        {items.map((item, i) => {
          const T = `h${item.level}`;
          return (
            <div className="news-item" key={i}>
              <div className="foreground">
                <T id={item.id} className="news-item-headline">{item.title}</T>
                {item.body.map((text, j) => (
                  <p className="news-item-body" key={j}>{text}</p>
                ))}
                {item.link && (
                  <p className="news-item-link">
                    <a className="news-link" href={item.link.href} aria-label={item.link.label}>
                      <span className="news-link-text">{item.link.text}</span>
                      <svg className="news-link-chevron" viewBox="0 0 6 10" aria-hidden="true" focusable="false">
                        <path d="M1 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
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
