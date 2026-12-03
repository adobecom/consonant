// Visual parity: each block paused on its first slide, ours against Milo's own, pixel for pixel,
// at both widths. Milo has no screenshot tests at all (0 of its Nala tests compare pictures), so
// this is new. Tracked over time: a jump means something changed how the block looks.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PAGES, VIEWPORTS, diff, load, metric, serve } from '../lib.mjs';

export default {
  id: 'visual',
  title: 'Visual parity',
  what: 'Ours against Milo\'s own block, paused on slide 1, pixel diff at both widths. Tracked over time; the run flags a change of more than 1 point from the last run.',
  async run({ browser, out: dir }) {
    const server = await serve();
    const shots = join(dir, 'visual');
    mkdirSync(shots, { recursive: true });
    const out = [];
    try {
      for (const [vp, viewport] of Object.entries(VIEWPORTS)) {
        const png = {};
        for (const [name, page] of Object.entries(PAGES)) {
          const { page: p, ctx } = await load(browser, server.base, page, { ...viewport, cpu: 1 }, { keep: true, interact: false });
          await p.emulateMedia({ reducedMotion: 'reduce' });
          await p.locator(`${page.block} ${page.pause} >> visible=true`).first().click();
          await p.mouse.move(0, 0);
          await p.waitForTimeout(800);
          png[name] = await p.locator(page.block).first().screenshot({ animations: 'disabled' });
          writeFileSync(join(shots, `${name}-${vp}.png`), png[name]);
          await ctx.close();
        }
        const d = diff(png.ours, png.milo);
        writeFileSync(join(shots, `diff-${vp}.png`), d.image);
        out.push(metric({ check: 'visual', id: `diff-${vp}`, label: `Pixels that differ from Milo's own block (${vp})`, unit: '%', ours: Number((d.share * 100).toFixed(2)), rule: 'info', note: `${d.sizeMatch ? 'Same size.' : 'Different sizes; compared the overlap.'} Pictures: visual/ours-${vp}.png, visual/milo-${vp}.png, visual/diff-${vp}.png` }));
      }
    } finally { server.close(); }
    return out;
  },
};
