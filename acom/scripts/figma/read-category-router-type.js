// figma_execute script (run with fileKey fMKQndDRSNu4yTjDYyiQoN, Home — A.com). Reads the type each
// category router text renders at, per width. The REST API reports a text style's base values
// (56px heading everywhere); the design shrinks them by breakpoint through variable modes, and only
// the plugin sees the resolved size. Save its output verbatim as
// contracts/acom/category-router/category-router.figma.type.json.
const out = {};
for (const [w, sec] of [[375, '8473:16613'], [1024, '8473:18202'], [1440, '8473:17134'], [1920, '8473:17667']]) {
  const s = await figma.getNodeByIdAsync(sec);
  const seen = new Map();
  for (const t of s.findAll((n) => n.type === 'TEXT' && n.visible)) {
    const lh = t.lineHeight;
    const row = {
      layer: t.name, sample: t.characters.slice(0, 22), size: t.fontSize,
      line: lh.unit === 'PIXELS' ? lh.value : lh.unit === 'PERCENT' ? +(lh.value * t.fontSize / 100).toFixed(1) : 'auto',
      tracking: t.letterSpacing.unit === 'PIXELS' ? +t.letterSpacing.value.toFixed(2) : +(t.letterSpacing.value * t.fontSize / 100).toFixed(2),
      font: `${t.fontName.family} ${t.fontName.style}`, w: Math.round(t.width), h: Math.round(t.height),
      maxLines: t.textTruncation === 'ENDING' ? t.maxLines : null,
    };
    const sig = JSON.stringify([t.name, row.size, row.line, row.font, row.maxLines]);
    if (!seen.has(sig) && Number.isInteger(row.size)) seen.set(sig, row);
  }
  out[w] = [...seen.values()];
}
return out;
