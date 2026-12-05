/*
 * Card — generated from card.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=card --target=milo --system=spectrum
 *
 * Authored shape — one row per part, in this order:
 *   row 1  ->  .media
 *   row 2  ->  .collection
 *   row 3  ->  .content
 *
 * Authors write options as classes on the block; init turns each into a data
 * attribute named for its prop:
 *   data-variant: primary | secondary | tertiary | quiet
 *   data-density: compact | regular | spacious
 */
// The class an author types, and the prop and value it means.
const AUTHORED_PROPS = {"primary":["variant","primary"],"secondary":["variant","secondary"],"tertiary":["variant","tertiary"],"quiet":["variant","quiet"],"compact":["density","compact"],"regular":["density","regular"],"spacious":["density","spacious"]};

export default function init(el) {
  for (const c of [...el.classList]) {
    const hit = AUTHORED_PROPS[c];
    if (hit) { el.dataset[hit[0]] = hit[1]; el.classList.remove(c); }
  }
  const rows = [...el.querySelectorAll(':scope > div')];
  rows[0]?.classList.add('media');
  rows[1]?.classList.add('collection');
  rows[2]?.classList.add('content');

  // Anything the author left out simply is not there — a Milo block degrades to
  // what was written rather than rendering an empty slot.
  rows.filter((r) => !r.textContent.trim() && !r.querySelector('picture, img, a')).forEach((r) => r.remove());

  el.classList.add('card--ready');
  return el;
}
