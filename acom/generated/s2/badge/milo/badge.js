/*
 * Badge — generated from badge.contract.json by spec-dictionary.
 * Do not edit by hand; change the contract and re-run:
 *   npm run specs:render -- --slug=badge --target=milo --system=spectrum
 *
 * Authored shape — one row per part, in this order:
 *   row 1  ->  .icon
 *   row 2  ->  .label
 *
 * Authors write options as classes on the block; init turns each into a data
 * attribute named for its prop:
 *   data-variant: accent | informative | neutral | positive | notice | negative | fuchsia | indigo | magenta | purple | seafoam | yellow | gray | red | orange | chartreuse | celery | green | cyan | blue | pink | turquoise | brown | cinnamon | silver
 *   data-size: s | m | l | xl
 *   data-fixed: block-start | block-end | inline-start | inline-end
 *   data-subtle: present to turn it on
 *   data-outline: present to turn it on
 */
// The class an author types, and the prop and value it means.
const AUTHORED_PROPS = {"accent":["variant","accent"],"informative":["variant","informative"],"neutral":["variant","neutral"],"positive":["variant","positive"],"notice":["variant","notice"],"negative":["variant","negative"],"fuchsia":["variant","fuchsia"],"indigo":["variant","indigo"],"magenta":["variant","magenta"],"purple":["variant","purple"],"seafoam":["variant","seafoam"],"yellow":["variant","yellow"],"gray":["variant","gray"],"red":["variant","red"],"orange":["variant","orange"],"chartreuse":["variant","chartreuse"],"celery":["variant","celery"],"green":["variant","green"],"cyan":["variant","cyan"],"blue":["variant","blue"],"pink":["variant","pink"],"turquoise":["variant","turquoise"],"brown":["variant","brown"],"cinnamon":["variant","cinnamon"],"silver":["variant","silver"],"s":["size","s"],"m":["size","m"],"l":["size","l"],"xl":["size","xl"],"block-start":["fixed","block-start"],"block-end":["fixed","block-end"],"inline-start":["fixed","inline-start"],"inline-end":["fixed","inline-end"],"subtle":["subtle",""],"outline":["outline",""]};

export default function init(el) {
  for (const c of [...el.classList]) {
    const hit = AUTHORED_PROPS[c];
    if (hit) { el.dataset[hit[0]] = hit[1]; el.classList.remove(c); }
  }
  const rows = [...el.querySelectorAll(':scope > div')];
  rows[0]?.classList.add('icon');
  rows[1]?.classList.add('label');

  // Anything the author left out simply is not there — a Milo block degrades to
  // what was written rather than rendering an empty slot.
  rows.filter((r) => !r.textContent.trim() && !r.querySelector('picture, img, a')).forEach((r) => r.remove());

  el.classList.add('badge--ready');
  return el;
}
