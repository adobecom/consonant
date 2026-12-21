// Saves the decorated DOM of every section on the Milo + acom page (reference for the Astro templates).
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { start } from './serve.mjs';
const out = process.argv[2];
const srv = await start(6122);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
await p.goto('http://localhost:6122/home-ours.html', { waitUntil: 'networkidle' });
await p.waitForTimeout(2000);
const html = await p.evaluate(() => document.querySelector('main').outerHTML);
writeFileSync(out, html);
const head = await p.evaluate(() => [...document.head.children].map((e) => e.outerHTML.slice(0, 200)).join('\n'));
console.log(head);
await b.close(); srv.close();
