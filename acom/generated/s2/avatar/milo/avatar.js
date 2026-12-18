/*
 * Avatar — generated from avatar.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=avatar --target=milo --system=spectrum
 *
 * Authored shape — one row per part, in this order:
 *   row 1  ->  .image
 *
 * Authors write options as classes on the block; init turns each into a data
 * attribute named for its prop:
 *   data-size: 50 | 75 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 1000 | 1100 | 1200 | 1300 | 1400 | 1500
 *   data-outline: present to turn it on
 */
// The class an author types, and the prop and value it means.
const AUTHORED_PROPS = {"size-50":["size","50"],"size-75":["size","75"],"size-100":["size","100"],"size-200":["size","200"],"size-300":["size","300"],"size-400":["size","400"],"size-500":["size","500"],"size-600":["size","600"],"size-700":["size","700"],"size-800":["size","800"],"size-900":["size","900"],"size-1000":["size","1000"],"size-1100":["size","1100"],"size-1200":["size","1200"],"size-1300":["size","1300"],"size-1400":["size","1400"],"size-1500":["size","1500"],"outline":["outline",""]};

export default function init(el) {
  for (const c of [...el.classList]) {
    const hit = AUTHORED_PROPS[c];
    if (hit) { el.dataset[hit[0]] = hit[1]; el.classList.remove(c); }
  }
  const rows = [...el.querySelectorAll(':scope > div')];
  rows[0]?.classList.add('image');

  // Anything the author left out simply is not there — a Milo block degrades to
  // what was written rather than rendering an empty slot.
  rows.filter((r) => !r.textContent.trim() && !r.querySelector('picture, img, a')).forEach((r) => r.remove());

  el.classList.add('avatar--ready');
  return el;
}
