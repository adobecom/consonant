// Pins for an overlay's named (KNOWN) differences. A rule that names a difference must not excuse any
// size of it: each named difference is pinned to what it measured when it was named, and one that
// moves more than 1px from its pin (or, for a text value, changes at all) is refused like an unnamed
// one. prove-checks.mjs found the What's New overlay passing with every card moved 6px (C2-52).
//
//   const pin = pins('news');                     src/blocks/news/fixtures/overlay-pins.json
//   known = pin.keep(width, key, off, known);     the reason, or null when it moved off its pin
//   ...
//   pin.done();                                   prints drifted pins; writes the file under --pin
//
// After a change made on purpose: run the overlay with --pin, read the diff of the pins file, commit.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));

export function pins(slug, { name = 'overlay-pins' } = {}) {
  const file = `${PKG}src/blocks/${slug}/fixtures/${name}.json`;
  const pinning = process.argv.includes('--pin');
  const saved = !pinning && existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const record = {};
  const drifted = [];
  const norm = (v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v);
  return {
    pinning,
    // True when this named difference is still the size it was pinned at (always true under --pin).
    holds(width, key, value) {
      const v = norm(value);
      (record[width] ??= {})[key] = v;
      if (pinning) return true;
      const was = saved[width]?.[key];
      const ok = was !== undefined && (typeof v === 'number' && typeof was === 'number' ? Math.abs(v - was) <= 1 : v === was);
      if (!ok) drifted.push({ width, key, now: v, was: was ?? 'not pinned' });
      return ok;
    },
    // The reason back when the named difference still holds its pin, null when it doesn't (or isn't named).
    keep(width, key, value, why) { return why && this.holds(width, key, value) ? why : null; },
    drifted,
    done() {
      if (pinning) {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, `${JSON.stringify(record, null, 2)}\n`);
        const n = Object.values(record).reduce((s, w) => s + Object.keys(w).length, 0);
        console.log(`\nPinned ${n} named differences to their sizes (${file.slice(PKG.length)}).`);
        return;
      }
      if (!drifted.length) return;
      console.log(`\n${drifted.length} named difference(s) no longer the size they were pinned at:`);
      for (const d of drifted) console.log(`  ${String(d.width).padEnd(5)} ${d.key.padEnd(28)} now ${d.now}  pinned ${d.was}`);
    },
  };
}
