#!/usr/bin/env node
// Step 3: adobe.com's blocks. A block is hand-written (blocks/<slug>/<slug>.js and .css)
// against its contract (blocks/<slug>/<slug>.block.json) and composes the generated atoms.
// This build copies it to out/blocks/<slug>/ and refuses it when it breaks the contract:
//   - a CSS value that is not a token and carries no "hardcoded:" reason
//   - a token nobody defines
//   - motion that is not a motion token, or that moves anything but transform and opacity (a
//     transition may move a layout property only with a "layout:" reason on its line: an
//     exception the reviewer can see, as "hardcoded:" is for literals)
//   - no reduced-motion rule
//   - a piece in the contract the code never names
//   - JavaScript or CSS heavier than the contract's budget (Milo's own block)
// Run build-tokens.mjs and build-atoms.mjs first. Exit 1 when anything is refused.
import { guard, record } from './milo-guard.mjs';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { trim } from './trim-css.mjs';
import { repeats } from './token-tiers.mjs';
import { pieceProblems, unproven } from './pieces.mjs';
import { subsetCss } from '../../packages/spec-dictionary/lib/token-subset.mjs';
import { SYSTEMS } from '../../packages/spec-dictionary/systems.mjs';

const PKG = fileURLToPath(new URL('../', import.meta.url));
const json = (p) => JSON.parse(readFileSync(p, 'utf8'));
const gz = (text) => gzipSync(Buffer.from(text), { level: 9 }).length;
/** Whole-line JS comments out: block comments that start a line and line comments alone on a line. */
// The shared sheet ships with the first block on the page (2026-12-05, owner; scorecard FINDINGS):
// the block whose defs say milo["carries-shared-sheet"] (the hero) starts its CSS file with it, and
// every block checks for it before drawing, loading the standalone file once when no block brought
// it (a page without the hero). The sheet marks itself with --acom-shared.
// Milo's rules for authored buttons that its decorateButtons applies and our blocks' own readers
// don't (C2-65): Korea's free-trial rule removes a trial CTA on /kr pages. Each block checks the
// path (a few bytes in its wrapper, only for blocks whose contract lists milo.button-rules
// kr-free-trial: where Milo's own block applies the rule); only on /kr does it load milo/styles/acom-milo-rules.js, which runs Milo's
// own function on the links decorateButtons would take, before the block reads them.
export const MILO_RULES_MODULE = `/* Built by acom/scripts/build-blocks.mjs. Do not edit. Milo's button rules our blocks need (C2-65),
 * run with Milo's own functions on the links Milo's decorateButtons takes. Loaded by a block on /kr only. */
const libs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\\/[\\w-]*libs\\/utils\\/utils\\.js([?#]|$)/.test(e.name))?.name.replace(/\\/utils\\/utils\\.js.*$/, '');
export default async function rules(el) {
  if (!libs() || el.tagName === 'A') return;
  const { shouldBlockFreeTrialLinks } = await import(\`\${libs()}/utils/utils.js\`);
  // A carousel's slides are sections of their own, named in their metadata ("carousel: <name>");
  // Milo's rich-content decorates them, so the rule covers them too (Social Proof, C2-65).
  const name = el.querySelector(':scope > div > div')?.textContent.trim();
  const area = el.closest('.fragment, main') ?? document;
  const slides = name ? [...area.querySelectorAll('.section-metadata > div > div:first-child')]
    .filter((k) => k.textContent.trim() === 'carousel' && k.nextElementSibling?.textContent.trim() === name)
    .map((k) => k.closest('.section')).filter(Boolean) : [];
  [el, ...slides].flatMap((r) => [...r.querySelectorAll('em a, strong a, p > a strong')]).forEach((b) => {
    const merchLink = (b.classList.contains('merch-card-autoblock') || b.classList.contains('merch')) && b.classList.contains('link-block');
    if (!merchLink) shouldBlockFreeTrialLinks?.(b);
  });
}
`;
export const MILO_ANALYTICS_MODULE = `/* Built by acom/scripts/build-blocks.mjs. Do not edit. Milo's analytics helpers our blocks need (C2-70):
 * labels through processTrackingLabels (translated back to English with the page's config) and events through
 * sendAnalytics, from the Milo the page loaded. Resolves to null without Milo. */
const libs = () => globalThis.performance?.getEntriesByType?.('resource')
  .find((e) => /\\/[\\w-]*libs\\/utils\\/utils\\.js([?#]|$)/.test(e.name))?.name.replace(/\\/utils\\/utils\\.js.*$/, '');
let ready;
export default function milo() {
  ready ??= libs() ? Promise.all([import(\`\${libs()}/martech/helpers.js\`), import(\`\${libs()}/utils/utils.js\`)]).then(([m, u]) => {
    const config = u.getConfig();
    return { label: (t, n) => m.processTrackingLabels(t ?? '', config, n), send: m.sendAnalytics, martech: config?.mep?.martech || '' };
  }, () => null) : Promise.resolve(null);
  return ready;
}
// Milo's elastic-carousel hover event: the first time a card is hovered or focused, once per page,
// user-hover|<section label>|<block label>.
let hovered;
export function hover(list) {
  const on = (e) => {
    if (hovered || !e.target.closest?.('a')) return;
    hovered = true;
    const block = list.closest('[daa-lh]');
    milo().then((a) => a?.send(\`user-hover|\${block?.parentElement?.closest('[daa-lh]')?.getAttribute('daa-lh')}|\${block?.getAttribute('daa-lh')}\`));
  };
  list.addEventListener('pointerover', on);
  list.addEventListener('focusin', on);
}
// Milo's words for a video's pause control (utils/decorate.js decoratePausePlayWrapper): [pause, play].
let words;
export const motionWords = () => (words ??= libs() ? Promise.all([import(\`\${libs()}/features/placeholders.js\`), import(\`\${libs()}/utils/utils.js\`)])
  .then(([p, u]) => p.replaceKeyArray(['pause-motion', 'play-motion'], u.getFedsPlaceholderConfig()), () => null) : Promise.resolve(null));
`;
export const SHARED_GUARD = "const acomShared=()=>getComputedStyle(document.body).getPropertyValue('--acom-shared')||(window.acomShared??=new Promise(r=>document.head.append(Object.assign(document.createElement('link'),{rel:'stylesheet',href:new URL('../../styles/acom-shared.css',import.meta.url),onload:r,onerror:r}))));";
export const stripJsComments = (t) => t.replace(/^[ \t]*\/\*[\s\S]*?\*\/[ \t]*\n/gm, '').replace(/^[ \t]*\/\/.*\n/gm, '').replace(/\n{3,}/g, '\n\n');
const definedIn = (css) => new Set([...css.matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]));

const LITERAL = /(?<![\w-])-?\d*\.?\d+(px|r?em|ms|s|vh|svh|vw)\b|rgba?\(|#[0-9a-f]{3,8}\b/i;
const COMPOSITED = new Set(['transform', 'translate', 'scale', 'rotate', 'opacity']);

/** Every declaration in a stylesheet: { prop, value, reason, layout, keyframes }. Comments kept as reasons. */
export function declarations(css) {
  const out = [];
  let keyframes = null, depth = 0, kfDepth = -1;
  for (const raw of css.split('\n')) {
    const reason = /\/\*\s*hardcoded:\s*([^*]+)\*\//.exec(raw)?.[1].trim() ?? null;
    const layout = /\/\*\s*layout:\s*([^*]+)\*\//.exec(raw)?.[1].trim() ?? null;
    const line = raw.replace(/\/\*.*?\*\//g, '');
    const kf = /@keyframes\s+([\w-]+)/.exec(line);
    if (kf) { keyframes = kf[1]; kfDepth = depth; }
    for (const m of line.matchAll(/(?:^|[{;])\s*([a-z-]+)\s*:\s*([^;{}]+);/g)) out.push({ prop: m[1], value: m[2].trim(), reason, layout, keyframes });
    depth += (line.match(/{/g) ?? []).length - (line.match(/}/g) ?? []).length;
    if (keyframes && depth <= kfDepth) keyframes = null;
  }
  return out;
}

/** One block's CSS against the rules. local = custom properties the block sets itself, in CSS or JS. */
export function checkCss(css, { defined, local }) {
  const refused = [], reached = new Set();
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const d of declarations(css)) {
    if (d.prop.startsWith('--')) continue;
    const where = `${d.prop}: ${d.value}`;
    for (const m of d.value.matchAll(/var\((--[a-z0-9-]+)/g)) {
      const v = m[1];
      if (defined.has(v) || local.has(v)) continue;
      if (v.startsWith('--s2-')) reached.add(`--swc-${v.slice(5)}`);
      else refused.push(`${where}: ${v} is not defined`);
    }
    if (LITERAL.test(d.value.replace(/var\([^()]*\)/g, '')) && !d.reason) refused.push(`${where}: a literal with no "hardcoded:" reason`);
    if (/^(transition|animation)$/.test(d.prop) && !/^none\b/.test(d.value)) {
      const tokens = [...d.value.matchAll(/var\((--[a-z0-9-]+)/g)].map((m) => m[1]);
      // A use recipe (--acom-motion-use-*) carries a duration and an easing together.
      const recipe = tokens.some((t) => t.startsWith('--acom-motion-use-'));
      if (!recipe && !tokens.some((t) => t.startsWith('--acom-motion-duration-'))) refused.push(`${where}: duration is not a motion token`);
      if (!recipe && !tokens.some((t) => t.startsWith('--acom-motion-easing-'))) refused.push(`${where}: easing is not a motion token`);
      if (d.prop === 'transition') {
        // Every property the transition names, not only the first.
        const moved = d.value.split(',').map((part) => part.trim().split(/\s+/)[0]);
        for (const prop of moved.filter((x) => !COMPOSITED.has(x))) {
          if (!d.layout) refused.push(`${where}: transitions ${prop}, which redoes layout or paint (add a "layout:" reason if it must)`);
        }
      }
    }
    if (d.keyframes && !COMPOSITED.has(d.prop)) refused.push(`@keyframes ${d.keyframes} changes ${d.prop}; only transform and opacity may move`);
  }
  if (/\b(animation|transition)\s*:/.test(text) && !/@media\s*\(prefers-reduced-motion:\s*reduce\)/.test(text)) refused.push('moves, but has no prefers-reduced-motion rule');
  return { refused, reached };
}

export function build() {
  const results = [];
  const ours = definedIn(readFileSync(join(PKG, 'milo/tokens.css'), 'utf8'));
  for (const slug of readdirSync(join(PKG, 'contracts/acom'))) {
    const defsFile = join(PKG, 'contracts/acom', slug, `${slug}.defs.json`);
    const defsJson = existsSync(defsFile) ? JSON.parse(readFileSync(defsFile, 'utf8')) : null;
    if (!defsJson || defsJson.tier !== 'block') continue;
    // A planned block has a contract and no code yet: skipped, and said so.
    if (defsJson.status === 'planned') { console.log(`SKIP   ${slug} (planned: contract only, no code yet)`); continue; }
    const dir = join(PKG, 'src/blocks', slug);
    const paths = { contract: defsFile, js: join(dir, `${slug}.js`), css: join(dir, `${slug}.css`) };
    if (!existsSync(paths.js) || !existsSync(paths.css)) continue;
    const refused = [];
    if (!existsSync(paths.contract)) { results.push({ slug, refused: [`${slug}: no contract (${slug}.defs.json)`] }); continue; }
    const contract = json(paths.contract), css = readFileSync(paths.css, 'utf8'), js = readFileSync(paths.js, 'utf8');

    // Atoms the block composes: their tokens count as defined, and their weight is reported.
    const atoms = [...js.matchAll(/from '\.\.\/\.\.\/\.\.\/generated\/atoms\/([a-z-]+)\/\1\.js'/g)].map((m) => m[1]);
    const defined = new Set(ours);
    let atomJs = 0, atomCss = 0;
    for (const a of atoms) {
      const at = (f) => join(PKG, 'generated/atoms', a, f);
      if (!existsSync(at(`${a}.js`))) { refused.push(`imports atom ${a}, which is not built`); continue; }
      for (const v of definedIn(readFileSync(at(`${a}.tokens.css`), 'utf8'))) defined.add(v);
      atomJs += gz(readFileSync(at(`${a}.js`), 'utf8'));
      atomCss += gz(['.css', '.tokens.css', '.overrides.css'].map((x) => readFileSync(at(a + x), 'utf8')).join('\n'));
    }
    for (const m of js.matchAll(/^import .* from '([^']+)'/gm)) if (!m[1].startsWith('../../../generated/atoms/')) refused.push(`imports ${m[1]}; a block may import only generated atoms`);
    // C2-64: Milo's helpers come from miloLibs(), never by climbing folders from this file.
    for (const m of js.matchAll(/(?:\.\.\/)+(utils|martech|features|scripts|blocks\/merch)\//g)) refused.push(`reaches Milo's ${m[1]}/ by a relative path; use miloLibs() (C2-64)`);

    const local = new Set([...[...css.matchAll(/[{;\s](--[a-z0-9-]+)\s*:/g)].map((m) => m[1]), ...[...js.matchAll(/setProperty\('(--[a-z0-9-]+)'/g)].map((m) => m[1])]);
    const check = checkCss(css, { defined, local });
    refused.push(...check.refused);
    const subset = check.reached.size ? subsetCss(SYSTEMS.spectrum.tokens().files, check.reached).css.split('\n/* Colours')[0].trim() : '';
    for (const v of check.reached) if (!definedIn(subset).has(`--s2-${v.slice(6)}`)) refused.push(`--s2-${v.slice(6)} is not a Spectrum token`);

    refused.push(...pieceProblems(contract.pieces, js + css));
    if (/setTimeout\(|setInterval\(/.test(js.replace(/FIRST_FRAME_FALLBACK_MS\)/g, '')) && !/requestIdleCallback \?\? setTimeout/.test(js)) refused.push('uses a timer; motion and autoplay run on CSS and its events');
    if (/\.style\.(transition|animation)/.test(js)) refused.push('sets transition or animation from JavaScript; motion belongs to the stylesheet and its tokens');

    // What ships is what is weighed, as for CSS: whole-line comments are dropped (the reasons stay in
    // the source); code and comments after code are left alone. Milo's file is weighed the same way.
    const outJs = `/* Built by acom/scripts/build-blocks.mjs from src/blocks/${slug}/${slug}.js. Do not edit. */\n${stripJsComments(js).replaceAll("'../../../generated/atoms/", "'../../atoms/")}`;
    const tokensCss = `/* Built by acom/scripts/build-blocks.mjs. Spectrum 2 tokens ${slug} reaches that its atoms don't define. Do not edit. */\n${subset}\n`;
    const budget = contract.performance?.budget ?? {};
    // What ships is what is weighed: the built CSS drops its comments (the reasons stay in the source).
    const outCss = `/* Built by acom/scripts/build-blocks.mjs from src/blocks/${slug}/${slug}.css. Do not edit. */\n${css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim()}\n`;
    const size = { 'js-gzip-bytes': gz(outJs), 'css-gzip-bytes': gz(outCss) };
    for (const [k, v] of Object.entries(size)) if (budget[k]?.max != null && v > budget[k].max) refused.push(`${k} is ${v}, over the budget of ${budget[k].max}`);
    // For Milo: one folder a consumer site can serve from /blocks/acom-<slug>/. Milo loads <name>.js and
    // <name>.css by the block's first class, so the block is authored as "acom-<slug>" and never collides
    // with Milo's own <slug>. One stylesheet (atoms, tokens, block) so the page makes one request for it.
    const name = `acom-${slug}`;
    const read = (...x) => readFileSync(join(PKG, ...x), 'utf8');
    const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\n{3,}/g, '\n\n').trim();
    // The atoms' CSS is trimmed to the classes the contract says this block sets (code.atoms), and
    // every custom property nothing reads is dropped. The JavaScript is one file: each atom in its
    // own scope, then the block. Two requests, as for a block of Milo's own.
    const uses = contract.code?.atoms ?? {};
    const source = js + css;
    const never = (t) => t === '[hidden]';
    const sheet = (text, classes) => ({ css: text, keep: (t) => never(t) || classes.has(t) });
    // A part is a class (label → .label); a prop is a data attribute, listed as the selector it is ([data-size="l"]).
    const token = (c) => (c.startsWith('[') ? c : `.${c}`);
    const atomClasses = (a) => new Set([`.s2a-${a}`, ...(uses[a] ?? []).map(token), ...(uses.overrides ?? []).map(token)]);
    for (const a of atoms) if (!uses[a]) refused.push(`code.atoms does not say which ${a} classes the block sets`);
    const sheets = [
      ...atoms.flatMap((a) => [sheet(read('generated/atoms', a, `${a}.tokens.css`), atomClasses(a)), sheet(read('generated/atoms', a, `${a}.css`), atomClasses(a))]),
      { css: read('milo/tokens.css'), keep: (t) => never(t) || (t.startsWith('.') && new RegExp(`\\b${t.slice(1)}\\b`).test(source)) },
      ...atoms.map((a) => sheet(read('generated/atoms', a, `${a}.overrides.css`), atomClasses(a))),
      { css: tokensCss, keep: () => true },
      { css: outCss, keep: () => true },
    ];
    const jsRoots = [...source.matchAll(/'(--[a-z0-9-]+)'/g)].map((m) => m[1]);
    const trimmed = trim(sheets, { roots: jsRoots });
    const fullCss = sheets.map((x) => strip(x.css)).join('\n\n');
    // Two files, on three tiers (decision 2026-12-03, Mariah on board with one shared system):
    //   the shared sheet: Spectrum's primitives and semantics, our semantic layer, the shared atoms
    //     and their component tokens. Written once for every block (sharedSheet below).
    //   the block's file: its own rules and its own component tokens (theme.json part = this block
    //     or one of its molecules), nothing else.
    // The shared sheet has to be linked in the page head: requested by the block's script, the block
    // paints unstyled first (layout shift 0.497, scorecard/FINDINGS 2026-12-03).
    const sharedPart = trim(sheets.filter((x) => x.css !== outCss), { roots: [...new Set([...jsRoots, ...[...outCss.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1])])] });
    const blockOnly = trim([{ css: outCss, keep: () => true }], { roots: jsRoots });
    const themeTokens = json(join(PKG, 'tokens/theme.json')).newTokens ?? [];
    const ownTokens = themeTokens.filter((t) => t.tier === 'component' && t.part && !atoms.includes(t.part) && new RegExp(`--acom-${t.name}(?![\\w-])`).test(sharedPart.css + outCss + js));
    const moved = [];
    let sharedCss = sharedPart.css;
    for (const t of ownTokens) {
      const re = new RegExp(`\\s*--acom-${t.name}\\s*:\\s*([^;]+);`);
      const m = re.exec(sharedCss);
      if (m) { moved.push(`  --acom-${t.name}: ${m[1].trim()};`); sharedCss = sharedCss.replace(re, ''); }
    }
    const blockCss = `${moved.length ? `:root {\n${moved.join('\n')}\n}\n` : ''}${blockOnly.css}`;
    for (const r of repeats({ shared: sharedCss, block: blockCss })) refused.push(`${r.name} is defined in both the shared sheet and the block`);
    const scoped = atoms.map((a) => {
      const src = read('generated/atoms', a, `${a}.js`);
      const fn = /^export default function (\w+)/m.exec(src)?.[1];
      const body = src.replace(/^export default function/m, 'function').replace(/^export const/gm, 'const');
      if (!fn || /^(import|export) /m.test(body)) refused.push(`atom ${a} has imports or exports the bundle does not understand`);
      const as = new RegExp(`^import (\\w+) from '\\.\\./\\.\\./\\.\\./generated/atoms/${a}/${a}\\.js';$`, 'm').exec(js)?.[1];
      return `const ${as} = (() => {\n${stripJsComments(body).trim()}\nreturn ${fn};\n})();`;
    });
    const blockBody = stripJsComments(js).replace(/^import .*\n/gm, '').replace(/^export default function/m, 'function').replace(/^export (const|function)/gm, '$1');
    if (/^(import|export) /m.test(blockBody)) refused.push('the block has imports or exports the bundle does not understand');
    // Korea's free-trial rule (C2-65), where Milo's own block applies it (the contract says which).
    const krRule = (contract.milo?.['button-rules'] ?? []).includes('kr-free-trial');
    const milo = {
      [`${name}.js`]: `/* Built by acom/scripts/build-blocks.mjs. Do not edit. ${name}: ${slug} on Spectrum 2 atoms, for Milo. */\n${scoped.join('\n\n')}\n\n${blockBody.trim()}\n\n${SHARED_GUARD}\n\nexport default async function decorate(el) {\n${krRule ? "  if (location.pathname.startsWith('/kr/')) await import('../../styles/acom-milo-rules.js').then((m) => m.default(el), () => {});\n" : ''}  await acomShared();\n  el.classList.add('${slug}');\n  return init(el);\n}\n`,
      [`${name}.css`]: `/* Built by acom/scripts/build-blocks.mjs. Do not edit. ${name}'s own styles and component tokens; Spectrum 2, the shared parts and the semantic layer are in /styles/acom-shared.css. */\n${blockCss}\n`,
    };
    // What a Milo page loads is what is weighed: the bundle, atoms included, against Milo's file.
    // JS refuses. CSS warns for now (2026-12-05): the hero's shipped CSS is over Milo's file, an
    // open call for the owner (router-marquee WORKLOG); refuse it too once that is settled.
    const warnings = [];
    for (const k of ['js', 'css']) { const n = gz(milo[`${name}.${k}`]); const max = budget[`${k}-gzip-bytes`]?.max; if (max != null && n > max) (k === 'js' ? refused : warnings).push(`the ${k.toUpperCase()} a Milo page loads (${name}.${k}, atoms included) is ${n} B gzip, over the budget of ${max}`); }
    const miloSize = { 'js-gzip-bytes': gz(milo[`${name}.js`]), 'css-gzip-bytes': gz(milo[`${name}.css`]), 'css-gzip-bytes-one-file': gz(trimmed.css), 'css-gzip-bytes-untrimmed': gz(fullCss), requests: 2, trimmed: trimmed.dropped };
    results.push({
      slug, page: contract.milo?.page ?? 'home', carriesShared: !!contract.milo?.['carries-shared-sheet'], refused, warnings, milo, miloFull: fullCss, miloOneFile: trimmed.css, sharedCss, miloName: name, files: { [`${slug}.js`]: outJs, [`${slug}.css`]: outCss, [`${slug}.tokens.css`]: tokensCss },
      report: { slug, atoms, milo: { name, ...miloSize }, size, budget: Object.fromEntries(Object.keys(size).map((k) => [k, budget[k]?.max ?? null])), withAtoms: { 'js-gzip-bytes': size['js-gzip-bytes'] + atomJs, 'css-gzip-bytes': size['css-gzip-bytes'] + atomCss + gz(tokensCss) }, unmeasured: Object.entries(budget).filter(([, b]) => b.max == null).map(([k]) => k), 'own-pieces-without-proof': unproven(contract.pieces), refused },
    });
  }
  return results;
}

/** Top-level rules of a stylesheet, in order. */
const topRules = (css) => {
  const out = [];
  let depth = 0, start = 0;
  const text = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{') depth++;
    else if (text[i] === '}' && --depth === 0) { out.push(text.slice(start, i + 1).trim()); start = i + 1; }
  }
  return out;
};

/**
 * What belongs in the shared sheet (owner, 2026-12-10, after the merch card added 415 B to every
 * page). Blocks are grouped by the page they live on (the contract's milo.page, default "home").
 * A rule or :root custom property stays shared when the page that carries the sheet (the hero's)
 * uses it, or blocks on two or more pages do; one other page's alone moves into its blocks' own
 * files. So the homepage loads what it did, and a plans page's card adds nothing to it.
 * parts: [{ slug, page, css }] (slug null for the page pieces, always shared); home: the carrier's page.
 */
export function splitShared(parts, home = 'home') {
  const read = (css) => {
    const rules = [], props = [];
    for (const r of topRules(css)) {
      if (/^:root\s*\{/.test(r)) for (const m of r.slice(r.indexOf('{') + 1, -1).matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);?/g)) props.push([m[1], m[2].trim()]);
      else rules.push(r);
    }
    return { rules, props };
  };
  const seen = parts.map((p) => ({ ...p, ...read(p.css) }));
  const users = new Map();
  const count = (key, page) => { if (!users.has(key)) users.set(key, new Set()); users.get(key).add(page); };
  for (const p of seen) { const page = p.slug == null ? home : (p.page ?? home); p.rules.forEach((r) => count(`r:${r}`, page)); p.props.forEach(([n]) => count(`p:${n}`, page)); }
  const sharedKey = (key, slug) => slug == null || users.get(key).has(home) || users.get(key).size > 1;
  return {
    parts: seen.map((p) => {
      const keepR = p.rules.filter((r) => sharedKey(`r:${r}`, p.slug)), ownR = p.rules.filter((r) => !sharedKey(`r:${r}`, p.slug));
      const keepP = p.props.filter(([n]) => sharedKey(`p:${n}`, p.slug)), ownP = p.props.filter(([n]) => !sharedKey(`p:${n}`, p.slug));
      const root = (ps) => (ps.length ? `:root {\n${ps.map(([n, v]) => `  ${n}: ${v};`).join('\n')}\n}\n` : '');
      return { slug: p.slug, shared: `${root(keepP)}${keepR.join('\n')}`, own: `${root(ownP)}${ownR.join('\n')}`.trim() };
    }),
  };
}

/**
 * The one shared sheet: every block's shared part, each rule once. Top-level :root blocks merge into
 * one (a custom property defined twice with different values is refused: that is a repeat).
 */
export function sharedSheet(parts) {
  const refused = [], rules = [], seen = new Set(), root = new Map(), groups = new Map();
  for (const css of parts) {
    // Within one block's part, a later :root value overrides an earlier one (our theme over Spectrum's
    // value), as the cascade would: only the winning value is kept.
    const mine = new Map();
    for (const r of topRules(css)) {
      if (/^:root\s*\{/.test(r)) {
        for (const m of r.slice(r.indexOf('{') + 1, -1).matchAll(/(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);?/g)) mine.set(m[1], m[2].trim());
      } else if (/^@(supports|media)\b/.test(r)) {
        // A conditional group stays where it is (order decides which rule wins), without the rules
        // an earlier group on the same condition already holds. Two blocks' parts can hold the same
        // @supports with different rules in it (the motion keyframes, and a recipe only one block
        // uses); kept whole, the keyframes went in twice (C2-55).
        const prelude = r.slice(0, r.indexOf('{')).trim().replace(/\s+/g, ' ');
        const had = groups.get(prelude) ?? new Set();
        groups.set(prelude, had);
        const inner = topRules(r.slice(r.indexOf('{') + 1, -1)).filter((x) => !had.has(x));
        inner.forEach((x) => had.add(x));
        if (inner.length) rules.push({ prelude, inner });
      } else if (!seen.has(r)) { seen.add(r); rules.push(r); }
    }
    for (const [name, value] of mine) {
      if (root.has(name) && root.get(name) !== value) refused.push(`${name} is ${root.get(name)} in one block's shared part and ${value} in another`);
      root.set(name, value);
    }
  }
  const css = `/* Built by acom/scripts/build-blocks.mjs. Do not edit. adobe.com's shared Spectrum 2 layer: primitives, semantics and the shared parts every acom block uses, once. The first block on the page carries it in its own CSS; any other block loads this file once if it isn't there. */\n:root {\n${[...root].map(([n, v]) => `  ${n}: ${v};`).join('\n')}\n}\n${rules.map((r) => (typeof r === 'string' ? r : `${r.prelude} {\n${r.inner.map((x) => `  ${x}`).join('\n\n')}\n}`)).join('\n')}\n`;
  return { css, refused };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let bad = 0;
  guard(['milo/blocks', 'milo/styles'], { script: 'build-blocks' });
  const results = build();
  // A refused block stops the whole build before anything is written (C2-66): built without it, the
  // shared sheet loses the tokens only it brings and the other blocks' files change with it, so the
  // pages break while the refusal is being fixed. What was built last stays as it was.
  const refusedAll = results.filter((r) => r.refused.length);
  if (refusedAll.length) {
    for (const r of refusedAll) r.refused.forEach((m) => console.log(`  REFUSED ${r.slug}: ${m}`));
    console.log(`Nothing written: ${refusedAll.length} block(s) refused.`);
    process.exit(1);
  }
  for (const r of results) {
    (r.warnings ?? []).forEach((m) => console.log(`  WARN ${r.slug}: ${m}`));
    const dir = join(PKG, 'generated/blocks', r.slug);
    mkdirSync(dir, { recursive: true });
    for (const [name, text] of Object.entries(r.files)) writeFileSync(join(dir, name), text);
    rmSync(join(PKG, 'milo/blocks', r.miloName), { recursive: true, force: true });
    for (const [file, text] of Object.entries(r.milo)) {
      const to = join(PKG, 'milo/blocks', r.miloName, file);
      mkdirSync(join(to, '..'), { recursive: true });
      writeFileSync(to, text);
    }
    writeFileSync(join(dir, `${r.slug}.report.json`), `${JSON.stringify(r.report, null, 2)}\n`);
    const { size, budget, withAtoms } = r.report;
    console.log(`BUILT  ${r.slug}  js ${size['js-gzip-bytes']} / ${budget['js-gzip-bytes']} B gzip   css ${size['css-gzip-bytes']} / ${budget['css-gzip-bytes']} B gzip   with atoms: js ${withAtoms['js-gzip-bytes']}, css ${withAtoms['css-gzip-bytes']}`);
    console.log(`  for Milo (${r.miloName}, atoms included): js ${r.report.milo['js-gzip-bytes']} / ${budget['js-gzip-bytes']} B gzip   css ${r.report.milo['css-gzip-bytes']} / ${budget['css-gzip-bytes']} B gzip (${r.report.milo['css-gzip-bytes-untrimmed']} before trimming)`);
    if (r.report.unmeasured.length) console.log(`  not measured yet: ${r.report.unmeasured.join(', ')}`);
  }
  const built = results.filter((r) => !r.refused.length);
  // Page pieces (src/page/*.css): ours, shared by every section, owned by no block, such as the
  // white panel the sections below the hero sit in. Each goes in the shared sheet once, with the
  // tokens it reads.
  const pageDir = join(PKG, 'src/page');
  const pageCss = existsSync(pageDir) ? readdirSync(pageDir).filter((f) => f.endsWith('.css')).sort().map((f) => readFileSync(join(pageDir, f), 'utf8')).join('\n') : '';
  const pagePart = pageCss ? trim([{ css: readFileSync(join(PKG, 'milo/tokens.css'), 'utf8'), keep: () => false }, { css: pageCss, keep: () => true }], { roots: [...pageCss.matchAll(/var\(\s*(--[a-z0-9-]+)/g)].map((m) => m[1]) }).css : '';
  // What only another page's blocks use moves into its one block's file, before the
  // block's own rules (so the block still overrides it, as it did across the two files).
  const carrierPage = built.find((b) => b.carriesShared)?.page ?? 'home';
  const split = splitShared([...(pagePart ? [{ slug: null, css: pagePart }] : []), ...[...built].sort((a, b) => (a.page === carrierPage ? 0 : 1) - (b.page === carrierPage ? 0 : 1)).map((r) => ({ slug: r.slug, page: r.page, css: r.sharedCss }))], carrierPage);
  // The carrier page's blocks are read first, so the sheet keeps their rules in the order it always had:
  // a rule read earlier from another page's block could otherwise move ahead of one it must follow.
  for (const part of split.parts) {
    const r = built.find((b) => b.slug === part.slug);
    if (!r || !part.own) continue;
    const file = join(PKG, 'milo/blocks', r.miloName, `${r.miloName}.css`);
    const text = readFileSync(file, 'utf8').replace(/^(\/\*[\s\S]*?\*\/\n)/, `$1/* Shared parts only ${r.slug} uses (not in acom-shared.css): */\n${part.own}\n/* ${r.slug}'s own: */\n`);
    writeFileSync(file, text);
    r.milo[`${r.miloName}.css`] = text;
    console.log(`  ${r.miloName}.css takes ${gz(part.own)} B gzip of shared parts only it uses: ${gz(text)} B gzip in all`);
  }
  const shared = sharedSheet(split.parts.map((p) => p.shared));
  for (const m of shared.refused) { bad++; console.log(`  REFUSED shared sheet: ${m}`); }
  // Tokens (:root definitions) may live in one file only. A component's own variable set per state
  // on its element (--s2a-button-bc on each button look) is not a token: once the looks only one
  // block uses moved into its file (splitShared), it is set in both files, by design.
  const rootOnly = (css) => topRules(css).filter((r) => /^:root\s*\{/.test(r)).join('\n');
  for (const r of built) for (const x of repeats({ shared: rootOnly(shared.css), block: rootOnly(r.milo[`${r.miloName}.css`]) })) { bad++; console.log(`  REFUSED ${r.slug}: ${x.name} is defined in both the shared sheet and the block`); }
  mkdirSync(join(PKG, 'milo/styles'), { recursive: true });
  const marked = shared.css.replace(/^(\/\*[\s\S]*?\*\/\n)/, '$1:root { --acom-shared: 1; }\n');
  writeFileSync(join(PKG, 'milo/styles/acom-shared.css'), marked);
  writeFileSync(join(PKG, 'milo/styles/acom-milo-rules.js'), MILO_RULES_MODULE);
  writeFileSync(join(PKG, 'milo/styles/acom-milo-analytics.js'), MILO_ANALYTICS_MODULE);
  // The block that is always first on a page carries the shared sheet at the top of its own CSS file:
  // Milo waits for that file before showing the page anyway, so the sheet adds no wait of its own
  // (a link in the head did: desktop +57 ms, live, 60 loads).
  for (const r of built.filter((b) => b.carriesShared)) {
    const file = join(PKG, 'milo/blocks', r.miloName, `${r.miloName}.css`);
    const own = readFileSync(file, 'utf8');
    writeFileSync(file, `/* Built by acom/scripts/build-blocks.mjs. Do not edit. ${r.miloName} carries adobe.com's shared Spectrum 2 sheet first (the first block on the page brings it; the others check for it), then its own styles. */\n${marked.replace(/^\/\*[\s\S]*?\*\/\n/, '')}\n${own}`);
    console.log(`  ${r.miloName}.css carries the shared sheet: ${gz(readFileSync(file, 'utf8'))} B gzip in all`);
  }
  const sharedGz = gz(shared.css);
  writeFileSync(join(PKG, 'generated/blocks/shared.report.json'), `${JSON.stringify({ 'css-gzip-bytes': sharedGz, blocks: built.map((r) => r.slug) }, null, 2)}\n`);
  console.log(`SHARED milo/styles/acom-shared.css  ${sharedGz} B gzip, for ${built.length} block(s)`);
  record(['milo/blocks', 'milo/styles']);
  process.exit(bad ? 1 : 0);
}
