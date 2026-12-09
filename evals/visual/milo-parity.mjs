#!/usr/bin/env node
// milo-parity.mjs — score a Milo atom against its golden sheet, cell by cell.
//
// matrix-parity.mjs scores what Storybook mounts. For a Spectrum contract that
// is Adobe's own element, so it says nothing about the code we generate for
// Milo. This lays the same matrix out with authored markup, runs the generated
// decorator over it under the S2A token build, and hands the shot to the same
// compare() and summarise().
//
//   npm run eval:visual:milo -- --slug=spectrum:button
//   npm run eval:visual:milo -- --slug=spectrum:button --against=<reference.png> --cols=Default,Disabled
//
// Needs no Storybook and no Figma token. It refuses a sheet whose artwork does
// not match the sizes the manifest says each cell holds, because that score
// would be a number about the wrong picture.
import { chromium } from "playwright";
import { PNG } from "pngjs";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { locate } from "../../packages/spec-dictionary/systems.mjs";
import { PASS, ROOT, THEMES, compare, scaleOf, screenshotMatrix, sheetPath, summarise } from "./matrix-parity.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.slice(k.length + 3);
const TOKENS = ["primitives", "primitives.light", "semantic", "semantic.light", "responsive.xl"]
  .map((n) => join(ROOT, "dist/packages/tokens/css/dev", `tokens.${n}.css`));
const ORIGIN = "http://milo-parity.test";

/** The atom's generated files: promoted if they are, otherwise the system's output. */
function atomDir(where) {
  const own = join(where.system.out, where.slug, "milo");
  return arg("dir") ?? (existsSync(own) ? own : join(ROOT, "packages/milo-atoms", where.slug));
}

/** Width and height of the painted artwork in one cell of a sheet, in CSS pixels. */
function paintedBox(sheet, x0, y0, w, h, scale) {
  let minX = w, maxX = -1, minY = h, maxY = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (sheet.data[(((y0 + y) * sheet.width + x0 + x) << 2) + 3] > 8) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
  }
  return maxX < 0 ? null : { w: (maxX - minX + 1) / scale, h: (maxY - minY + 1) / scale };
}

/** Cells whose painted width disagrees with the width of the node the manifest names. */
function sheetMismatches(sheet, matrix, nodes, scale) {
  const cw = matrix.cell.w * scale, ch = matrix.cell.h * scale;
  return matrix.cells.filter((c) => {
    const node = nodes.get(c.nodeId);
    if (!node) return false;
    const box = paintedBox(sheet, c.col * cw, c.row * ch, cw, ch, scale);
    return box && Math.abs(box.w - node.width) > 2;
  });
}

const page = (slug, atom) => `<!doctype html><meta charset="utf-8">
${TOKENS.map((_, i) => `<link rel="stylesheet" href="/t${i}.css">`).join("")}
<link rel="stylesheet" href="/atom.tokens.css">
<link rel="stylesheet" href="/atom.css">
<style>
  body { margin: 0; background: #fff; }
  .s2a-matrix { display: grid; gap: 0; width: max-content; }
  .s2a-matrix, .s2a-matrix * { pointer-events: none; }
  .s2a-matrix__cell { display: grid; place-items: center; box-sizing: border-box; }
</style>
<div class="s2a-matrix"></div>`;

export async function renderAtom(browser, where, matrix, scale) {
  const dir = atomDir(where);
  const css = join(dir, `${where.slug}.css`), js = join(dir, `${where.slug}.js`);
  if (!existsSync(css) || !existsSync(js)) throw new Error(`no Milo atom in ${dir}. Run specs:render with --target=milo.`);
  const p = await browser.newPage({ deviceScaleFactor: scale, viewport: { width: matrix.cols.length * matrix.cell.w + 40, height: matrix.rows.length * matrix.cell.h + 40 } });
  await p.route(`${ORIGIN}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    const tok = path.match(/^\/t(\d+)\.css$/);
    if (path === "/") return route.fulfill({ contentType: "text/html", body: page(where.slug) });
    if (tok) return route.fulfill({ contentType: "text/css", body: readFileSync(TOKENS[+tok[1]]) });
    if (path === "/atom.css") return route.fulfill({ contentType: "text/css", body: readFileSync(css) });
    // Another system's atom carries its own tokens: only the ones it reaches.
    if (path === "/atom.tokens.css") return route.fulfill({ contentType: "text/css", body: existsSync(join(dir, `${where.slug}.tokens.css`)) ? readFileSync(join(dir, `${where.slug}.tokens.css`)) : "" });
    if (path === "/atom.js") return route.fulfill({ contentType: "text/javascript", body: readFileSync(js) });
    return route.fulfill({ status: 404, body: "" });
  });
  await p.goto(`${ORIGIN}/`);
  const facts = await p.evaluate(async ({ matrix }) => {
    const { default: decorate } = await import("/atom.js");
    const grid = document.querySelector(".s2a-matrix");
    grid.style.gridTemplateColumns = `repeat(${matrix.cols.length}, ${matrix.cell.w}px)`;
    grid.style.gridAutoRows = `${matrix.cell.h}px`;
    for (const c of matrix.cells) {
      const cell = document.createElement("div");
      cell.className = "s2a-matrix__cell";
      cell.style.padding = `${matrix.cell.pad}px`;
      grid.append(cell);
      if (!c.nodeId) continue; // no artwork to compare with
      const a = document.createElement("a");
      a.href = "#";
      a.textContent = c.args.label ?? "Label";
      // Authored the way Milo authors it: bold is the cue the decorator looks for.
      const cue = document.createElement("strong");
      cue.append(a);
      cell.append(cue);
      decorate(cell, { variant: c.args.variant, fillStyle: c.args.fillStyle, staticColor: c.args.staticColor, size: c.args.size });
      if (!a.classList.length) throw new Error(`the decorator did not upgrade ${c.label}`);
      const state = matrix.cols[c.col].toLowerCase();
      if (state !== "default") a.dataset.state = state;
    }
    await document.fonts.ready;
    const first = grid.querySelector("a");
    return {
      font: first ? getComputedStyle(first).fontFamily.split(",")[0] : null,
      radii: [...grid.children].map((cell) => { const a = cell.querySelector("a"); return a ? parseFloat(getComputedStyle(a).borderTopLeftRadius) : null; }),
    };
  }, { matrix });
  return { page: p, facts };
}

async function main() {
  const slug = arg("slug");
  const where = slug && locate(slug);
  if (!where) { console.error("Name a component: --slug=spectrum:button"); process.exit(2); }
  const matrix = JSON.parse(readFileSync(join(where.system.out, where.slug, "stories.manifest.json"), "utf8")).matrix;
  if (!matrix) { console.error(`${slug}: no state matrix`); process.exit(2); }
  const evidence = JSON.parse(readFileSync(join(where.system.src, where.slug, `${where.slug}.figma.evidence.json`), "utf8"));
  const nodes = new Map(evidence.variants.map((v) => [v.id, v]));

  const sheetFile = arg("against") ?? sheetPath(slug, THEMES.default);
  if (!existsSync(sheetFile)) { console.error(`${slug}: no sheet at ${sheetFile}`); process.exit(2); }
  const sheet = PNG.sync.read(readFileSync(sheetFile));
  const scale = scaleOf(sheet, matrix);

  if (!arg("against")) {
    const off = sheetMismatches(sheet, matrix, nodes, scale);
    if (off.length) {
      console.error(`${slug}: REFUSED. ${off.length} of ${matrix.cells.filter((c) => c.nodeId).length} cells on the sheet are not the artwork the manifest names (first: ${off[0].label}).`);
      console.error(`Re-shoot it first: npm run goldens:sheet -- --slug=${slug}`);
      process.exit(3);
    }
  }

  const browser = await chromium.launch();
  const { page: p, facts } = await renderAtom(browser, where, matrix, scale);
  const { png: shot, boxes } = await screenshotMatrix(p, matrix);
  await browser.close();

  const out = join(__dirname, "out", "milo", slug);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "rendered.png"), PNG.sync.write(shot));
  const r = compare({ sheet, shot, matrix, boxes, diff: true });
  if (r.error) { console.error(`${slug}: ${r.error}`); process.exit(2); }
  writeFileSync(join(out, "diff.png"), PNG.sync.write(r.diff));

  const cols = arg("cols")?.split(",") ?? matrix.cols;
  const scored = r.rows.filter((row, i) => matrix.cells[i].nodeId && cols.includes(row.state));
  const scoredMatrix = { ...matrix, cols };
  const s = summarise(scoredMatrix, scored);

  // Rows grouped by look, because eighty rows read as noise.
  const groups = new Map();
  for (const row of scored) {
    const key = row.label.split(" / ").slice(0, 2).join(" / ");
    const g = groups.get(key) ?? { n: 0, ok: 0, sum: 0 };
    g.n++; g.sum += row.pct; if (row.pct <= PASS) g.ok++;
    groups.set(key, g);
  }
  // Size against the design's own numbers, which needs no picture of it.
  const sized = matrix.cells.flatMap((c, i) => {
    const n = nodes.get(c.nodeId);
    if (!n || !cols.includes(matrix.cols[c.col]) || !boxes[i]) return [];
    return [{ label: c.label, w: boxes[i].w, h: boxes[i].h, designW: n.width, designH: n.height }];
  });
  const heightOff = sized.filter((x) => Math.abs(x.h - x.designH) > 0.5);
  const widthOff = sized.filter((x) => Math.abs(x.w - x.designW) > 2);

  // Figma types some numbers in that the code derives. Nothing links the two, so
  // compare the results: a variable-bound radius is the token check's job.
  const typedRadius = new Map(evidence.unboundValues.filter((u) => u.node === "" && u.property === "cornerRadius").map((u) => [u.nodeId, u.value]));
  const radii = matrix.cells.flatMap((c, i) => (typedRadius.has(c.nodeId) && facts.radii[i] != null ? [{ label: c.label, code: facts.radii[i], design: typedRadius.get(c.nodeId) }] : []));
  const radiusOff = radii.filter((x) => Math.abs(x.code - x.design) > 0.01);

  console.log(`\n${slug}: Milo atom vs ${arg("against") ? sheetFile : "golden sheet"}`);
  console.log(`  font used: ${facts.font}`);
  console.log(`  ${s.total - s.failing}/${s.total} cells within ${(PASS * 100).toFixed(0)}%\n`);
  const pad = Math.max(...[...groups.keys()].map((k) => k.length));
  for (const [k, g] of groups) console.log(`  ${k.padEnd(pad)}  ${String(g.ok).padStart(3)}/${String(g.n).padEnd(3)}  mean ${(g.sum / g.n * 100).toFixed(1)}%`);
  console.log(`\n  height matches the design: ${sized.length - heightOff.length}/${sized.length}`);
  console.log(`  width within 2px of the design: ${sized.length - widthOff.length}/${sized.length}`);
  if (radii.length) console.log(`  radius matches Figma's typed number: ${radii.length - radiusOff.length}/${radii.length}`);
  for (const x of radiusOff.slice(0, 6)) console.log(`    DRIFT ${x.label}: code ${x.code}, Figma ${x.design}`);
  console.log(`\n  ${s.byState.map(([state, n]) => `${state}: ${n} fail`).join(" · ") || "no failures"}`);
  for (const c of s.codes.slice(0, 8)) {
    console.log(`  ${c.code} ${c.name.padEnd(18)} ${String(c.rows).padStart(3)} rows in ${c.state}, worst ${(c.worst * 100).toFixed(1)}%${c.sample ? `, design ${c.sample.design} vs built ${c.sample.built}` : ""}`);
  }
  writeFileSync(join(out, "findings.json"), JSON.stringify({ slug, pass: PASS, reference: arg("against") ?? "sheet", font: facts.font,
    cells: scored.map((x) => ({ label: x.label, state: x.state, diff: x.pct, findings: x.findings })), sized }, null, 2) + "\n");
  process.exitCode = s.failing || radiusOff.length ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(1); });
