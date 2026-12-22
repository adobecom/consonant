// Drives Stacki Studio headless and saves screenshots. Steps come from argv as JSON.
import { chromium } from 'playwright';
const [, , out, stepsJson = '[]'] = process.argv;
const steps = JSON.parse(stepsJson);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
p.on('pageerror', (e) => console.log('PAGEERROR', e.message.slice(0, 200)));
await p.goto('http://127.0.0.1:4350/studio', { waitUntil: 'networkidle', timeout: 60000 });
await p.waitForTimeout(4000);
let i = 0;
for (const s of steps) {
  if (s.key) await p.keyboard.press(s.key);
  if (s.click) await p.locator(s.click).first().click({ timeout: 10000 }).catch((e) => console.log('click failed', s.click, e.message.slice(0, 100)));
  if (s.frameClick) { const f = p.frameLocator(s.frame ?? 'iframe').first(); await f.locator(s.frameClick).first().click({ timeout: 10000 }).catch((e) => console.log('frame click failed', e.message.slice(0, 100))); }
  if (s.text) await p.getByText(s.text, { exact: s.exact ?? false }).first().click({ timeout: 10000 }).catch((e) => console.log('text click failed', s.text, e.message.slice(0, 100)));
  if (s.type) await p.keyboard.type(s.type);
  await p.waitForTimeout(s.wait ?? 1500);
  if (s.shot) await p.screenshot({ path: `${out}/${s.shot}.png` });
  if (s.dump) console.log((await p.locator('body').innerText()).slice(0, 3000));
  i++;
}
await p.screenshot({ path: `${out}/last.png` });
await b.close();
