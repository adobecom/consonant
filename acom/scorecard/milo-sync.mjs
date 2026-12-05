// Runs Milo's own token sync (context/milo/.github/workflows/update-s2a-styles.js, copied, never
// edited) in a sandbox, so we can see exactly what adobe.com would ship for a given token set.
//   syncStyles(depsDir) -> { styles, tokens, log }  (the patched styles.css and s2a-tokens.css)
// The sandbox mirrors Milo's paths. `tar` is stubbed: it is only used to download a release,
// and the sync runs with --skip-download on the deps we hand it.
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const MILO = join(ROOT, 'context/milo');

export function syncStyles(depsDir) {
  const box = mkdtempSync(join(tmpdir(), 'milo-sync-'));
  try {
    const styles = join(box, 'libs/c2/styles');
    mkdirSync(join(styles, 'deps'), { recursive: true });
    mkdirSync(join(box, '.github/workflows'), { recursive: true });
    for (const f of ['styles.css', 's2a-tokens.css']) cpSync(join(MILO, 'libs/c2/styles', f), join(styles, f));
    for (const f of readdirSync(depsDir).filter((f) => f.endsWith('.css'))) cpSync(join(depsDir, f), join(styles, 'deps', f));
    cpSync(join(MILO, '.github/workflows/update-s2a-styles.js'), join(box, '.github/workflows/update-s2a-styles.js'));
    mkdirSync(join(box, 'node_modules/tar'), { recursive: true });
    writeFileSync(join(box, 'node_modules/tar/index.js'), 'module.exports = { x() { throw new Error("tar is not available in the sandbox"); } };\n');
    symlinkSync(join(ROOT, 'node_modules/postcss'), join(box, 'node_modules/postcss'));
    const log = execFileSync('node', ['.github/workflows/update-s2a-styles.js', '--skip-download'], { cwd: box, encoding: 'utf8' });
    return { styles: readFileSync(join(styles, 'styles.css'), 'utf8'), tokens: readFileSync(join(styles, 's2a-tokens.css'), 'utf8'), log };
  } finally {
    rmSync(box, { recursive: true, force: true });
  }
}
