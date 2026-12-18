#!/usr/bin/env node
// s2-merch-card.mjs — the generated S2 merch card against its Figma cards.
//
// Authors the card the way a Milo document does (rows of Franklin markup), runs
// the generated block over it, and in each mode reports: size, pixel difference
// from the Figma render, text contrast read from the browser, and whether every
// variable the CSS uses is defined.
//
//   npm run eval:visual:s2-card [-- --milo=<path to Milo's libs/styles/styles.css>]
//
// No Adobe code is loaded: only acom/generated/s2/*/milo.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { sampleHtml } from "../../packages/spec-dictionary/lib/milo-sample.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = join(ROOT, "acom/contracts/s2/out");
const ICONS = join(ROOT, "acom/source/s2/assets/figma-icons");
const GOLDEN = join(ROOT, "evals/datasets/contracts/golden/spectrum:s2-merch-card");
const RESULTS = join(ROOT, "evals/visual/out/s2-merch-card");
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const miloCss = arg("milo");
const ORIGIN = "http://s2-card.test";
const defs = JSON.parse(readFileSync(join(ROOT, "acom/contracts/s2/s2-merch-card/s2-merch-card.defs.json"), "utf8"));
const authored = sampleHtml(defs, ICONS);

const page = (mode) => `<!doctype html><html><head><meta charset="utf-8">
${miloCss ? `<link rel="stylesheet" href="/milo.css">` : ""}
<link rel="stylesheet" href="/s2-merch-card/milo/s2-merch-card.css">
<style>html, body { margin: 0; background: transparent; } main { width: 474px; }</style>
</head><body><main class="${mode}">${authored}</main></body></html>`;

const browser = await chromium.launch();
const failures = [];
mkdirSync(RESULTS, { recursive: true });
const report = {};
for (const mode of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 700, height: 1000 }, deviceScaleFactor: 2 });
  const p = await ctx.newPage();
  await p.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/") return route.fulfill({ contentType: "text/html", body: page(mode) });
    if (path === "/milo.css") return route.fulfill({ contentType: "text/css", body: readFileSync(miloCss) });
    const file = join(OUT, path);
    if (!existsSync(file)) return route.fulfill({ status: 404, body: "" });
    return route.fulfill({ contentType: extname(file) === ".css" ? "text/css" : "text/javascript", body: readFileSync(file) });
  });
  p.on("pageerror", (e) => failures.push(`${mode}: ${e.message}`));
  await p.goto(`${ORIGIN}/`);
  const facts = await p.evaluate(async () => {
    const { default: init } = await import("/s2-merch-card/milo/s2-merch-card.js");
    const el = document.querySelector(".s2-merch-card");
    init(el);
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(r));
    const toRgb = (s) => {
      const c = document.createElement("canvas").getContext("2d");
      c.fillStyle = s; c.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data;
      return { r: r / 255, g: g / 255, b: b / 255, a: a / 255 };
    };
    const lum = ({ r, g, b }) => { const l = (v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * l(r) + 0.7152 * l(g) + 0.0722 * l(b); };
    const bgOf = (n) => { for (let x = n; x; x = x.parentElement) { const c = toRgb(getComputedStyle(x).backgroundColor); if (getComputedStyle(x).backgroundColor !== "rgba(0, 0, 0, 0)" && c.a > 0.99) return c; } return { r: 1, g: 1, b: 1 }; };
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const text = [];
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      if (!t.textContent.trim() || t.parentElement.closest("option")) continue;
      const cs = getComputedStyle(t.parentElement);
      const [a, b] = [lum(toRgb(cs.color)), lum(bgOf(t.parentElement))];
      const size = parseFloat(cs.fontSize), large = size >= 24 || (size >= 18.66 && +cs.fontWeight >= 700);
      text.push({ text: t.textContent.trim().slice(0, 30), size, ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100, need: large ? 3 : 4.5 });
    }
    // Every custom property the stylesheets name has to be defined.
    const used = new Set(), defined = new Set();
    const read = (sheet) => { for (const r of sheet.cssRules) { if (r.styleSheet) read(r.styleSheet); else if (r.cssRules?.length && !r.style) read(r); else if (r.style) { for (const n of r.style) if (n.startsWith("--")) defined.add(n); for (const m of r.cssText.matchAll(/var\(\s*(--s2-[a-z0-9_-]+)/g)) used.add(m[1]); } } };
    for (const s of document.styleSheets) { if (s.href?.endsWith("/milo.css")) continue; read(s); }
    const box = (s) => { const n = el.querySelector(s); return n ? Math.round(n.getBoundingClientRect().height * 10) / 10 : null; };
    return {
      width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height,
      font: getComputedStyle(el.querySelector(".plan-name")).fontFamily.split(",")[0],
      fontLoaded: document.fonts.check('14px "Adobe Clean Spectrum VF"') ,
      boxes: Object.fromEntries([".lockup", ".name-area", ".pricing", ".s2a-picker", ".s2a-picker .field", ".actions", ".s2a-button", ".trust", ".features", ".s2a-list-view-item", ".body"].map((s) => [s, box(s)])),
      text, undefinedVars: [...used].filter((v) => !defined.has(v)), usedVars: used.size, definedVars: [...defined].filter((v) => v.startsWith("--s2-")).length,
      select: { tag: el.querySelector(".s2a-picker select")?.tagName, name: el.querySelector(".s2a-picker select")?.getAttribute("aria-label"), options: el.querySelectorAll(".s2a-picker option").length },
      items: el.querySelectorAll("ul > .s2a-list-view-item").length, buttons: [...el.querySelectorAll(".actions a")].map((a) => a.className),
    };
  });
  const shot = join(RESULTS, `${mode}.png`);
  await p.locator(".s2-merch-card").screenshot({ path: shot, omitBackground: true });
  const r = { ...facts };
  const goldenFile = join(GOLDEN, `${mode}.png`);
  if (existsSync(goldenFile)) {
    const a = PNG.sync.read(readFileSync(shot)), b = PNG.sync.read(readFileSync(goldenFile));
    const w = Math.min(a.width, b.width), h = Math.min(a.height, b.height);
    const crop = (img) => { const o = new PNG({ width: w, height: h }); PNG.bitblt(img, o, 0, 0, w, h, 0, 0); return o; };
    const diff = new PNG({ width: w, height: h });
    const n = pixelmatch(crop(a).data, crop(b).data, diff.data, w, h, { threshold: 0.2 });
    writeFileSync(join(RESULTS, `${mode}.diff.png`), PNG.sync.write(diff));
    r.pixels = { code: [a.width / 2, a.height / 2], figma: [b.width / 2, b.height / 2], differ: `${((n / (w * h)) * 100).toFixed(1)}%` };
  }
  report[mode] = r;
  await ctx.close();
}
await browser.close();
writeFileSync(join(RESULTS, "findings.json"), JSON.stringify(report, null, 2) + "\n");
for (const [mode, r] of Object.entries(report)) {
  const low = r.text.filter((t) => t.ratio < t.need);
  console.log(`${mode}: ${r.width}x${r.height}  figma ${r.pixels?.figma?.join("x") ?? "?"}  pixels differ ${r.pixels?.differ ?? "?"}  font ${r.font}`);
  console.log(`  contrast: ${r.text.length} text runs, ${low.length} below; lowest ${Math.min(...r.text.map((t) => t.ratio))}`);
  console.log(`  vars: ${r.usedVars} used, ${r.definedVars} defined, ${r.undefinedVars.length} undefined ${r.undefinedVars.join(" ")}`);
  console.log(`  boxes: ${JSON.stringify(r.boxes)}`);
  console.log(`  select ${JSON.stringify(r.select)} · list items ${r.items} · buttons ${JSON.stringify(r.buttons)}`);
}
if (failures.length) { console.log(failures.join("\n")); process.exit(1); }
