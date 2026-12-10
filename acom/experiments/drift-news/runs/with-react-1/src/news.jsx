import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

const UPS = { 2: 'two-up', 3: 'three-up', 4: 'four-up', 6: 'six-up' };
const HEADING = 'h1, h2, h3, h4, h5, h6';

// Read what the author wrote (and what Milo's loader already did to it) before React takes the block.
function readHead(row) {
  const text = row.querySelector(`${HEADING}, p:not(:has(picture, img, a))`);
  const img = row.querySelector('img');
  const svgLink = row.querySelector('a[href*=".svg"]');
  return {
    Tag: text?.tagName.toLowerCase() || 'p',
    id: text?.id || undefined,
    text: text?.textContent.trim() || '',
    icon: img?.getAttribute('src') || svgLink?.getAttribute('href') || '',
  };
}

function readItem(row) {
  const title = row.querySelector(HEADING);
  const link = row.querySelector('a');
  const body = [...row.querySelectorAll('p')].find((p) => !p.contains(link) && p.textContent.trim());
  // Milo's loader has already split "Read story | Read story about …" into text and aria-label.
  // If it has not, do the split here so the name and the visible text stay as the live page has them.
  let linkText = link?.textContent.trim() || '';
  let label = link?.getAttribute('aria-label') || undefined;
  if (linkText.includes('|')) {
    const [visible, name] = linkText.split('|').map((s) => s.trim());
    linkText = visible;
    label = name || label;
  }
  return {
    Tag: title?.tagName.toLowerCase() || 'h3',
    id: title?.id || undefined,
    title: title?.textContent.trim() || '',
    body: body?.textContent.trim() || '',
    href: link?.getAttribute('href') || '',
    linkText,
    label,
  };
}

function Chevron() {
  return (
    <svg className="acom-news-chevron" viewBox="0 0 4 7" aria-hidden="true" focusable="false">
      <path d="M.5.5 3.5 3.5.5 6.5" />
    </svg>
  );
}

function NewsItem({ Tag, id, title, body, href, linkText, label }) {
  return (
    <div className="acom-news-item news-item">
      <Tag id={id} className="acom-news-title">{title}</Tag>
      {body && <p className="acom-news-body">{body}</p>}
      {href && (
        <a className="acom-news-link" href={href} aria-label={label}>
          <span>{linkText}</span>
          <Chevron />
        </a>
      )}
    </div>
  );
}

function News({ head, items }) {
  const { Tag } = head;
  return (
    <>
      <div className="acom-news-headline">
        {head.icon && <img className="acom-news-icon" src={head.icon} alt="" width="24" height="24" loading="lazy" />}
        <Tag id={head.id} className="acom-news-eyebrow">{head.text}</Tag>
      </div>
      <div className={`acom-news-items news-items parallax-stagger-ltr ${UPS[items.length] || 'three-up'}`}>
        {items.map((item, i) => <NewsItem key={i} {...item} />)}
      </div>
    </>
  );
}

export default function init(el) {
  const rows = [...el.querySelectorAll(':scope > div')];
  if (rows.length < 2) return;
  const [headRow, ...itemRows] = rows;
  const head = readHead(headRow);
  const items = itemRows.map(readItem);
  el.replaceChildren();
  el.classList.add('acom-news');
  const root = createRoot(el);
  flushSync(() => root.render(<News head={head} items={items} />));
}
