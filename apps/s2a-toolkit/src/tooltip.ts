// ── Tooltips ──────────────────────────────────────────────────────────────────
//
// One tooltip for a whole document, shown on hover AND keyboard focus, so a person
// who can't hover still learns what an icon button does. It follows WCAG 2.2
// 1.4.13 Content on Hover or Focus: Escape dismisses it, the pointer can move onto
// it without it vanishing, and it stays until focus or pointer leaves.
//
// Text comes from data-tip, else title, else aria-label. A native title would show
// a second, unreachable tooltip, so it is held aside while ours is up and put back
// after (it remains the fallback wherever ours can't run). When the tip says more
// than the button's name, the button points at it with aria-describedby, so a
// screen reader hears it too.

const TIP_SELECTOR = '[data-tip], [title], button[aria-label]';

/**
 * Watch `doc` for controls with tips. The tooltip is drawn in `view` (by default the
 * same document): a frame too short to hold a tooltip, like the bridge window, has
 * its tips drawn in the page around it, moved by `offset` (the frame's position).
 */
export function installTooltips(doc: Document, view: Document = doc, offset: () => { x: number; y: number } = () => ({ x: 0, y: 0 })) {
  if ((doc as Document & { __tips?: boolean }).__tips) return;
  (doc as Document & { __tips?: boolean }).__tips = true;
  const sameDoc = view === doc;

  const existing = view.getElementById(sameDoc ? 's2a-tip' : 's2a-tip-frame');
  const style = view.createElement('style');
  style.textContent = `
    .s2a-tip { position: fixed; z-index: 2147483647; max-width: 220px; padding: 6px 8px; border-radius: 6px;
      background: #1e1e1e; color: #fff; font: 500 11px/1.4 Inter, system-ui, sans-serif;
      box-shadow: 0 2px 8px rgba(0,0,0,.25); pointer-events: auto; }
    .s2a-tip[hidden] { display: none; }
    @media (prefers-reduced-motion: no-preference) { .s2a-tip { animation: s2a-tip-in .12s ease-out; } }
    @keyframes s2a-tip-in { from { opacity: 0; } to { opacity: 1; } }`;
  if (!view.getElementById('s2a-tip-style')) { style.id = 's2a-tip-style'; view.head.appendChild(style); }

  const tip = (existing as HTMLDivElement | null) ?? view.createElement('div');
  tip.className = 's2a-tip';
  tip.id = sameDoc ? 's2a-tip' : 's2a-tip-frame';
  tip.setAttribute('role', 'tooltip');
  tip.hidden = true;
  if (!existing) view.body.appendChild(tip);
  // The pointer may rest on the tooltip itself (1.4.13: hoverable).
  tip.addEventListener('pointerenter', () => { if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; } });
  tip.addEventListener('pointerleave', () => hideSoon());

  let owner: HTMLElement | null = null;
  let heldTitle: string | null = null;
  let hideTimer: ReturnType<typeof setTimeout> | null = null;

  const textOf = (el: HTMLElement) =>
    el.dataset.tip || el.getAttribute('title') || heldTitle || el.getAttribute('aria-label') || '';

  function show(el: HTMLElement) {
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (owner === el) return;
    hide();
    const text = textOf(el).trim();
    if (!text) return;
    owner = el;
    heldTitle = el.getAttribute('title');
    if (heldTitle !== null) el.removeAttribute('title');
    tip.textContent = text;
    const name = (el.getAttribute('aria-label') || el.textContent || '').trim();
    // aria-describedby can't point into another document; there, the description
    // is carried by aria-description instead.
    if (text !== name) {
      if (sameDoc) el.setAttribute('aria-describedby', tip.id);
      else el.setAttribute('aria-description', text);
    }
    tip.hidden = false;
    place(el);
  }

  function place(el: HTMLElement) {
    const win = view.defaultView!;
    const o = offset();
    const b = el.getBoundingClientRect(), t = tip.getBoundingClientRect();
    const r = { top: b.top + o.y, bottom: b.bottom + o.y, left: b.left + o.x, width: b.width };
    let top = r.bottom + 6;
    if (top + t.height > win.innerHeight - 4) top = Math.max(4, r.top - t.height - 6);
    const left = Math.min(Math.max(4, r.left + r.width / 2 - t.width / 2), win.innerWidth - t.width - 4);
    tip.style.top = `${top}px`;
    tip.style.left = `${left}px`;
  }

  function hide() {
    if (!owner) return;
    if (heldTitle !== null) owner.setAttribute('title', heldTitle);
    if (owner.getAttribute('aria-describedby') === tip.id) owner.removeAttribute('aria-describedby');
    owner.removeAttribute('aria-description');
    owner = null; heldTitle = null;
    tip.hidden = true;
  }

  // Leaving for the tooltip itself keeps it up (it must be hoverable).
  const hideSoon = () => { hideTimer = setTimeout(hide, 120); };
  const target = (e: Event) => (e.target as Element | null)?.closest?.(TIP_SELECTOR) as HTMLElement | null;

  doc.addEventListener('pointerover', (e) => {
    const el = target(e);
    if (el) show(el); else if (owner && !owner.contains(e.target as Node)) hideSoon();
  });
  doc.addEventListener('pointerout', (e) => {
    const to = e.relatedTarget as Node | null;
    if (owner && !(to && (owner.contains(to) || tip.contains(to)))) hideSoon();
  });
  doc.addEventListener('focusin', (e) => { const el = target(e); if (el) show(el); });
  doc.addEventListener('focusout', () => hideSoon());
  const onEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && owner) { hide(); e.stopPropagation(); } };
  doc.addEventListener('keydown', onEscape, true);
  if (!sameDoc) view.addEventListener('keydown', onEscape, true);
  doc.addEventListener('click', () => hide());
  doc.defaultView?.addEventListener('scroll', () => hide(), true);
}

/** Set a control's name and its tooltip in one place, so they never disagree. */
export function label(el: Element | null | undefined, name: string, tip?: string) {
  if (!el) return;
  el.setAttribute('aria-label', name);
  if (tip) (el as HTMLElement).dataset.tip = tip; else delete (el as HTMLElement).dataset.tip;
}
