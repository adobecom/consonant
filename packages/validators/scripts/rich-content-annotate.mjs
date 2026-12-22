// rich-content-annotate.mjs — side-by-side C2 vs Milo at the four reference
// widths, with measured boxes drawn on and labelled in words and colour.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
const out = resolve(".tmp/validators/rich-content-recheck");
const fig = JSON.parse(readFileSync(resolve(".tmp/validators/rich-content-figjam/figma-inspection.json"), "utf8"));
const ev = JSON.parse(readFileSync(join(out, "browser-evidence.json"), "utf8"));
const C = { match: "#1f7a4d", diff: "#6b3fd6", error: "#b42318", warn: "#b7791f", nv: "#6b7280" };
const WORD = { match: "MATCH", diff: "DIFFERENCE", error: "ERROR", warn: "WARNING", nv: "NOT VERIFIED" };
const sets = [["sm", 375, "4286:42683"], ["md", 1024, "4286:42473"], ["lg", 1440, "4286:29382"], ["xl", 2560, "4286:29372"]];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const pages = [];
for (const [mode, width, id] of sets) {
  const d = fig.instances.find((i) => i.id === id), m = ev.measurements.find((x) => x.viewport === width);
  const wrap = d.containers.find((c) => c.name === "Container + Indent"), inner = d.containers.find((c) => c.name === "Container"), head = d.containers.find((c) => c.name === "Heading Container");
  const c2 = { height: d.height, left: (wrap?.x ?? 0) + inner.x, padTop: inner.padding[0], padBottom: inner.padding[2], headW: +head.width.toFixed(1), headY: (wrap?.x ? 0 : 0) + inner.padding[0] + head.y };
  const milo = { height: m.block.height, left: m.heading.x, padTop: parseFloat(m.blockPadding.top), padBottom: parseFloat(m.blockPadding.bottom), headW: m.heading.width, headY: m.heading.y - m.block.y };
  const rows = [
    ["Block height", c2.height, milo.height, "px"],
    ["Space from left edge", c2.left, milo.left, "px"],
    ["Space above the content", c2.padTop, milo.padTop, "px"],
    ["Space below the content", c2.padBottom, milo.padBottom, "px"],
    ["Room for the heading", c2.headW, milo.headW, "px"],
  ].map(([k, a, b, u]) => ({ k, a, b, u, status: Math.abs(a - b) < 0.5 ? "match" : "diff" }));
  const scale = Math.min(1, 760 / width);
  const box = (x, y, w, h, color, label) => `<div class="box" style="left:${x * scale}px;top:${y * scale}px;width:${w * scale}px;height:${h * scale}px;border-color:${color}"><span style="background:${color}">${esc(label)}</span></div>`;
  const c2Boxes = [
    box(c2.left, c2.padTop + head.y, c2.headW, head.height, rows[4].status === "match" ? C.match : C.diff, `${WORD[rows[4].status]} · heading room ${c2.headW}px`),
    box(0, 0, c2.left, c2.height, rows[1].status === "match" ? C.match : C.diff, `${WORD[rows[1].status]} · ${c2.left}px left`),
    box(c2.left, 0, 200, c2.padTop, rows[2].status === "match" ? C.match : C.diff, `${WORD[rows[2].status]} · ${c2.padTop}px above`),
  ].join("");
  const miloBoxes = [
    box(milo.left, milo.headY, milo.headW, m.heading.height, rows[4].status === "match" ? C.match : C.diff, `${WORD[rows[4].status]} · heading room ${milo.headW}px`),
    box(0, 0, milo.left, milo.height, rows[1].status === "match" ? C.match : C.diff, `${WORD[rows[1].status]} · ${milo.left}px left`),
    box(milo.left, 0, 200, milo.padTop, rows[2].status === "match" ? C.match : C.diff, `${WORD[rows[2].status]} · ${milo.padTop}px above`),
    box(m.nav.x - m.block.x, m.nav.y - m.block.y, m.nav.width, m.nav.height, C.nv, `links · ${m.navDirection === "row" ? "in a row" : "stacked"}`),
  ].join("");
  const notes = {
    sm: ["WARNING · this C2 example has no photo; compare spacing, not the image.", "At this width the layouts agree except for 16px more space above Milo's content."],
    md: ["ERROR · Milo changes layout at 1024px, a width outside Will's standard set (validator MQ_NONSTANDARD_BREAKPOINT).", "Milo is 234px taller here, so the links sit farther down the page.", "WARNING · this C2 example has no photo."],
    lg: ["Same height. Milo starts the content 32px lower and gives the heading 656px instead of 1147px, so the same words wrap onto more lines.", "NOT VERIFIED · Will does not specify a heading width."],
    xl: ["MATCH · both start 336px from the left: the shared container centres 1920px of content.", "Milo keeps the heading at 656px while C2 lets it grow to 1587px.", "ERROR · Milo changes layout at 1920px, a width outside Will's standard set."],
  }[mode];
  pages.push({ mode, width, html: `
  <section class="cmp"><h2>${width}px · ${mode.toUpperCase()} <small>C2 instance ${id} · Milo ${ev.revision.slice(0, 7)} · fixture classes "${esc(ev.classes)}"</small></h2>
    <div class="pair">
      <figure><figcaption>C2 · saved design</figcaption><div class="img" style="width:${width * scale}px;height:${c2.height * scale}px;background-image:url(${pathToFileURL(join(out, "shots", `c2-${mode}.png`)).href})">${c2Boxes}</div></figure>
      <figure><figcaption>Milo · code in a browser</figcaption><div class="img" style="width:${width * scale}px;height:${milo.height * scale}px;background-image:url(${pathToFileURL(join(out, "shots", `milo-${width}.png`)).href})">${miloBoxes}</div></figure>
    </div>
    <table><tr><th>Measure</th><th>C2</th><th>Milo</th><th>Result</th></tr>${rows.map((r) => `<tr><td>${r.k}</td><td>${r.a}${r.u}</td><td>${r.b}${r.u}</td><td><b style="color:${C[r.status]}">${WORD[r.status]}</b>${r.status === "diff" ? ` · ${(r.b - r.a) > 0 ? "+" : ""}${+(r.b - r.a).toFixed(1)}px in Milo` : ""}</td></tr>`).join("")}</table>
    <ul>${notes.map((n) => `<li style="color:${n.startsWith("ERROR") ? C.error : n.startsWith("WARNING") ? C.warn : n.startsWith("MATCH") ? C.match : n.startsWith("NOT VERIFIED") ? C.nv : "#16181d"}">${esc(n)}</li>`).join("")}</ul>
  </section>` });
}
const css = `body{margin:0;background:#fff;color:#16181d;font:15px/1.45 -apple-system,system-ui,sans-serif}main{padding:28px 32px}h1{font-size:26px;margin:0 0 4px}h2{font-size:20px;margin:0 0 10px}h2 small{font-weight:400;color:#6b7280;font-size:12px;margin-left:10px}.legend{display:flex;gap:14px;flex-wrap:wrap;margin:8px 0 22px;font-size:13px}.legend b{padding:3px 9px;border-radius:4px;color:#fff}.cmp{margin:0 0 34px;padding-bottom:24px;border-bottom:1px solid #e6e3dd}.pair{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}figure{margin:0}figcaption{font-size:12px;color:#6b7280;margin-bottom:5px;font-family:ui-monospace,Menlo,monospace}.img{position:relative;background-size:100% 100%;background-repeat:no-repeat;border:1px solid #d8d5cf;overflow:hidden}.box{position:absolute;border:2px solid;box-sizing:border-box}.box span{position:absolute;left:-2px;top:-2px;color:#fff;font:600 11px/1.2 -apple-system,system-ui,sans-serif;padding:2px 6px;white-space:nowrap;transform:translateY(-100%)}table{border-collapse:collapse;margin:14px 0 8px;font-size:13.5px}td,th{border:1px solid #e6e3dd;padding:5px 10px;text-align:left}th{background:#f6f5f2}ul{margin:6px 0 0;padding-left:20px}li{margin:3px 0}`;
const legend = `<div class="legend"><b style="background:${C.match}">Green · MATCH</b><b style="background:${C.diff}">Purple · DIFFERENCE</b><b style="background:${C.error}">Red · ERROR, a configured rule failed</b><b style="background:${C.warn}">Amber · WARNING, context or review needed</b><b style="background:${C.nv}">Gray · NOT VERIFIED</b></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>${css}</style><main><h1>Rich Content / Jump Links · C2 vs Milo, re-measured ${ev.capturedAt.slice(0, 10)}</h1><div style="color:#6b7280;font-size:13px">Same fixture as the previous audit, Milo commit ${ev.revision.slice(0, 7)}; C2 frames exported fresh at 1×. Boxes are measured, not drawn by eye.</div>${legend}${pages.map((p) => p.html).join("")}</main>`;
writeFileSync(join(out, "annotated.html"), html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1640, height: 1000 }, deviceScaleFactor: 1 });
await page.goto(pathToFileURL(join(out, "annotated.html")).href, { waitUntil: "load" }); await page.waitForTimeout(800);
for (const p of pages) await page.locator(`section.cmp:has(h2:has-text("${p.width}px"))`).screenshot({ path: join(out, `annotated-${p.width}.png`) });
await page.screenshot({ path: join(out, "annotated-all.png"), fullPage: true });
await browser.close();
console.log("wrote", pages.map((p) => `annotated-${p.width}.png`).join(", "), "+ annotated-all.png");
