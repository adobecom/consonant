// The checks acom already had, run as they are. Each passes or fails; the last line it prints is
// the note. A gate that needs something not running (Storybook) is marked not-run, not failed; so
// is a gate that exits 2, its way of saying nothing failed but part of it could not run here (the
// motion check's video half needs the recording and ffmpeg, which CI has not).
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { metric } from '../lib.mjs';

const PKG = fileURLToPath(new URL('../../', import.meta.url));
const GATES = [
  ['contracts', 'Contracts derive and match the golden schema', ['scripts/derive-contracts.mjs', '--check']],
  ['unit-tests', 'acom unit tests', ['--test', ...readdirSync(new URL('../../scripts/', import.meta.url)).filter((f) => f.endsWith('.test.mjs')).map((f) => `scripts/${f}`)], { tests: true }],
  ['floor', 'Accessibility and behavior floor: 10 items kept from production', ['scripts/check-blocks-browser.mjs']],
  ['trim', 'Trimmed CSS paints the same as untrimmed (hover, press, focus, light, dark)', ['scripts/check-milo-trim.mjs']],
  ['motion', 'Every motion value is a token and matches Figma', ['scripts/check-motion.mjs']],
  ['atoms', 'adobe.com atom overrides match Milo, light and dark', ['scripts/check-atoms-browser.mjs']],
  ['storybook', 'Every adobe.com story renders inside the full Storybook', ['scripts/check-storybook.mjs'], { needs: 'http://localhost:6006/index.json' }],
];

const answers = async (url) => { try { return (await fetch(url)).ok; } catch { return false; } };

export default {
  id: 'gates',
  title: 'Existing checks',
  what: 'The checks acom already runs, each pass or fail.',
  async run() {
    const out = [];
    for (const [id, label, args, opts = {}] of GATES) {
      if (opts.needs && !(await answers(opts.needs))) { out.push({ ...metric({ check: 'gates', id, label, ours: null, rule: 'pass', note: `skipped: nothing answers at ${opts.needs}` }), status: 'not-run' }); continue; }
      const r = spawnSync('node', args, { cwd: PKG, encoding: 'utf8', timeout: 600000 });
      const text = `${r.stdout}\n${r.stderr}`.trim().split('\n').filter((l) => l.trim());
      const note = opts.tests ? text.filter((l) => /^ℹ (pass|fail) /.test(l)).join(', ') : (text.at(-1) ?? '');
      if (r.status === 2) { out.push({ ...metric({ check: 'gates', id, label, ours: null, rule: 'pass', note: `part not run here: ${note}`.slice(0, 300) }), status: 'not-run' }); continue; }
      out.push(metric({ check: 'gates', id, label, ours: r.status === 0, rule: 'pass', note: note.slice(0, 300) }));
    }
    return out;
  },
};
