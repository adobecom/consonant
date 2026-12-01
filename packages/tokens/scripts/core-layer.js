// css/core: the frozen layer. The 0.0.21 files (core/baseline) plus only the changes in
// core/patches.json. css/dev keeps growing with the design system; css/core changes only
// when a consumer asks for something by ticket.
//
// The build fails, rather than guess, when:
//   - a patch's "from" text is not in its baseline file exactly once
//   - a patched line disagrees with the same line in the freshly built css/dev
//     (the core never holds a value the design source does not)
const fs = require("fs/promises");
const path = require("path");

const norm = (s) => s.replace(/\s+/g, " ").trim();

/** Baseline text with its patches applied. Throws on a patch that does not fit. */
function applyPatches(name, text, patches) {
  let out = text;
  for (const p of patches.filter((x) => x.file === name)) {
    const hits = out.split(p.from).length - 1;
    if (hits !== 1) throw new Error(`core patch for ${name} (${p.ticket}): "${p.from}" is in the baseline ${hits} times, expected once`);
    out = out.replace(p.from, p.to);
  }
  return out;
}

/** Patches whose result the current build does not contain, as sentences. */
function disagreements(patches, devFiles) {
  const out = [];
  for (const p of patches) {
    const dev = devFiles[p.file];
    if (dev == null) { out.push(`core patch (${p.ticket}): css/dev has no ${p.file}`); continue; }
    if (!norm(dev).includes(norm(p.to))) out.push(`core patch (${p.ticket}): css/dev/${p.file} does not contain "${p.to}"; the core would ship a value the design source does not have`);
  }
  return out;
}

async function buildCore({ baselineDir, patchesFile, devDir, coreDir }) {
  const { patches, baseline } = JSON.parse(await fs.readFile(patchesFile, "utf8"));
  const names = (await fs.readdir(baselineDir)).filter((n) => n.startsWith("tokens.") && n.endsWith(".css")).sort();
  for (const p of patches) if (!names.includes(p.file)) throw new Error(`core patch (${p.ticket}): no baseline file ${p.file}`);
  const devFiles = {};
  for (const p of patches) devFiles[p.file] = await fs.readFile(path.join(devDir, p.file), "utf8").catch(() => null);
  const problems = disagreements(patches, devFiles);
  if (problems.length) throw new Error(`The core layer and the build disagree:\n  - ${problems.join("\n  - ")}`);
  const built = {};
  for (const name of names) built[name] = applyPatches(name, await fs.readFile(path.join(baselineDir, name), "utf8"), patches);
  await fs.rm(coreDir, { recursive: true, force: true });
  await fs.mkdir(coreDir, { recursive: true });
  for (const [name, text] of Object.entries(built)) await fs.writeFile(path.join(coreDir, name), text, "utf8");
  return { baseline, files: names.length, patches: patches.length };
}

module.exports = { buildCore, applyPatches, disagreements };
