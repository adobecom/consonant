/*
 * ButtonGroup — generated from button-group.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=button-group --target=milo --system=spectrum
 *
 * Authored shape — one row per part, in this order:
 *   (no parts; the block is a single row)
 *
 * Authors write options as classes on the block; init turns each into a data
 * attribute named for its prop:
 *   data-size: s | m | l | xl
 *   data-orientation: horizontal | vertical
 *   data-align: start | center | end
 */
// The class an author types, and the prop and value it means.
const AUTHORED_PROPS = {"s":["size","s"],"m":["size","m"],"l":["size","l"],"xl":["size","xl"],"horizontal":["orientation","horizontal"],"vertical":["orientation","vertical"],"start":["align","start"],"center":["align","center"],"end":["align","end"]};

export default function init(el) {
  for (const c of [...el.classList]) {
    const hit = AUTHORED_PROPS[c];
    if (hit) { el.dataset[hit[0]] = hit[1]; el.classList.remove(c); }
  }
  const rows = [...el.querySelectorAll(':scope > div')];


  // Anything the author left out simply is not there — a Milo block degrades to
  // what was written rather than rendering an empty slot.
  rows.filter((r) => !r.textContent.trim() && !r.querySelector('picture, img, a')).forEach((r) => r.remove());

  el.classList.add('button-group--ready');
  return el;
}
