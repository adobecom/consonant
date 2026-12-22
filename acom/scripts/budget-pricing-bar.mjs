#!/usr/bin/env node
// The Pricing bar's budget: the part of Milo's merch-card-collection-autoblock our drop-in replaces,
// weighed like every other block (whole-line comments stripped, gzip -9). JS: buildProductPricingBar,
// buildPill, the layout helpers (pageStep, searchWidth, isStacked, scrollEdges, scrollOffset, their
// constants) and the icons the bar uses (sliders, close, search; the chevron is the drawer's). CSS:
// every rule whose selector is the bar's (filter-bar, -row, -pills, -group, -trigger, -scroll,
// -search, the pill and its icon), media queries included; the drawer's rules are not counted.
//   node scripts/budget-pricing-bar.mjs
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('../../context/milo/libs/blocks/merch-card-collection-autoblock/', import.meta.url));
const js = readFileSync(`${DIR}merch-card-collection-autoblock.js`, 'utf8');
const css = readFileSync(`${DIR}merch-card-collection-autoblock.css`, 'utf8');
const commit = execSync(`git -C ${DIR} rev-parse --short HEAD`).toString().trim();

// A top-level declaration from its first line to the next blank-line-separated top-level start.
function take(src, startRe) {
  const lines = src.split('\n');
  const i = lines.findIndex((l) => startRe.test(l));
  if (i < 0) throw new Error(`not found: ${startRe}`);
  let j = i + 1;
  if (/[{(]\s*$|=>\s*\{?\s*$|\{\s*$/.test(lines[i]) || !/;\s*$/.test(lines[i])) {
    while (j < lines.length && !/^\}/.test(lines[j])) j++;
    j++;
  }
  return lines.slice(i, j).join('\n');
}
const parts = [
  /^const SLIDERS_ICON/, /^const CLOSE_ICON/, /^const SEARCH_ICON/, /^const svgIcon/, /^function buildPill\(/,
  /^export function pageStep/, /^const PILL_GAP/, /^const DESKTOP_MIN/, /^const XL_MIN/, /^export function searchWidth/,
  /^export function isStacked/, /^export function scrollEdges/, /^export function scrollOffset/, /^function buildProductPricingBar/,
].map((re) => take(js, re));
const strip = (s) => s.split('\n').filter((l) => !/^\s*(\/\/|\/\*|\*)/.test(l)).join('\n');
const jsPart = strip(parts.join('\n'));

const BAR = /filter-bar|filter-row|filter-pills|filter-group|filter-trigger|trigger-label|filter-scroll|filter-search|product-pricing-pill|product-pricing-icon/;
function rules(src) {
  const out = []; let i = 0;
  while (i < src.length) {
    const open = src.indexOf('{', i); if (open < 0) break;
    let d = 1, j = open + 1; for (; j < src.length && d; j++) d += src[j] === '{' ? 1 : src[j] === '}' ? -1 : 0;
    const pre = src.slice(i, open).replace(/\/\*[\s\S]*?\*\//g, '').trim(); const body = src.slice(open + 1, j - 1);
    if (/^@/.test(pre)) { const inner = rules(body); if (inner.trim()) out.push(`${pre}{${inner}}`); }
    else if (BAR.test(pre) && !/drawer/.test(pre)) out.push(`${pre}{${body}}`);
    i = j;
  }
  return out.join('\n');
}
const cssPart = rules(css.replace(/\/\*[\s\S]*?\*\//g, ''));
const gz = (s) => gzipSync(Buffer.from(s), { level: 9 }).length;
console.log(JSON.stringify({ milo: commit, 'js-gzip-bytes': gz(jsPart), 'css-gzip-bytes': gz(cssPart), 'js-raw': jsPart.length, 'css-raw': cssPart.length }));
