import { describe, it, expect } from 'vitest';
import { promises as fs } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';
import { buildCore, applyPatches, disagreements } from '../core-layer.js';

const patch = { file: 'tokens.a.css', from: '--s2a-x: 1px;', to: '--s2a-x: 2px;', ticket: 'T-1' };

describe('applyPatches', () => {
  it('changes only the patched text', () => {
    expect(applyPatches('tokens.a.css', ':root {\n  --s2a-x: 1px;\n  --s2a-y: 1px;\n}\n', [patch])).toBe(':root {\n  --s2a-x: 2px;\n  --s2a-y: 1px;\n}\n');
  });
  it('leaves other files alone', () => {
    expect(applyPatches('tokens.b.css', '--s2a-x: 1px;', [patch])).toBe('--s2a-x: 1px;');
  });
  it('refuses a patch that is missing from the baseline, or there twice', () => {
    expect(() => applyPatches('tokens.a.css', '--s2a-z: 1px;', [patch])).toThrow(/0 times, expected once/);
    expect(() => applyPatches('tokens.a.css', '--s2a-x: 1px;\n--s2a-x: 1px;', [patch])).toThrow(/2 times/);
  });
});

describe('disagreements', () => {
  it('is empty when the build has the patched value, whatever the spacing', () => {
    expect(disagreements([patch], { 'tokens.a.css': '  --s2a-x:   2px;' })).toEqual([]);
  });
  it('names a patch the build does not back', () => {
    expect(disagreements([patch], { 'tokens.a.css': '--s2a-x: 3px;' })[0]).toMatch(/T-1.*does not contain/);
    expect(disagreements([patch], { 'tokens.a.css': null })[0]).toMatch(/has no tokens\.a\.css/);
  });
});

describe('buildCore', () => {
  const setup = async (dev) => {
    const dir = await fs.mkdtemp(join(tmpdir(), 'core-layer-'));
    for (const d of ['baseline', 'dev']) await fs.mkdir(join(dir, d));
    await fs.writeFile(join(dir, 'baseline', 'tokens.a.css'), ':root {\n  --s2a-x: 1px;\n}\n');
    await fs.writeFile(join(dir, 'baseline', 'tokens.b.css'), ':root {\n  --s2a-old: 1px;\n}\n');
    await fs.writeFile(join(dir, 'dev', 'tokens.a.css'), dev);
    await fs.writeFile(join(dir, 'patches.json'), JSON.stringify({ baseline: '0.0.21', patches: [patch] }));
    return { dir, args: { baselineDir: join(dir, 'baseline'), patchesFile: join(dir, 'patches.json'), devDir: join(dir, 'dev'), coreDir: join(dir, 'core') } };
  };
  it('writes the baseline with its patches and nothing from dev', async () => {
    const { dir, args } = await setup(':root {\n  --s2a-x: 2px;\n  --s2a-new: 9px;\n}\n');
    expect(await buildCore(args)).toEqual({ baseline: '0.0.21', files: 2, patches: 1 });
    expect(await fs.readFile(join(dir, 'core', 'tokens.a.css'), 'utf8')).toBe(':root {\n  --s2a-x: 2px;\n}\n');
    expect(await fs.readFile(join(dir, 'core', 'tokens.b.css'), 'utf8')).toBe(':root {\n  --s2a-old: 1px;\n}\n');
    await fs.rm(dir, { recursive: true });
  });
  it('throws and writes nothing when the build disagrees with a patch', async () => {
    const { dir, args } = await setup(':root {\n  --s2a-x: 5px;\n}\n');
    await expect(buildCore(args)).rejects.toThrow(/disagree/);
    await expect(fs.access(join(dir, 'core'))).rejects.toThrow();
    await fs.rm(dir, { recursive: true });
  });
});
