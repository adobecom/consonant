// rich-content-recheck.mjs — independent re-measurement of the Rich Content /
// Jump Links fixture at every width that matters, written to a NEW evidence
// folder so the previous audit's evidence is preserved untouched.
import { createServer } from "node:http";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, extname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { chromium } from "playwright";

const root = process.cwd();
const prev = resolve(".tmp/validators/rich-content-figjam");
const out = resolve(".tmp/validators/rich-content-recheck");
mkdirSync(join(out, "shots"), { recursive: true });
const revision = execFileSync("git", ["-C", "context/milo", "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const sourceFiles = ["libs/c2/styles/styles.css", "libs/c2/blocks/section-metadata/section-metadata.css", "libs/c2/blocks/rich-content/rich-content.css", "libs/c2/blocks/rich-content/rich-content.js", "libs/utils/decorate.js", "libs/utils/utils.js"];
const dirty = sourceFiles.filter((f) => execFileSync("git", ["-C", "context/milo", "diff", "HEAD", "--", f], { encoding: "utf8" }) !== "");
// The same fixture as the previous audit, byte for byte, served from its folder.
const fixtureHtml = readFileSync(join(prev, "fixture.html"), "utf8");
const mime = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".otf": "font/otf", ".json": "application/json" };
const server = createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const path = resolve(root, "." + pathname);
  const allowed = ["/context/milo/libs/", "/packages/fonts/", "/apps/storybook/stories/assets/homepage/icons/", "/.tmp/validators/rich-content-figjam/"];
  if (!path.startsWith(root + "/") || !allowed.some((p) => pathname.startsWith(p))) { res.writeHead(403); res.end(); return; }
  try { res.writeHead(200, { "Content-Type": mime[extname(path)] || "application/octet-stream" }); res.end(readFileSync(path)); } catch { res.writeHead(404); res.end(); }
});
await new Promise((yes, no) => { server.once("error", no); server.listen(0, "127.0.0.1", yes); });
const base = `http://127.0.0.1:${server.address().port}/.tmp/validators/rich-content-figjam/fixture.html`;
const browser = await chromium.launch({ headless: true });
try {
  const context = await browser.newContext({ viewport: { width: 2560, height: 1300 }, deviceScaleFactor: 1, locale: "en-US" });
  const page = await context.newPage();
  const errors = [], failed = [];
  page.on("pageerror", (e) => errors.push(e.message)); page.on("requestfailed", (r) => failed.push({ url: r.url(), error: r.failure()?.errorText }));
  const load = async (url) => { await page.goto(url, { waitUntil: "networkidle" }); await page.waitForFunction(() => window.auditReady === true); await page.evaluate(() => document.fonts.ready); };
  await load(base);
  const fonts = await page.evaluate(() => ({ body: document.fonts.check('400 16px "Adobe Clean"'), heading: document.fonts.check('900 56px "Adobe Clean Display Black"') }));
  const measure = () => page.evaluate(() => {
    const block = document.querySelector("#audit-block"), section = block.closest(".section"), content = block.querySelector(".content"), heading = block.querySelector("h2"), nav = block.querySelector(".jump-links"), ul = nav.querySelector("ul"), lockup = block.querySelector(".content > p:first-child");
    const r = (n) => { const b = n.getBoundingClientRect(); return { x: +b.x.toFixed(2), y: +b.y.toFixed(2), width: +b.width.toFixed(2), height: +b.height.toFixed(2) }; };
    const cs = (n) => getComputedStyle(n);
    const b = cs(block), h = cs(heading), c = cs(content);
    const hb = r(heading), lh = parseFloat(h.lineHeight);
    const links = [...nav.querySelectorAll("a")].map((a) => r(a));
    const rows = new Set(links.map((l) => Math.round(l.y))).size;
    return {
      viewport: innerWidth, fontsReady: document.fonts.status, photoLoaded: [...document.querySelectorAll("img")].every((i) => i.complete && i.naturalWidth > 0),
      block: r(block), section: r(section), content: r(content), heading: hb, lockup: lockup ? r(lockup) : null, nav: r(nav), links, linkRows: rows,
      headingLines: Math.round(hb.height / lh), headingFont: h.fontFamily, headingSize: h.fontSize, headingLineHeight: h.lineHeight, headingMaxWidth: h.maxWidth,
      blockPadding: { top: b.paddingTop, right: b.paddingRight, bottom: b.paddingBottom, left: b.paddingLeft }, blockMarginStart: b.marginInlineStart, blockHeightCss: b.height,
      contentPaddingInline: [c.paddingLeft, c.paddingRight],
      spaceLeft: +hb.x.toFixed(2), spaceRight: +(innerWidth - (hb.x + hb.width)).toFixed(2),
      gridPadding: b.getPropertyValue("--grid-padding").trim().replace(/\s+/g, " "), gridMargin: b.getPropertyValue("--grid-margin-width").trim(), gridColumns: b.getPropertyValue("--grid-columns").trim(), gridContentWidth: b.getPropertyValue("--grid-content-width").trim(),
      navDirection: cs(ul).flexDirection, overflowX: document.documentElement.scrollWidth > innerWidth,
    };
  });
  const widths = [375, 767, 768, 769, 1023, 1024, 1025, 1279, 1280, 1281, 1439, 1440, 1441, 1919, 1920, 1921, 2560];
  const measurements = [];
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 1300 }); await page.waitForTimeout(350);
    const m = await measure(); measurements.push(m);
    await page.locator(".section").screenshot({ path: join(out, "shots", `milo-${w}.png`) });
  }
  const unwrapped = [];
  await load(base + "?context=unwrapped");
  for (const w of [1440, 2560]) { await page.setViewportSize({ width: w, height: 1300 }); await page.waitForTimeout(300); unwrapped.push(await measure()); await page.locator(".section").screenshot({ path: join(out, "shots", `milo-unwrapped-${w}.png`) }); }
  await context.close();
  const evidence = { schema: "s2a-grid-browser-evidence/2", capturedAt: new Date().toISOString(), revision, dirtySources: dirty, fixture: "Same authored fixture as the previous audit (.tmp/validators/rich-content-figjam/fixture.html), served unchanged; not a production page.", classes: "rich-content jump-link hero indent container fixed", fonts, sourceHashes: Object.fromEntries(sourceFiles.map((f) => [f, createHash("sha256").update(readFileSync(join("context/milo", f))).digest("hex")])), measurements, unwrapped, errors, failedRequests: failed };
  writeFileSync(join(out, "browser-evidence.json"), JSON.stringify(evidence, null, 2));
  console.log("revision", revision, "| dirty:", dirty.length ? dirty.join(",") : "none", "| fonts:", JSON.stringify(fonts), "| errors:", errors.length, "| failed requests:", failed.length);
  console.log("width  blockH  sectH  spaceL  spaceR  headW  headLines  padT/padB  navDir rows  navY-blockY  overflow");
  for (const m of measurements) console.log(String(m.viewport).padEnd(6), String(m.block.height).padEnd(7), String(m.section.height).padEnd(6), String(m.spaceLeft).padEnd(7), String(m.spaceRight).padEnd(7), String(m.heading.width).padEnd(8), String(m.headingLines).padEnd(10), `${m.blockPadding.top}/${m.blockPadding.bottom}`.padEnd(10), m.navDirection.padEnd(7), String(m.linkRows).padEnd(5), String(+(m.nav.y - m.block.y).toFixed(1)).padEnd(11), m.overflowX);
  console.log("unwrapped:", unwrapped.map((m) => `${m.viewport}: spaceL ${m.spaceLeft} blockH ${m.block.height}`).join(" | "));
} finally { await browser.close(); server.close(); }
