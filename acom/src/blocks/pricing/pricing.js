/*
 * Pricing filter bar (contracts/acom/pricing). A drop-in for the bar Milo's
 * merch-card-collection-autoblock builds (buildProductPricingBar): same return shape, same pill
 * inputs, so Milo's hash sync, drawer and result counts work unchanged.
 *
 * The one behavior that differs on purpose: nothing here measures the bar. Milo's isStacked() ran
 * while the collection was still 0 px wide, stacked the bar, then unstacked it once the cards came
 * (layout shift 0.16 to 0.18 on desktop, WORKLOG 1). Here the stylesheet decides: stacked below
 * 1280, one row from 1280, and if the pills ever outgrow the row the search wraps above them
 * (flex-wrap: wrap-reverse). The first layout is the last (mk-pb-first-layout).
 *
 * The pills keep Milo's hook class, product-pricing-pill, unstyled: Milo's wiring finds the inputs
 * by it (d-pb-hook-class).
 */
const SVG = (paths, extra = '') => `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" ${extra}>${paths}</svg>`;
const ICONS = {
  // Milo's own icons (the design's S2 'Properties' and 'Search' at 16).
  sliders: SVG('<path d="M1.3998 5.41718H3.53476C3.80728 6.56132 4.83179 7.41718 6.058 7.41718C7.28422 7.41718 8.30874 6.56132 8.58124 5.41718H14.5998C14.931 5.41718 15.1998 5.14843 15.1998 4.81718C15.1998 4.48593 14.931 4.21718 14.5998 4.21718H8.58124C8.30873 3.07303 7.28422 2.21718 6.058 2.21718C4.83179 2.21718 3.80727 3.07303 3.53476 4.21718H1.3998C1.06856 4.21718 0.799805 4.48593 0.799805 4.81718C0.799805 5.14843 1.06856 5.41718 1.3998 5.41718ZM6.058 3.41718C6.82988 3.41718 7.458 4.04531 7.458 4.81718C7.458 5.58905 6.82988 6.21718 6.058 6.21718C5.28613 6.21718 4.658 5.58905 4.658 4.81718C4.658 4.04531 5.28613 3.41718 6.058 3.41718Z"/><path d="M14.5998 10.6172H12.5813C12.3087 9.47304 11.2842 8.61719 10.058 8.61719C8.8318 8.61719 7.80728 9.47304 7.53477 10.6172H1.3998C1.06856 10.6172 0.799805 10.8859 0.799805 11.2172C0.799805 11.5484 1.06856 11.8172 1.3998 11.8172H7.53476C7.80728 12.9613 8.83179 13.8172 10.058 13.8172C11.2842 13.8172 12.3087 12.9613 12.5812 11.8172H14.5998C14.931 11.8172 15.1998 11.5484 15.1998 11.2172C15.1998 10.8859 14.9311 10.6172 14.5998 10.6172ZM10.058 12.6172C9.28613 12.6172 8.658 11.9891 8.658 11.2172C8.658 10.4453 9.28613 9.81719 10.058 9.81719C10.8299 9.81719 11.458 10.4453 11.458 11.2172C11.458 11.9891 10.8299 12.6172 10.058 12.6172Z"/>', 'fill="currentColor"'),
  search: SVG('<circle cx="7" cy="7" r="5"/><path d="M11 11l4 4"/>', 'fill="none" stroke="currentColor" stroke-width="1.5"'),
  close: SVG('<path d="M3 3l10 10M13 3L3 13"/>', 'stroke="currentColor" stroke-width="1.5"'),
};

function tag(name, attrs = {}, children = []) {
  const el = document.createElement(name);
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  [].concat(children).forEach((c) => (c.startsWith?.('<svg') ? el.insertAdjacentHTML('beforeend', c) : el.append(c)));
  return el;
}
const icon = (name) => tag('span', { class: 'acom-pricing-icon' }, ICONS[name]);

// One option: a label around a visually hidden radio (arrow keys and checked state for free).
function buildPill({ value, label }, group) {
  const input = tag('input', { type: 'radio', name: `bar-${group.deeplink}`, value, 'data-deeplink': group.deeplink, 'data-optional': 'false' });
  return tag('label', { class: 'acom-filter-pill product-pricing-pill' }, [input, tag('span', { class: 'acom-filter-pill-label' }, label)]);
}

/**
 * The bar. `groups` are the bar's groups (Milo's barGroups(): the single-select ones), each
 * { title, deeplink, category, options: [{ value, label }] }. `translate(key)` resolves a Gnav
 * placeholder to a promise (Milo's replaceKey with its Feds config); optional.
 * Returns what Milo's builder returns: { root, trigger, triggerLabel, searchInput, clearBtn }.
 */
export function buildBar(groups, placeholders = {}, translate = () => Promise.resolve()) {
  const triggerLabel = tag('span', { class: 'acom-filter-pill-label' }, placeholders.allFilters || '');
  // A dialog trigger, not a disclosure: no aria-expanded (as Milo).
  const trigger = tag('button', { class: 'acom-filter-pill acom-filter-pill-trigger', type: 'button', 'aria-haspopup': 'dialog' }, [icon('sliders'), triggerLabel]);

  const named = [];
  const pillGroups = groups.map((group) => {
    const pills = group.options.map((opt) => buildPill(opt, group));
    if (group.category) pills.forEach((p, i) => named.push([p.firstChild, group.options[i].label]));
    return tag('div', { class: `acom-pricing-group${group.category ? ' acom-pricing-group-active' : ''}`, role: 'radiogroup', 'aria-label': group.title }, pills);
  });
  const name = (word) => named.forEach(([input, label]) => input.setAttribute('aria-label', `${label} ${word}`));
  name('filter');
  translate('filter-pill-suffix').then((w) => { if (w && w !== 'filter pill suffix') name(w); }).catch(() => {});

  const pills = tag('div', { class: 'acom-pricing-pills' }, [trigger, ...pillGroups]);
  // Pointer-only paging over the edge fades (keyboard focus scrolls each pill into view).
  const edge = (dir) => {
    const b = tag('button', { class: `acom-pricing-edge acom-pricing-edge-${dir}`, type: 'button', tabindex: '-1', 'aria-hidden': 'true' });
    b.addEventListener('click', () => {
      const step = Math.max(pills.clientWidth - 2 * b.offsetWidth, pills.clientWidth / 2);
      const rtl = getComputedStyle(pills).direction === 'rtl';
      pills.scrollBy({ left: (dir === 'next') === rtl ? -step : step });
    });
    return b;
  };
  const prev = edge('prev');
  const next = edge('next');
  const row = tag('div', { class: 'acom-pricing-row' }, [prev, pills, next]);

  const searchInput = tag('input', { class: 'acom-search-field-input', type: 'search', placeholder: placeholders.searchText || '', 'aria-label': placeholders.searchText || '' });
  // A real button: the native clear has no name and no keyboard access. Hidden until named.
  const clearBtn = tag('button', { class: 'acom-search-field-clear no-track', type: 'button' }, ICONS.close);
  translate('clear-results').then((label) => { if (label) clearBtn.setAttribute('aria-label', label); }).catch(() => {});
  const search = tag('div', { class: 'acom-search-field', role: 'search' }, [searchInput, icon('search'), clearBtn]);

  const root = tag('div', { class: 'acom-pricing-bar' }, [row, search]);
  // Only the fades depend on measuring, and they don't move anything.
  const edges = () => {
    const from = Math.abs(pills.scrollLeft);
    prev.toggleAttribute('data-active', from > 1);
    next.toggleAttribute('data-active', from + pills.clientWidth < pills.scrollWidth - 1);
  };
  pills.addEventListener('scroll', edges, { passive: true });
  new ResizeObserver(edges).observe(pills);
  return { root, trigger, triggerLabel, searchInput, clearBtn };
}

/**
 * The plain block, for test pages and stories: { groups, placeholders } as JSON in the block.
 * On adobe.com the bar comes from Milo's autoblock through buildBar().
 */
export default function init(el) {
  const data = JSON.parse(el.textContent || '{}');
  el.replaceChildren(buildBar(data.groups ?? [], data.placeholders ?? {}).root);
}
