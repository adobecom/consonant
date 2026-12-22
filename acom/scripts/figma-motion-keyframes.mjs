#!/usr/bin/env node
// Writes the router marquee's Figma keyframes from the tokens.
//
// Figma's keyframes cannot bind to variables, so they hold numbers. This script works those
// numbers out from the contract's tracks (which name tokens, resolved from out/tokens.css by
// check-motion.mjs) and prints a figma_execute script that sets them. Run that script through
// the figma-console MCP with the s2a-toolkit plugin open:
//
//   node scripts/figma-motion-keyframes.mjs [--dry-run] > keyframes.js   then figma_execute its contents
//   (--dry-run reports what would change and writes nothing)
//
// The printed script only writes a track whose keyframes differ from what is there, so running
// it on an up-to-date file changes nothing, and it reports every track it changed. Then re-read
// the evidence (fixtures/figma-motion.json), re-export the video and run check-motion.mjs.
//
// Two frames get keyframes:
//   stage     the one-slide study the check reads (motion.checks.figma.stage)
//   timeline  all slides in one loop (motion.checks.figma.timeline): slides take turns, each
//             with its copy stagger, its active card shown and its timer filling.
// The timer in the one-slide study is acom/MarqueeTimer's own motion, so that component is
// written too; if it changes, bump its s2a:meta version.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolveTracks, readTokens } from './check-motion.mjs';

const PKG = new URL('../', import.meta.url);
const COPY = ['copy-eyebrow', 'copy-title', 'copy-body', 'copy-ctas'];

/** The numbers Figma needs, in seconds and px, from the resolved contract tracks. */
export function params(tracks) {
  const by = (id) => {
    const t = tracks.find((x) => x.id === id);
    if (!t) throw new Error(`figma keyframes: the contract has no ${id} track`);
    return t;
  };
  const out = by('slide-out'), timer = by('timer'), copy = COPY.map(by);
  if (new Set(copy.map((c) => `${c.duration} ${c.easing}`)).size !== 1) throw new Error('figma keyframes: the copy tracks must share one duration and curve');
  return {
    dwell: out.start / 1000,
    slide: out.duration / 1000,
    slideCurve: out.easing,
    copyIn: copy[0].duration / 1000,
    copyCurve: copy[0].easing,
    copyFrom: Object.fromEntries(copy.map((c) => [c.id, c.from])),
    timer: timer.duration / 1000,
    timerCurve: timer.easing,
  };
}

/**
 * Every keyframe for both frames, as plain data. Pure, and has no imports, because its source is
 * also sent into Figma. W is the stage width, card the active card's width.
 * Each keyframe is [seconds, value, curve]; the curve is the one used to arrive at that keyframe.
 */
export function buildKeyframes(p, { slides, W, card, componentWidth }) {
  const L = 'linear', E = 1 / 1000; // a step: two keyframes one millisecond apart
  const copy = (id, at) => (at === 0 ? [[0, p.copyFrom[id], L], [p.copyIn, 0, p.copyCurve]] : [[0, p.copyFrom[id], L], [at, p.copyFrom[id], L], [at + p.copyIn, 0, p.copyCurve]]);
  const stage = {
    duration: p.dwell + p.slide,
    tracks: [
      ...Object.keys(p.copyFrom).map((id) => ({ role: id, field: 'TRANSLATION_X', keyframes: copy(id, 0) })),
      { role: 'slide-out', field: 'TRANSLATION_X', keyframes: [[p.dwell, 0, L], [p.dwell + p.slide, -W, p.slideCurve]] },
    ],
    component: { role: 'timer', field: 'WIDTH', duration: p.timer, keyframes: [[0, 1, L], [p.timer, componentWidth, p.timerCurve]] },
  };
  const end = slides * p.dwell;
  const tracks = [];
  for (let i = 0; i < slides; i++) {
    const at = i * p.dwell, leave = at + p.dwell;
    const slide = i === 0
      ? [[0, 0, L], [p.dwell, 0, L], [p.dwell + p.slide, -W, p.slideCurve], [end - E, -W, L], [end, W, L], [end + p.slide, 0, p.slideCurve]]
      : [[0, W, L], [at, W, L], [at + p.slide, 0, p.slideCurve], [leave, 0, L], [leave + p.slide, -W, p.slideCurve]];
    tracks.push({ slide: i + 1, role: 'slide', field: 'TRANSLATION_X', keyframes: slide });
    for (const id of Object.keys(p.copyFrom)) tracks.push({ slide: i + 1, role: id, field: 'TRANSLATION_X', keyframes: copy(id, at) });
    const shown = i === 0 ? [[0, 1, L], [leave, 1, L], [leave + E, 0, L]] : [[0, 0, L], [at, 0, L], [at + E, 1, L], [leave, 1, L], [leave + E, 0, L]];
    tracks.push({ slide: i + 1, role: 'active-card', field: 'OPACITY', keyframes: i === 0 ? [...shown, [end, 0, L], [end + E, 1, L]] : shown });
    tracks.push({ slide: i + 1, role: 'timer', field: 'OPACITY', keyframes: shown });
    tracks.push({ slide: i + 1, role: 'timer', field: 'WIDTH', keyframes: [[0, 1, L], ...(i ? [[at, 1, L]] : []), [at + p.timer, card, p.timerCurve], [at + p.timer + E, 1, L]] });
  }
  return { stage, timeline: { duration: end + p.slide, tracks } };
}

// Runs inside Figma. Finds the layers, turns plain keyframes into Figma's shape, writes only what
// differs, and says what it changed.
async function applyInFigma({ p, layers, stageId, timeline, componentId, dryRun }, buildKeyframes) {
  const curve = (c) => {
    if (c === 'linear') return { type: 'LINEAR' };
    const m = /cubic-bezier\(([^)]+)\)/.exec(c);
    if (!m) throw new Error(`unknown curve ${c}`);
    const [x1, y1, x2, y2] = m[1].split(',').map(Number);
    return x1 === 0 && y1 === 0 && x2 === 1 && y2 === 1 ? { type: 'LINEAR' } : { type: 'CUSTOM_CUBIC_BEZIER', easingFunctionCubicBezier: { x1, y1, x2, y2 } };
  };
  const same = (a, b) => Math.abs(a - b) < 1e-3;
  const sameCurve = (a, b) => a.type === b.type && (a.type !== 'CUSTOM_CUBIC_BEZIER' || ['x1', 'y1', 'x2', 'y2'].every((k) => same(a.easingFunctionCubicBezier[k], b.easingFunctionCubicBezier[k])));
  const changed = [], kept = [];
  const write = (node, label, field, kfs) => {
    const want = kfs.map(([t, v, c]) => ({ timelinePosition: t, value: { type: 'FLOAT', value: v }, easing: curve(c) }));
    const have = node.manualKeyframeTracks?.[field];
    const ok = have && have.keyframes.length === want.length && have.keyframes.every((k, i) => same(k.timelinePosition, want[i].timelinePosition) && same(k.value.value, want[i].value.value) && (i === 0 || sameCurve(k.easing, want[i].easing)));
    // The first keyframe's curve leads into nothing, so it is not compared.
    if (ok) { kept.push(label); return; }
    changed.push(label);
    if (dryRun) return;
    node.applyManualKeyframeTrack({ type: 'PROPERTY', name: field }, have ? { id: have.id, baseValue: have.baseValue, keyframes: want } : { keyframes: want });
  };
  const length = (node, seconds, label) => {
    const t = node.timelines[0];
    if (!same(t.duration, seconds)) { if (!dryRun) node.setTimelineDuration(t.id, seconds); changed.push(`${label} timeline ${t.duration}s → ${seconds}s`); }
  };

  // The one-slide study and the timer component.
  const stage = await figma.getNodeByIdAsync(stageId);
  const component = await figma.getNodeByIdAsync(componentId);
  const fill = component.findOne((n) => n.name === '.fill');
  const plan = buildKeyframes(p, { slides: timeline.slides, W: stage.width, card: 0, componentWidth: component.width });
  const names = {};
  for (const t of plan.stage.tracks) {
    const node = await figma.getNodeByIdAsync(layers[t.role]);
    names[t.role] = node.name;
    write(node, `stage ${t.role}`, t.field, t.keyframes);
  }
  length(stage, plan.stage.duration, 'stage');
  write(fill, `${component.name} .fill`, plan.stage.component.field, plan.stage.component.keyframes);
  length(fill, plan.stage.component.duration, component.name);

  // The six-slide loop. Copy layers are found in each slide by the names the study uses.
  const loop = await figma.getNodeByIdAsync(timeline.stage);
  const card = loop.findOne((n) => n.name === '.router-card (active, slide 1)');
  const full = buildKeyframes(p, { slides: timeline.slides, W: loop.width, card: card.width, componentWidth: component.width });
  const missing = [];
  for (const t of full.timeline.tracks) {
    const slide = loop.findOne((n) => n.name === `Slide ${t.slide}`);
    let node = null;
    if (t.role === 'slide') node = slide;
    else if (t.role === 'active-card') node = loop.findOne((n) => n.name === `.router-card (active, slide ${t.slide})`);
    else if (t.role === 'timer') node = loop.findOne((n) => n.name === `[motion] timer, slide ${t.slide}`);
    else node = slide?.findOne((n) => n.name === names[t.role]);
    if (!node) { missing.push(`slide ${t.slide} ${t.role}`); continue; }
    write(node, `slide ${t.slide} ${t.role} ${t.field}`, t.field, t.keyframes);
  }
  length(loop, full.timeline.duration, 'loop');
  return { dryRun: !!dryRun, changed, kept: kept.length, missing };
}

export function figmaScript(checks, tracks, { dryRun = false } = {}) {
  const p = params(tracks);
  const input = { p, layers: checks.figma.layers, stageId: checks.figma.stage, timeline: checks.figma.timeline, componentId: checks.figma.timerComponent, dryRun };
  return `// Generated by acom/scripts/figma-motion-keyframes.mjs from the tokens. Do not edit; rerun it.
const buildKeyframes = ${buildKeyframes.toString()};
const applyInFigma = ${applyInFigma.toString()};
return await applyInFigma(${JSON.stringify(input)}, buildKeyframes);
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { checks } = JSON.parse(readFileSync(new URL('contracts/acom/router-marquee/router-marquee.defs.json', PKG), 'utf8')).motion;
  const tokens = readTokens(readFileSync(new URL('milo/tokens.css', PKG), 'utf8'));
  process.stdout.write(figmaScript(checks, resolveTracks(checks.tracks, tokens), { dryRun: process.argv.includes('--dry-run') }));
}
