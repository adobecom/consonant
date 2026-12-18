// What a block contract may say about its pieces, checked against the block's code.
//
// A piece is named by "part", the class the code gives it. Two things can be recorded on top:
//
//   flattened-into   The piece is a component in Figma but has no element of its own in
//                    code; its children sit directly in another piece. Needs "flattened-why".
//
//   no-s2-match      Proof that Spectrum 2 has nothing for it, so it is adobe.com's own:
//                      looked-for   what we needed, in plain words
//                      where        the library searched, with its file key
//                      date         YYYY-MM-DD, the day it was checked
//                      checked      how many components were in the library that day
//                      ruled-out    [{ component, why }] for each near miss
//                      recheck      what would make this worth looking at again
//                    Only pieces in bucket 3 or 4 (adobe.com's own) may carry it.
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Everything wrong with the pieces, as sentences. `code` is the block's JS and CSS together. */
export function pieceProblems(pieces = [], code = '') {
  const out = [];
  const parts = new Set(pieces.map((p) => p.part));
  for (const p of pieces) {
    if (p['flattened-into']) {
      if (!parts.has(p['flattened-into'])) out.push(`contract piece ${p.part} is flattened into ${p['flattened-into']}, which is not a piece`);
      if (!p['flattened-why']) out.push(`contract piece ${p.part} is flattened but does not say why`);
      if (new RegExp(`\\b${p.part}\\b`).test(code)) out.push(`contract piece ${p.part} is marked flattened, but the code names it; drop "flattened-into"`);
    } else if (!new RegExp(`\\b${p.part}\\b`).test(code)) out.push(`contract piece ${p.part} is not in the code`);
    for (const child of p['built-from'] ?? []) if (!parts.has(child)) out.push(`contract piece ${p.part} is built from ${child}, which is not a piece`);

    const proof = p['no-s2-match'];
    if (!proof) continue;
    if (![3, 4].includes(p.bucket)) out.push(`contract piece ${p.part} has a no-s2-match proof but is in bucket ${p.bucket}; only adobe.com's own pieces (3, 4) carry one`);
    for (const k of ['looked-for', 'where', 'recheck']) if (!proof[k]) out.push(`contract piece ${p.part}: no-s2-match has no "${k}"`);
    if (!DATE.test(proof.date ?? '')) out.push(`contract piece ${p.part}: no-s2-match "date" is not YYYY-MM-DD`);
    if (!Number.isInteger(proof.checked) || proof.checked < 1) out.push(`contract piece ${p.part}: no-s2-match "checked" must say how many components were searched`);
    for (const r of proof['ruled-out'] ?? []) if (!r.component || !r.why) out.push(`contract piece ${p.part}: each ruled-out entry needs a component and a why`);
  }
  return out;
}

/** adobe.com's own pieces that carry no proof yet. Reported, not refused. */
export const unproven = (pieces = []) => pieces.filter((p) => [3, 4].includes(p.bucket) && !p['no-s2-match']).map((p) => p.part);
