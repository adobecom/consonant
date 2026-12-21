import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
const d = new JSDOM(readFileSync(process.argv[2], 'utf8')).window.document;
const maxDepth = +(process.argv[3] ?? 6);
function walk(n, depth) {
  if (depth > maxDepth) return;
  for (const c of n.children) {
    const attrs = [...c.attributes].filter((a) => !['class'].includes(a.name)).map((a) => `${a.name}=${a.value.slice(0, 40)}`).join(' ');
    const t = c.children.length ? '' : ' "' + c.textContent.trim().slice(0, 40) + '"';
    console.log('  '.repeat(depth) + c.tagName.toLowerCase() + (c.className ? '.' + String(c.className).trim().split(/\s+/).join('.') : '') + (attrs ? ` [${attrs}]` : '') + t);
    walk(c, depth + 1);
  }
}
walk(d.body, 0);
