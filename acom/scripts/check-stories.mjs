#!/usr/bin/env node
// Every adobe.com contract that is built (an atom, a molecule or a block) has a story of its own in
// Storybook, so people who don't read code can see it: the merch card, the filter pill and the
// search field were built and tested without one (found 2026-12-15).
//
// A story file names the contract it shows in its default export: parameters: { contract: 'acom.x' }.
// A piece seen only inside another story is listed in WAITING with where it shows today; the list
// only shrinks. Refused: a built contract with no story and no WAITING line, a story naming a
// contract that doesn't exist, and a WAITING line for a contract that now has a story.
//   node scripts/check-stories.mjs
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const CONTRACTS = join(ROOT, 'acom/contracts/acom');
const STORIES = join(ROOT, 'apps/storybook/stories/dotcom');
const BUILT = new Set(['atom', 'molecule', 'block']);

// Built before this check, seen only inside a block's story. Backlog C2-48.
const WAITING = {
  'acom.button': 'inside the merch card, router marquee, Social Proof and Products stories',
  'acom.product-lockup': 'inside the merch card, category router and router marquee stories',
  'acom.dot-pagination': 'inside the Social Proof story',
  'acom.price-group': 'inside the merch card story',
  'acom.feature-section': "inside the merch card story (What's included, open)",
  'acom.carousel': 'inside the Social Proof story',
  'acom.testimonial-slide': 'inside the Social Proof story',
  'acom.category-card': 'inside the category router story',
  'acom.category-card-row': 'inside the category router story',
  'acom.router-card': 'inside the router marquee story',
  'acom.router-card-row': 'inside the router marquee story',
  'acom.whats-new-card': "inside the What's New story",
  'acom.news-item': 'inside the News story',
  'acom.product-card': 'inside the Products story',
  'acom.rich-content': "inside the What's New, Products, Social Proof and category router stories (the heading)",
};

const contracts = new Map();
for (const slug of readdirSync(CONTRACTS)) {
  const file = join(CONTRACTS, slug, `${slug}.defs.json`);
  if (!existsSync(file)) continue;
  const defs = JSON.parse(readFileSync(file, 'utf8'));
  contracts.set(defs.id, defs.tier);
}

const storied = new Map();
for (const f of readdirSync(STORIES).filter((x) => x.endsWith('.stories.js'))) {
  for (const [, id] of readFileSync(join(STORIES, f), 'utf8').matchAll(/\bcontract: '([a-z0-9.-]+)'/g)) storied.set(id, f);
}

const problems = [];
const rows = [];
for (const [id, tier] of [...contracts].sort()) {
  if (!BUILT.has(tier)) continue;
  const story = storied.get(id);
  if (story && WAITING[id]) problems.push(`${id} now has a story (${story}): take it off WAITING`);
  else if (story) rows.push(`ok       ${id.padEnd(24)} ${story}`);
  else if (WAITING[id]) rows.push(`waiting  ${id.padEnd(24)} ${WAITING[id]}`);
  else problems.push(`${id} (${tier}) is built but has no story: add one under apps/storybook/stories/dotcom/ with parameters.contract '${id}'`);
}
for (const [id, f] of storied) if (!contracts.has(id)) problems.push(`${f} names ${id}, which is not a contract`);
for (const id of Object.keys(WAITING)) if (!contracts.has(id)) problems.push(`WAITING names ${id}, which is not a contract`);

console.log(rows.join('\n'));
const own = rows.filter((r) => r.startsWith('ok')).length;
if (problems.length) {
  console.error(`\n${problems.length} refused:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
console.log(`\n${own} built pieces have a story of their own; ${Object.keys(WAITING).length} are seen only inside a block's story (WAITING).`);
