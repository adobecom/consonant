// engine.ts — the real pipeline, run in the browser.
//
// This is `buildOne` from packages/spec-dictionary/build.mjs with the file
// reads replaced by the bundled repo data, and `validate-defs.mjs` with its
// file reads replaced the same way. Nothing here decides anything; every
// judgment is made by the modules imported from spec-dictionary — the same
// ones `npm run specs:build` and `/contract-ship` call. If the Book and the
// CLI ever disagree, that is a bug in this file, not a difference of opinion.
//
// The one thing the Book does that the CLI does not: it runs on an UNSAVED
// defs object, so a person can change a decision and watch every derived
// artifact — contract, CSS, Lit, Milo, Figma plan — move, before writing
// anything to disk.

// @ts-ignore — engine modules are plain ESM .mjs with no types
import { canonicalJson, hashOf } from "../../../packages/spec-dictionary/lib/canonical.mjs";
// @ts-ignore
import { tokensFromFiles } from "../../../packages/spec-dictionary/lib/tokens.mjs";
import { isStructural, rawValueAdvice } from "../../../packages/spec-dictionary/lib/structural.mjs";
// @ts-ignore
import { buildIR } from "../../../packages/spec-dictionary/lib/ir.mjs";
// @ts-ignore
import { specJson } from "../../../packages/spec-dictionary/lib/formats/spec-json.mjs";
// @ts-ignore
import { contractJson } from "../../../packages/spec-dictionary/lib/formats/contract-json.mjs";
// @ts-ignore
import catalogAdapter from "../../../packages/spec-dictionary/adapters/catalog.mjs";
// @ts-ignore
import { markdown } from "../../../packages/spec-dictionary/lib/formats/markdown.mjs";
// @ts-ignore
import { storiesManifest } from "../../../packages/spec-dictionary/lib/formats/stories.mjs";
// @ts-ignore
import { figmaPlan } from "../../../packages/spec-dictionary/lib/formats/figma-plan.mjs";
// @ts-ignore
import { renderers } from "../../../packages/spec-dictionary/lib/renderers/index.mjs";
import Ajv from "ajv";
import data from "virtual:s2a-data";

export const GENERATOR = { name: "s2a-spec-transform", version: "1" };

export type Component = (typeof data)["components"][number];
export const components: Component[] = data.components;
export const contracted = components.filter((c) => c.contracted);
/** Contracted components grouped by design system, S2A first. */
export const systems: { id: string; label: string; items: Component[] }[] = (() => {
  const by = new Map<string, { id: string; label: string; items: Component[] }>();
  // Every system is listed even with nothing in it, so a new extraction can
  // still choose its target when the whole library is shelved.
  for (const c of components) {
    const id = (c as { system?: string }).system ?? "s2a";
    const label = (c as { systemLabel?: string }).systemLabel ?? "S2A";
    if (!by.has(id)) by.set(id, { id, label, items: [] });
    if (c.contracted) by.get(id)!.items.push(c);
  }
  return [...by.values()].sort((a, b) => (a.id === "s2a" ? -1 : b.id === "s2a" ? 1 : a.id.localeCompare(b.id)));
})();
export const capturedAt: string = data.capturedAt;

const tokens = tokensFromFiles(data.tokenFiles);
// A token namespace belongs to a design system, so the resolver does too.
// S2A keeps the default; a second system resolves against its own token build.
const bySystem = (data as { tokenFilesBySystem?: Record<string, Record<string, Record<string, string>>> }).tokenFilesBySystem ?? {};
const resolvers: Record<string, ReturnType<typeof tokensFromFiles>> = {};
for (const [id, files] of Object.entries(bySystem)) resolvers[id] = tokensFromFiles(files, { extraChain: ["tokens.component.css", "tokens.layer.css"] });
export const systemOf = (slug: string): string => components.find((c) => c.slug === slug)?.system ?? "s2a";
/** Storybook's title for a system's stories, lowercased: the first half of every story id. */
const storybookTitles: Record<string, string> = data.storybookTitleBySystem ?? {};
export const storyPrefixOf = (slug: string): string => String(storybookTitles[systemOf(slug)] ?? "Generated").toLowerCase();
const tokensFor = (slug: string) => resolvers[systemOf(slug)] ?? tokens;
/**
 * The namespace a component's token references are written in.
 *
 * Not the same as the system id: `s2.button` is a Spectrum 2 contract, but
 * its tokens are `{swc.*}` because the implementation is @adobe/spectrum-wc and
 * that is what its custom properties are called. Deriving one from the other
 * made every Spectrum reference look foreign and fail the shipped-token check.
 */
const tokenNsBySystem: Record<string, string> =
  (data as { tokenNsBySystem?: Record<string, string> }).tokenNsBySystem ?? {};
const nsOf = (slug: string) => tokenNsBySystem[systemOf(slug)] ?? systemOf(slug);
/** The namespace a contract id is written in: `s2.button` for Spectrum 2, whose tools call the system `spectrum`. */
const contractNsBySystem: Record<string, string> =
  (data as { contractNsBySystem?: Record<string, string> }).contractNsBySystem ?? {};
const contractNsOf = (slug: string) => contractNsBySystem[systemOf(slug)] ?? systemOf(slug);
const shippedNames: Set<string> = tokens.names;

// Same rule as build.mjs's slugIndex(): a component's display name or its
// slug, lowercased and stripped, resolves to its slug.
const alnum = (s: string) => String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
const slugMap = new Map<string, string>();
for (const c of components) { slugMap.set(alnum(c.name), c.slug); slugMap.set(alnum(c.slug), c.slug); }
const slugOf = (name: string) => slugMap.get(alnum(name)) ?? name;

// ── schema ────────────────────────────────────────────────────────────────────
// Same ajv configuration as @adobecom/s2a-validators: allErrors so one run
// names every problem; strict:false because the schema carries annotations.
const ajv = new Ajv({ allErrors: true, strict: false });
const validateDefsSchema = ajv.compile(data.schemas.defs);

export interface Refusal {
  /** Where, as a JSON pointer into the defs — what you go and fix. */
  path: string;
  message: string;
  /** schema: the file is malformed. curation: it is well-formed and wrong. */
  layer: "schema" | "curation";
  severity: "fail" | "warn";
}

function schemaRefusals(defs: unknown): Refusal[] {
  if (validateDefsSchema(defs)) return [];
  return (validateDefsSchema.errors ?? []).map((e) => {
    const params = (e.params ?? {}) as Record<string, unknown>;
    const prop = params.missingProperty ?? params.additionalProperty;
    const where = e.instancePath || "/";
    const what = prop ? `${where === "/" ? "" : where}/${prop}` : where;
    return { path: what, message: `${what} ${e.message}`, layer: "schema", severity: "fail" };
  });
}

// ── curation (validate-defs.mjs, minus the disk) ─────────────────────────────
function curationRefusals(defs: any, c: Component): Refusal[] {
  // The component carries its own system, so the namespace and the shipped-token
  // set come from it rather than from a constant.
  const ns = ((c as { system?: string }).system ?? "s2a") === "s2a" ? "s2a" : (c as { system?: string }).system!;
  const names: Set<string> = (resolvers[(c as { system?: string }).system ?? "s2a"] ?? tokens).names;
  const out: Refusal[] = [];
  const fail = (path: string, message: string) => out.push({ path, message, layer: "curation", severity: "fail" });
  const warn = (path: string, message: string) => out.push({ path, message, layer: "curation", severity: "warn" });

  const code = c.code;
  const pending = Boolean(defs.anchors?.code?.pending);
  if (!code && !pending) fail("/anchors/code", `no code evidence: run npm run evidence:code -- --slug=${c.slug}`);

  const walk = (part: any, path: string, fn: (p: any, path: string) => void) => {
    fn(part, path);
    for (const [n, child] of Object.entries(part?.parts ?? {})) walk(child, `${path}/${n}`, fn);
  };

  // composition[] against what the design actually contains — direct only.
  if (defs.composition?.length) {
    const placed = (c.figma?.instances ?? [])
      .filter((i: any) => i.set?.name ?? i.mainComponent?.name)
      .map((i: any) => ({ name: i.set?.name ?? i.mainComponent?.name, path: i.node ?? "" }));
    const observed = new Set<string>(placed
      .filter((x: any) => !placed.some((o: any) => o.path !== x.path && x.path.startsWith(`${o.path}/`)))
      .map((x: any) => x.name));
    const seen = new Set<string>();
    defs.composition.forEach((entry: any, i: number) => {
      const p = `/composition/${i}`;
      if (seen.has(entry.name)) fail(p, `composition: "${entry.name}" listed twice`);
      seen.add(entry.name);
      if (entry.treatment === "internal" && !entry.why?.trim())
        fail(`${p}/why`, `composition "${entry.name}": internal without a why — "internal" is a claim that this is not a component, and it has to be argued`);
      if (entry.treatment === "contract") {
        // A composition names a component in its OWN system first. The contract
        // says `icon`, not `spectrum:icon` — the system is context, not part of
        // the name — so qualify the lookup here rather than leaking the Book's
        // key format into published data. Falls back to a global match so an
        // S2A component can still compose across systems once that is a thing.
        const sys = (c as { system?: string }).system ?? "s2a";
        const qualify = (s: string) => (sys === "s2a" ? s : `${sys}:${s}`);
        const byName = components.find((k) => alnum(k.slug) === alnum(qualify(entry.name)) || alnum(k.slug) === alnum(entry.name));
        const target = entry.slug ?? byName?.slug;
        const known = target && (components.find((k) => k.slug === qualify(target)) ?? components.find((k) => k.slug === target));
        if (!known) warn(p, `composition "${entry.name}": treatment "contract" but no component resolves to it yet — it still needs building`);
        else if (!known.contracted) warn(p, `composition "${entry.name}": ${target} has a spec but no contract yet`);
      }
      if (c.figma && !observed.has(entry.name))
        warn(p, `composition "${entry.name}": not in the Figma evidence any more — the design no longer uses it, or the name changed`);
    });
    for (const name of observed) if (!seen.has(name))
      fail("/composition", `composition: the design builds from "${name}" and composition[] does not say what it is (contract, internal or icon)`);
  }

  if (code || pending) {
    const codeProps = code ? new Set<string>(code.props.map((p: any) => p.name)) : null;
    if (codeProps) {
      defs.props.forEach((p: any, i: number) => {
        if (codeProps.has(p.code?.prop)) return;
        const designHas = p.figma && p.figma !== "NONE";
        (designHas ? warn : fail)(`/props/${i}`, `prop ${p.name}: code prop "${p.code?.prop}" not in the extracted surface (${[...codeProps].join(", ")})${designHas ? " — the design has it; the hand-written component has not caught up. Generated code carries it; implement it there or drop the design property." : ""}`);
      });
      for (const name of codeProps) if (!defs.props.some((p: any) => p.code?.prop === name))
        fail("/props", `code prop "${name}" is not curated (add it with lever true/false)`);
    }
    const parts = code ? new Set<string>([...code.parts.template, ...code.parts.stylesheet, ...(code.parts.runtime ?? [])]) : null;

    walk(defs.anatomy.root, "root", (part, path) => {
      const jp = "/anatomy/" + path.replace(/^root/, "root").split("/").join("/parts/").replace(/^root\/parts\//, "root/parts/");
      const cls = part.selector?.match(/^\.([\w-]+)/)?.[1];
      if (parts && cls && !parts.has(cls)) warn(`${jp}/selector`, `anatomy ${path}: selector ${part.selector} has no matching class in the hand-written template or stylesheet — generated code defines it; implement it there or rename the part`);

      // every token ref, in every conditional map
      const maps: [string, any][] = [["", part.tokens]];
      for (const [st, m] of Object.entries(part.states ?? {})) maps.push([`:${st}`, m]);
      for (const e of part.tokensByProp ?? []) for (const [val, m] of Object.entries(e.map ?? {})) maps.push([`@${e.prop}=${val}`, m]);
      for (const e of part.statesByProp ?? []) for (const [val, m] of Object.entries(e.map ?? {})) maps.push([`@${e.prop}=${val}:${e.state}`, m]);
      for (const e of part.tokensByCombination ?? []) for (const r of e.rows ?? []) maps.push([`@${(e.props ?? []).map((p: string, i: number) => `${p}=${r.values?.[i] ?? "*"}`).join(",")}`, r.tokens]);
      for (const r of part["x-compound"] ?? []) maps.push([`@${Object.entries(r.when ?? {}).map(([k, v]) => `${k}=${v}`).join(",")}${r.state ? `:${r.state}` : ""}`, r.tokens]);
      for (const [where, map] of maps) for (const [prop, ref] of Object.entries(map ?? {}) as [string, string][]) {
        for (const m of ref.matchAll(new RegExp(`\\{${ns}\\.[a-z0-9.-]+\\}`, "g"))) {
          const v = "--" + m[0].slice(1, -1).replace(/\./g, "-");
          if (names.size && !names.has(v)) fail(`${jp}/tokens/${prop}`, `anatomy ${path} ${prop}${where}: ${m[0]} → ${v} is not a shipped token`);
        }
        if (ref.startsWith("raw:") && !isStructural(prop, ref)) {
          const { label, fix } = rawValueAdvice(ns);
          warn(`${jp}/tokens/${prop}`, `anatomy ${path} ${prop}${where}: ${ref} is hardcoded, not bound to a ${label} token. ${fix}`);
        }
      }

      if (part.asset) {
        const a = part.asset;
        if (!defs.props.some((pp: any) => pp.name === a.prop)) fail(`${jp}/asset/prop`, `anatomy ${path} asset: names prop "${a.prop}", which this component does not have`);
        if (a.altProp && !defs.props.some((pp: any) => pp.name === a.altProp)) fail(`${jp}/asset/altProp`, `anatomy ${path} asset: names alt prop "${a.altProp}", which this component does not have`);
        // No manifest means the prop IS the source — an avatar's src, with no
        // table to look it up in. The checks below are about the lookup, so
        // they only apply when there is one. The same rule lives in
        // validate-defs.mjs; the two must agree or the Book refuses what the
        // gate passes, which is exactly what happened here.
        const doc = a.manifest ? data.assets[a.manifest] : null;
        if (a.manifest && !doc) fail(`${jp}/asset/manifest`, `anatomy ${path} asset: manifest "${a.manifest}" has not been built — run npm run specs:assets`);
        else if (doc) {
          const sample = Object.values(doc.entries ?? {})[0] as Record<string, unknown> ?? {};
          if (!(a.field in sample)) fail(`${jp}/asset/field`, `anatomy ${path} asset: manifest "${a.manifest}" entries have no "${a.field}" field (they have: ${Object.keys(sample).join(", ")})`);
        }
      }

      if (part.slot?.default) {
        const d = part.slot.default;
        if (d.manifest || d.icon) {
          if (!d.manifest || !d.icon) fail(`${jp}/slot/default`, `anatomy ${path} slot default: needs both manifest and icon (has ${d.manifest ? "manifest" : "icon"} only)`);
          else {
            const doc = data.assets[d.manifest];
            if (!doc) fail(`${jp}/slot/default/manifest`, `anatomy ${path} slot default: manifest "${d.manifest}" has not been built — run npm run specs:assets`);
            else if (!doc.entries?.[d.icon]) fail(`${jp}/slot/default/icon`, `anatomy ${path} slot default: "${d.icon}" is not in manifest ${d.manifest} (${Object.keys(doc.entries ?? {}).length} entries) — add the SVG to ${doc.derivedFrom?.module ?? "the library"} and run npm run specs:assets`);
          }
        } else if (d.figma) {
          warn(`${jp}/slot/default`, `anatomy ${path} slot: the design fills it with "${d.figma}" and the contract has not bound that to a code icon — Heal, or set slot.default.manifest and slot.default.icon`);
        }
      }

      if (path === "root") {
        const NAV = /^(href|to|link|url)$/i;
        const nav = defs.props.find((p: any) => NAV.test(p.name) || NAV.test(p.code?.prop ?? ""));
        if (nav && part.element && part.element !== "a" && !part.elementByProp)
          fail("/anatomy/root/element", `anatomy root: prop "${nav.name}" navigates but the root element is <${part.element}> and nothing says otherwise. Add anatomy.root.elementByProp — e.g. { "prop": "${nav.name}", "map": { "": "${part.element}", "*": "a" } } — or drop the prop. WCAG 2.1.1; a link rendered as a button cannot be opened in a new tab or announced as a link.`);
        if (part.elementByProp && !defs.props.some((p: any) => p.name === part.elementByProp.prop))
          fail("/anatomy/root/elementByProp", `anatomy root: elementByProp names prop "${part.elementByProp.prop}", which this component does not have`);
      }

      // geometry on a state reflows the control (border-width excluded: strokes are inset shadows)
      const GEOM = /^(padding|padding-.*|gap|row-gap|column-gap|height|width|min-|max-|font-size|line-height|letter-spacing)/;
      const base = Object.fromEntries(Object.entries(part.tokens ?? {}).filter(([k]) => GEOM.test(k)));
      for (const [st, m] of Object.entries(part.states ?? {}) as [string, any][])
        for (const [prop, ref] of Object.entries(m ?? {})) if (GEOM.test(prop) && base[prop] && base[prop] !== ref)
          warn(`${jp}/states/${st}/${prop}`, `anatomy ${path} ${prop}:${st}: ${ref} differs from the resting ${base[prop]} — a geometry change on a state reflows the control.`);
    });

    for (const d of defs.decisions ?? []) if (d.status === "decided" && !d.decision)
      fail(`/decisions`, `decision ${d.id} is decided without a decision text`);
  }
  return out;
}

// A composed child renders through its own contract, resolved by slug or by
// the name a slot accepts. Same rule as render.mjs, over the Book's registry.
export function contractFor(key: string): { slug: string; name: string; props: any[]; archetype: string | null } | null {
  const k = alnum(key);
  const c = components.find((x) => x.contract && (x.slug === key || alnum(x.name) === k || alnum(x.slug) === k));
  return c ? { slug: c.slug, name: c.contract.name ?? c.name, props: c.contract.props ?? [], archetype: c.contract.archetype ?? null } : null;
}

// ── the build ─────────────────────────────────────────────────────────────────
export interface BuildResult {
  slug: string;
  ir: any;
  refusals: Refusal[];
  /** True when the defs is well-formed enough to derive from. */
  ok: boolean;
  artifacts: Record<string, string>;
  rendered: Record<string, Record<string, string>>;
  manifest: any;
  error?: string;
}

export function build(slug: string, defs: unknown): BuildResult {
  const c = components.find((k) => k.slug === slug);
  if (!c) throw new Error(`unknown component ${slug}`);

  const schema = schemaRefusals(defs);
  // A malformed file does not get derived from: deriving from it would answer
  // a question the file cannot pose, and the refusal is the answer.
  if (schema.length) return { slug, ir: null, refusals: schema, ok: false, artifacts: {}, rendered: {}, manifest: null };

  const d = defs as any;
  const refusals = curationRefusals(d, c);
  try {
    const withHash = { ...d, $hash: hashOf(d) };
    // The system travels with the IR, as it does in the Node build. Without it
    // the renderer assumed ours and rewrote a Spectrum component's literal 16px
    // radius into var(--s2a-border-radius-md), which nothing defines there — the
    // Book drew the button with square corners while the gate drew it correctly.
    const ir = buildIR({ defs: withHash, code: c.code, figma: c.figma, tokens, generator: GENERATOR, system: systemOf(slug) });
    const manifest = { $generated: GENERATOR, ...storiesManifest(ir) };
    const artifacts: Record<string, string> = {
      // `<system>.<component>` — the contract schema's own id shape. The system
      // comes from the component, not from a constant, so a Spectrum contract is
      // `s2.button` rather than `s2a.spectrum:button`.
      [`${slug}.contract.json`]: JSON.stringify(contractJson(ir, { id: `${contractNsOf(slug)}.${slug.includes(":") ? slug.split(":")[1] : slug}` }), null, 2),
      [`${slug}.spec.json`]: JSON.stringify(specJson(ir, { slugOf }), null, 2),
      [`${slug}.catalog.json`]: JSON.stringify(catalogAdapter.artifacts(ir)[0].data, null, 2),
      [`${slug}.spec.md`]: markdown(ir),
      ["stories.manifest.json"]: JSON.stringify(manifest, null, 2),
      ["figma.plan.json"]: JSON.stringify({ $generated: GENERATOR, ...figmaPlan(ir) }, null, 2),
    };
    const rendered: Record<string, Record<string, string>> = {};
    // The renderer names classes from the slug. The Book's key is composite
    // (`spectrum:icon`) so two systems can hold a Button each; a colon is not
    // legal in a class name, so the renderer gets the component's own slug and
    // the system stays the Book's business.
    const bare = slug.includes(":") ? slug.split(":")[1] : slug;
    // Only the targets that GENERATE from the contract run here. `upstream`
    // mounts a shipped library's own element and reads that library's files
    // off disk to do it; the Book shows its result in Storybook's frame instead.
    for (const [id, r] of Object.entries(renderers) as [string, any][]) {
      if (id === "upstream") continue;
      // Milo renders another system's contract only through the token map, which
      // lives on disk. The Book hides this tab for those systems anyway.
      if (id === "milo" && (ir.component?.system ?? "s2a") !== "s2a") continue;
      rendered[id] = r.files(ir, bare, { manifest, contractFor });
    }
    return { slug, ir, refusals, ok: !refusals.some((r) => r.severity === "fail"), artifacts, rendered, manifest };
  } catch (e) {
    // The engine refusing to derive is itself a named outcome, not a crash.
    const message = e instanceof Error ? e.message : String(e);
    return { slug, ir: null, refusals: [...refusals, { path: "/", message: `engine: ${message}`, layer: "curation", severity: "fail" }], ok: false, artifacts: {}, rendered: {}, manifest: null, error: message };
  }
}

// ── drafts ────────────────────────────────────────────────────────────────────
// A component extracted from Figma in this session and not (yet) on disk. It
// joins the library in memory so build() can derive from it like any other;
// Save writes it, and the data plugin's watcher reloads the page from disk.
export function registerDraft(c: Component) {
  const i = components.findIndex((k) => k.slug === c.slug);
  if (i >= 0) components[i] = c; else components.push(c);
  const j = contracted.findIndex((k) => k.slug === c.slug);
  if (j >= 0) contracted[j] = c; else contracted.push(c);
  slugMap.set(alnum(c.name), c.slug);
  slugMap.set(alnum(c.slug), c.slug);
}

export { canonicalJson };
