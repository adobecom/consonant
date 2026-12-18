// Catches a hand edit to a built file before a build overwrites it (backlog C2-44;
// docs/decisions/exceptions-and-hotfixes.md). The files in milo/ are built from contracts and say
// "Do not edit", but a production hotfix may land in one anyway. A rebuild would replace it without a
// word, and the fix would be lost.
//
// Each build records what it wrote (one fingerprint per file, generated/reports/milo-built.json).
// Before the next build writes, it compares the files it owns against those fingerprints. A file that
// changed since the build wrote it was edited by hand: the build stops, shows the change, and says
// how to keep it (record it in the contract's drift, then change the source so the build makes it).
//
//   guard(PREFIXES)   at the start of a build script: stops (exit 1) on a hand edit
//   record(PREFIXES)  after it writes: fingerprints every file under those prefixes
// To overwrite on purpose, once the edit is recorded or the source carries it:
//   ACOM_OVERWRITE_HAND_EDITS=1 npm run build
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PKG = fileURLToPath(new URL('../', import.meta.url));
export const MANIFEST = join(PKG, 'generated/reports/milo-built.json');

const hash = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const read = () => (existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : null);
const owns = (prefixes) => (file) => prefixes.some((p) => file === p || file.startsWith(`${p}/`));

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [relative(PKG, full)];
  });
}
const filesUnder = (prefixes) => prefixes.flatMap((p) => (existsSync(join(PKG, p)) && statSync(join(PKG, p)).isFile() ? [p] : walk(join(PKG, p))));

/** The files under these prefixes that differ from what the last build wrote. */
export function handEdits(prefixes) {
  const manifest = read();
  const mine = owns(prefixes);
  // The first build of these files on this checkout: nothing to compare with yet.
  if (!manifest || !Object.keys(manifest.files).some(mine)) return [];
  const edits = [];
  for (const file of filesUnder(prefixes)) {
    if (!(file in manifest.files)) edits.push({ file, what: 'added by hand (no build wrote it)' });
    else if (hash(join(PKG, file)) !== manifest.files[file]) edits.push({ file, what: 'changed since the build wrote it' });
  }
  // A built file deleted by hand loses no work; the build writes it again.
  return edits.filter((e) => mine(e.file));
}

/** The change, as git shows it against the last commit, when the commit holds what the build wrote. */
function diffOf(file) {
  const manifest = read();
  const repoPath = relative(join(PKG, '..'), join(PKG, file));
  const committed = spawnSync('git', ['show', `HEAD:${repoPath}`], { cwd: PKG, encoding: 'buffer' });
  if (committed.status !== 0) return '  (not in the last commit, so there is nothing to show it against)';
  const builtHash = createHash('sha256').update(committed.stdout).digest('hex');
  if (builtHash !== manifest.files[file]) return '  (the last commit is not what the build wrote either; compare by hand)';
  const d = spawnSync('git', ['diff', '--no-color', 'HEAD', '--', repoPath], { cwd: join(PKG, '..'), encoding: 'utf8' });
  const lines = d.stdout.split('\n');
  return lines.slice(0, 40).map((l) => `  ${l}`).join('\n') + (lines.length > 40 ? `\n  ... ${lines.length - 40} more lines (git diff -- ${repoPath})` : '');
}

/** Stops the build (exit 1) if a file it owns was edited by hand. */
export function guard(prefixes, { script = 'this build' } = {}) {
  const edits = handEdits(prefixes);
  if (!edits.length) return;
  if (process.env.ACOM_OVERWRITE_HAND_EDITS === '1') {
    for (const e of edits) console.log(`  OVERWRITING ${e.file}: ${e.what} (ACOM_OVERWRITE_HAND_EDITS=1)`);
    return;
  }
  console.log(`STOPPED: ${script} would overwrite ${edits.length} file(s) in milo/ edited by hand.`);
  for (const e of edits) console.log(`\n${e.file}: ${e.what}\n${diffOf(e.file)}`);
  console.log([
    '',
    'A hand edit to a built file is allowed (a hotfix), but the next build must not lose it:',
    '  1. Record it: a drift entry in the block\'s defs.json (what changed, why, a decision with its decider).',
    '  2. Put the change in the source (src/blocks, tokens/, the defs) so the build makes it.',
    '  3. Rebuild with ACOM_OVERWRITE_HAND_EDITS=1 to replace the hand-edited file with the built one.',
    'See docs/decisions/exceptions-and-hotfixes.md.',
  ].join('\n'));
  process.exit(1);
}

/** Fingerprints every file under these prefixes, as the build just wrote them. */
export function record(prefixes) {
  const manifest = read() ?? { files: {} };
  const mine = owns(prefixes);
  const files = Object.fromEntries(Object.entries(manifest.files).filter(([f]) => !mine(f)));
  for (const file of filesUnder(prefixes)) files[file] = hash(join(PKG, file));
  const sorted = Object.fromEntries(Object.keys(files).sort().map((f) => [f, files[f]]));
  mkdirSync(dirname(MANIFEST), { recursive: true });
  writeFileSync(MANIFEST, `${JSON.stringify({ $comment: 'What the build last wrote into milo/, one sha256 per file (scripts/milo-guard.mjs). Do not edit.', files: sorted }, null, 2)}\n`);
}
