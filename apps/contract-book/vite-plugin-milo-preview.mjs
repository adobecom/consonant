// vite-plugin-milo-preview.mjs — the Render tab for a contract with Milo code.
//
// Storybook mounts a library's own element, and a design-only contract has none.
// This serves the generated files over the contract's authored sample and runs
// them, so the frame shows exactly what a Milo page would get.
//
//   GET /__milo/preview?slug=spectrum:picker&mode=dark
//   GET /__milo/out/<slug>/milo/<file>
//   GET /__milo/files?slug=spectrum:picker     the same files, as text for the Milo tab
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { locate } from "../../packages/spec-dictionary/systems.mjs";
import { sampleHtml } from "../../packages/spec-dictionary/lib/milo-sample.mjs";

const send = (res, status, type, body) => { res.writeHead(status, { "Content-Type": type, "Cache-Control": "no-store" }); res.end(body); };

export default function miloPreview({ root }) {
  const OUT = resolve(root, "acom/contracts/s2/out");
  const ICONS = join(root, "acom/source/s2/assets/figma-icons");
  return {
    name: "s2a-milo-preview",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, "http://x");
        if (url.pathname.startsWith("/__milo/out/")) {
          const file = resolve(OUT, `.${decodeURIComponent(url.pathname.slice("/__milo/out".length))}`);
          if (!file.startsWith(OUT + sep) || !existsSync(file)) return send(res, 404, "text/plain", "not found");
          return send(res, 200, extname(file) === ".css" ? "text/css" : "text/javascript", readFileSync(file));
        }
        if (url.pathname === "/__milo/files") {
          const found = locate(url.searchParams.get("slug") ?? "");
          const dir = found && join(OUT, found.slug, "milo");
          const files = {};
          if (dir && existsSync(dir)) for (const f of readdirSync(dir).sort()) files[`acom/generated/s2/${found.slug}/milo/${f}`] = readFileSync(join(dir, f), "utf8");
          return send(res, 200, "application/json", JSON.stringify({ files }));
        }
        if (url.pathname !== "/__milo/preview") return next();
        const where = locate(url.searchParams.get("slug") ?? "");
        const mode = url.searchParams.get("mode") === "dark" ? "dark" : "light";
        const defsFile = where && join(where.system.src, where.slug, `${where.slug}.defs.json`);
        if (!defsFile || !existsSync(defsFile)) return send(res, 404, "text/plain", "no such contract");
        const defs = JSON.parse(readFileSync(defsFile, "utf8"));
        const s = where.slug, base = `/__milo/out/${s}/milo/${s}`;
        if (!existsSync(join(OUT, s, "milo", `${s}.js`))) {
          return send(res, 200, "text/html", `<!doctype html><body style="font:14px system-ui;padding:24px">No Milo render yet. Run <code>npm run specs:render -- --slug=${s} --target=milo --system=${where.system.id}</code></body>`);
        }
        const isBlock = defs.tier === "block";
        return send(res, 200, "text/html", `<!doctype html><html class="${mode}"><head><meta charset="utf-8">
<link rel="stylesheet" href="${base}.tokens.css"><link rel="stylesheet" href="${base}.css">
<style>
  html { background: ${mode === "dark" ? "#000" : "#fff"}; }
  body { margin: 0; padding: 32px; }
  main { max-width: 474px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  ${isBlock ? `main > .${s} { flex: 1 1 100%; }` : ""}
</style></head><body><main class="${mode}">${sampleHtml(defs, ICONS)}</main>
<script type="module">
  import run from "${base}.js";
  const main = document.querySelector("main");
  const options = ${JSON.stringify(defs["x-authored"]?.sampleOptions ?? {})};
  run(${isBlock ? `main.querySelector(".${s}")` : "main"}, options);
</script></body></html>`);
      });
    },
  };
}
