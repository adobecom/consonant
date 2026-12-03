"use strict";
var __defProp = Object.defineProperty;
var __defProps = Object.defineProperties;
var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
var __getOwnPropSymbols = Object.getOwnPropertySymbols;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __propIsEnum = Object.prototype.propertyIsEnumerable;
var __defNormalProp = (obj, key, value2) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value: value2 }) : obj[key] = value2;
var __spreadValues = (a, b2) => {
  for (var prop2 in b2 || (b2 = {}))
    if (__hasOwnProp.call(b2, prop2))
      __defNormalProp(a, prop2, b2[prop2]);
  if (__getOwnPropSymbols)
    for (var prop2 of __getOwnPropSymbols(b2)) {
      if (__propIsEnum.call(b2, prop2))
        __defNormalProp(a, prop2, b2[prop2]);
    }
  return a;
};
var __spreadProps = (a, b2) => __defProps(a, __getOwnPropDescs(b2));
var __objRest = (source, exclude) => {
  var target = {};
  for (var prop2 in source)
    if (__hasOwnProp.call(source, prop2) && exclude.indexOf(prop2) < 0)
      target[prop2] = source[prop2];
  if (source != null && __getOwnPropSymbols)
    for (var prop2 of __getOwnPropSymbols(source)) {
      if (exclude.indexOf(prop2) < 0 && __propIsEnum.call(source, prop2))
        target[prop2] = source[prop2];
    }
  return target;
};

// src/contract-extract.ts
var EVIDENCE_SCHEMA = "s2a-figma-evidence/1";
var PAINT_PROPS = ["fills", "strokes"];
var DIMENSION_PROPS = [
  "cornerRadius",
  "topLeftRadius",
  "topRightRadius",
  "bottomLeftRadius",
  "bottomRightRadius",
  "itemSpacing",
  "counterAxisSpacing",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft"
];
var SIZE_PROPS = [["width", "layoutSizingHorizontal"], ["height", "layoutSizingVertical"]];
var UNBOUND_VALUE_CAP = 1500;
function solidPaint(node2, property) {
  const paints = node2[property];
  if (!Array.isArray(paints)) return null;
  const paint2 = paints.find((p2) => (p2 == null ? void 0 : p2.visible) !== false && (p2 == null ? void 0 : p2.type) === "SOLID");
  if (!(paint2 == null ? void 0 : paint2.color)) return null;
  const a = typeof paint2.opacity === "number" ? paint2.opacity : 1;
  return __spreadValues({ r: paint2.color.r, g: paint2.color.g, b: paint2.color.b }, a < 1 ? { a } : {});
}
function parseVariantName(name) {
  const props2 = {};
  for (const part of name.split(",")) {
    const eq = part.indexOf("=");
    if (eq !== -1) props2[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
  }
  return props2;
}
function parseMeta(desc2) {
  const out = { version: "", status: "", updated: "", changelog: "" };
  if (!desc2) return out;
  const lines2 = desc2.split("\n");
  if (!/s2a:meta/i.test(lines2[0] || "")) return out;
  let end = 1;
  while (end < lines2.length && lines2[end].trim() !== "") end++;
  const changelog = [];
  let inChangelog = false;
  for (const line of lines2.slice(1, end)) {
    const kv2 = line.match(/^([A-Za-z][\w-]*)\s*:\s*(.*)$/);
    if (kv2 && !/^\s/.test(line)) {
      inChangelog = false;
      const k2 = kv2[1].toLowerCase();
      const v2 = kv2[2].trim();
      if (k2 === "version") out.version = v2;
      else if (k2 === "status") out.status = v2;
      else if (k2 === "updated") out.updated = v2;
      else if (k2 === "changelog") {
        inChangelog = true;
        if (v2) changelog.push(v2);
      }
    } else if (inChangelog) changelog.push(line.trim());
  }
  out.changelog = changelog.join("\n");
  return out;
}
function canonicalJson(value2) {
  if (Array.isArray(value2)) return "[" + value2.map(canonicalJson).join(",") + "]";
  if (value2 && typeof value2 === "object") {
    const obj = value2;
    return "{" + Object.keys(obj).sort().map((k2) => JSON.stringify(k2) + ":" + canonicalJson(obj[k2])).join(",") + "}";
  }
  return JSON.stringify(value2 === void 0 ? null : value2);
}
function boundIds(value2) {
  if (!value2) return [];
  if (Array.isArray(value2)) return value2.map((v2) => v2 == null ? void 0 : v2.id).filter(Boolean);
  return value2.id ? [value2.id] : [];
}
function layerTree(node2, depth) {
  const layer = { name: node2.name, type: node2.type, id: node2.id };
  if (node2.visible === false) layer.visible = false;
  if (node2.type === "TEXT") {
    const chars = node2.characters;
    if (typeof chars === "string" && chars.length) layer.text = chars.slice(0, 200);
  }
  const frame = node2;
  if ("layoutMode" in node2 && frame.layoutMode && frame.layoutMode !== "NONE") layer.layoutMode = frame.layoutMode;
  try {
    if ("layoutSizingHorizontal" in node2) layer.sizing = { horizontal: node2.layoutSizingHorizontal, vertical: node2.layoutSizingVertical };
  } catch (e2) {
  }
  if (layer.layoutMode) {
    const primary = frame.primaryAxisAlignItems;
    const counter = frame.counterAxisAlignItems;
    if (primary || counter) layer.align = __spreadValues(__spreadValues({}, primary ? { primary } : {}), counter ? { counter } : {});
    if (frame.layoutWrap === "WRAP") layer.wrap = true;
  }
  if (depth < 8 && "children" in node2 && node2.children.length) {
    layer.children = node2.children.map((c) => layerTree(c, depth + 1));
  }
  return layer;
}
var GENERIC_NAME = /^(Group|Frame|Rectangle|Ellipse|Line|Vector|Polygon|Star|Union|Subtract|Intersect|Exclude|Boolean|Slice|image|Image|Screenshot|ChatGPT Image)(\s+[\d_.:\- ]+.*)?$|^\d+x\d+$|^[a-z]$/i;
var isGenericName = (name) => GENERIC_NAME.test(name.trim());
function structureSignature(node2, depth = 0) {
  const names = [];
  const walkNames = (n2, d, prefix) => {
    if (d > 3) return;
    for (const c of "children" in n2 ? n2.children : []) {
      const label2 = isGenericName(c.name) ? `(${c.type.toLowerCase()})` : c.name.trim();
      names.push(prefix + label2);
      walkNames(c, d + 1, prefix + label2 + "/");
    }
  };
  walkNames(node2, depth, "");
  const w = "width" in node2 ? Math.round(node2.width / 8) * 8 : 0;
  const h2 = "height" in node2 ? Math.round(node2.height / 8) * 8 : 0;
  return { names: [...new Set(names)].sort(), size: `${w}x${h2}` };
}
function jaccard(a, b2) {
  const A = new Set(a), B = new Set(b2);
  const inter = [...A].filter((x) => B.has(x)).length;
  const union = (/* @__PURE__ */ new Set([...a, ...b2])).size;
  return union ? inter / union : 1;
}
function detectRepeats(container) {
  const children = ("children" in container ? [...container.children] : []).filter((c) => "children" in c);
  if (children.length < 2) return [];
  const sigs = children.map((c) => ({ node: c, sig: structureSignature(c) }));
  const groups = [];
  for (const entry2 of sigs) {
    const named = entry2.sig.names.filter((n2) => !n2.includes("("));
    const home = groups.find((g2) => {
      const first = g2.members[0];
      const firstNamed = first.sig.names.filter((n2) => !n2.includes("("));
      const nameScore = named.length || firstNamed.length ? jaccard(named, firstNamed) : jaccard(entry2.sig.names, first.sig.names);
      return nameScore >= 0.6 && entry2.sig.size === first.sig.size;
    });
    if (home) home.members.push(entry2);
    else groups.push({ members: [entry2], key: entry2.sig.size });
  }
  return groups.filter((g2) => g2.members.length >= 2).map((g2) => {
    const shared = g2.members.map((m) => new Set(m.sig.names.filter((n2) => !n2.includes("(")))).reduce((acc, set) => acc.filter((n2) => set.has(n2)), [...g2.members[0].sig.names.filter((n2) => !n2.includes("("))]);
    return {
      signature: `${g2.key}:${shared.join("|")}`,
      count: g2.members.length,
      members: g2.members.map((m) => ({ id: m.node.id, name: m.node.name, path: "/" + m.node.name, width: Math.round(m.node.width), height: Math.round(m.node.height) })),
      unit: layerTree(g2.members[0].node, 0),
      sharedLayers: shared
    };
  }).sort((a, b2) => b2.count - a.count);
}
var ROLE_PATTERNS = [
  ["heading", /head|title|headline|quote/i],
  ["body", /body|description|meta|role|subtitle|caption/i],
  ["cta", /cta|link|button|action|chevron|caret|arrow/i],
  ["media", /media|image|img|asset|art|illustration|photo|video|picture|thumbnail/i],
  ["icon", /icon|lockup|logo|glyph/i],
  ["eyebrow", /eyebrow|label|tag|badge/i],
  ["pagination", /pagination|dots|indicator/i],
  ["divider", /divider|line|rule|separator/i]
];
function inferRoles(root) {
  const roles = /* @__PURE__ */ new Set();
  const visit = (n2, d) => {
    if (d > 6) return;
    const name = n2.name.trim();
    if (!isGenericName(name)) {
      for (const [role, re] of ROLE_PATTERNS) if (re.test(name)) roles.add(role);
    }
    if (n2.type === "TEXT") roles.add(/head|title|quote/i.test(name) ? "heading" : /body|description|meta|role|subtitle|caption/i.test(name) ? "body" : "text");
    if (["RECTANGLE", "VECTOR", "ELLIPSE", "BOOLEAN_OPERATION", "POLYGON", "STAR", "LINE"].includes(n2.type) && isGenericName(name)) roles.add("artwork");
    if ("fills" in n2 && Array.isArray(n2.fills) && n2.fills.some((f) => (f == null ? void 0 : f.type) === "IMAGE" && f.visible !== false)) roles.add("media");
    for (const c of "children" in n2 ? n2.children : []) visit(c, d + 1);
  };
  visit(root, 0);
  if (roles.has("artwork") && !roles.has("media")) roles.add("media");
  roles.delete("artwork");
  return [...roles].sort();
}
function pickDefaultVariant(variants2, axes) {
  if (!variants2.length) return void 0;
  const defaults = axes.filter((a) => a.type === "VARIANT").map((a) => [a.name, String(a.defaultValue)]);
  let best = variants2[0];
  let bestScore = -1;
  for (const v2 of variants2) {
    const props2 = parseVariantName(v2.name);
    const score = defaults.filter(([k2, val]) => props2[k2] === val).length;
    if (score > bestScore) {
      best = v2;
      bestScore = score;
    }
  }
  return best;
}
async function extractEvidence(api, set) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  const isSetLike = set.type === "COMPONENT_SET" || set.type === "COMPONENT";
  const target = set.type === "COMPONENT" && set.parent && set.parent.type === "COMPONENT_SET" ? set.parent : set;
  const variants2 = target.type === "COMPONENT_SET" ? target.children.filter((c) => c.type === "COMPONENT") : [target];
  const axes = [];
  let defs2 = {};
  try {
    defs2 = "componentPropertyDefinitions" in target ? target.componentPropertyDefinitions : {};
  } catch (e2) {
    defs2 = {};
  }
  for (const [name, def] of Object.entries(defs2)) {
    const axis2 = { name, type: def.type, defaultValue: (_a = def.defaultValue) != null ? _a : null };
    if (def.type === "VARIANT") axis2.options = (_b = def.variantOptions) != null ? _b : [];
    if (def.type === "INSTANCE_SWAP" && def.preferredValues) {
      axis2.preferredValues = def.preferredValues.map((p2) => ({ type: p2.type, key: p2.key }));
    }
    axes.push(axis2);
  }
  axes.sort((a, b2) => a.name.localeCompare(b2.name));
  const bindings = [];
  const explicitModes = [];
  const instanceNodes = [];
  const styleIds = /* @__PURE__ */ new Set();
  const variableIds2 = /* @__PURE__ */ new Set();
  let nodeCount = 0;
  let unboundPaintNodes = 0;
  const unboundPaint = [];
  const unboundValues = [];
  function walk(node2, variant2, path, backdrop) {
    var _a2, _b2, _c2;
    nodeCount++;
    const bv = (_a2 = node2.boundVariables) != null ? _a2 : {};
    let paintBound = false;
    for (const property of Object.keys(bv).sort()) {
      for (const id of boundIds(bv[property])) {
        variableIds2.add(id);
        bindings.push({ variant: variant2, node: path, nodeId: node2.id, nodeType: node2.type, property, variable: id });
        if (PAINT_PROPS.includes(property)) paintBound = true;
      }
    }
    if (!paintBound) {
      const painted = PAINT_PROPS.filter((p2) => Array.isArray(node2[p2]) && node2[p2].some((paint2) => (paint2 == null ? void 0 : paint2.visible) !== false));
      if (painted.length) {
        unboundPaintNodes++;
        if (unboundPaint.length < 200) unboundPaint.push({ variant: variant2, node: path, nodeId: node2.id, nodeType: node2.type, properties: painted });
      }
    }
    {
      const bound = new Set(Object.keys(bv));
      const here = { variant: variant2, node: path, nodeId: node2.id, nodeType: node2.type };
      const room = () => unboundValues.length < UNBOUND_VALUE_CAP;
      for (const property of PAINT_PROPS) {
        if (bound.has(property) || !room()) continue;
        const colour = solidPaint(node2, property);
        if (colour) unboundValues.push(__spreadValues(__spreadProps(__spreadValues({}, here), { property, value: colour }), backdrop ? { backdrop } : {}));
      }
      for (const property of DIMENSION_PROPS) {
        if (bound.has(property) || !room()) continue;
        const value2 = node2[property];
        if (typeof value2 === "number" && value2 !== 0) unboundValues.push(__spreadProps(__spreadValues({}, here), { property, value: value2 }));
      }
      if (!bound.has("strokeWeight") && room() && Array.isArray(node2.strokes) && node2.strokes.some((p2) => (p2 == null ? void 0 : p2.visible) !== false)) {
        const value2 = node2.strokeWeight;
        if (typeof value2 === "number" && value2 !== 0) unboundValues.push(__spreadProps(__spreadValues({}, here), { property: "strokeWeight", value: value2 }));
      }
      if (room() && Array.isArray(node2.strokes) && node2.strokes.some((p2) => (p2 == null ? void 0 : p2.visible) !== false)) {
        const align2 = node2.strokeAlign;
        if (typeof align2 === "string") unboundValues.push(__spreadProps(__spreadValues({}, here), { property: "strokeAlign", value: align2 }));
      }
      for (const [property, sizing] of SIZE_PROPS) {
        if (bound.has(property) || !room()) continue;
        let fixed = false;
        try {
          fixed = node2[sizing] === "FIXED";
        } catch (e2) {
          fixed = false;
        }
        const value2 = node2[property];
        if (fixed && typeof value2 === "number" && value2 > 0) unboundValues.push(__spreadProps(__spreadValues({}, here), { property, value: Math.round(value2 * 100) / 100 }));
      }
      if (node2.type === "TEXT" && room()) {
        const text = node2;
        const styled = typeof text.textStyleId === "string" && text.textStyleId;
        if (!styled) {
          if (typeof text.fontSize === "number" && !bound.has("fontSize")) unboundValues.push(__spreadProps(__spreadValues({}, here), { property: "fontSize", value: text.fontSize }));
          const lh = text.lineHeight;
          if (lh && typeof lh === "object" && lh.unit === "PIXELS" && !bound.has("lineHeight")) unboundValues.push(__spreadProps(__spreadValues({}, here), { property: "lineHeight", value: lh.value }));
          const ls = text.letterSpacing;
          if (ls && typeof ls === "object" && ls.unit === "PIXELS" && ls.value !== 0 && !bound.has("letterSpacing")) unboundValues.push(__spreadProps(__spreadValues({}, here), { property: "letterSpacing", value: ls.value }));
        }
      }
    }
    if (node2.type === "TEXT") {
      const styleId = node2.textStyleId;
      if (typeof styleId === "string" && styleId) {
        styleIds.add(styleId);
        bindings.push({ variant: variant2, node: path, nodeId: node2.id, nodeType: node2.type, property: "textStyle", textStyle: styleId });
      }
    }
    const modes = (_b2 = node2.explicitVariableModes) != null ? _b2 : {};
    for (const [collectionId, modeId2] of Object.entries(modes)) explicitModes.push({ variant: variant2, node: path, collectionId, modeId: modeId2 });
    if (node2.type === "INSTANCE") instanceNodes.push({ variant: variant2, node: path, instance: node2 });
    if ("children" in node2) {
      const own = solidPaint(node2, "fills");
      const under = own && ((_c2 = own.a) != null ? _c2 : 1) >= 1 ? { r: own.r, g: own.g, b: own.b } : backdrop;
      for (const child2 of node2.children) walk(child2, variant2, path + "/" + child2.name, under);
    }
  }
  for (const v2 of variants2) walk(v2, v2.name, "");
  const variables2 = /* @__PURE__ */ new Map();
  let pending = [...variableIds2];
  for (let round = 0; round < 8 && pending.length; round++) {
    const fetched = await Promise.all(pending.map((id) => api.getVariableByIdAsync(id).catch(() => null)));
    const next = /* @__PURE__ */ new Set();
    fetched.forEach((v2, i2) => {
      if (!v2) return;
      variables2.set(pending[i2], v2);
      for (const value2 of Object.values(v2.valuesByMode)) {
        const alias = value2;
        if (alias && typeof alias === "object" && alias.type === "VARIABLE_ALIAS" && !variables2.has(alias.id)) next.add(alias.id);
      }
    });
    pending = [...next].filter((id) => !variables2.has(id));
  }
  const collectionIds = new Set([...variables2.values()].map((v2) => v2.variableCollectionId));
  for (const m of explicitModes) collectionIds.add(m.collectionId);
  const collections2 = /* @__PURE__ */ new Map();
  const fetchedCollections = await Promise.all([...collectionIds].map((id) => api.getVariableCollectionByIdAsync(id).catch(() => null)));
  [...collectionIds].forEach((id, i2) => {
    const c = fetchedCollections[i2];
    if (c) collections2.set(id, c);
  });
  const modeName = (collectionId, modeId2) => {
    var _a2, _b2, _c2;
    return (_c2 = (_b2 = (_a2 = collections2.get(collectionId)) == null ? void 0 : _a2.modes.find((m) => m.modeId === modeId2)) == null ? void 0 : _b2.name) != null ? _c2 : modeId2;
  };
  function resolve(v2, modeId2, depth) {
    var _a2, _b2, _c2, _d2, _e2, _f2;
    const raw = (_c2 = v2.valuesByMode[modeId2]) != null ? _c2 : v2.valuesByMode[(_b2 = (_a2 = collections2.get(v2.variableCollectionId)) == null ? void 0 : _a2.defaultModeId) != null ? _b2 : ""];
    const alias = raw;
    if (alias && typeof alias === "object" && alias.type === "VARIABLE_ALIAS") {
      const target2 = variables2.get(alias.id);
      if (!target2 || depth > 8) return { unresolvedAlias: alias.id };
      const targetCollection = collections2.get(target2.variableCollectionId);
      const wanted = modeName(v2.variableCollectionId, modeId2);
      const targetMode = (_f2 = (_e2 = (_d2 = targetCollection == null ? void 0 : targetCollection.modes.find((m) => m.name === wanted)) == null ? void 0 : _d2.modeId) != null ? _e2 : targetCollection == null ? void 0 : targetCollection.defaultModeId) != null ? _f2 : modeId2;
      return resolve(target2, targetMode, depth + 1);
    }
    return raw;
  }
  const variableRecords = {};
  for (const id of [...variableIds2].sort()) {
    const v2 = variables2.get(id);
    if (!v2) continue;
    const collection2 = collections2.get(v2.variableCollectionId);
    const valuesByMode = {};
    const resolved = {};
    for (const [modeId2, value2] of Object.entries(v2.valuesByMode)) {
      const name = modeName(v2.variableCollectionId, modeId2);
      const alias = value2;
      valuesByMode[name] = alias && typeof alias === "object" && alias.type === "VARIABLE_ALIAS" ? { alias: (_d = (_c = variables2.get(alias.id)) == null ? void 0 : _c.name) != null ? _d : alias.id } : value2;
      resolved[name] = resolve(v2, modeId2, 0);
    }
    variableRecords[id] = {
      name: v2.name,
      key: v2.key,
      collection: (_e = collection2 == null ? void 0 : collection2.name) != null ? _e : v2.variableCollectionId,
      collectionId: v2.variableCollectionId,
      resolvedType: v2.resolvedType,
      codeSyntax: (_f = v2.codeSyntax) != null ? _f : {},
      valuesByMode,
      resolved
    };
  }
  const textStyles2 = {};
  const styles2 = await Promise.all([...styleIds].map((id) => api.getStyleByIdAsync(id).catch(() => null)));
  [...styleIds].forEach((id, i2) => {
    const s = styles2[i2];
    if (s) textStyles2[id] = { name: s.name, key: s.key };
  });
  const mains = await Promise.all(instanceNodes.map((n2) => n2.instance.getMainComponentAsync().catch(() => null)));
  const instances = instanceNodes.map((n2, i2) => {
    const main = mains[i2];
    const parent2 = (main == null ? void 0 : main.parent) && main.parent.type === "COMPONENT_SET" ? main.parent : null;
    let props2;
    try {
      const cp = n2.instance.componentProperties;
      if (cp) {
        props2 = {};
        for (const [name, def] of Object.entries(cp)) {
          if ((def == null ? void 0 : def.type) === "INSTANCE_SWAP") continue;
          if (typeof (def == null ? void 0 : def.value) === "string" || typeof (def == null ? void 0 : def.value) === "boolean") props2[name] = def.value;
        }
        if (!Object.keys(props2).length) props2 = void 0;
      }
    } catch (e2) {
      props2 = void 0;
    }
    return __spreadValues({
      variant: n2.variant,
      node: n2.node,
      nodeId: n2.instance.id,
      mainComponent: main ? { id: main.id, key: main.key, name: main.name } : null,
      set: parent2 ? { id: parent2.id, key: parent2.key, name: parent2.name } : null
    }, props2 ? { props: props2 } : {});
  });
  const defaultVariant2 = isSetLike ? pickDefaultVariant(variants2, axes) : variants2[0];
  let pattern;
  if (!isSetLike) {
    const root = target;
    let generic = 0, named = 0;
    const count = (n2) => {
      isGenericName(n2.name) ? generic++ : named++;
      for (const c of "children" in n2 ? n2.children : []) count(c);
    };
    count(root);
    pattern = {
      kind: "frame",
      repeats: detectRepeats(root),
      genericLayers: generic,
      namedLayers: named,
      roles: inferRoles(root),
      instancedSets: [...new Set(instances.map((i2) => {
        var _a2, _b2, _c2;
        return (_c2 = (_a2 = i2.set) == null ? void 0 : _a2.name) != null ? _c2 : (_b2 = i2.mainComponent) == null ? void 0 : _b2.name;
      }).filter((n2) => Boolean(n2)))].sort()
    };
  }
  let page = target;
  while (page && page.type !== "PAGE") page = page.parent;
  const evidence = __spreadProps(__spreadValues({
    $schema: EVIDENCE_SCHEMA,
    extractedAt: (/* @__PURE__ */ new Date()).toISOString(),
    extractor: { plugin: "s2a-toolkit", version: api.pluginVersion },
    file: { key: api.fileKey, name: api.fileName, page: page ? { id: page.id, name: page.name } : null },
    set: {
      id: target.id,
      key: (_g = target.key) != null ? _g : "",
      name: target.name,
      type: target.type,
      description: (_h = target.description) != null ? _h : "",
      meta: parseMeta((_i = target.description) != null ? _i : ""),
      documentationLinks: ((_j = target.documentationLinks) != null ? _j : []).map((l) => l.uri)
    },
    axes,
    variants: variants2.map((v2) => {
      var _a2;
      return { id: v2.id, key: (_a2 = v2.key) != null ? _a2 : "", name: v2.name, props: isSetLike ? parseVariantName(v2.name) : {}, width: Math.round(v2.width), height: Math.round(v2.height) };
    }),
    anatomy: defaultVariant2 ? {
      variant: defaultVariant2.name,
      tree: layerTree(defaultVariant2, 0),
      // Shallower than the resting tree: what the scaffold needs from the
      // other variants is which layers exist, in what order, and how they sit.
      variants: Object.fromEntries(variants2.map((v2) => [v2.name, layerTree(v2, 4)]))
    } : null,
    bindings,
    variables: variableRecords,
    textStyles: textStyles2,
    explicitModes: explicitModes.map((m) => {
      var _a2, _b2;
      return { variant: m.variant, node: m.node, collection: (_b2 = (_a2 = collections2.get(m.collectionId)) == null ? void 0 : _a2.name) != null ? _b2 : m.collectionId, mode: modeName(m.collectionId, m.modeId) };
    }),
    instances,
    counts: { variants: variants2.length, nodes: nodeCount, bindings: bindings.length, unboundPaintNodes },
    unboundPaint,
    unboundValues
  }, pattern ? { pattern } : {}), {
    provenance: { hash: null }
  });
  return evidence;
}
function hashableBody(evidence) {
  const _a = evidence, { extractedAt, provenance, unboundValues } = _a, rest = __objRest(_a, ["extractedAt", "provenance", "unboundValues"]);
  void extractedAt;
  void provenance;
  void unboundValues;
  return canonicalJson(rest);
}

// src/vendor/desktop-bridge/upstream-code.js
function runUpstreamBridge(figma) {
  var PLUGIN_VERSION = "2.1.2";
  console.log("\u{1F309} [Desktop Bridge] Plugin loaded (v" + PLUGIN_VERSION + ")");
  figma.showUI(__html__, { width: 240, height: 40, visible: true, themeColors: true });
  (function() {
    var levels = ["log", "info", "warn", "error", "debug"];
    var originals = {};
    for (var i2 = 0; i2 < levels.length; i2++) {
      originals[levels[i2]] = console[levels[i2]];
    }
    function safeSerialize(val) {
      if (val === null || val === void 0) return val;
      if (typeof val === "string" || typeof val === "number" || typeof val === "boolean") return val;
      try {
        return JSON.parse(JSON.stringify(val));
      } catch (e2) {
        return String(val);
      }
    }
    for (var i2 = 0; i2 < levels.length; i2++) {
      (function(level) {
        console[level] = function() {
          originals[level].apply(console, arguments);
          var args = [];
          for (var j = 0; j < arguments.length; j++) {
            args.push(safeSerialize(arguments[j]));
          }
          var messageParts = [];
          for (var j = 0; j < arguments.length; j++) {
            messageParts.push(typeof arguments[j] === "string" ? arguments[j] : String(arguments[j]));
          }
          figma.ui.postMessage({
            type: "CONSOLE_CAPTURE",
            level,
            message: messageParts.join(" "),
            args,
            timestamp: Date.now()
          });
        };
      })(levels[i2]);
    }
  })();
  var __editorType = figma.editorType || "figma";
  console.log("\u{1F309} [Desktop Bridge] Editor type:", __editorType);
  var __stickyColors = {
    "YELLOW": { r: 1, g: 0.85, b: 0.4 },
    "BLUE": { r: 0.53, g: 0.78, b: 1 },
    "GREEN": { r: 0.55, g: 0.87, b: 0.53 },
    "PINK": { r: 1, g: 0.6, b: 0.78 },
    "ORANGE": { r: 1, g: 0.71, b: 0.42 },
    "PURPLE": { r: 0.78, g: 0.65, b: 1 },
    "RED": { r: 1, g: 0.55, b: 0.55 },
    "LIGHT_GRAY": { r: 0.9, g: 0.9, b: 0.9 },
    "GRAY": { r: 0.7, g: 0.7, b: 0.7 }
  };
  (async () => {
    if (__editorType === "figjam" || __editorType === "slides") {
      console.log("\u{1F309} [Desktop Bridge] " + __editorType + " mode \u2014 skipping variables fetch");
      figma.ui.postMessage({
        type: "VARIABLES_DATA",
        data: { success: true, timestamp: Date.now(), fileKey: figma.fileKey || null, variables: [], variableCollections: [], editorType: __editorType }
      });
      return;
    }
    try {
      console.log("\u{1F309} [Desktop Bridge] Fetching variables...");
      const variables2 = await figma.variables.getLocalVariablesAsync();
      const collections2 = await figma.variables.getLocalVariableCollectionsAsync();
      console.log(`\u{1F309} [Desktop Bridge] Found ${variables2.length} variables in ${collections2.length} collections`);
      const variablesData2 = {
        success: true,
        timestamp: Date.now(),
        fileKey: figma.fileKey || null,
        variables: variables2.map((v2) => ({
          id: v2.id,
          name: v2.name,
          key: v2.key,
          resolvedType: v2.resolvedType,
          valuesByMode: v2.valuesByMode,
          variableCollectionId: v2.variableCollectionId,
          scopes: v2.scopes,
          codeSyntax: v2.codeSyntax || {},
          description: v2.description,
          hiddenFromPublishing: v2.hiddenFromPublishing
        })),
        variableCollections: collections2.map((c) => ({
          id: c.id,
          name: c.name,
          key: c.key,
          modes: c.modes,
          defaultModeId: c.defaultModeId,
          variableIds: c.variableIds
        }))
      };
      figma.ui.postMessage({
        type: "VARIABLES_DATA",
        data: variablesData2
      });
      console.log("\u{1F309} [Desktop Bridge] Variables data sent to UI successfully");
      console.log("\u{1F309} [Desktop Bridge] UI iframe now has variables data accessible via window.__figmaVariablesData");
    } catch (error) {
      console.error("\u{1F309} [Desktop Bridge] Error fetching variables:", error);
      figma.ui.postMessage({
        type: "ERROR",
        error: error.message || String(error)
      });
    }
  })();
  (function() {
    figma.clientStorage.getAsync("cloudConfig").then(function(stored) {
      if (!stored || !stored.code) return;
      figma.ui.postMessage({ type: "CLOUD_CONFIG_RESTORED", config: stored });
      console.log("\u{1F309} [Desktop Bridge] Restored cloud config from clientStorage");
    }).catch(function(error) {
      console.warn("\u{1F309} [Desktop Bridge] Could not restore cloud config:", error && error.message ? error.message : String(error));
    });
  })();
  function serializeVariable(v2) {
    return {
      id: v2.id,
      name: v2.name,
      key: v2.key,
      resolvedType: v2.resolvedType,
      valuesByMode: v2.valuesByMode,
      variableCollectionId: v2.variableCollectionId,
      scopes: v2.scopes,
      codeSyntax: v2.codeSyntax || {},
      description: v2.description,
      hiddenFromPublishing: v2.hiddenFromPublishing
    };
  }
  function serializeCollection(c) {
    return {
      id: c.id,
      name: c.name,
      key: c.key,
      modes: c.modes,
      defaultModeId: c.defaultModeId,
      variableIds: c.variableIds
    };
  }
  function extractSlots(node2) {
    function canReadDefs(n2) {
      if (n2.type === "COMPONENT_SET") return true;
      if (n2.type === "COMPONENT") return !(n2.parent && n2.parent.type === "COMPONENT_SET");
      return false;
    }
    if (!canReadDefs(node2)) return [];
    var defs2;
    try {
      defs2 = node2.componentPropertyDefinitions;
    } catch (e2) {
      return [];
    }
    if (!defs2) return [];
    var byProp = {};
    for (var k2 in defs2) {
      if (defs2[k2] && defs2[k2].type === "SLOT") {
        byProp[k2] = {
          propertyName: k2,
          description: defs2[k2].description || null,
          preferredValues: (defs2[k2].preferredValues || []).slice(),
          slotNodeIds: [],
          slotNames: [],
          limitViolations: []
        };
      }
    }
    if (Object.keys(byProp).length === 0) return [];
    var slotNodes = [];
    try {
      slotNodes = node2.findAllWithCriteria({ types: ["SLOT"] });
    } catch (e2) {
      try {
        slotNodes = node2.findAll(function(n2) {
          return n2.type === "SLOT";
        });
      } catch (e22) {
        slotNodes = [];
      }
    }
    for (var i2 = 0; i2 < slotNodes.length; i2++) {
      var sn = slotNodes[i2];
      var refs = sn.componentPropertyReferences || {};
      var pk2 = refs.slotContentId;
      var entry2 = pk2 && byProp[pk2] ? byProp[pk2] : null;
      if (!entry2) {
        entry2 = byProp[pk2 || sn.id] = { propertyName: pk2 || null, description: null, preferredValues: [], slotNodeIds: [], slotNames: [], limitViolations: [] };
      }
      entry2.slotNodeIds.push(sn.id);
      if (entry2.slotNames.indexOf(sn.name) === -1) entry2.slotNames.push(sn.name);
      var lv = sn.limitViolations || [];
      for (var j = 0; j < lv.length; j++) {
        if (entry2.limitViolations.indexOf(lv[j]) === -1) entry2.limitViolations.push(lv[j]);
      }
    }
    return Object.keys(byProp).map(function(key) {
      var e2 = byProp[key];
      return {
        name: e2.slotNames[0] || e2.propertyName,
        propertyName: e2.propertyName,
        description: e2.description,
        preferredValues: e2.preferredValues,
        instanceCount: e2.slotNodeIds.length,
        limitViolations: e2.limitViolations
      };
    });
  }
  function hexToFigmaRGB(hex3) {
    hex3 = hex3.replace(/^#/, "");
    if (!/^[0-9A-Fa-f]+$/.test(hex3)) {
      throw new Error('Invalid hex color: "' + hex3 + '" contains non-hex characters. Use only 0-9 and A-F.');
    }
    var r2, g2, b2, a = 1;
    if (hex3.length === 3) {
      r2 = parseInt(hex3[0] + hex3[0], 16) / 255;
      g2 = parseInt(hex3[1] + hex3[1], 16) / 255;
      b2 = parseInt(hex3[2] + hex3[2], 16) / 255;
    } else if (hex3.length === 4) {
      r2 = parseInt(hex3[0] + hex3[0], 16) / 255;
      g2 = parseInt(hex3[1] + hex3[1], 16) / 255;
      b2 = parseInt(hex3[2] + hex3[2], 16) / 255;
      a = parseInt(hex3[3] + hex3[3], 16) / 255;
    } else if (hex3.length === 6) {
      r2 = parseInt(hex3.substring(0, 2), 16) / 255;
      g2 = parseInt(hex3.substring(2, 4), 16) / 255;
      b2 = parseInt(hex3.substring(4, 6), 16) / 255;
    } else if (hex3.length === 8) {
      r2 = parseInt(hex3.substring(0, 2), 16) / 255;
      g2 = parseInt(hex3.substring(2, 4), 16) / 255;
      b2 = parseInt(hex3.substring(4, 6), 16) / 255;
      a = parseInt(hex3.substring(6, 8), 16) / 255;
    } else {
      throw new Error('Invalid hex color format: "' + hex3 + '". Expected 3, 4, 6, or 8 hex characters (e.g., #RGB, #RGBA, #RRGGBB, #RRGGBBAA).');
    }
    return { r: r2, g: g2, b: b2, a };
  }
  function normalizeFontStyleVariants(style2) {
    var variants2 = [];
    function push(v2) {
      if (v2 && variants2.indexOf(v2) === -1) variants2.push(v2);
    }
    push(style2);
    push(String(style2).replace(/([a-z])([A-Z])/g, "$1 $2"));
    push(String(style2).replace(/\s+/g, ""));
    return variants2;
  }
  async function loadFontWithFallback(family, requestedStyle) {
    var style2 = requestedStyle || "Regular";
    var attempts = normalizeFontStyleVariants(style2);
    for (var i2 = 0; i2 < attempts.length; i2++) {
      try {
        var fontName = { family, style: attempts[i2] };
        await figma.loadFontAsync(fontName);
        return fontName;
      } catch (e2) {
      }
    }
    try {
      var fallback = { family, style: "Regular" };
      await figma.loadFontAsync(fallback);
      return fallback;
    } catch (e2) {
      throw new Error('Could not load font "' + family + " " + style2 + '". Tried: ' + attempts.join(", ") + ', Regular. Check the family name and that the weight exists (Figma styles are space-sensitive, e.g. "Semi Bold" not "SemiBold").');
    }
  }
  async function loadFontsForNode(node2) {
    if (!node2) return;
    var textNodes = [];
    if (node2.type === "TEXT") {
      textNodes = [node2];
    } else if (typeof node2.findAllWithCriteria === "function") {
      try {
        textNodes = node2.findAllWithCriteria({ types: ["TEXT"] });
      } catch (e2) {
        textNodes = [];
      }
    } else if (typeof node2.findAll === "function") {
      textNodes = node2.findAll(function(n2) {
        return n2.type === "TEXT";
      });
    }
    var seen = {};
    var fonts = [];
    for (var i2 = 0; i2 < textNodes.length; i2++) {
      var tn = textNodes[i2];
      var names = [];
      if (tn.fontName === figma.mixed) {
        try {
          names = tn.getRangeAllFontNames(0, tn.characters.length);
        } catch (e2) {
          names = [];
        }
      } else if (tn.fontName) {
        names = [tn.fontName];
      }
      for (var j = 0; j < names.length; j++) {
        var key = names[j].family + "||" + names[j].style;
        if (!seen[key]) {
          seen[key] = true;
          fonts.push(names[j]);
        }
      }
    }
    for (var k2 = 0; k2 < fonts.length; k2++) {
      try {
        await figma.loadFontAsync(fonts[k2]);
      } catch (e2) {
      }
    }
  }
  function resolvePropertyName(currentProps2, name) {
    if (!currentProps2 || !name) return null;
    if (currentProps2[name] !== void 0) return name;
    var existingProp;
    for (existingProp in currentProps2) {
      if (currentProps2.hasOwnProperty(existingProp) && existingProp.split("#")[0] === name) {
        return existingProp;
      }
    }
    var lowerName = String(name).toLowerCase();
    for (existingProp in currentProps2) {
      if (currentProps2.hasOwnProperty(existingProp) && existingProp.split("#")[0].toLowerCase() === lowerName) {
        return existingProp;
      }
    }
    return null;
  }
  function serializeSlotsFromNode(rootNode2) {
    var slots = [];
    if (!rootNode2 || typeof rootNode2.findAllWithCriteria !== "function") {
      return slots;
    }
    var slotNodes = rootNode2.findAllWithCriteria({ types: ["SLOT"] });
    for (var si2 = 0; si2 < slotNodes.length; si2++) {
      var slot = slotNodes[si2];
      var slotInfo = {
        id: slot.id,
        name: slot.name,
        type: "SLOT",
        width: slot.width,
        height: slot.height,
        layoutMode: slot.layoutMode || "NONE",
        propertyKey: null,
        children: []
      };
      try {
        if (slot.componentPropertyReferences && slot.componentPropertyReferences.slotContentId) {
          slotInfo.propertyKey = slot.componentPropertyReferences.slotContentId;
        }
      } catch (e2) {
      }
      try {
        for (var ci3 = 0; ci3 < slot.children.length; ci3++) {
          var ch = slot.children[ci3];
          slotInfo.children.push({ id: ch.id, name: ch.name, type: ch.type });
        }
      } catch (e2) {
      }
      slots.push(slotInfo);
    }
    return slots;
  }
  async function resolveSlotNode(params) {
    if (params.slotId) {
      var slotById = await figma.getNodeByIdAsync(params.slotId);
      if (!slotById) {
        throw new Error("Slot node not found: " + params.slotId);
      }
      if (slotById.type !== "SLOT") {
        throw new Error("Node is not a SLOT. Got: " + slotById.type);
      }
      return slotById;
    }
    if (params.instanceId && params.slotName) {
      var instance2 = await figma.getNodeByIdAsync(params.instanceId);
      if (!instance2) {
        throw new Error("Instance node not found: " + params.instanceId);
      }
      if (instance2.type !== "INSTANCE") {
        throw new Error("Node must be an INSTANCE when using instanceId + slotName. Got: " + instance2.type);
      }
      if (typeof instance2.findAllWithCriteria !== "function") {
        throw new Error("Instance does not support slot lookup");
      }
      var allSlots = instance2.findAllWithCriteria({ types: ["SLOT"] });
      var matches2 = allSlots.filter(function(n2) {
        return n2.name === params.slotName;
      });
      if (matches2.length === 0) {
        var available = allSlots.map(function(n2) {
          return n2.name;
        });
        throw new Error('Slot "' + params.slotName + '" not found on instance. Available slots: ' + (available.length ? available.join(", ") : "(none)"));
      }
      var direct = matches2.filter(function(n2) {
        return n2.parent === instance2;
      });
      return (direct.length ? direct : matches2)[0];
    }
    throw new Error("Provide slotId OR (instanceId + slotName)");
  }
  figma.ui.onmessage = async (msg) => {
    if (msg.type === "EXECUTE_CODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Executing code, length:", msg.code.length);
        var wrappedCode = "(async function() {\n" + msg.code + "\n})()";
        console.log("\u{1F309} [Desktop Bridge] Wrapped code for eval");
        var timeoutMs = msg.timeout || 5e3;
        var timeoutPromise = new Promise(function(_, reject) {
          setTimeout(function() {
            reject(new Error("Execution timed out after " + timeoutMs + "ms"));
          }, timeoutMs);
        });
        var codePromise;
        try {
          codePromise = eval(wrappedCode);
        } catch (syntaxError) {
          var syntaxErrorMsg = syntaxError && syntaxError.message ? syntaxError.message : String(syntaxError);
          console.error("\u{1F309} [Desktop Bridge] Syntax error in code:", syntaxErrorMsg);
          figma.ui.postMessage({
            type: "EXECUTE_CODE_RESULT",
            requestId: msg.requestId,
            success: false,
            error: "Syntax error: " + syntaxErrorMsg
          });
          return;
        }
        var result = await Promise.race([
          codePromise,
          timeoutPromise
        ]);
        console.log("\u{1F309} [Desktop Bridge] Code executed successfully, result type:", typeof result);
        var resultAnalysis = {
          type: typeof result,
          isNull: result === null,
          isUndefined: result === void 0,
          isEmpty: false,
          warning: null
        };
        if (Array.isArray(result)) {
          resultAnalysis.isEmpty = result.length === 0;
          if (resultAnalysis.isEmpty) {
            resultAnalysis.warning = "Code returned an empty array. If you were searching for nodes, none were found.";
          }
        } else if (result !== null && typeof result === "object") {
          var keys = Object.keys(result);
          resultAnalysis.isEmpty = keys.length === 0;
          if (resultAnalysis.isEmpty) {
            resultAnalysis.warning = "Code returned an empty object. The operation may not have found what it was looking for.";
          }
          if (result.length === 0 || result.count === 0 || result.foundCount === 0 || result.nodes && result.nodes.length === 0) {
            resultAnalysis.warning = "Code returned a result indicating nothing was found (count/length is 0).";
          }
        } else if (result === null) {
          resultAnalysis.warning = "Code returned null. The requested node or resource may not exist.";
        } else if (result === void 0) {
          resultAnalysis.warning = "Code returned undefined. Make sure your code has a return statement.";
        }
        if (resultAnalysis.warning) {
          console.warn("\u{1F309} [Desktop Bridge] \u26A0\uFE0F Result warning:", resultAnalysis.warning);
        }
        figma.ui.postMessage({
          type: "EXECUTE_CODE_RESULT",
          requestId: msg.requestId,
          success: true,
          result,
          resultAnalysis,
          // Include file context so users know which file this executed against
          fileContext: {
            fileName: figma.root.name,
            fileKey: figma.fileKey || null
          }
        });
      } catch (error) {
        var errorName = error && error.name ? error.name : "Error";
        var errorMsg = error && error.message ? error.message : String(error);
        var errorStack = error && error.stack ? error.stack : "";
        console.error("\u{1F309} [Desktop Bridge] Code execution error: [" + errorName + "] " + errorMsg);
        if (errorStack) {
          console.error("\u{1F309} [Desktop Bridge] Stack:", errorStack);
        }
        figma.ui.postMessage({
          type: "EXECUTE_CODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorName + ": " + errorMsg
        });
      }
    } else if (msg.type === "UPDATE_VARIABLE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Updating variable:", msg.variableId);
        var variable = await figma.variables.getVariableByIdAsync(msg.variableId);
        if (!variable) {
          throw new Error("Variable not found: " + msg.variableId);
        }
        var value = msg.value;
        if (typeof value === "string" && value.startsWith("VariableID:")) {
          value = {
            type: "VARIABLE_ALIAS",
            id: value
          };
          console.log("\u{1F309} [Desktop Bridge] Converting to variable alias:", value.id);
        } else if (variable.resolvedType === "COLOR" && typeof value === "string") {
          value = hexToFigmaRGB(value);
        }
        variable.setValueForMode(msg.modeId, value);
        console.log("\u{1F309} [Desktop Bridge] Variable updated successfully");
        figma.ui.postMessage({
          type: "UPDATE_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: true,
          variable: serializeVariable(variable)
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Update variable error:", error);
        figma.ui.postMessage({
          type: "UPDATE_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_VARIABLE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Creating variable:", msg.name);
        var collection = await figma.variables.getVariableCollectionByIdAsync(msg.collectionId);
        if (!collection) {
          throw new Error("Collection not found: " + msg.collectionId);
        }
        var variable = figma.variables.createVariable(msg.name, collection, msg.resolvedType);
        if (msg.valuesByMode) {
          for (var modeId in msg.valuesByMode) {
            var value = msg.valuesByMode[modeId];
            if (msg.resolvedType === "COLOR" && typeof value === "string") {
              value = hexToFigmaRGB(value);
            }
            variable.setValueForMode(modeId, value);
          }
        }
        if (msg.description) {
          variable.description = msg.description;
        }
        if (msg.scopes) {
          variable.scopes = msg.scopes;
        }
        console.log("\u{1F309} [Desktop Bridge] Variable created:", variable.id);
        figma.ui.postMessage({
          type: "CREATE_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: true,
          variable: serializeVariable(variable)
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create variable error:", error);
        figma.ui.postMessage({
          type: "CREATE_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_VARIABLE_COLLECTION") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Creating collection:", msg.name);
        var collection = figma.variables.createVariableCollection(msg.name);
        if (msg.initialModeName && collection.modes.length > 0) {
          collection.renameMode(collection.modes[0].modeId, msg.initialModeName);
        }
        if (msg.additionalModes && msg.additionalModes.length > 0) {
          for (var i = 0; i < msg.additionalModes.length; i++) {
            collection.addMode(msg.additionalModes[i]);
          }
        }
        console.log("\u{1F309} [Desktop Bridge] Collection created:", collection.id);
        figma.ui.postMessage({
          type: "CREATE_VARIABLE_COLLECTION_RESULT",
          requestId: msg.requestId,
          success: true,
          collection: serializeCollection(collection)
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create collection error:", error);
        figma.ui.postMessage({
          type: "CREATE_VARIABLE_COLLECTION_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "DELETE_VARIABLE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Deleting variable:", msg.variableId);
        var variable = await figma.variables.getVariableByIdAsync(msg.variableId);
        if (!variable) {
          throw new Error("Variable not found: " + msg.variableId);
        }
        var deletedInfo = {
          id: variable.id,
          name: variable.name
        };
        variable.remove();
        console.log("\u{1F309} [Desktop Bridge] Variable deleted");
        figma.ui.postMessage({
          type: "DELETE_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: true,
          deleted: deletedInfo
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Delete variable error:", error);
        figma.ui.postMessage({
          type: "DELETE_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "DELETE_VARIABLE_COLLECTION") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Deleting collection:", msg.collectionId);
        var collection = await figma.variables.getVariableCollectionByIdAsync(msg.collectionId);
        if (!collection) {
          throw new Error("Collection not found: " + msg.collectionId);
        }
        var deletedInfo = {
          id: collection.id,
          name: collection.name,
          variableCount: collection.variableIds.length
        };
        collection.remove();
        console.log("\u{1F309} [Desktop Bridge] Collection deleted");
        figma.ui.postMessage({
          type: "DELETE_VARIABLE_COLLECTION_RESULT",
          requestId: msg.requestId,
          success: true,
          deleted: deletedInfo
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Delete collection error:", error);
        figma.ui.postMessage({
          type: "DELETE_VARIABLE_COLLECTION_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "RENAME_VARIABLE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Renaming variable:", msg.variableId, "to", msg.newName);
        var variable = await figma.variables.getVariableByIdAsync(msg.variableId);
        if (!variable) {
          throw new Error("Variable not found: " + msg.variableId);
        }
        var oldName = variable.name;
        variable.name = msg.newName;
        console.log('\u{1F309} [Desktop Bridge] Variable renamed from "' + oldName + '" to "' + msg.newName + '"');
        var serializedVar = serializeVariable(variable);
        serializedVar.oldName = oldName;
        figma.ui.postMessage({
          type: "RENAME_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: true,
          variable: serializedVar,
          oldName
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Rename variable error:", error);
        figma.ui.postMessage({
          type: "RENAME_VARIABLE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "SET_VARIABLE_DESCRIPTION") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting description on variable:", msg.variableId);
        var variable = await figma.variables.getVariableByIdAsync(msg.variableId);
        if (!variable) {
          throw new Error("Variable not found: " + msg.variableId);
        }
        variable.description = msg.description || "";
        console.log("\u{1F309} [Desktop Bridge] Variable description set successfully");
        figma.ui.postMessage({
          type: "SET_VARIABLE_DESCRIPTION_RESULT",
          requestId: msg.requestId,
          success: true,
          variable: serializeVariable(variable)
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set variable description error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_VARIABLE_DESCRIPTION_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "ADD_MODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Adding mode to collection:", msg.collectionId);
        var collection = await figma.variables.getVariableCollectionByIdAsync(msg.collectionId);
        if (!collection) {
          throw new Error("Collection not found: " + msg.collectionId);
        }
        var newModeId = collection.addMode(msg.modeName);
        console.log('\u{1F309} [Desktop Bridge] Mode "' + msg.modeName + '" added with ID:', newModeId);
        figma.ui.postMessage({
          type: "ADD_MODE_RESULT",
          requestId: msg.requestId,
          success: true,
          collection: serializeCollection(collection),
          newMode: {
            modeId: newModeId,
            name: msg.modeName
          }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Add mode error:", error);
        figma.ui.postMessage({
          type: "ADD_MODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "RENAME_MODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Renaming mode:", msg.modeId, "in collection:", msg.collectionId);
        var collection = await figma.variables.getVariableCollectionByIdAsync(msg.collectionId);
        if (!collection) {
          throw new Error("Collection not found: " + msg.collectionId);
        }
        var currentMode = collection.modes.find(function(m) {
          return m.modeId === msg.modeId;
        });
        if (!currentMode) {
          throw new Error("Mode not found: " + msg.modeId);
        }
        var oldName = currentMode.name;
        collection.renameMode(msg.modeId, msg.newName);
        console.log('\u{1F309} [Desktop Bridge] Mode renamed from "' + oldName + '" to "' + msg.newName + '"');
        var serializedCol = serializeCollection(collection);
        serializedCol.oldName = oldName;
        figma.ui.postMessage({
          type: "RENAME_MODE_RESULT",
          requestId: msg.requestId,
          success: true,
          collection: serializedCol,
          oldName
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Rename mode error:", error);
        figma.ui.postMessage({
          type: "RENAME_MODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "REFRESH_VARIABLES") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Refreshing variables data...");
        var variables = await figma.variables.getLocalVariablesAsync();
        var collections = await figma.variables.getLocalVariableCollectionsAsync();
        var variablesData = {
          success: true,
          timestamp: Date.now(),
          fileKey: figma.fileKey || null,
          variables: variables.map(serializeVariable),
          variableCollections: collections.map(serializeCollection)
        };
        figma.ui.postMessage({
          type: "VARIABLES_DATA",
          data: variablesData
        });
        figma.ui.postMessage({
          type: "REFRESH_VARIABLES_RESULT",
          requestId: msg.requestId,
          success: true,
          data: variablesData
        });
        console.log("\u{1F309} [Desktop Bridge] Variables refreshed:", variables.length, "variables in", collections.length, "collections");
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Refresh variables error:", error);
        figma.ui.postMessage({
          type: "REFRESH_VARIABLES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_COMPONENT") {
      try {
        console.log(`\u{1F309} [Desktop Bridge] Fetching component: ${msg.nodeId}`);
        const node2 = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node2) {
          throw new Error(`Node not found: ${msg.nodeId}`);
        }
        if (node2.type !== "COMPONENT" && node2.type !== "COMPONENT_SET" && node2.type !== "INSTANCE") {
          throw new Error(`Node is not a component. Type: ${node2.type}`);
        }
        const isVariant = node2.type === "COMPONENT" && node2.parent && node2.parent.type === "COMPONENT_SET";
        const componentData = {
          success: true,
          timestamp: Date.now(),
          nodeId: msg.nodeId,
          component: {
            id: node2.id,
            name: node2.name,
            type: node2.type,
            // Variants CAN have their own description
            description: node2.description || null,
            descriptionMarkdown: node2.descriptionMarkdown || null,
            visible: node2.visible,
            locked: node2.locked,
            // Dev Mode annotations
            annotations: node2.annotations || [],
            // Flag to indicate if this is a variant
            isVariant,
            // For component sets and non-variant components only (variants cannot access this)
            componentPropertyDefinitions: node2.type === "COMPONENT_SET" || node2.type === "COMPONENT" && !isVariant ? node2.componentPropertyDefinitions : void 0,
            // Get children info (lightweight) — include SLOT nodes; skip unresolvable slot sublayers
            children: node2.children ? node2.children.reduce((acc, child2) => {
              try {
                var childInfo = { id: child2.id, name: child2.name, type: child2.type };
                if (child2.type === "SLOT") {
                  childInfo.isSlot = true;
                  try {
                    if (child2.componentPropertyReferences && child2.componentPropertyReferences.slotContentId) {
                      childInfo.propertyKey = child2.componentPropertyReferences.slotContentId;
                    }
                  } catch (e2) {
                  }
                  try {
                    childInfo.childCount = child2.children ? child2.children.length : 0;
                  } catch (e2) {
                  }
                }
                acc.push(childInfo);
              } catch (e2) {
              }
              return acc;
            }, []) : void 0
          }
        };
        console.log(`\u{1F309} [Desktop Bridge] Component data ready. Has description: ${!!componentData.component.description}, annotations: ${componentData.component.annotations.length}`);
        figma.ui.postMessage({
          type: "COMPONENT_DATA",
          requestId: msg.requestId,
          // Echo back the request ID
          data: componentData
        });
      } catch (error) {
        console.error(`\u{1F309} [Desktop Bridge] Error fetching component:`, error);
        figma.ui.postMessage({
          type: "COMPONENT_ERROR",
          requestId: msg.requestId,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "ANALYZE_COMPONENT_SET") {
      try {
        let resolveVarId2 = function(id) {
          return varNameMap[id] ? varNameMap[id].name : id;
        }, resolveBoundColor2 = function(bv) {
          if (!bv) return null;
          if (Array.isArray(bv)) {
            return bv.length > 0 && bv[0].id ? resolveVarId2(bv[0].id) : null;
          }
          if (bv.id) return resolveVarId2(bv.id);
          if (bv.color && bv.color.id) return resolveVarId2(bv.color.id);
          return null;
        }, round23 = function(n2) {
          return typeof n2 === "number" && !isNaN(n2) ? Math.round(n2 * 100) / 100 : void 0;
        }, paintSig2 = function(paints, bound) {
          if (!paints || typeof paints === "symbol" || !paints.length) return null;
          var vis = [];
          for (var pi2 = 0; pi2 < paints.length; pi2++) {
            if (paints[pi2].visible !== false) vis.push(pi2);
          }
          if (!vis.length) return null;
          var p2 = paints[vis[0]];
          var tok = null;
          if (p2.boundVariables && p2.boundVariables.color && p2.boundVariables.color.id) tok = resolveVarId2(p2.boundVariables.color.id);
          else if (Array.isArray(bound) && bound[vis[0]] && bound[vis[0]].id) tok = resolveVarId2(bound[vis[0]].id);
          var s;
          if (tok) s = tok;
          else if (p2.type === "SOLID" && p2.color) s = colorHex2(p2.color);
          else if (p2.type && p2.type.indexOf("GRADIENT_") === 0) {
            s = p2.type.slice(9).toLowerCase() + "-gradient(" + (p2.gradientStops || []).map(function(g2) {
              return colorHex2(g2.color);
            }).join(", ") + ")";
          } else s = (p2.type || "paint").toLowerCase();
          if (typeof p2.opacity === "number" && p2.opacity < 1) s += " @" + round23(p2.opacity);
          if (vis.length > 1) s += " +" + (vis.length - 1);
          return s;
        }, radiusSig2 = function(n2) {
          try {
            var bv = n2.boundVariables || {};
            var vals2 = [];
            for (var ri2 = 0; ri2 < CORNERS.length; ri2++) {
              var b2 = bv[CORNERS[ri2]];
              var val = b2 && b2.id ? resolveVarId2(b2.id) : round23(n2[CORNERS[ri2]]);
              if (val === void 0) return void 0;
              vals2.push(val);
            }
            return vals2[0] === vals2[1] && vals2[1] === vals2[2] && vals2[2] === vals2[3] ? vals2[0] : vals2.join(" ");
          } catch (e2) {
            return void 0;
          }
        }, boundTokens2 = function(n2) {
          var out = null;
          try {
            var bv = n2.boundVariables || {};
            for (var bk2 in bv) {
              if (SKIP_BOUND[bk2]) continue;
              var tk = resolveBoundColor2(bv[bk2]);
              if (tk) {
                if (!out) out = {};
                out[bk2] = tk;
              }
            }
          } catch (e2) {
          }
          return out;
        }, diffTokens2 = function(a, b2) {
          a = a || {};
          b2 = b2 || {};
          var out = null;
          var k2;
          for (k2 in a) if (a[k2] !== b2[k2]) {
            if (!out) out = {};
            out[k2] = a[k2];
          }
          for (k2 in b2) if (!(k2 in a)) {
            if (!out) out = {};
            out[k2] = null;
          }
          return out;
        }, shortHash2 = function(str) {
          var h2 = 5381;
          for (var hi2 = 0; hi2 < str.length; hi2++) h2 = (h2 << 5) + h2 + str.charCodeAt(hi2) | 0;
          return (h2 >>> 0).toString(16);
        }, textValue2 = function(v2, fmt) {
          if (v2 === void 0 || v2 === null) return null;
          if (typeof v2 === "symbol") return "mixed";
          return fmt ? fmt(v2) : v2;
        }, unitValue2 = function(u) {
          if (u.unit === "AUTO") return "auto";
          return round23(u.value) + (u.unit === "PERCENT" ? "%" : "px");
        }, colorHex2 = function(c) {
          return "#" + Math.round(c.r * 255).toString(16).padStart(2, "0") + Math.round(c.g * 255).toString(16).padStart(2, "0") + Math.round(c.b * 255).toString(16).padStart(2, "0");
        }, publicSignature2 = function(sig2) {
          var out = {};
          for (var k2 in sig2) {
            if (k2.charAt(0) !== "_") out[k2] = sig2[k2];
          }
          return out;
        }, parseAxes2 = function(name) {
          var out = {};
          var segs = name.split(",");
          for (var si2 = 0; si2 < segs.length; si2++) {
            var kv2 = segs[si2].split("=");
            if (kv2.length === 2) out[kv2[0].trim()] = kv2[1].trim();
          }
          return out;
        };
        var resolveVarId = resolveVarId2, resolveBoundColor = resolveBoundColor2, round2 = round23, paintSig = paintSig2, radiusSig = radiusSig2, boundTokens = boundTokens2, diffTokens = diffTokens2, shortHash = shortHash2, textValue = textValue2, unitValue = unitValue2, colorHex = colorHex2, publicSignature = publicSignature2, parseAxes = parseAxes2;
        console.log("\u{1F309} [Desktop Bridge] Analyzing component set: " + msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) throw new Error("Node not found: " + msg.nodeId);
        if (node.type !== "COMPONENT_SET") throw new Error("Node is not a COMPONENT_SET. Type: " + node.type);
        var varNameMap = {};
        try {
          var allVars = await figma.variables.getLocalVariablesAsync();
          var allColls = await figma.variables.getLocalVariableCollectionsAsync();
          var collMap = {};
          for (var ci = 0; ci < allColls.length; ci++) collMap[allColls[ci].id] = allColls[ci].name;
          for (var vi = 0; vi < allVars.length; vi++) {
            var v = allVars[vi];
            varNameMap[v.id] = { name: v.name, collection: collMap[v.variableCollectionId] || null, type: v.resolvedType };
          }
        } catch (e2) {
        }
        var CORNERS = ["topLeftRadius", "topRightRadius", "bottomRightRadius", "bottomLeftRadius"];
        var SKIP_BOUND = { fills: 1, strokes: 1, effects: 1, componentProperties: 1, textRangeFills: 1, topLeftRadius: 1, topRightRadius: 1, bottomLeftRadius: 1, bottomRightRadius: 1 };
        async function extractSignature(variant2) {
          var sig2 = {};
          var mainChild = null;
          if (variant2.children) {
            for (var i2 = 0; i2 < variant2.children.length; i2++) {
              var child2 = variant2.children[i2];
              try {
                if (child2.visible !== false && child2.type !== "TEXT" && child2.strokes && child2.strokes.length > 0) {
                  mainChild = child2;
                  break;
                }
              } catch (e2) {
              }
            }
            if (!mainChild) {
              for (var i22 = 0; i22 < variant2.children.length; i22++) {
                var c2 = variant2.children[i22];
                try {
                  if (c2.visible !== false && c2.type === "FRAME") {
                    mainChild = c2;
                    break;
                  }
                } catch (e2) {
                }
              }
            }
          }
          if (!mainChild) mainChild = variant2;
          sig2._mainPath = mainChild === variant2 ? null : mainChild.name;
          sig2._textPath = null;
          sig2.width = Math.round(variant2.width * 100) / 100;
          sig2.height = Math.round(variant2.height * 100) / 100;
          sig2.children = variant2.children ? variant2.children.map(function(c) {
            return c.name;
          }) : [];
          if (mainChild) {
            var child2 = mainChild;
            try {
              var bv = child2.boundVariables || {};
              sig2.fillToken = resolveBoundColor2(bv.fills);
              sig2.strokeToken = resolveBoundColor2(bv.strokes);
              sig2.strokeWeight = child2.strokeWeight;
              if (!sig2.fillToken) sig2.fillHex = paintSig2(child2.fills) || void 0;
              if (!sig2.strokeToken) sig2.strokeHex = paintSig2(child2.strokes) || void 0;
              sig2.effects = child2.effects && child2.effects.length > 0 ? child2.effects : null;
              sig2.opacity = child2.opacity < 1 ? Math.round(child2.opacity * 100) / 100 : null;
              var mr = radiusSig2(child2);
              if (mr !== void 0) sig2.cornerRadius = mr;
            } catch (e2) {
            }
            if (child2.children) {
              for (var t = 0; t < child2.children.length; t++) {
                var textChild = child2.children[t];
                if (textChild.type === "TEXT") {
                  sig2._textPath = sig2._mainPath ? sig2._mainPath + " \u203A " + textChild.name : textChild.name;
                  try {
                    var tbv = textChild.boundVariables || {};
                    sig2.textToken = resolveBoundColor2(tbv.fills);
                    if (!sig2.textToken) sig2.textHex = paintSig2(textChild.fills) || void 0;
                  } catch (e2) {
                  }
                  break;
                }
              }
            }
          }
          sig2.visibilityChanges = {};
          sig2._visible = {};
          if (variant2.children) {
            for (var j = 0; j < variant2.children.length; j++) {
              var ch = variant2.children[j];
              try {
                sig2._visible[ch.name] = ch.visible !== false;
                if (!ch.visible) sig2.visibilityChanges[ch.name] = false;
              } catch (e2) {
              }
            }
          }
          sig2.variantOpacity = variant2.opacity < 1 ? Math.round(variant2.opacity * 100) / 100 : null;
          sig2.variantFill = null;
          sig2.variantStroke = null;
          try {
            var vbv = variant2.boundVariables || {};
            sig2.variantFill = paintSig2(variant2.fills, vbv.fills);
            sig2.variantStroke = paintSig2(variant2.strokes, vbv.strokes);
            var vr = radiusSig2(variant2);
            if (vr !== void 0) sig2.variantRadius = vr;
          } catch (e2) {
          }
          sig2._tokens = boundTokens2(variant2);
          sig2._layout = null;
          try {
            if (variant2.layoutMode && variant2.layoutMode !== "NONE") {
              sig2._layout = {
                layoutMode: variant2.layoutMode,
                primaryAxisAlignItems: variant2.primaryAxisAlignItems,
                counterAxisAlignItems: variant2.counterAxisAlignItems,
                itemSpacing: variant2.itemSpacing,
                paddingTop: variant2.paddingTop,
                paddingRight: variant2.paddingRight,
                paddingBottom: variant2.paddingBottom,
                paddingLeft: variant2.paddingLeft
              };
            }
          } catch (e2) {
          }
          sig2._layers = {};
          var layerCount = 0;
          async function walkLayers(parent2, prefix, depth) {
            if (!parent2.children || depth > 4) return;
            var parentAuto = parent2.layoutMode && parent2.layoutMode !== "NONE";
            var seen = {};
            for (var li = 0; li < parent2.children.length && layerCount < 300; li++) {
              var ln = parent2.children[li];
              var nm = ln.name;
              seen[nm] = (seen[nm] || 0) + 1;
              if (seen[nm] > 1) nm = nm + "#" + seen[nm];
              var path = prefix ? prefix + " \u203A " + nm : nm;
              var entry2 = {};
              layerCount++;
              try {
                var lbv = ln.boundVariables || {};
                entry2.fill = paintSig2(ln.fills, lbv.fills);
                entry2.stroke = paintSig2(ln.strokes, lbv.strokes);
                entry2.strokeWeight = entry2.stroke ? typeof ln.strokeWeight === "number" ? ln.strokeWeight : null : null;
                entry2.opacity = ln.opacity < 1 ? Math.round(ln.opacity * 100) / 100 : null;
                entry2.visible = ln.visible !== false;
                entry2.radius = radiusSig2(ln);
                entry2.tokens = boundTokens2(ln);
                entry2.width = round23(ln.width);
                entry2.height = round23(ln.height);
                if (!parentAuto || ln.layoutPositioning === "ABSOLUTE") {
                  entry2.x = round23(ln.x);
                  entry2.y = round23(ln.y);
                }
                entry2.rotation = ln.rotation ? round23(ln.rotation) : void 0;
                if (ln.type === "ELLIPSE" && ln.arcData) {
                  entry2.shape = "arc " + round23(ln.arcData.startingAngle) + " " + round23(ln.arcData.endingAngle) + " " + round23(ln.arcData.innerRadius);
                } else if (ln.type === "VECTOR" && ln.vectorPaths) {
                  entry2.shape = "path#" + shortHash2(JSON.stringify(ln.vectorPaths));
                }
                if (ln.type === "TEXT") {
                  entry2.text = textValue2(ln.characters, function(c) {
                    return c.length > 80 ? c.slice(0, 80) + "\u2026" : c;
                  });
                  entry2.fontSize = textValue2(ln.fontSize, round23);
                  entry2.font = textValue2(ln.fontName, function(f) {
                    return f.family + " " + f.style;
                  });
                  entry2.textDecoration = textValue2(ln.textDecoration);
                  entry2.textCase = textValue2(ln.textCase);
                  entry2.lineHeight = textValue2(ln.lineHeight, unitValue2);
                  entry2.letterSpacing = textValue2(ln.letterSpacing, unitValue2);
                }
              } catch (e2) {
              }
              if (ln.type === "INSTANCE") {
                try {
                  var mc = await ln.getMainComponentAsync();
                  entry2.component = mc ? mc.name : null;
                } catch (e2) {
                }
              }
              sig2._layers[path] = entry2;
              await walkLayers(ln, path, depth + 1);
            }
          }
          await walkLayers(variant2, "", 0);
          return sig2;
        }
        var propDefs = node.componentPropertyDefinitions || {};
        var variantAxes = {};
        var componentProps = {};
        var propKeys = Object.keys(propDefs);
        for (var pk = 0; pk < propKeys.length; pk++) {
          var propKey = propKeys[pk];
          var propDef = propDefs[propKey];
          if (propDef.type === "VARIANT") {
            variantAxes[propKey] = propDef.variantOptions || [];
          } else {
            componentProps[propKey] = {
              type: propDef.type,
              defaultValue: propDef.defaultValue
            };
          }
        }
        var stateMapping = {
          "default": null,
          "hover": ":hover",
          "focus": ":focus-visible",
          "focus-visible": ":focus-visible",
          "focused": ":focus-visible",
          "active": ":active",
          "pressed": ":active",
          "disabled": ':disabled, [aria-disabled="true"]',
          "error": '[aria-invalid="true"]',
          "invalid": '[aria-invalid="true"]',
          "filled": ".has-value",
          "selected": '[aria-selected="true"]',
          "checked": ":checked",
          "loading": '[aria-busy="true"]',
          "readonly": "[readonly]",
          "open": '[aria-expanded="true"]',
          "closed": '[aria-expanded="false"]'
        };
        var variants = node.children || [];
        var defaultVariant = null;
        var stateAxis = null;
        var sizeAxis = null;
        var axisKeys = Object.keys(variantAxes);
        for (var ak = 0; ak < axisKeys.length; ak++) {
          var axisName = axisKeys[ak].toLowerCase();
          var axisValues = variantAxes[axisKeys[ak]];
          if (axisName === "state" || axisName === "status" || axisName === "interaction") {
            stateAxis = axisKeys[ak];
          } else if (axisName === "size" || axisName === "scale") {
            sizeAxis = axisKeys[ak];
          }
        }
        var stateMachine = { states: {}, defaultState: null, cssMapping: {} };
        var defaultSig = null;
        var figmaDefault = null;
        try {
          figmaDefault = node.defaultVariant || null;
        } catch (e2) {
        }
        if (!figmaDefault && variants.length > 0) figmaDefault = variants[0];
        defaultVariant = figmaDefault;
        if (stateAxis && figmaDefault) {
          var restingStates = ["default", "rest", "resting", "enabled", "idle", "normal", "base"];
          var baseAxes = parseAxes2(figmaDefault.name);
          var currentState = (baseAxes[stateAxis] || "").toLowerCase();
          if (restingStates.indexOf(currentState) === -1) {
            for (var di = 0; di < variants.length; di++) {
              var cand = parseAxes2(variants[di].name);
              var sameOtherAxes = true;
              for (var bk in baseAxes) {
                if (bk !== stateAxis && cand[bk] !== baseAxes[bk]) {
                  sameOtherAxes = false;
                  break;
                }
              }
              if (sameOtherAxes && restingStates.indexOf((cand[stateAxis] || "").toLowerCase()) !== -1) {
                defaultVariant = variants[di];
                break;
              }
            }
          }
        }
        if (defaultVariant) {
          defaultSig = await extractSignature(defaultVariant);
        }
        var variantDiffs = [];
        for (var vdi = 0; vdi < variants.length; vdi++) {
          var variant = variants[vdi];
          var sig = await extractSignature(variant);
          var axisParts = variant.name.split(", ");
          var axisValues = {};
          for (var ap = 0; ap < axisParts.length; ap++) {
            var parts = axisParts[ap].split("=");
            if (parts.length === 2) axisValues[parts[0].trim()] = parts[1].trim();
          }
          var stateValue = stateAxis ? axisValues[stateAxis] || "default" : "default";
          var cssSelector = stateMapping[stateValue.toLowerCase()] || null;
          var diff = {};
          if (defaultSig && variant.id !== (defaultVariant ? defaultVariant.id : null)) {
            if (sig.fillToken !== defaultSig.fillToken) diff.fillToken = sig.fillToken || sig.fillHex;
            if (sig.strokeToken !== defaultSig.strokeToken) diff.strokeToken = sig.strokeToken || sig.strokeHex;
            if (sig.strokeWeight !== defaultSig.strokeWeight) diff.strokeWeight = sig.strokeWeight;
            if (sig.textToken !== defaultSig.textToken) diff.textToken = sig.textToken || sig.textHex;
            if (sig.opacity !== defaultSig.opacity) diff.opacity = sig.opacity;
            if (JSON.stringify(sig.effects) !== JSON.stringify(defaultSig.effects)) diff.effects = sig.effects;
            if (sig.width !== defaultSig.width) diff.width = sig.width;
            if (sig.height !== defaultSig.height) diff.height = sig.height;
            if (sig.fillHex !== defaultSig.fillHex && !diff.fillToken) diff.fillHex = sig.fillHex;
            if (sig.strokeHex !== defaultSig.strokeHex && !diff.strokeToken) diff.strokeHex = sig.strokeHex;
            if (sig.textHex !== defaultSig.textHex && !diff.textToken) diff.textHex = sig.textHex;
            if (sig.cornerRadius !== defaultSig.cornerRadius) diff.cornerRadius = sig.cornerRadius === void 0 ? null : sig.cornerRadius;
            if (JSON.stringify(sig.children) !== JSON.stringify(defaultSig.children)) {
              diff.children = {
                count: sig.children.length,
                added: sig.children.filter(function(n2) {
                  return defaultSig.children.indexOf(n2) === -1;
                }),
                removed: defaultSig.children.filter(function(n2) {
                  return sig.children.indexOf(n2) === -1;
                })
              };
            }
            for (var vk in sig._visible) {
              if (Object.prototype.hasOwnProperty.call(defaultSig._visible, vk) && sig._visible[vk] !== defaultSig._visible[vk]) {
                if (!diff.visibilityChanges) diff.visibilityChanges = {};
                diff.visibilityChanges[vk] = sig._visible[vk];
              }
            }
            if ((sig._mainPath || defaultSig._mainPath) && sig.variantOpacity !== defaultSig.variantOpacity) diff.variantOpacity = sig.variantOpacity === null ? 1 : sig.variantOpacity;
            if (sig._mainPath || defaultSig._mainPath) {
              if (sig.variantFill !== defaultSig.variantFill) diff.variantFill = sig.variantFill;
              if (sig.variantStroke !== defaultSig.variantStroke) diff.variantStroke = sig.variantStroke;
              if (sig.variantRadius !== defaultSig.variantRadius) diff.variantRadius = sig.variantRadius === void 0 ? null : sig.variantRadius;
            }
            var tokenDiff = diffTokens2(sig._tokens, defaultSig._tokens);
            if (tokenDiff) diff.tokens = tokenDiff;
            if (sig._layout || defaultSig._layout) {
              var la = sig._layout || {};
              var lb = defaultSig._layout || {};
              var layoutDiff = null;
              var layoutKeys = ["layoutMode", "primaryAxisAlignItems", "counterAxisAlignItems", "itemSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft"];
              for (var lk = 0; lk < layoutKeys.length; lk++) {
                if (la[layoutKeys[lk]] !== lb[layoutKeys[lk]]) {
                  if (!layoutDiff) layoutDiff = {};
                  layoutDiff[layoutKeys[lk]] = la[layoutKeys[lk]] === void 0 ? null : la[layoutKeys[lk]];
                }
              }
              if (layoutDiff) diff.layout = layoutDiff;
            }
            var layerProps = ["fill", "stroke", "strokeWeight", "opacity", "visible", "component", "radius", "width", "height", "x", "y", "rotation", "shape", "text", "fontSize", "font", "textDecoration", "textCase", "lineHeight", "letterSpacing"];
            var mainCovered = { fill: 1, stroke: 1, strokeWeight: 1, opacity: 1, radius: 1 };
            for (var lp in sig._layers) {
              var dl = defaultSig._layers[lp];
              if (!dl) continue;
              var sl = sig._layers[lp];
              var isTop = lp.indexOf(" \u203A ") === -1;
              var ld = null;
              for (var pi = 0; pi < layerProps.length; pi++) {
                var prop = layerProps[pi];
                if (prop === "visible" && isTop) continue;
                if (lp === sig._mainPath && mainCovered[prop]) continue;
                if (lp === sig._textPath && prop === "fill") continue;
                if (sl[prop] !== dl[prop]) {
                  if (!ld) ld = {};
                  ld[prop] = sl[prop] === void 0 ? null : sl[prop];
                }
              }
              var ltd = diffTokens2(sl.tokens, dl.tokens);
              if (ltd) {
                if (!ld) ld = {};
                ld.tokens = ltd;
              }
              if (ld) {
                if (!diff.layers) diff.layers = {};
                diff.layers[lp] = ld;
              }
            }
            var nestedAdded = [];
            var nestedRemoved = [];
            for (var ap2 in sig._layers) {
              if (ap2.indexOf(" \u203A ") !== -1 && !defaultSig._layers[ap2] && nestedAdded.length < 20) nestedAdded.push(ap2);
            }
            for (var rp2 in defaultSig._layers) {
              if (rp2.indexOf(" \u203A ") !== -1 && !sig._layers[rp2] && nestedRemoved.length < 20) nestedRemoved.push(rp2);
            }
            if (nestedAdded.length) diff.layersAdded = nestedAdded;
            if (nestedRemoved.length) diff.layersRemoved = nestedRemoved;
          }
          variantDiffs.push({
            name: variant.name,
            id: variant.id,
            axes: axisValues,
            state: stateValue,
            cssSelector,
            diffFromDefault: Object.keys(diff).length > 0 ? diff : null,
            signature: publicSignature2(sig)
          });
          if (cssSelector) {
            stateMachine.cssMapping[stateValue] = cssSelector;
          }
          if (!stateMachine.states[stateValue]) {
            stateMachine.states[stateValue] = [];
          }
          stateMachine.states[stateValue].push(variant.id);
        }
        if (defaultVariant) {
          var defaultAxes = parseAxes2(defaultVariant.name);
          stateMachine.defaultState = stateAxis ? defaultAxes[stateAxis] || "default" : "default";
          stateMachine.defaultVariant = { id: defaultVariant.id, name: defaultVariant.name };
          stateMachine.defaultSignature = publicSignature2(defaultSig);
        }
        var result = {
          nodeId: node.id,
          nodeName: node.name,
          variantCount: variants.length,
          variantAxes,
          componentProps,
          slots: extractSlots(node),
          stateMachine,
          variants: variantDiffs,
          ai_instruction: "Use cssMapping to implement interaction states. diffFromDefault shows only what changes per state \u2014 apply these as CSS pseudo-class or attribute overrides. componentProps maps to React/Vue component props (BOOLEAN \u2192 boolean prop, TEXT \u2192 string prop, INSTANCE_SWAP \u2192 ReactNode/slot prop). slots lists Figma SLOT properties \u2014 implement each as a named slot / children prop (React: {children} or a named ReactNode prop; Web Components: <slot name>); preferredValues lists the components a slot accepts, and limitViolations flags content that breaks the slot's min/max rules. To populate a slot on an instance, use figma_append_to_slot (not figma_set_instance_properties)."
        };
        console.log("\u{1F309} [Desktop Bridge] Component set analysis complete. " + variants.length + " variants, " + Object.keys(stateMachine.cssMapping).length + " CSS mappings");
        figma.ui.postMessage({
          type: "ANALYZE_COMPONENT_SET_RESULT",
          requestId: msg.requestId,
          success: true,
          data: result
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Analyze component set error:", errorMsg);
        figma.ui.postMessage({
          type: "ANALYZE_COMPONENT_SET_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "DEEP_GET_COMPONENT") {
      try {
        let resolveBoundVars2 = function(bv) {
          if (!bv) return null;
          var resolved = {};
          var keys2 = Object.keys(bv);
          for (var k2 = 0; k2 < keys2.length; k2++) {
            var prop2 = keys2[k2];
            var binding = bv[prop2];
            if (Array.isArray(binding)) {
              resolved[prop2] = [];
              for (var bi = 0; bi < binding.length; bi++) {
                var b2 = binding[bi];
                if (b2 && b2.id) {
                  var info = varNameMap[b2.id];
                  resolved[prop2].push(info ? { id: b2.id, name: info.name, collection: info.collection, resolvedType: info.resolvedType, codeSyntax: info.codeSyntax } : { id: b2.id });
                }
              }
            } else if (binding && binding.id) {
              var info = varNameMap[binding.id];
              resolved[prop2] = info ? { id: binding.id, name: info.name, collection: info.collection, resolvedType: info.resolvedType, codeSyntax: info.codeSyntax } : { id: binding.id };
            }
          }
          return Object.keys(resolved).length > 0 ? resolved : null;
        }, extractNodeProps2 = function(n2) {
          var props2 = {};
          if (n2.layoutMode) props2.layoutMode = n2.layoutMode;
          if (n2.primaryAxisSizingMode) props2.primaryAxisSizingMode = n2.primaryAxisSizingMode;
          if (n2.counterAxisSizingMode) props2.counterAxisSizingMode = n2.counterAxisSizingMode;
          if (n2.layoutSizingHorizontal) props2.layoutSizingHorizontal = n2.layoutSizingHorizontal;
          if (n2.layoutSizingVertical) props2.layoutSizingVertical = n2.layoutSizingVertical;
          if (n2.primaryAxisAlignItems) props2.primaryAxisAlignItems = n2.primaryAxisAlignItems;
          if (n2.counterAxisAlignItems) props2.counterAxisAlignItems = n2.counterAxisAlignItems;
          if (n2.paddingLeft !== void 0 && n2.paddingLeft !== 0) props2.paddingLeft = n2.paddingLeft;
          if (n2.paddingRight !== void 0 && n2.paddingRight !== 0) props2.paddingRight = n2.paddingRight;
          if (n2.paddingTop !== void 0 && n2.paddingTop !== 0) props2.paddingTop = n2.paddingTop;
          if (n2.paddingBottom !== void 0 && n2.paddingBottom !== 0) props2.paddingBottom = n2.paddingBottom;
          if (n2.itemSpacing !== void 0 && n2.itemSpacing !== 0) props2.itemSpacing = n2.itemSpacing;
          if (n2.counterAxisSpacing !== void 0 && n2.counterAxisSpacing !== 0) props2.counterAxisSpacing = n2.counterAxisSpacing;
          if (n2.layoutWrap && n2.layoutWrap !== "NO_WRAP") props2.layoutWrap = n2.layoutWrap;
          if (n2.minWidth !== void 0) props2.minWidth = n2.minWidth;
          if (n2.maxWidth !== void 0) props2.maxWidth = n2.maxWidth;
          if (n2.minHeight !== void 0) props2.minHeight = n2.minHeight;
          if (n2.maxHeight !== void 0) props2.maxHeight = n2.maxHeight;
          if (n2.clipsContent) props2.clipsContent = true;
          try {
            if (n2.fills && n2.fills !== figma.mixed && n2.fills.length > 0) props2.fills = n2.fills;
          } catch (e2) {
          }
          try {
            if (n2.strokes && n2.strokes.length > 0) props2.strokes = n2.strokes;
          } catch (e2) {
          }
          if (n2.strokeWeight !== void 0 && n2.strokeWeight !== 0 && n2.strokeWeight !== figma.mixed) props2.strokeWeight = n2.strokeWeight;
          if (n2.cornerRadius !== void 0 && n2.cornerRadius !== 0 && n2.cornerRadius !== figma.mixed) props2.cornerRadius = n2.cornerRadius;
          try {
            if (n2.effects && n2.effects.length > 0) props2.effects = n2.effects;
          } catch (e2) {
          }
          if (n2.opacity !== void 0 && n2.opacity < 1) props2.opacity = n2.opacity;
          try {
            if (n2.cornerRadius === figma.mixed) {
              props2.cornerRadius = "MIXED";
              props2.cornerRadiuses = {
                topLeft: n2.topLeftRadius,
                topRight: n2.topRightRadius,
                bottomRight: n2.bottomRightRadius,
                bottomLeft: n2.bottomLeftRadius
              };
            }
          } catch (e2) {
          }
          try {
            if (n2.strokeWeight === figma.mixed) {
              props2.strokeWeight = "MIXED";
              props2.strokeWeights = {
                top: n2.strokeTopWeight,
                right: n2.strokeRightWeight,
                bottom: n2.strokeBottomWeight,
                left: n2.strokeLeftWeight
              };
            }
          } catch (e2) {
          }
          if (n2.type === "TEXT") {
            try {
              props2.characters = n2.characters;
            } catch (e2) {
            }
            try {
              if (n2.fontSize !== figma.mixed) props2.fontSize = n2.fontSize;
            } catch (e2) {
            }
            try {
              if (n2.fontName !== figma.mixed) {
                props2.fontFamily = n2.fontName.family;
                props2.fontStyle = n2.fontName.style;
              }
            } catch (e2) {
            }
            try {
              if (n2.fontWeight !== figma.mixed) props2.fontWeight = n2.fontWeight;
            } catch (e2) {
            }
            try {
              if (n2.lineHeight !== figma.mixed) props2.lineHeight = n2.lineHeight;
            } catch (e2) {
            }
            try {
              if (n2.letterSpacing !== figma.mixed) props2.letterSpacing = n2.letterSpacing;
            } catch (e2) {
            }
            try {
              if (n2.textAlignHorizontal) props2.textAlignHorizontal = n2.textAlignHorizontal;
            } catch (e2) {
            }
            try {
              if (n2.textAlignVertical) props2.textAlignVertical = n2.textAlignVertical;
            } catch (e2) {
            }
            try {
              if (n2.textAutoResize && n2.textAutoResize !== "NONE") props2.textAutoResize = n2.textAutoResize;
            } catch (e2) {
            }
            try {
              if (n2.textTruncation && n2.textTruncation !== "DISABLED") props2.textTruncation = n2.textTruncation;
            } catch (e2) {
            }
            try {
              if (n2.textCase && n2.textCase !== "ORIGINAL") props2.textCase = n2.textCase;
            } catch (e2) {
            }
            try {
              if (n2.textDecoration && n2.textDecoration !== "NONE") props2.textDecoration = n2.textDecoration;
            } catch (e2) {
            }
            try {
              var _typoFields = ["fontName", "fontSize", "fontWeight", "textDecoration", "textCase", "lineHeight", "letterSpacing", "fills", "textStyleId", "fillStyleId"];
              var _anyMixed = false;
              for (var _ti = 0; _ti < _typoFields.length; _ti++) {
                try {
                  if (n2[_typoFields[_ti]] === figma.mixed) {
                    _anyMixed = true;
                    break;
                  }
                } catch (e2) {
                }
              }
              if (_anyMixed && typeof n2.getStyledTextSegments === "function") {
                props2.styledSegments = n2.getStyledTextSegments(_typoFields).map(function(s) {
                  var o = { characters: s.characters, start: s.start, end: s.end };
                  try {
                    if (s.fontName) {
                      o.fontFamily = s.fontName.family;
                      o.fontStyle = s.fontName.style;
                    }
                  } catch (e3) {
                  }
                  if (s.fontSize !== void 0) o.fontSize = s.fontSize;
                  if (s.fontWeight !== void 0) o.fontWeight = s.fontWeight;
                  if (s.lineHeight !== void 0) o.lineHeight = s.lineHeight;
                  if (s.letterSpacing !== void 0) o.letterSpacing = s.letterSpacing;
                  if (s.textDecoration !== void 0) o.textDecoration = s.textDecoration;
                  if (s.textCase !== void 0) o.textCase = s.textCase;
                  if (s.fills !== void 0) o.fills = s.fills;
                  if (s.textStyleId) o.textStyleId = s.textStyleId;
                  if (s.fillStyleId) o.fillStyleId = s.fillStyleId;
                  return o;
                });
              }
            } catch (e2) {
            }
          }
          try {
            var resolved = resolveBoundVars2(n2.boundVariables);
            if (resolved) props2.boundVariables = resolved;
          } catch (e2) {
          }
          try {
            if (n2.reactions && n2.reactions.length > 0) {
              props2.reactions = n2.reactions.map(function(r2) {
                var reaction = { trigger: r2.trigger };
                if (r2.action) {
                  reaction.action = { type: r2.action.type };
                  if (r2.action.navigation) reaction.action.navigation = r2.action.navigation;
                  if (r2.action.transition) reaction.action.transition = r2.action.transition;
                  if (r2.action.destinationId) reaction.action.destinationId = r2.action.destinationId;
                }
                return reaction;
              });
            }
          } catch (e2) {
          }
          try {
            if (n2.annotations && n2.annotations.length > 0) {
              props2.annotations = n2.annotations.map(function(a) {
                var ann2 = {};
                if (a.labelMarkdown) ann2.labelMarkdown = a.labelMarkdown;
                else if (a.label) ann2.label = a.label;
                if (a.properties) ann2.properties = a.properties;
                if (a.categoryId) ann2.categoryId = a.categoryId;
                return ann2;
              });
            }
          } catch (e2) {
          }
          if (n2.type === "INSTANCE") {
            try {
              if (n2.mainComponent) {
                props2.mainComponent = {
                  id: n2.mainComponent.id,
                  name: n2.mainComponent.name,
                  key: n2.mainComponent.key || null,
                  isVariant: n2.mainComponent.parent && n2.mainComponent.parent.type === "COMPONENT_SET"
                };
                if (props2.mainComponent.isVariant && n2.mainComponent.parent) {
                  props2.mainComponent.componentSetName = n2.mainComponent.parent.name;
                  props2.mainComponent.componentSetId = n2.mainComponent.parent.id;
                }
              }
            } catch (e2) {
            }
            try {
              if (n2.componentProperties) props2.componentProperties = n2.componentProperties;
            } catch (e2) {
            }
          }
          if (n2.type === "COMPONENT_SET" || n2.type === "COMPONENT") {
            try {
              if (n2.componentPropertyDefinitions) props2.componentPropertyDefinitions = n2.componentPropertyDefinitions;
            } catch (e2) {
            }
            try {
              var devSlots = extractSlots(n2);
              if (devSlots.length) props2.slots = devSlots;
            } catch (e2) {
            }
            if (n2.type === "COMPONENT" && n2.variantProperties) {
              props2.variantProperties = n2.variantProperties;
            }
          }
          try {
            props2.width = Math.round(n2.width);
            props2.height = Math.round(n2.height);
          } catch (e2) {
          }
          return props2;
        }, walkNode2 = function(n2, currentDepth) {
          var nodeData = {
            id: n2.id,
            name: n2.name,
            type: n2.type,
            visible: n2.visible
          };
          if (!n2.visible && n2.type !== "COMPONENT") {
            nodeData._hidden = true;
            return nodeData;
          }
          var props2 = extractNodeProps2(n2);
          var propKeys2 = Object.keys(props2);
          for (var pk2 = 0; pk2 < propKeys2.length; pk2++) {
            nodeData[propKeys2[pk2]] = props2[propKeys2[pk2]];
          }
          if (n2.children && currentDepth < maxDepth) {
            nodeData.children = [];
            for (var i2 = 0; i2 < n2.children.length; i2++) {
              try {
                nodeData.children.push(walkNode2(n2.children[i2], currentDepth + 1));
              } catch (e2) {
              }
            }
          } else if (n2.children) {
            nodeData.childCount = n2.children.length;
            nodeData._depthLimitReached = true;
          }
          return nodeData;
        };
        var resolveBoundVars = resolveBoundVars2, extractNodeProps = extractNodeProps2, walkNode = walkNode2;
        var maxDepth = msg.depth;
        if (maxDepth === void 0 || maxDepth === null) maxDepth = 10;
        if (maxDepth <= 0) maxDepth = Infinity;
        console.log("\u{1F309} [Desktop Bridge] Deep component fetch: " + msg.nodeId + " (depth: " + maxDepth + ")");
        var rootNode = await figma.getNodeByIdAsync(msg.nodeId);
        if (!rootNode) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        var varNameMap = {};
        try {
          var allVars = await figma.variables.getLocalVariablesAsync();
          var allCollections = await figma.variables.getLocalVariableCollectionsAsync();
          var collectionMap = {};
          for (var ci = 0; ci < allCollections.length; ci++) {
            collectionMap[allCollections[ci].id] = allCollections[ci].name;
          }
          for (var vi = 0; vi < allVars.length; vi++) {
            var v = allVars[vi];
            varNameMap[v.id] = {
              name: v.name,
              resolvedType: v.resolvedType,
              collection: collectionMap[v.variableCollectionId] || null,
              scopes: v.scopes || [],
              codeSyntax: v.codeSyntax || {}
            };
          }
        } catch (e2) {
          console.log("\u{1F309} [Desktop Bridge] Could not build variable map: " + e2.message);
        }
        var result = walkNode2(rootNode, 0);
        result._variableMapSize = Object.keys(varNameMap).length;
        result._maxDepthUsed = maxDepth === Infinity ? "unlimited" : maxDepth;
        var resultJson = JSON.stringify(result, function(key, val) {
          return typeof val === "symbol" ? "MIXED" : val;
        });
        console.log("\u{1F309} [Desktop Bridge] Deep component data: " + Math.round(resultJson.length / 1024) + "KB, vars resolved: " + Object.keys(varNameMap).length);
        figma.ui.postMessage({
          type: "DEEP_GET_COMPONENT_RESULT",
          requestId: msg.requestId,
          success: true,
          data: JSON.parse(resultJson)
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Deep component error:", errorMsg);
        figma.ui.postMessage({
          type: "DEEP_GET_COMPONENT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "GET_LOCAL_COMPONENTS") {
      try {
        let extractComponentData2 = function(node2, isPartOfSet) {
          var data = {
            key: node2.key,
            nodeId: node2.id,
            name: node2.name,
            type: node2.type,
            description: node2.description || null,
            width: node2.width,
            height: node2.height
          };
          if (!isPartOfSet && node2.componentPropertyDefinitions) {
            data.properties = [];
            var propDefs2 = node2.componentPropertyDefinitions;
            for (var propName2 in propDefs2) {
              if (propDefs2.hasOwnProperty(propName2)) {
                var propDef2 = propDefs2[propName2];
                data.properties.push({
                  name: propName2,
                  type: propDef2.type,
                  defaultValue: propDef2.defaultValue
                });
              }
            }
          }
          var compSlots = extractSlots(node2);
          if (compSlots.length) data.slots = compSlots;
          return data;
        }, extractComponentSetData2 = function(node2) {
          var setPropDefs = node2.componentPropertyDefinitions;
          var variantAxes2 = {};
          var variants2 = [];
          if (node2.children) {
            node2.children.forEach(function(child2) {
              try {
                if (child2.type === "COMPONENT") {
                  var variantProps = {};
                  var parts2 = child2.name.split(",").map(function(p2) {
                    return p2.trim();
                  });
                  parts2.forEach(function(part) {
                    var kv2 = part.split("=");
                    if (kv2.length === 2) {
                      var key = kv2[0].trim();
                      var value2 = kv2[1].trim();
                      variantProps[key] = value2;
                      if (!variantAxes2[key]) {
                        variantAxes2[key] = [];
                      }
                      if (variantAxes2[key].indexOf(value2) === -1) {
                        variantAxes2[key].push(value2);
                      }
                    }
                  });
                  variants2.push({
                    key: child2.key,
                    nodeId: child2.id,
                    name: child2.name,
                    description: child2.description || null,
                    variantProperties: variantProps,
                    width: child2.width,
                    height: child2.height
                  });
                }
              } catch (e2) {
              }
            });
          }
          var axes = [];
          for (var axisName2 in variantAxes2) {
            if (variantAxes2.hasOwnProperty(axisName2)) {
              axes.push({
                name: axisName2,
                values: variantAxes2[axisName2]
              });
            }
          }
          return {
            key: node2.key,
            nodeId: node2.id,
            name: node2.name,
            type: "COMPONENT_SET",
            description: node2.description || null,
            variantAxes: axes,
            variants: variants2,
            defaultVariant: variants2.length > 0 ? variants2[0] : null,
            properties: setPropDefs ? Object.keys(setPropDefs).map(function(propName2) {
              var propDef2 = setPropDefs[propName2];
              return {
                name: propName2,
                type: propDef2.type,
                defaultValue: propDef2.defaultValue
              };
            }) : [],
            slots: extractSlots(node2)
          };
        };
        var extractComponentData = extractComponentData2, extractComponentSetData = extractComponentSetData2;
        console.log("\u{1F309} [Desktop Bridge] Fetching all local components for manifest...");
        var components = [];
        var componentSets = [];
        console.log("\u{1F309} [Desktop Bridge] Loading all pages...");
        await figma.loadAllPagesAsync();
        var found = figma.root.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] });
        console.log("\u{1F309} [Desktop Bridge] Found " + found.length + " component nodes; extracting...");
        for (var fi = 0; fi < found.length; fi++) {
          var fnode = found[fi];
          try {
            if (fnode.type === "COMPONENT_SET") {
              componentSets.push(extractComponentSetData2(fnode));
            } else if (!fnode.parent || fnode.parent.type !== "COMPONENT_SET") {
              components.push(extractComponentData2(fnode, false));
            }
          } catch (e2) {
          }
        }
        console.log("\u{1F309} [Desktop Bridge] Found " + components.length + " components and " + componentSets.length + " component sets");
        figma.ui.postMessage({
          type: "GET_LOCAL_COMPONENTS_RESULT",
          requestId: msg.requestId,
          success: true,
          data: {
            components,
            componentSets,
            totalComponents: components.length,
            totalComponentSets: componentSets.length,
            // Include file metadata for context verification
            fileName: figma.root.name,
            fileKey: figma.fileKey || null,
            timestamp: Date.now()
          }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Get local components error:", errorMsg);
        figma.ui.postMessage({
          type: "GET_LOCAL_COMPONENTS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "INSTANTIATE_COMPONENT") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Instantiating component:", msg.componentKey || msg.nodeId);
        var component = null;
        var instance = null;
        if (msg.componentKey) {
          try {
            var importResult = await Promise.race([
              figma.importComponentByKeyAsync(msg.componentKey),
              new Promise(function(_, reject) {
                setTimeout(function() {
                  reject(new Error("Import timed out after 15s \u2014 component may not be published to a team library"));
                }, 15e3);
              })
            ]);
            component = importResult;
          } catch (importError) {
            var importErrMsg = importError && importError.message ? importError.message : String(importError);
            console.log("\u{1F309} [Desktop Bridge] importComponentByKeyAsync failed: " + importErrMsg);
          }
          if (!component) {
            try {
              var setResult = await Promise.race([
                figma.importComponentSetByKeyAsync(msg.componentKey),
                new Promise(function(_, reject) {
                  setTimeout(function() {
                    reject(new Error("ComponentSet import timed out after 15s"));
                  }, 15e3);
                })
              ]);
              if (setResult && setResult.type === "COMPONENT_SET") {
                console.log('\u{1F309} [Desktop Bridge] Imported component set "' + setResult.name + '" with ' + setResult.children.length + " variants");
                component = setResult.defaultVariant || setResult.children[0];
              }
            } catch (setError) {
              var setErrMsg = setError && setError.message ? setError.message : String(setError);
              console.log("\u{1F309} [Desktop Bridge] importComponentSetByKeyAsync also failed: " + setErrMsg + ", trying local...");
            }
          }
        }
        if (!component && msg.nodeId) {
          var node = await figma.getNodeByIdAsync(msg.nodeId);
          if (node) {
            if (node.type === "COMPONENT") {
              component = node;
            } else if (node.type === "COMPONENT_SET") {
              if (msg.variant && node.children && node.children.length > 0) {
                var variantParts = [];
                for (var prop in msg.variant) {
                  if (msg.variant.hasOwnProperty(prop)) {
                    variantParts.push(prop + "=" + msg.variant[prop]);
                  }
                }
                var targetVariantName = variantParts.join(", ");
                console.log("\u{1F309} [Desktop Bridge] Looking for variant:", targetVariantName);
                for (var i = 0; i < node.children.length; i++) {
                  var child = node.children[i];
                  if (child.type === "COMPONENT" && child.name === targetVariantName) {
                    component = child;
                    console.log("\u{1F309} [Desktop Bridge] Found exact variant match");
                    break;
                  }
                }
                if (!component) {
                  for (var i = 0; i < node.children.length; i++) {
                    var child = node.children[i];
                    if (child.type === "COMPONENT") {
                      var matches = true;
                      for (var prop in msg.variant) {
                        if (msg.variant.hasOwnProperty(prop)) {
                          var expected = prop + "=" + msg.variant[prop];
                          if (child.name.indexOf(expected) === -1) {
                            matches = false;
                            break;
                          }
                        }
                      }
                      if (matches) {
                        component = child;
                        console.log("\u{1F309} [Desktop Bridge] Found partial variant match:", child.name);
                        break;
                      }
                    }
                  }
                }
              }
              if (!component && node.children && node.children.length > 0) {
                component = node.children[0];
                console.log("\u{1F309} [Desktop Bridge] Using default variant:", component.name);
              }
            }
          }
        }
        if (!component) {
          var errorParts = ["Component not found."];
          if (msg.componentKey && !msg.nodeId) {
            errorParts.push('Component key "' + msg.componentKey + '" not found. Note: componentKey only works for components from published libraries. For local/unpublished components, you must provide nodeId instead.');
          } else if (msg.componentKey && msg.nodeId) {
            errorParts.push('Neither componentKey "' + msg.componentKey + '" nor nodeId "' + msg.nodeId + '" resolved to a valid component. The identifiers may be stale from a previous session.');
          } else if (msg.nodeId) {
            errorParts.push('NodeId "' + msg.nodeId + '" does not exist in this file. NodeIds are session-specific and become stale when Figma restarts or the file is closed.');
          } else {
            errorParts.push("No componentKey or nodeId was provided.");
          }
          errorParts.push("SOLUTION: Call figma_search_components to get fresh identifiers, then pass BOTH componentKey AND nodeId together for reliable instantiation.");
          throw new Error(errorParts.join(" "));
        }
        instance = component.createInstance();
        if (msg.position) {
          instance.x = msg.position.x || 0;
          instance.y = msg.position.y || 0;
        }
        if (msg.size) {
          instance.resize(msg.size.width, msg.size.height);
        }
        await loadFontsForNode(instance);
        var overrideWarnings = [];
        if (msg.overrides) {
          var instanceProps = {};
          try {
            instanceProps = instance.componentProperties || {};
          } catch (e2) {
            instanceProps = {};
          }
          for (var propName in msg.overrides) {
            if (msg.overrides.hasOwnProperty(propName)) {
              var resolvedName = resolvePropertyName(instanceProps, propName);
              try {
                var propsObj = {};
                propsObj[resolvedName || propName] = msg.overrides[propName];
                instance.setProperties(propsObj);
              } catch (propError) {
                var pMsg = propError && propError.message ? propError.message : String(propError);
                console.warn("\u{1F309} [Desktop Bridge] Could not set property " + propName + ":", pMsg);
                overrideWarnings.push('override "' + propName + '" failed: ' + pMsg);
              }
            }
          }
        }
        if (msg.variant) {
          try {
            instance.setProperties(msg.variant);
          } catch (variantError) {
            var vMsg = variantError && variantError.message ? variantError.message : String(variantError);
            console.warn("\u{1F309} [Desktop Bridge] Could not set variant:", vMsg);
            overrideWarnings.push("variant selection failed: " + vMsg);
          }
        }
        if (msg.parentId) {
          var parent = await figma.getNodeByIdAsync(msg.parentId);
          if (parent && "appendChild" in parent) {
            parent.appendChild(instance);
          } else {
            overrideWarnings.push('parentId "' + msg.parentId + '" not found or cannot accept children; instance placed on current page');
          }
        }
        console.log("\u{1F309} [Desktop Bridge] Component instantiated:", instance.id);
        figma.ui.postMessage({
          type: "INSTANTIATE_COMPONENT_RESULT",
          requestId: msg.requestId,
          success: true,
          instance: {
            id: instance.id,
            name: instance.name,
            x: instance.x,
            y: instance.y,
            width: instance.width,
            height: instance.height
          },
          warnings: overrideWarnings.length ? overrideWarnings : void 0
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Instantiate component error:", errorMsg);
        figma.ui.postMessage({
          type: "INSTANTIATE_COMPONENT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "CREATE_COMPONENT_SET") {
      try {
        let rollbackComponentSetWork2 = function() {
          for (var rc = 0; rc < createdClones.length; rc++) {
            try {
              createdClones[rc].remove();
            } catch (e2) {
            }
          }
          createdClones = [];
          if (renamedBase && originalBaseName !== null) {
            try {
              renamedBase.name = originalBaseName;
            } catch (e2) {
            }
            renamedBase = null;
          }
          for (var rn = 0; rn < renamedNodes.length; rn++) {
            try {
              renamedNodes[rn].node.name = renamedNodes[rn].originalName;
            } catch (e2) {
            }
          }
          renamedNodes = [];
        }, comboName2 = function(combo, axisOrder2) {
          var parts2 = [];
          for (var a = 0; a < axisOrder2.length; a++) {
            parts2.push(axisOrder2[a] + "=" + combo[axisOrder2[a]]);
          }
          return parts2.join(", ");
        };
        var rollbackComponentSetWork = rollbackComponentSetWork2, comboName = comboName2;
        console.log("\u{1F309} [Desktop Bridge] Creating component set:", msg.name || msg.baseComponentId || msg.componentIds && msg.componentIds.length + " components");
        var MAX_VARIANTS = 100;
        var setWarnings = [];
        var createdClones = [];
        var renamedBase = null;
        var originalBaseName = null;
        var renamedNodes = [];
        var combineDone = false;
        var variantNodes = [];
        if (msg.baseComponentId) {
          if (!msg.properties || Object.keys(msg.properties).length === 0) {
            throw new Error('properties is required with baseComponentId. Example: { "State": ["default", "hover"], "Size": ["sm", "lg"] }');
          }
          var base = await figma.getNodeByIdAsync(msg.baseComponentId);
          if (!base) throw new Error("Base component not found: " + msg.baseComponentId + ". NodeIds are session-specific \u2014 re-search components to get fresh IDs.");
          if (base.type !== "COMPONENT") {
            throw new Error("baseComponentId must be a COMPONENT node, got " + base.type + ". To convert a frame, use figma_execute with figma.createComponentFromNode(frame) first.");
          }
          if (base.parent && base.parent.type === "COMPONENT_SET") {
            throw new Error('Base component is already a variant inside component set "' + base.parent.name + '". Use a standalone component.');
          }
          var axisOrder = [];
          var axisValues = {};
          for (var axis in msg.properties) {
            if (msg.properties.hasOwnProperty(axis)) {
              var vals = msg.properties[axis];
              if (!vals || !vals.length) throw new Error('Property axis "' + axis + '" has no values');
              var uniq = {};
              for (var vv = 0; vv < vals.length; vv++) {
                var sval = String(vals[vv]);
                if (sval.indexOf("=") !== -1 || sval.indexOf(",") !== -1) {
                  throw new Error('Variant value "' + sval + '" (axis "' + axis + '") must not contain "=" or "," \u2014 Figma parses variant names on those characters');
                }
                if (uniq[sval]) throw new Error('Duplicate value "' + sval + '" in axis "' + axis + '"');
                uniq[sval] = true;
              }
              if (axis.indexOf("=") !== -1 || axis.indexOf(",") !== -1) {
                throw new Error('Property name "' + axis + '" must not contain "=" or ","');
              }
              axisOrder.push(axis);
              axisValues[axis] = vals.map(String);
            }
          }
          var combos = [{}];
          for (var ai = 0; ai < axisOrder.length; ai++) {
            var nextCombos = [];
            var axisName = axisOrder[ai];
            for (var ci = 0; ci < combos.length; ci++) {
              for (var vi2 = 0; vi2 < axisValues[axisName].length; vi2++) {
                var extended = {};
                for (var k in combos[ci]) {
                  if (combos[ci].hasOwnProperty(k)) extended[k] = combos[ci][k];
                }
                extended[axisName] = axisValues[axisName][vi2];
                nextCombos.push(extended);
              }
            }
            combos = nextCombos;
          }
          if (combos.length > MAX_VARIANTS) {
            throw new Error("Requested " + combos.length + " variants \u2014 capped at " + MAX_VARIANTS + ". Split into multiple sets or reduce axis values.");
          }
          var baseX = base.x;
          var baseY = base.y;
          var stepY = Math.ceil(base.height) + 40;
          originalBaseName = base.name;
          renamedBase = base;
          base.name = comboName2(combos[0], axisOrder);
          variantNodes.push(base);
          for (var ci2 = 1; ci2 < combos.length; ci2++) {
            var clone = base.clone();
            clone.name = comboName2(combos[ci2], axisOrder);
            clone.x = baseX;
            clone.y = baseY + ci2 * stepY;
            createdClones.push(clone);
            variantNodes.push(clone);
          }
        } else if (msg.componentIds && msg.componentIds.length) {
          if (msg.componentIds.length > MAX_VARIANTS) {
            throw new Error("Requested " + msg.componentIds.length + " variants \u2014 capped at " + MAX_VARIANTS + ".");
          }
          if (msg.variantProperties && msg.variantProperties.length !== msg.componentIds.length) {
            throw new Error("variantProperties length (" + msg.variantProperties.length + ") must match componentIds length (" + msg.componentIds.length + ")");
          }
          for (var ni = 0; ni < msg.componentIds.length; ni++) {
            var node = await figma.getNodeByIdAsync(msg.componentIds[ni]);
            if (!node) throw new Error("Component not found: " + msg.componentIds[ni] + ". NodeIds are session-specific \u2014 re-search components to get fresh IDs.");
            if (node.type !== "COMPONENT") {
              throw new Error("Node " + msg.componentIds[ni] + " is a " + node.type + ", not a COMPONENT. All componentIds must reference COMPONENT nodes.");
            }
            if (node.parent && node.parent.type === "COMPONENT_SET") {
              throw new Error('Component "' + node.name + '" (' + node.id + ') is already a variant in set "' + node.parent.name + '". Components can only belong to one set.');
            }
            if (msg.variantProperties) {
              var props = msg.variantProperties[ni];
              var propKeys = Object.keys(props);
              if (!propKeys.length) throw new Error("variantProperties[" + ni + '] is empty \u2014 each entry needs at least one property (e.g. { "State": "hover" })');
              for (var pk = 0; pk < propKeys.length; pk++) {
                var propName = propKeys[pk];
                var propValue = String(props[propName]);
                if (propName.indexOf("=") !== -1 || propName.indexOf(",") !== -1) {
                  throw new Error('Property name "' + propName + '" (variantProperties[' + ni + ']) must not contain "=" or "," \u2014 Figma parses variant names on those characters');
                }
                if (propValue.indexOf("=") !== -1 || propValue.indexOf(",") !== -1) {
                  throw new Error('Variant value "' + propValue + '" (property "' + propName + '", variantProperties[' + ni + ']) must not contain "=" or "," \u2014 Figma parses variant names on those characters');
                }
              }
              renamedNodes.push({ node, originalName: node.name });
              variantNodes.push(node);
              node.name = comboName2(props, propKeys);
            } else {
              variantNodes.push(node);
              if (node.name.indexOf("=") === -1) {
                setWarnings.push('Component "' + node.name + '" is not named "Prop=Value" \u2014 Figma will file it under "Property 1=' + node.name + '". Pass variantProperties to control naming.');
              }
            }
          }
          var nameSeen = {};
          for (var dn = 0; dn < variantNodes.length; dn++) {
            if (nameSeen[variantNodes[dn].name]) {
              throw new Error('Two variants would have identical properties: "' + variantNodes[dn].name + '". Each variant needs a unique property combination.');
            }
            nameSeen[variantNodes[dn].name] = true;
          }
        } else {
          throw new Error("Provide either baseComponentId + properties (generate variants) or componentIds (combine existing components).");
        }
        var setParent = figma.currentPage;
        if (msg.parentId) {
          var requestedParent = await figma.getNodeByIdAsync(msg.parentId);
          if (requestedParent && typeof requestedParent.appendChild === "function" && requestedParent.type !== "COMPONENT" && requestedParent.type !== "COMPONENT_SET" && requestedParent.type !== "INSTANCE") {
            setParent = requestedParent;
          } else {
            setWarnings.push('parentId "' + msg.parentId + '" not found or cannot contain a component set; created on the current page instead');
          }
        }
        var componentSet = figma.combineAsVariants(variantNodes, setParent);
        combineDone = true;
        if (msg.name) componentSet.name = msg.name;
        if (msg.position) {
          componentSet.x = msg.position.x || 0;
          componentSet.y = msg.position.y || 0;
        }
        var propertyDefinitions = {};
        try {
          var defs = componentSet.componentPropertyDefinitions;
          for (var defName in defs) {
            if (defs.hasOwnProperty(defName)) {
              propertyDefinitions[defName] = {
                type: defs[defName].type,
                defaultValue: defs[defName].defaultValue,
                variantOptions: defs[defName].variantOptions || []
              };
            }
          }
        } catch (defError) {
          setWarnings.push("Could not read componentPropertyDefinitions: " + (defError && defError.message ? defError.message : String(defError)));
        }
        var variantSummaries = [];
        for (var vs = 0; vs < componentSet.children.length; vs++) {
          var child = componentSet.children[vs];
          if (child.type === "COMPONENT") {
            variantSummaries.push({ id: child.id, name: child.name, key: child.key });
          }
        }
        figma.currentPage.selection = [componentSet];
        figma.viewport.scrollAndZoomIntoView([componentSet]);
        console.log("\u{1F309} [Desktop Bridge] Component set created:", componentSet.id, "with", variantSummaries.length, "variants");
        figma.ui.postMessage({
          type: "CREATE_COMPONENT_SET_RESULT",
          requestId: msg.requestId,
          success: true,
          data: {
            componentSet: {
              id: componentSet.id,
              name: componentSet.name,
              key: componentSet.key,
              x: componentSet.x,
              y: componentSet.y,
              width: componentSet.width,
              height: componentSet.height,
              parentId: componentSet.parent ? componentSet.parent.id : null
            },
            variantCount: variantSummaries.length,
            variants: variantSummaries,
            propertyDefinitions,
            warnings: setWarnings.length ? setWarnings : void 0
          }
        });
      } catch (error) {
        var csErrorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Create component set error:", csErrorMsg);
        try {
          if (!combineDone) rollbackComponentSetWork();
        } catch (e2) {
        }
        figma.ui.postMessage({
          type: "CREATE_COMPONENT_SET_RESULT",
          requestId: msg.requestId,
          success: false,
          error: csErrorMsg
        });
      }
    } else if (msg.type === "SET_NODE_DESCRIPTION") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting description on node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("description" in node)) {
          throw new Error("Node type " + node.type + " does not support description");
        }
        node.description = msg.description || "";
        if (msg.descriptionMarkdown && "descriptionMarkdown" in node) {
          node.descriptionMarkdown = msg.descriptionMarkdown;
        }
        console.log("\u{1F309} [Desktop Bridge] Description set successfully");
        figma.ui.postMessage({
          type: "SET_NODE_DESCRIPTION_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name, description: node.description }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set description error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_NODE_DESCRIPTION_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "GET_ANNOTATIONS") {
      try {
        let extractAnnotations2 = function(n2) {
          var anns = n2.annotations || [];
          var result2 = [];
          for (var ai2 = 0; ai2 < anns.length; ai2++) {
            var ann2 = anns[ai2];
            var props2 = [];
            if (ann2.properties) {
              for (var pi2 = 0; pi2 < ann2.properties.length; pi2++) {
                props2.push({ type: ann2.properties[pi2].type });
              }
            }
            result2.push({
              label: ann2.label || null,
              labelMarkdown: ann2.labelMarkdown || null,
              properties: props2.length > 0 ? props2 : null,
              categoryId: ann2.categoryId || null,
              categoryName: ann2.categoryId && categoryMap[ann2.categoryId] ? categoryMap[ann2.categoryId] : null
            });
          }
          return result2;
        };
        var extractAnnotations = extractAnnotations2;
        console.log("\u{1F309} [Desktop Bridge] Getting annotations for node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        var categories = [];
        try {
          categories = await figma.annotations.getAnnotationCategoriesAsync();
        } catch (e2) {
          console.log("\u{1F309} [Desktop Bridge] Could not fetch annotation categories:", e2.message);
        }
        var categoryMap = {};
        for (var ci = 0; ci < categories.length; ci++) {
          categoryMap[categories[ci].id] = categories[ci].name;
        }
        var nodeAnnotations = extractAnnotations2(node);
        var childAnnotations = [];
        var includeChildren = msg.includeChildren || false;
        var maxDepth = msg.depth || 1;
        if (includeChildren && "children" in node && node.children) {
          let walkChildren2 = function(parent2, currentDepth) {
            if (currentDepth > maxDepth) return;
            for (var i2 = 0; i2 < parent2.children.length; i2++) {
              var child2 = parent2.children[i2];
              try {
                var anns = extractAnnotations2(child2);
                if (anns.length > 0) {
                  childAnnotations.push({
                    nodeId: child2.id,
                    nodeName: child2.name,
                    nodeType: child2.type,
                    annotations: anns
                  });
                }
                if ("children" in child2 && child2.children) {
                  walkChildren2(child2, currentDepth + 1);
                }
              } catch (e2) {
              }
            }
          };
          var walkChildren = walkChildren2;
          walkChildren2(node, 1);
        }
        var result = {
          nodeId: node.id,
          nodeName: node.name,
          nodeType: node.type,
          annotations: nodeAnnotations,
          annotationCount: nodeAnnotations.length,
          children: includeChildren ? childAnnotations : void 0,
          childAnnotationCount: includeChildren ? childAnnotations.reduce(function(sum, c) {
            return sum + c.annotations.length;
          }, 0) : void 0,
          availableCategories: categories.map(function(c) {
            return { id: c.id, name: c.name };
          })
        };
        console.log("\u{1F309} [Desktop Bridge] Annotations retrieved. Node: " + nodeAnnotations.length + ", Children: " + (childAnnotations.length || 0));
        figma.ui.postMessage({
          type: "GET_ANNOTATIONS_RESULT",
          requestId: msg.requestId,
          success: true,
          data: result
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Get annotations error:", errorMsg);
        figma.ui.postMessage({
          type: "GET_ANNOTATIONS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_ANNOTATIONS") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting annotations on node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("annotations" in node)) {
          throw new Error("Node type " + node.type + " does not support annotations");
        }
        var newAnnotations = [];
        var inputAnnotations = msg.annotations || [];
        for (var i = 0; i < inputAnnotations.length; i++) {
          var input = inputAnnotations[i];
          var ann = {};
          if (input.label) {
            ann.label = input.label;
          }
          if (input.labelMarkdown) {
            ann.labelMarkdown = input.labelMarkdown;
          }
          if (input.properties && input.properties.length > 0) {
            ann.properties = [];
            for (var p = 0; p < input.properties.length; p++) {
              ann.properties.push({ type: input.properties[p].type });
            }
          }
          if (input.categoryId) {
            ann.categoryId = input.categoryId;
          }
          newAnnotations.push(ann);
        }
        if (msg.mode === "append") {
          var existing = node.annotations || [];
          var merged = [];
          for (var e = 0; e < existing.length; e++) {
            var ex = existing[e];
            var copy = {};
            if (ex.labelMarkdown) {
              copy.labelMarkdown = ex.labelMarkdown;
            } else if (ex.label) {
              copy.label = ex.label;
            }
            if (ex.properties) copy.properties = ex.properties;
            if (ex.categoryId) copy.categoryId = ex.categoryId;
            merged.push(copy);
          }
          for (var n = 0; n < newAnnotations.length; n++) {
            merged.push(newAnnotations[n]);
          }
          newAnnotations = merged;
        }
        node.annotations = newAnnotations;
        console.log("\u{1F309} [Desktop Bridge] Annotations set successfully. Count: " + newAnnotations.length);
        figma.ui.postMessage({
          type: "SET_ANNOTATIONS_RESULT",
          requestId: msg.requestId,
          success: true,
          data: {
            nodeId: node.id,
            nodeName: node.name,
            annotationCount: newAnnotations.length,
            mode: msg.mode || "replace"
          }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set annotations error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_ANNOTATIONS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "GET_ANNOTATION_CATEGORIES") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Fetching annotation categories");
        var categories = await figma.annotations.getAnnotationCategoriesAsync();
        var result = categories.map(function(c) {
          return { id: c.id, name: c.name };
        });
        console.log("\u{1F309} [Desktop Bridge] Found " + result.length + " annotation categories");
        figma.ui.postMessage({
          type: "GET_ANNOTATION_CATEGORIES_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { categories: result }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Get annotation categories error:", errorMsg);
        figma.ui.postMessage({
          type: "GET_ANNOTATION_CATEGORIES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "ADD_COMPONENT_PROPERTY") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Adding component property:", msg.propertyName, "type:", msg.propertyType);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (node.type !== "COMPONENT" && node.type !== "COMPONENT_SET") {
          throw new Error("Node must be a COMPONENT or COMPONENT_SET. Got: " + node.type);
        }
        if (node.type === "COMPONENT" && node.parent && node.parent.type === "COMPONENT_SET") {
          throw new Error("Cannot add properties to variant components. Add to the parent COMPONENT_SET instead.");
        }
        var options = void 0;
        if (msg.preferredValues || msg.description) {
          options = {};
          if (msg.preferredValues) options.preferredValues = msg.preferredValues;
          if (msg.description) options.description = msg.description;
        }
        var defaultValue = msg.defaultValue;
        if (msg.propertyType === "SLOT") {
          defaultValue = "";
        }
        var propertyNameWithId = node.addComponentProperty(msg.propertyName, msg.propertyType, defaultValue, options);
        console.log("\u{1F309} [Desktop Bridge] Property added:", propertyNameWithId);
        figma.ui.postMessage({
          type: "ADD_COMPONENT_PROPERTY_RESULT",
          requestId: msg.requestId,
          success: true,
          propertyName: propertyNameWithId
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Add component property error:", errorMsg);
        figma.ui.postMessage({
          type: "ADD_COMPONENT_PROPERTY_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "EDIT_COMPONENT_PROPERTY") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Editing component property:", msg.propertyName);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (node.type !== "COMPONENT" && node.type !== "COMPONENT_SET") {
          throw new Error("Node must be a COMPONENT or COMPONENT_SET. Got: " + node.type);
        }
        var propertyNameWithId = node.editComponentProperty(msg.propertyName, msg.newValue);
        console.log("\u{1F309} [Desktop Bridge] Property edited:", propertyNameWithId);
        figma.ui.postMessage({
          type: "EDIT_COMPONENT_PROPERTY_RESULT",
          requestId: msg.requestId,
          success: true,
          propertyName: propertyNameWithId
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Edit component property error:", errorMsg);
        figma.ui.postMessage({
          type: "EDIT_COMPONENT_PROPERTY_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "DELETE_COMPONENT_PROPERTY") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Deleting component property:", msg.propertyName);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (node.type !== "COMPONENT" && node.type !== "COMPONENT_SET") {
          throw new Error("Node must be a COMPONENT or COMPONENT_SET. Got: " + node.type);
        }
        node.deleteComponentProperty(msg.propertyName);
        console.log("\u{1F309} [Desktop Bridge] Property deleted");
        figma.ui.postMessage({
          type: "DELETE_COMPONENT_PROPERTY_RESULT",
          requestId: msg.requestId,
          success: true
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Delete component property error:", errorMsg);
        figma.ui.postMessage({
          type: "DELETE_COMPONENT_PROPERTY_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "CREATE_SLOT") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Creating slot on component:", msg.nodeId);
        var componentNode = await figma.getNodeByIdAsync(msg.nodeId);
        if (!componentNode) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (componentNode.type !== "COMPONENT") {
          throw new Error("Node must be a COMPONENT (standalone or a variant inside a COMPONENT_SET). Got: " + componentNode.type + ". For a COMPONENT_SET, call this once per variant component.");
        }
        if (typeof componentNode.createSlot !== "function") {
          throw new Error("createSlot() is not available. Update Figma Desktop to a version with Slots support.");
        }
        var newSlot = componentNode.createSlot();
        if (msg.name) newSlot.name = msg.name;
        if (msg.layoutMode && msg.layoutMode !== "GRID") {
          newSlot.layoutMode = msg.layoutMode;
        } else if (msg.layoutMode === "GRID") {
          throw new Error("GRID layoutMode is not allowed on slot nodes");
        }
        if (msg.width !== void 0 || msg.height !== void 0) {
          newSlot.resize(
            msg.width !== void 0 ? msg.width : newSlot.width,
            msg.height !== void 0 ? msg.height : newSlot.height
          );
        }
        var slotPropertyKey = null;
        try {
          if (newSlot.componentPropertyReferences && newSlot.componentPropertyReferences.slotContentId) {
            slotPropertyKey = newSlot.componentPropertyReferences.slotContentId;
          }
        } catch (e2) {
        }
        figma.ui.postMessage({
          type: "CREATE_SLOT_RESULT",
          requestId: msg.requestId,
          success: true,
          slot: {
            id: newSlot.id,
            name: newSlot.name,
            type: newSlot.type,
            propertyKey: slotPropertyKey,
            width: newSlot.width,
            height: newSlot.height,
            layoutMode: newSlot.layoutMode
          }
        });
      } catch (error) {
        var createSlotError = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Create slot error:", createSlotError);
        figma.ui.postMessage({
          type: "CREATE_SLOT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: createSlotError
        });
      }
    } else if (msg.type === "GET_SLOTS") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Getting slots for node:", msg.nodeId);
        var targetNode = await figma.getNodeByIdAsync(msg.nodeId);
        if (!targetNode) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (targetNode.type !== "COMPONENT" && targetNode.type !== "INSTANCE" && targetNode.type !== "COMPONENT_SET") {
          throw new Error("Node must be a COMPONENT, COMPONENT_SET, or INSTANCE. Got: " + targetNode.type);
        }
        var slotsResult = [];
        if (targetNode.type === "COMPONENT_SET") {
          for (var vi = 0; vi < targetNode.children.length; vi++) {
            var variant = targetNode.children[vi];
            if (variant.type !== "COMPONENT") continue;
            var variantSlots = serializeSlotsFromNode(variant);
            for (var vsi = 0; vsi < variantSlots.length; vsi++) {
              variantSlots[vsi].variantId = variant.id;
              variantSlots[vsi].variantName = variant.name;
            }
            slotsResult = slotsResult.concat(variantSlots);
          }
        } else {
          slotsResult = serializeSlotsFromNode(targetNode);
        }
        figma.ui.postMessage({
          type: "GET_SLOTS_RESULT",
          requestId: msg.requestId,
          success: true,
          data: {
            nodeId: targetNode.id,
            nodeType: targetNode.type,
            slots: slotsResult,
            count: slotsResult.length
          }
        });
      } catch (error) {
        var getSlotsError = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Get slots error:", getSlotsError);
        figma.ui.postMessage({
          type: "GET_SLOTS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: getSlotsError
        });
      }
    } else if (msg.type === "APPEND_TO_SLOT") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Appending to slot");
        var slotNode = await resolveSlotNode(msg);
        var slotParent = slotNode.parent;
        if (!slotParent) {
          throw new Error("Slot has no parent");
        }
        var appendedNode;
        if (msg.sourceNodeId) {
          var sourceNode = await figma.getNodeByIdAsync(msg.sourceNodeId);
          if (!sourceNode) {
            throw new Error("Source node not found: " + msg.sourceNodeId);
          }
          if (sourceNode.type === "COMPONENT") {
            throw new Error("ComponentNodes cannot be appended directly to a slot. Create an instance with createInstance() or clone an existing instance instead.");
          }
          if (msg.clone !== false) {
            appendedNode = sourceNode.clone();
          } else {
            appendedNode = sourceNode;
          }
        } else if (msg.nodeType) {
          var slotProps = msg.properties || {};
          switch (msg.nodeType) {
            case "RECTANGLE":
              appendedNode = figma.createRectangle();
              break;
            case "ELLIPSE":
              appendedNode = figma.createEllipse();
              break;
            case "FRAME":
              appendedNode = figma.createFrame();
              break;
            case "TEXT":
              appendedNode = figma.createText();
              await figma.loadFontAsync({ family: "Inter", style: "Regular" });
              appendedNode.fontName = { family: "Inter", style: "Regular" };
              if (slotProps.text !== void 0) appendedNode.characters = String(slotProps.text);
              break;
            case "LINE":
              appendedNode = figma.createLine();
              break;
            case "POLYGON":
              appendedNode = figma.createPolygon();
              break;
            case "STAR":
              appendedNode = figma.createStar();
              break;
            case "VECTOR":
              appendedNode = figma.createVector();
              break;
            default:
              throw new Error("Unsupported node type for slot content: " + msg.nodeType);
          }
          if (slotProps.name) appendedNode.name = String(slotProps.name);
          if (slotProps.width !== void 0 || slotProps.height !== void 0) {
            var rw = slotProps.width !== void 0 ? Number(slotProps.width) : appendedNode.width;
            var rh = slotProps.height !== void 0 ? Number(slotProps.height) : appendedNode.height;
            if (!isNaN(rw) && !isNaN(rh)) appendedNode.resize(rw, rh);
          }
        } else {
          throw new Error("Provide sourceNodeId (to clone/move into slot) or nodeType (to create new content in slot)");
        }
        if (msg.clearExisting) {
          var existingChildren = [];
          try {
            for (var ei = 0; ei < slotNode.children.length; ei++) {
              existingChildren.push(slotNode.children[ei]);
            }
          } catch (e2) {
          }
          for (var er = 0; er < existingChildren.length; er++) {
            existingChildren[er].remove();
          }
        }
        slotNode.appendChild(appendedNode);
        if (slotNode.layoutMode === "NONE" || !slotNode.layoutMode) {
          try {
            appendedNode.x = 0;
            appendedNode.y = 0;
          } catch (e2) {
          }
        }
        figma.ui.postMessage({
          type: "APPEND_TO_SLOT_RESULT",
          requestId: msg.requestId,
          success: true,
          slot: { id: slotNode.id, name: slotNode.name },
          appendedNode: {
            id: appendedNode.id,
            name: appendedNode.name,
            type: appendedNode.type,
            width: appendedNode.width,
            height: appendedNode.height
          }
        });
      } catch (error) {
        var appendSlotError = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Append to slot error:", appendSlotError);
        figma.ui.postMessage({
          type: "APPEND_TO_SLOT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: appendSlotError
        });
      }
    } else if (msg.type === "RESET_SLOT") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Resetting slot");
        var resetSlotNode = await resolveSlotNode(msg);
        if (typeof resetSlotNode.resetSlot !== "function") {
          throw new Error("resetSlot() is not available on this node. Ensure Figma Desktop supports Slots (open beta).");
        }
        resetSlotNode.resetSlot();
        figma.ui.postMessage({
          type: "RESET_SLOT_RESULT",
          requestId: msg.requestId,
          success: true,
          slot: {
            id: resetSlotNode.id,
            name: resetSlotNode.name,
            childCount: resetSlotNode.children ? resetSlotNode.children.length : 0
          }
        });
      } catch (error) {
        var resetSlotError = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Reset slot error:", resetSlotError);
        figma.ui.postMessage({
          type: "RESET_SLOT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: resetSlotError
        });
      }
    } else if (msg.type === "RESIZE_NODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Resizing node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("resize" in node)) {
          throw new Error("Node type " + node.type + " does not support resize");
        }
        if (msg.withConstraints) {
          node.resize(msg.width, msg.height);
        } else {
          node.resizeWithoutConstraints(msg.width, msg.height);
        }
        console.log("\u{1F309} [Desktop Bridge] Node resized to:", msg.width, "x", msg.height);
        figma.ui.postMessage({
          type: "RESIZE_NODE_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name, width: node.width, height: node.height }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Resize node error:", errorMsg);
        figma.ui.postMessage({
          type: "RESIZE_NODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "MOVE_NODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Moving node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("x" in node)) {
          throw new Error("Node type " + node.type + " does not support positioning");
        }
        node.x = msg.x;
        node.y = msg.y;
        console.log("\u{1F309} [Desktop Bridge] Node moved to:", msg.x, ",", msg.y);
        figma.ui.postMessage({
          type: "MOVE_NODE_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name, x: node.x, y: node.y }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Move node error:", errorMsg);
        figma.ui.postMessage({
          type: "MOVE_NODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_NODE_FILLS") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting fills on node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("fills" in node)) {
          throw new Error("Node type " + node.type + " does not support fills");
        }
        var processedFills = [];
        for (var fi = 0; fi < msg.fills.length; fi++) {
          var fill = msg.fills[fi];
          if (fill.type === "SOLID") {
            var baseHex = typeof fill.color === "string" ? fill.color : "#000000";
            var rgb = hexToFigmaRGB(baseHex);
            var paint = {
              type: "SOLID",
              color: { r: rgb.r, g: rgb.g, b: rgb.b },
              opacity: rgb.a !== void 0 ? rgb.a : fill.opacity !== void 0 ? fill.opacity : 1
            };
            if (fill.variableId) {
              var fillVar = await figma.variables.getVariableByIdAsync(fill.variableId);
              if (!fillVar) {
                throw new Error('Fill variable not found: "' + fill.variableId + '". Pass a local variable id from figma_get_variables (e.g. "VariableID:1:23"). Library variables must be imported first via figma_import_library_variable.');
              }
              paint = figma.variables.setBoundVariableForPaint(paint, "color", fillVar);
            }
            processedFills.push(paint);
          } else {
            processedFills.push(fill);
          }
        }
        node.fills = processedFills;
        console.log("\u{1F309} [Desktop Bridge] Fills set successfully");
        figma.ui.postMessage({
          type: "SET_NODE_FILLS_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set fills error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_NODE_FILLS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_IMAGE_FILL") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting image fill, bytes:", msg.imageBytes.length);
        var bytes = new Uint8Array(msg.imageBytes);
        var image = figma.createImage(bytes);
        var imageHash = image.hash;
        var fill = {
          type: "IMAGE",
          scaleMode: msg.scaleMode || "FILL",
          imageHash
        };
        var nodeIds = msg.nodeIds || (msg.nodeId ? [msg.nodeId] : []);
        var updatedCount = 0;
        var updatedNodes = [];
        var skipWarnings = [];
        for (var i = 0; i < nodeIds.length; i++) {
          var node = await figma.getNodeByIdAsync(nodeIds[i]);
          if (!node) {
            skipWarnings.push('node "' + nodeIds[i] + '" not found');
          } else if (!("fills" in node)) {
            skipWarnings.push('node "' + nodeIds[i] + '" (' + node.type + ") does not support fills");
          } else {
            node.fills = [fill];
            updatedCount++;
            updatedNodes.push({ id: node.id, name: node.name });
          }
        }
        if (updatedCount === 0 && nodeIds.length > 0) {
          throw new Error("Image fill applied to 0 node(s): " + skipWarnings.join("; "));
        }
        console.log("\u{1F309} [Desktop Bridge] Image fill applied to", updatedCount, "node(s), hash:", imageHash);
        figma.ui.postMessage({
          type: "SET_IMAGE_FILL_RESULT",
          requestId: msg.requestId,
          success: true,
          imageHash,
          updatedCount,
          nodes: updatedNodes,
          warnings: skipWarnings.length ? skipWarnings : void 0
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set image fill error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_IMAGE_FILL_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_NODE_STROKES") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting strokes on node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("strokes" in node)) {
          throw new Error("Node type " + node.type + " does not support strokes");
        }
        var processedStrokes = [];
        for (var sti = 0; sti < msg.strokes.length; sti++) {
          var stroke = msg.strokes[sti];
          if (stroke.type === "SOLID") {
            var sBaseHex = typeof stroke.color === "string" ? stroke.color : "#000000";
            var srgb = hexToFigmaRGB(sBaseHex);
            var spaint = {
              type: "SOLID",
              color: { r: srgb.r, g: srgb.g, b: srgb.b },
              opacity: srgb.a !== void 0 ? srgb.a : stroke.opacity !== void 0 ? stroke.opacity : 1
            };
            if (stroke.variableId) {
              var strokeVar = await figma.variables.getVariableByIdAsync(stroke.variableId);
              if (!strokeVar) {
                throw new Error('Stroke variable not found: "' + stroke.variableId + '". Pass a local variable id from figma_get_variables. Library variables must be imported first via figma_import_library_variable.');
              }
              spaint = figma.variables.setBoundVariableForPaint(spaint, "color", strokeVar);
            }
            processedStrokes.push(spaint);
          } else {
            processedStrokes.push(stroke);
          }
        }
        node.strokes = processedStrokes;
        if (msg.strokeWeight !== void 0) {
          node.strokeWeight = msg.strokeWeight;
        }
        console.log("\u{1F309} [Desktop Bridge] Strokes set successfully");
        figma.ui.postMessage({
          type: "SET_NODE_STROKES_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set strokes error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_NODE_STROKES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_NODE_OPACITY") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting opacity on node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("opacity" in node)) {
          throw new Error("Node type " + node.type + " does not support opacity");
        }
        node.opacity = Math.max(0, Math.min(1, msg.opacity));
        console.log("\u{1F309} [Desktop Bridge] Opacity set to:", node.opacity);
        figma.ui.postMessage({
          type: "SET_NODE_OPACITY_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name, opacity: node.opacity }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set opacity error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_NODE_OPACITY_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_NODE_CORNER_RADIUS") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting corner radius on node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("cornerRadius" in node)) {
          throw new Error("Node type " + node.type + " does not support corner radius");
        }
        node.cornerRadius = msg.radius;
        console.log("\u{1F309} [Desktop Bridge] Corner radius set to:", msg.radius);
        figma.ui.postMessage({
          type: "SET_NODE_CORNER_RADIUS_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name, cornerRadius: node.cornerRadius }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set corner radius error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_NODE_CORNER_RADIUS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "CLONE_NODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Cloning node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("clone" in node)) {
          throw new Error("Node type " + node.type + " does not support cloning");
        }
        var clonedNode = node.clone();
        console.log("\u{1F309} [Desktop Bridge] Node cloned:", clonedNode.id);
        figma.ui.postMessage({
          type: "CLONE_NODE_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: clonedNode.id, name: clonedNode.name, x: clonedNode.x, y: clonedNode.y }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Clone node error:", errorMsg);
        figma.ui.postMessage({
          type: "CLONE_NODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "DELETE_NODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Deleting node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        var deletedInfo = { id: node.id, name: node.name };
        node.remove();
        console.log("\u{1F309} [Desktop Bridge] Node deleted");
        figma.ui.postMessage({
          type: "DELETE_NODE_RESULT",
          requestId: msg.requestId,
          success: true,
          deleted: deletedInfo
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Delete node error:", errorMsg);
        figma.ui.postMessage({
          type: "DELETE_NODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "RENAME_NODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Renaming node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        var oldName = node.name;
        node.name = msg.newName;
        console.log('\u{1F309} [Desktop Bridge] Node renamed from "' + oldName + '" to "' + msg.newName + '"');
        figma.ui.postMessage({
          type: "RENAME_NODE_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name, oldName }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Rename node error:", errorMsg);
        figma.ui.postMessage({
          type: "RENAME_NODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_TEXT_CONTENT") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting text content on node:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (node.type !== "TEXT") {
          throw new Error("Node must be a TEXT node. Got: " + node.type);
        }
        if (msg.fontFamily || msg.fontStyle) {
          var currentFont = node.fontName && node.fontName !== figma.mixed ? node.fontName : { family: "Inter", style: "Regular" };
          var targetFamily = msg.fontFamily || currentFont.family;
          var targetStyle = msg.fontStyle || currentFont.style;
          await loadFontsForNode(node);
          var loadedFont = await loadFontWithFallback(targetFamily, targetStyle);
          node.characters = msg.text;
          node.fontName = loadedFont;
        } else {
          await loadFontsForNode(node);
          node.characters = msg.text;
        }
        if (msg.fontSize) {
          node.fontSize = msg.fontSize;
        }
        console.log("\u{1F309} [Desktop Bridge] Text content set");
        figma.ui.postMessage({
          type: "SET_TEXT_CONTENT_RESULT",
          requestId: msg.requestId,
          success: true,
          node: { id: node.id, name: node.name, characters: node.characters }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set text content error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_TEXT_CONTENT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "CREATE_CHILD_NODE") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Creating child node of type:", msg.nodeType);
        var parent = await figma.getNodeByIdAsync(msg.parentId);
        if (!parent) {
          throw new Error("Parent node not found: " + msg.parentId);
        }
        if (!("appendChild" in parent)) {
          throw new Error("Parent node type " + parent.type + " does not support children");
        }
        var newNode;
        var props = msg.properties || {};
        switch (msg.nodeType) {
          case "RECTANGLE":
            newNode = figma.createRectangle();
            break;
          case "ELLIPSE":
            newNode = figma.createEllipse();
            break;
          case "FRAME":
            newNode = figma.createFrame();
            break;
          case "TEXT":
            newNode = figma.createText();
            await figma.loadFontAsync({ family: "Inter", style: "Regular" });
            newNode.fontName = { family: "Inter", style: "Regular" };
            if (props.text) {
              newNode.characters = props.text;
            }
            break;
          case "LINE":
            newNode = figma.createLine();
            break;
          case "POLYGON":
            newNode = figma.createPolygon();
            break;
          case "STAR":
            newNode = figma.createStar();
            break;
          case "VECTOR":
            newNode = figma.createVector();
            break;
          default:
            throw new Error("Unsupported node type: " + msg.nodeType);
        }
        if (props.name) newNode.name = props.name;
        if (props.x !== void 0) newNode.x = props.x;
        if (props.y !== void 0) newNode.y = props.y;
        if (props.width !== void 0 || props.height !== void 0) {
          var resizeWidth = props.width !== void 0 ? props.width : newNode.width;
          var resizeHeight = props.height !== void 0 ? props.height : newNode.height;
          newNode.resize(resizeWidth, resizeHeight);
        }
        if (props.fills) {
          var processedFills = props.fills.map(function(fill2) {
            if (fill2.type === "SOLID" && typeof fill2.color === "string") {
              var rgb2 = hexToFigmaRGB(fill2.color);
              return {
                type: "SOLID",
                color: { r: rgb2.r, g: rgb2.g, b: rgb2.b },
                opacity: rgb2.a !== void 0 ? rgb2.a : 1
              };
            }
            return fill2;
          });
          newNode.fills = processedFills;
        }
        parent.appendChild(newNode);
        console.log("\u{1F309} [Desktop Bridge] Child node created:", newNode.id);
        figma.ui.postMessage({
          type: "CREATE_CHILD_NODE_RESULT",
          requestId: msg.requestId,
          success: true,
          node: {
            id: newNode.id,
            name: newNode.name,
            type: newNode.type,
            x: newNode.x,
            y: newNode.y,
            width: newNode.width,
            height: newNode.height
          }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Create child node error:", errorMsg);
        figma.ui.postMessage({
          type: "CREATE_CHILD_NODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "CAPTURE_SCREENSHOT") {
      try {
        let analyzeContent2 = function(n2, depth) {
          if (depth > maxDepth) return;
          if (n2.type === "TEXT") {
            textCount++;
            return;
          }
          if (n2.type === "VECTOR" || n2.type === "LINE" || n2.type === "STAR" || n2.type === "POLYGON" || n2.type === "ELLIPSE" || n2.type === "BOOLEAN_OPERATION") {
            vectorCount++;
            return;
          }
          if ("fills" in n2 && Array.isArray(n2.fills)) {
            for (var f = 0; f < n2.fills.length; f++) {
              var fill2 = n2.fills[f];
              if (fill2.visible === false) continue;
              if (fill2.type === "IMAGE") imageCount++;
              if (fill2.type === "GRADIENT_LINEAR" || fill2.type === "GRADIENT_RADIAL" || fill2.type === "GRADIENT_ANGULAR" || fill2.type === "GRADIENT_DIAMOND") gradientCount++;
            }
          }
          if ("children" in n2) {
            for (var c = 0; c < n2.children.length; c++) {
              if (n2.children[c].visible !== false) {
                analyzeContent2(n2.children[c], depth + 1);
              }
            }
          }
        };
        var analyzeContent = analyzeContent2;
        console.log("\u{1F309} [Desktop Bridge] Capturing screenshot for node:", msg.nodeId);
        var node = msg.nodeId ? await figma.getNodeByIdAsync(msg.nodeId) : figma.currentPage;
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (!("exportAsync" in node)) {
          throw new Error("Node type " + node.type + " does not support export");
        }
        var format = msg.format || "PNG";
        var scale = msg.scale || 1;
        var AI_MAX_DIMENSION = 1568;
        var nodeWidth = 0;
        var nodeHeight = 0;
        if (node.type === "PAGE") {
          var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
          for (var i = 0; i < node.children.length; i++) {
            var child = node.children[i];
            if (child.visible !== false && "absoluteBoundingBox" in child && child.absoluteBoundingBox) {
              var bb = child.absoluteBoundingBox;
              minX = Math.min(minX, bb.x);
              minY = Math.min(minY, bb.y);
              maxX = Math.max(maxX, bb.x + bb.width);
              maxY = Math.max(maxY, bb.y + bb.height);
            }
          }
          if (minX !== Infinity) {
            nodeWidth = maxX - minX;
            nodeHeight = maxY - minY;
          }
        } else if ("width" in node && "height" in node) {
          nodeWidth = node.width;
          nodeHeight = node.height;
        }
        if (nodeWidth > 0 && nodeHeight > 0) {
          var longestSide = Math.max(nodeWidth, nodeHeight);
          var exportedLongest = longestSide * scale;
          if (exportedLongest > AI_MAX_DIMENSION) {
            var cappedScale = AI_MAX_DIMENSION / longestSide;
            console.log(
              "\u{1F309} [Desktop Bridge] Capping scale from",
              scale,
              "to",
              cappedScale.toFixed(3),
              "(node " + Math.round(longestSide) + "px, cap " + AI_MAX_DIMENSION + "px)"
            );
            scale = cappedScale;
          }
        }
        var imageCount = 0;
        var gradientCount = 0;
        var textCount = 0;
        var vectorCount = 0;
        var maxDepth = 3;
        analyzeContent2(node, 0);
        var totalElements = imageCount + gradientCount + textCount + vectorCount;
        var photoHeavy = totalElements > 0 && (imageCount + gradientCount) / totalElements > 0.5;
        var adviceParts = [];
        if (photoHeavy) {
          adviceParts.push('Image/gradient-heavy content \u2014 try format: "JPG" for smaller file.');
        }
        if (scale < (msg.scale || 1)) {
          adviceParts.push("Scale capped from " + (msg.scale || 1) + "x to " + scale.toFixed(2) + "x (AI vision max: 1568px).");
        }
        if (node.type === "PAGE" && scale < 0.5) {
          adviceParts.push("Full-page capture at " + scale.toFixed(2) + "x \u2014 text may be unreadable. Pass a nodeId to target a specific frame or component.");
        }
        var formatAdvice = adviceParts.join(" ");
        var exportSettings = {
          format,
          constraint: { type: "SCALE", value: scale }
        };
        var bytes = await node.exportAsync(exportSettings);
        var base64 = figma.base64Encode(bytes);
        var bounds = null;
        if ("absoluteBoundingBox" in node) {
          bounds = node.absoluteBoundingBox;
        }
        console.log("\u{1F309} [Desktop Bridge] Screenshot captured:", bytes.length, "bytes (" + format + " @ " + scale.toFixed(2) + "x)");
        figma.ui.postMessage({
          type: "CAPTURE_SCREENSHOT_RESULT",
          requestId: msg.requestId,
          success: true,
          image: {
            base64,
            format,
            scale,
            byteLength: bytes.length,
            node: {
              id: node.id,
              name: node.name,
              type: node.type
            },
            bounds,
            formatAdvice
          }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Screenshot capture error:", errorMsg);
        figma.ui.postMessage({
          type: "CAPTURE_SCREENSHOT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "GET_FILE_INFO") {
      try {
        var selectionSnapshot = getSelectionSnapshot();
        figma.ui.postMessage({
          type: "GET_FILE_INFO_RESULT",
          requestId: msg.requestId,
          success: true,
          fileInfo: {
            fileName: figma.root.name,
            fileKey: figma.fileKey || null,
            currentPage: figma.currentPage.name,
            currentPageId: figma.currentPage.id,
            selectionCount: selectionSnapshot.count,
            // Full snapshot so the server knows the selection on connect, not
            // only after the next selectionchange event (issue #156).
            selection: selectionSnapshot,
            pluginVersion: PLUGIN_VERSION,
            editorType: __editorType
          }
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        figma.ui.postMessage({
          type: "GET_FILE_INFO_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "RESIZE_UI") {
      figma.ui.resize(msg.width || 120, msg.height || 36);
    } else if (msg.type === "STORE_CLOUD_CONFIG") {
      figma.clientStorage.setAsync("cloudConfig", { code: msg.code, timestamp: Date.now() }).catch(function() {
      });
    } else if (msg.type === "RELOAD_UI") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Reloading plugin UI");
        figma.ui.postMessage({
          type: "RELOAD_UI_RESULT",
          requestId: msg.requestId,
          success: true
        });
        setTimeout(function() {
          figma.showUI(__html__, { width: 240, height: 40, visible: true, themeColors: true });
        }, 100);
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        figma.ui.postMessage({
          type: "RELOAD_UI_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "SET_INSTANCE_PROPERTIES") {
      try {
        console.log("\u{1F309} [Desktop Bridge] Setting instance properties on:", msg.nodeId);
        var node = await figma.getNodeByIdAsync(msg.nodeId);
        if (!node) {
          throw new Error("Node not found: " + msg.nodeId);
        }
        if (node.type !== "INSTANCE") {
          throw new Error("Node must be an INSTANCE. Got: " + node.type);
        }
        var mainComponent = await node.getMainComponentAsync();
        var currentProps = node.componentProperties;
        console.log("\u{1F309} [Desktop Bridge] Current properties:", JSON.stringify(Object.keys(currentProps)));
        var propsToSet = {};
        var propUpdates = msg.properties || {};
        var propWarnings = [];
        var hasTextProp = false;
        for (var propName in propUpdates) {
          if (!propUpdates.hasOwnProperty(propName)) continue;
          var newValue = propUpdates[propName];
          var resolvedName = resolvePropertyName(currentProps, propName);
          if (resolvedName !== null) {
            propsToSet[resolvedName] = newValue;
            if (currentProps[resolvedName] && currentProps[resolvedName].type === "TEXT") {
              hasTextProp = true;
            }
            console.log("\u{1F309} [Desktop Bridge] Setting property:", resolvedName, "=", newValue);
          } else {
            console.warn("\u{1F309} [Desktop Bridge] Property not found:", propName, "- Available:", Object.keys(currentProps).join(", "));
            propWarnings.push('property "' + propName + '" not found; available: ' + Object.keys(currentProps).join(", "));
          }
        }
        if (Object.keys(propsToSet).length === 0) {
          throw new Error("No valid properties to set. Available properties: " + Object.keys(currentProps).join(", "));
        }
        if (hasTextProp) {
          await loadFontsForNode(node);
        }
        node.setProperties(propsToSet);
        var updatedProps = node.componentProperties;
        console.log("\u{1F309} [Desktop Bridge] Instance properties updated");
        figma.ui.postMessage({
          type: "SET_INSTANCE_PROPERTIES_RESULT",
          requestId: msg.requestId,
          success: true,
          instance: {
            id: node.id,
            name: node.name,
            componentId: mainComponent ? mainComponent.id : null,
            propertiesSet: Object.keys(propsToSet),
            currentProperties: Object.keys(updatedProps).reduce(function(acc, key) {
              acc[key] = {
                type: updatedProps[key].type,
                value: updatedProps[key].value
              };
              return acc;
            }, {})
          },
          warnings: propWarnings.length ? propWarnings : void 0
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Set instance properties error:", errorMsg);
        figma.ui.postMessage({
          type: "SET_INSTANCE_PROPERTIES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "LINT_DESIGN") {
      try {
        let lintLinearize2 = function(c) {
          return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        }, lintLuminance2 = function(r2, g2, b2) {
          return 0.2126 * lintLinearize2(r2) + 0.7152 * lintLinearize2(g2) + 0.0722 * lintLinearize2(b2);
        }, lintContrastRatio2 = function(r1, g1, b1, r2, g2, b2) {
          var l1 = lintLuminance2(r1, g1, b1);
          var l2 = lintLuminance2(r2, g2, b2);
          var lighter = Math.max(l1, l2);
          var darker = Math.min(l1, l2);
          return (lighter + 0.05) / (darker + 0.05);
        }, lintRgbToHex2 = function(r2, g2, b2) {
          var rr = Math.round(r2 * 255).toString(16);
          var gg = Math.round(g2 * 255).toString(16);
          var bb2 = Math.round(b2 * 255).toString(16);
          if (rr.length === 1) rr = "0" + rr;
          if (gg.length === 1) gg = "0" + gg;
          if (bb2.length === 1) bb2 = "0" + bb2;
          return "#" + rr.toUpperCase() + gg.toUpperCase() + bb2.toUpperCase();
        }, lintPaintAlpha2 = function(p2) {
          var o = p2 && p2.opacity !== void 0 ? p2.opacity : 1;
          var a = p2 && p2.color && p2.color.a !== void 0 ? p2.color.a : 1;
          return o * a;
        }, lintGetEffectiveBg2 = function(node2) {
          var current = node2.parent;
          while (current) {
            try {
              if (current.fills && current.fills.length > 0) {
                for (var fi2 = current.fills.length - 1; fi2 >= 0; fi2--) {
                  var fill2 = current.fills[fi2];
                  if (fill2.type === "SOLID" && fill2.visible !== false && lintPaintAlpha2(fill2) >= 0.1) {
                    var opacity = fill2.opacity !== void 0 ? fill2.opacity : 1;
                    return { r: fill2.color.r, g: fill2.color.g, b: fill2.color.b, opacity };
                  }
                }
              }
            } catch (e2) {
            }
            current = current.parent;
          }
          return { r: 1, g: 1, b: 1, opacity: 1 };
        }, lintIsLargeText2 = function(fontSize, fontWeight) {
          if (fontSize >= 24) return true;
          if (fontSize >= 18.66 && fontWeight && (fontWeight === "Bold" || fontWeight === "Black" || fontWeight === "ExtraBold")) return true;
          return false;
        }, textRendersMultipleLines2 = function(node2, effectiveLh) {
          try {
            var chars = typeof node2.characters === "string" ? node2.characters : "";
            var LINE_SEP = String.fromCharCode(8232);
            if (chars.indexOf(String.fromCharCode(10)) !== -1 || chars.indexOf(LINE_SEP) !== -1) return true;
            if (node2.textAutoResize === "WIDTH_AND_HEIGHT") return false;
            if (effectiveLh && typeof node2.height === "number" && node2.height > 0) {
              return node2.height / effectiveLh >= 1.6;
            }
          } catch (e2) {
          }
          return false;
        }, textHasMultipleParagraphs2 = function(node2) {
          try {
            var chars = typeof node2.characters === "string" ? node2.characters : "";
            return chars.indexOf("\n") !== -1;
          } catch (e2) {
          }
          return false;
        }, lintNameWords2 = function(name) {
          return String(name).replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_]+/g, " ");
        }, lintIsInteractiveName2 = function(name) {
          if (typeof name !== "string") return false;
          var el = name.indexOf("__") >= 0 ? name.slice(name.lastIndexOf("__") + 2) : name;
          return interactiveNameRegex.test(lintNameWords2(el));
        }, lintIsDisabledState2 = function(node2) {
          var p2 = node2;
          while (p2 && p2.type !== "PAGE") {
            try {
              if (p2.type === "COMPONENT" && p2.parent && p2.parent.type === "COMPONENT_SET") {
                var parts2 = String(p2.name).split(",");
                for (var dpi = 0; dpi < parts2.length; dpi++) {
                  var kv2 = parts2[dpi].split("=");
                  var val = (kv2[1] || kv2[0] || "").trim();
                  if (lintDisabledValue.test(val) || /disabled|inactive/i.test(kv2[0]) && /^(true|yes|on)$/i.test(val)) return true;
                }
              }
              if (p2.type === "INSTANCE" && p2.variantProperties) {
                for (var vk2 in p2.variantProperties) {
                  var vv2 = String(p2.variantProperties[vk2]);
                  if (lintDisabledValue.test(vv2) || /disabled|inactive/i.test(vk2) && /^(true|yes|on)$/i.test(vv2)) return true;
                }
              }
            } catch (e2) {
            }
            if (p2 === rootNode) break;
            p2 = p2.parent;
          }
          return false;
        }, lintIsControlNode2 = function(n2) {
          if (n2.type !== "INSTANCE" && n2.type !== "COMPONENT" && n2.type !== "COMPONENT_SET") return false;
          var nm = n2.name;
          if (n2.type === "COMPONENT" && n2.parent && n2.parent.type === "COMPONENT_SET") nm = n2.parent.name;
          var words = String(nm).split("/")[0].replace(/([a-z])([A-Z])/g, "$1 $2");
          return lintControlWordRegex.test(words) && !lintGroupWordRegex.test(words);
        }, lintHasInteractiveAncestor2 = function(node2) {
          var p2 = node2.parent;
          while (p2 && p2.type !== "PAGE") {
            if (p2 === rootNode && p2.type === "COMPONENT_SET") break;
            try {
              if (lintIsControlNode2(p2)) return true;
            } catch (e2) {
              return false;
            }
            if (p2 === rootNode) break;
            p2 = p2.parent;
          }
          return false;
        }, lintGetNodeFillColor2 = function(node2) {
          try {
            var fills = node2.fills;
            if (fills && fills.length > 0) {
              for (var i2 = fills.length - 1; i2 >= 0; i2--) {
                if (fills[i2].type === "SOLID" && fills[i2].visible !== false && lintPaintAlpha2(fills[i2]) >= 0.1) {
                  return { r: fills[i2].color.r, g: fills[i2].color.g, b: fills[i2].color.b };
                }
              }
            }
          } catch (e2) {
          }
          return null;
        }, lintGetNodeStrokeColor2 = function(node2) {
          try {
            var strokes = node2.strokes;
            if (strokes && strokes.length > 0) {
              for (var i2 = strokes.length - 1; i2 >= 0; i2--) {
                if (strokes[i2].type === "SOLID" && strokes[i2].visible !== false && lintPaintAlpha2(strokes[i2]) >= 0.1) {
                  return { r: strokes[i2].color.r, g: strokes[i2].color.g, b: strokes[i2].color.b };
                }
              }
            }
          } catch (e2) {
          }
          return null;
        }, lintHasNonColorIndicator2 = function(node2) {
          try {
            if (!node2.children) return false;
            for (var i2 = 0; i2 < node2.children.length; i2++) {
              var child2 = node2.children[i2];
              try {
                if (child2.type === "VECTOR" || child2.type === "BOOLEAN_OPERATION") return true;
                if (child2.type === "INSTANCE") return true;
                if (child2.strokes && child2.strokes.length > 0) {
                  for (var si2 = 0; si2 < child2.strokes.length; si2++) {
                    if (child2.strokes[si2].visible !== false) return true;
                  }
                }
              } catch (e2) {
              }
            }
          } catch (e2) {
          }
          return false;
        }, lintGetHeadingLevel2 = function(node2) {
          try {
            if (node2.textStyleId && typeof node2.textStyleId === "string") {
            }
          } catch (e2) {
          }
          try {
            var match = headingStyleRegex.exec(node2.name);
            if (match) return parseInt(match[1] || match[2], 10);
          } catch (e2) {
          }
          try {
            var fs = node2.fontSize;
            if (typeof fs === "number") {
              if (fs >= 40) return 1;
              if (fs >= 32) return 2;
              if (fs >= 24) return 3;
              if (fs >= 20) return 4;
              if (fs >= 18) return 5;
            }
          } catch (e2) {
          }
          return 0;
        }, walkNode2 = function(node2, depth) {
          if (depth > maxDepth) return;
          if (truncated) return;
          nodesScanned++;
          var nodeType, nodeName, nodeId;
          try {
            nodeType = node2.type;
            nodeName = node2.name;
            nodeId = node2.id;
          } catch (e2) {
            return;
          }
          var isPage = nodeType === "PAGE";
          var isSection = nodeType === "SECTION";
          if (activeRuleSet["wcag-contrast"] && nodeType === "TEXT" && !truncated && !lintIsDisabledState2(node2)) {
            try {
              var fills = node2.fills;
              if (fills && fills.length > 0) {
                for (var fci = 0; fci < fills.length; fci++) {
                  if (fills[fci].type === "SOLID" && fills[fci].visible !== false) {
                    var fg = fills[fci].color;
                    var bg = lintGetEffectiveBg2(node2);
                    var ratio = lintContrastRatio2(fg.r, fg.g, fg.b, bg.r, bg.g, bg.b);
                    var fontSize = 16;
                    var fontWeight = null;
                    try {
                      fontSize = node2.fontSize;
                    } catch (e2) {
                    }
                    try {
                      fontWeight = node2.fontWeight;
                    } catch (e2) {
                    }
                    if (typeof fontSize !== "number") fontSize = 16;
                    var isLarge = lintIsLargeText2(fontSize, fontWeight);
                    var required = isLarge ? 3 : 4.5;
                    var fgOpacity = fills[fci].opacity !== void 0 ? fills[fci].opacity : 1;
                    var approximate = fgOpacity < 1 || bg.opacity < 1;
                    if (ratio < required) {
                      if (totalFindings < maxFindings) {
                        var finding = {
                          id: nodeId,
                          name: nodeName,
                          ratio: ratio.toFixed(1) + ":1",
                          required: required.toFixed(1) + ":1",
                          fg: lintRgbToHex2(fg.r, fg.g, fg.b),
                          bg: lintRgbToHex2(bg.r, bg.g, bg.b)
                        };
                        if (approximate) finding.approximate = true;
                        findings["wcag-contrast"].push(finding);
                        totalFindings++;
                      } else {
                        truncated = true;
                      }
                    }
                    break;
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-text-size"] && nodeType === "TEXT" && !truncated) {
            try {
              var ts = node2.fontSize;
              if (typeof ts === "number" && ts < 12) {
                if (totalFindings < maxFindings) {
                  findings["wcag-text-size"].push({
                    id: nodeId,
                    name: nodeName,
                    fontSize: ts
                  });
                  totalFindings++;
                } else {
                  truncated = true;
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-target-size"] && !isPage && !isSection && !truncated) {
            try {
              if ((nodeType === "FRAME" || nodeType === "COMPONENT" || nodeType === "INSTANCE" || nodeType === "COMPONENT_SET") && lintIsInteractiveName2(nodeName) && !lintGroupWordRegex.test(String(nodeName).replace(/([a-z])([A-Z])/g, "$1 $2")) && !lintHasInteractiveAncestor2(node2)) {
                var tw2 = node2.width;
                var th2 = node2.height;
                var tbox = node2.absoluteBoundingBox;
                if (tbox) lintTargets.push({ id: nodeId, box: tbox });
                if (typeof tw2 === "number" && tw2 < 24 || typeof th2 === "number" && th2 < 24) {
                  lintTargetCandidates.push({ id: nodeId, name: nodeName, width: tw2, height: th2, box: tbox });
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-line-height"] && nodeType === "TEXT" && !truncated) {
            try {
              var lh = node2.lineHeight;
              var fs = node2.fontSize;
              var effectiveLh = null;
              if (lh && typeof fs === "number" && typeof lh === "object" && typeof lh.value === "number") {
                if (lh.unit === "PIXELS") {
                  effectiveLh = lh.value;
                } else if (lh.unit === "PERCENT") {
                  effectiveLh = fs * (lh.value / 100);
                }
              }
              if (effectiveLh !== null && effectiveLh < 1.5 * fs && textRendersMultipleLines2(node2, effectiveLh)) {
                if (totalFindings < maxFindings) {
                  findings["wcag-line-height"].push({
                    id: nodeId,
                    name: nodeName,
                    lineHeight: effectiveLh,
                    fontSize: fs,
                    recommended: (1.5 * fs).toFixed(1)
                  });
                  totalFindings++;
                } else {
                  truncated = true;
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-non-text-contrast"] && !isPage && !isSection && !truncated && !lintIsDisabledState2(node2)) {
            try {
              if ((nodeType === "FRAME" || nodeType === "COMPONENT" || nodeType === "INSTANCE" || nodeType === "COMPONENT_SET") && lintIsInteractiveName2(nodeName)) {
                var uiFill = lintGetNodeFillColor2(node2);
                var uiStroke = lintGetNodeStrokeColor2(node2);
                var uiBg = lintGetEffectiveBg2(node2);
                var fillRatio = uiFill ? lintContrastRatio2(uiFill.r, uiFill.g, uiFill.b, uiBg.r, uiBg.g, uiBg.b) : 0;
                var strokeRatio = uiStroke ? lintContrastRatio2(uiStroke.r, uiStroke.g, uiStroke.b, uiBg.r, uiBg.g, uiBg.b) : 0;
                if ((uiFill || uiStroke) && fillRatio < 3 && strokeRatio < 3) {
                  var useStroke = strokeRatio >= fillRatio && uiStroke;
                  var closest = useStroke ? uiStroke : uiFill;
                  if (totalFindings < maxFindings) {
                    findings["wcag-non-text-contrast"].push({
                      id: nodeId,
                      name: nodeName,
                      ratio: (useStroke ? strokeRatio : fillRatio).toFixed(1) + ":1",
                      required: "3.0:1",
                      component: lintRgbToHex2(closest.r, closest.g, closest.b),
                      bg: lintRgbToHex2(uiBg.r, uiBg.g, uiBg.b),
                      element: useStroke ? "stroke" : "fill",
                      elementIs: "closest to passing (raising it to 3:1 fixes this)",
                      fillRatio: uiFill ? fillRatio.toFixed(1) + ":1" : null,
                      strokeRatio: uiStroke ? strokeRatio.toFixed(1) + ":1" : null,
                      note: "Neither the fill (" + fillRatio.toFixed(1) + ":1) nor the border (" + strokeRatio.toFixed(1) + ":1) reaches 3:1 against the background, so nothing identifies the control."
                    });
                    totalFindings++;
                  } else {
                    truncated = true;
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-color-only"] && nodeType === "COMPONENT_SET" && !truncated) {
            try {
              var variants2 = node2.children;
              if (variants2 && variants2.length >= 2) {
                for (var vi3 = 0; vi3 < variants2.length && !truncated; vi3++) {
                  var variant2 = variants2[vi3];
                  try {
                    var vName2 = variant2.name.toLowerCase();
                    if (/(error|warning|danger|success|invalid|alert)/.test(vName2)) {
                      if (!lintHasNonColorIndicator2(variant2)) {
                        var defaultVariant2 = null;
                        for (var dvi2 = 0; dvi2 < variants2.length; dvi2++) {
                          var dvName = variants2[dvi2].name.toLowerCase();
                          if (/(default|rest|idle|normal|base)/.test(dvName) || dvi2 === 0) {
                            defaultVariant2 = variants2[dvi2];
                            break;
                          }
                        }
                        if (defaultVariant2) {
                          var varFill = lintGetNodeFillColor2(variant2);
                          var defFill = lintGetNodeFillColor2(defaultVariant2);
                          if (varFill && defFill && (varFill.r !== defFill.r || varFill.g !== defFill.g || varFill.b !== defFill.b)) {
                            if (totalFindings < maxFindings) {
                              findings["wcag-color-only"].push({
                                id: variant2.id,
                                name: nodeName + " / " + variant2.name,
                                variantColor: lintRgbToHex2(varFill.r, varFill.g, varFill.b),
                                defaultColor: lintRgbToHex2(defFill.r, defFill.g, defFill.b),
                                suggestion: "Add an icon, text label, or border to differentiate this state beyond color alone"
                              });
                              totalFindings++;
                            } else {
                              truncated = true;
                            }
                          }
                        }
                      }
                    }
                  } catch (e2) {
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-focus-indicator"] && nodeType === "COMPONENT_SET" && !truncated) {
            try {
              if (interactiveNameRegex.test(lintNameWords2(nodeName)) && !lintGroupWordRegex.test(lintNameWords2(nodeName))) {
                var csVariants = node2.children || [];
                var focusVariants = [];
                for (var fvi2 = 0; fvi2 < csVariants.length; fvi2++) {
                  if (/focus/i.test(csVariants[fvi2].name)) focusVariants.push(csVariants[fvi2]);
                }
                if (focusVariants.length === 0) {
                  if (totalFindings < maxFindings) {
                    findings["wcag-focus-indicator"].push({
                      id: nodeId,
                      name: nodeName,
                      issue: "missing-variant",
                      suggestion: "Add a focus/focused variant with a visible focus ring or outline"
                    });
                    totalFindings++;
                  } else {
                    truncated = true;
                  }
                } else {
                  var lintIndicatorSignature = function(variant3) {
                    var sig2 = {};
                    var stack = [{ n: variant3, path: "" }];
                    var count = 0;
                    while (stack.length && count < 400) {
                      var it = stack.pop();
                      count++;
                      var nd = it.n;
                      if (nd.visible === false) continue;
                      try {
                        var strokes = nd.strokes;
                        var sw = typeof nd.strokeWeight === "number" ? nd.strokeWeight : 1;
                        if (strokes && strokes.length && sw > 0) {
                          for (var si2 = 0; si2 < strokes.length; si2++) {
                            if (strokes[si2].visible !== false && lintPaintAlpha2(strokes[si2]) >= 0.1) {
                              var sc2 = strokes[si2].color || {};
                              sig2[it.path + "|stroke|" + sw + "|" + [sc2.r, sc2.g, sc2.b].map(function(x) {
                                return Math.round((x || 0) * 255);
                              }).join(",")] = true;
                            }
                          }
                        }
                      } catch (e2) {
                      }
                      try {
                        var efs = nd.effects;
                        if (efs) for (var efi = 0; efi < efs.length; efi++) {
                          if (efs[efi].visible !== false && (efs[efi].type === "DROP_SHADOW" || efs[efi].type === "INNER_SHADOW")) sig2[it.path + "|effect|" + efs[efi].type + "|" + (efs[efi].spread || 0)] = true;
                        }
                      } catch (e2) {
                      }
                      if ("children" in nd && nd.type !== "INSTANCE") {
                        for (var ci4 = 0; ci4 < nd.children.length; ci4++) stack.push({ n: nd.children[ci4], path: it.path + "/" + nd.children[ci4].name });
                      } else if (nd.type === "INSTANCE" && nd.children) {
                        for (var ii = 0; ii < nd.children.length; ii++) stack.push({ n: nd.children[ii], path: it.path + "/" + nd.children[ii].name });
                      }
                    }
                    return sig2;
                  };
                  var byName = {};
                  for (var bi = 0; bi < csVariants.length; bi++) byName[csVariants[bi].name.toLowerCase()] = csVariants[bi];
                  for (var fi2 = 0; fi2 < focusVariants.length; fi2++) {
                    var fv = focusVariants[fi2];
                    var fSig = lintIndicatorSignature(fv);
                    var counterpart = null;
                    var restWords = ["default", "rest", "enabled", "idle", "normal", "none", "off"];
                    for (var rw2 = 0; rw2 < restWords.length && !counterpart; rw2++) {
                      var candidateName = fv.name.toLowerCase().replace(/focus(ed)?(-visible)?/i, restWords[rw2]);
                      if (byName[candidateName] && byName[candidateName] !== fv) counterpart = byName[candidateName];
                    }
                    var hasIndicator = false;
                    if (counterpart) {
                      var cSig = lintIndicatorSignature(counterpart);
                      for (var key in fSig) {
                        if (!cSig[key]) {
                          hasIndicator = true;
                          break;
                        }
                      }
                    } else {
                      for (var k2 in fSig) {
                        hasIndicator = true;
                        break;
                      }
                    }
                    if (!hasIndicator) {
                      if (totalFindings < maxFindings) {
                        findings["wcag-focus-indicator"].push({
                          id: fv.id,
                          name: nodeName + " / " + fv.name,
                          issue: "no-visible-indicator",
                          suggestion: counterpart ? 'This focus variant looks the same as "' + counterpart.name + `": add a visible focus ring, outline or shadow that the non-focus state doesn't have.` : "Focus variant has no visible border, outline or shadow on it or its layers."
                        });
                        totalFindings++;
                      } else {
                        truncated = true;
                      }
                    }
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-letter-spacing"] && nodeType === "TEXT" && !truncated) {
            try {
              var ls = node2.letterSpacing;
              if (ls && typeof ls === "object" && typeof ls.value === "number") {
                if (ls.unit === "PIXELS" && ls.value < 0) {
                  if (totalFindings < maxFindings) {
                    findings["wcag-letter-spacing"].push({
                      id: nodeId,
                      name: nodeName,
                      letterSpacing: ls.value + "px"
                    });
                    totalFindings++;
                  } else {
                    truncated = true;
                  }
                } else if (ls.unit === "PERCENT" && ls.value < 0) {
                  if (totalFindings < maxFindings) {
                    findings["wcag-letter-spacing"].push({
                      id: nodeId,
                      name: nodeName,
                      letterSpacing: ls.value + "%"
                    });
                    totalFindings++;
                  } else {
                    truncated = true;
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-paragraph-spacing"] && nodeType === "TEXT" && !truncated) {
            try {
              var ps = node2.paragraphSpacing;
              var psFs = node2.fontSize;
              if (typeof ps === "number" && typeof psFs === "number" && ps > 0) {
                var requiredPs = 2 * psFs;
                if (ps < requiredPs && textHasMultipleParagraphs2(node2)) {
                  if (totalFindings < maxFindings) {
                    findings["wcag-paragraph-spacing"].push({
                      id: nodeId,
                      name: nodeName,
                      paragraphSpacing: ps,
                      fontSize: psFs,
                      recommended: requiredPs
                    });
                    totalFindings++;
                  } else {
                    truncated = true;
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-image-alt"] && !isPage && !isSection && !truncated) {
            try {
              var hasImageFill = false;
              var imgFills = node2.fills;
              if (imgFills && imgFills.length > 0) {
                for (var ifi = 0; ifi < imgFills.length; ifi++) {
                  if (imgFills[ifi].type === "IMAGE" && imgFills[ifi].visible !== false) {
                    hasImageFill = true;
                    break;
                  }
                }
              }
              if (hasImageFill) {
                var hasDescription = false;
                try {
                  if (node2.description && node2.description.trim().length > 0) {
                    hasDescription = true;
                  }
                } catch (e2) {
                }
                var isDecorative = false;
                try {
                  var lowerName = nodeName.toLowerCase();
                  if (lowerName === "decorative" || lowerName === "decoration" || lowerName.indexOf("decorative") !== -1) {
                    isDecorative = true;
                  }
                } catch (e2) {
                }
                if (!hasDescription && !isDecorative) {
                  if (totalFindings < maxFindings) {
                    findings["wcag-image-alt"].push({
                      id: nodeId,
                      name: nodeName,
                      suggestion: `Add a description in the node's description field, or name it "decorative" if purely presentational`
                    });
                    totalFindings++;
                  } else {
                    truncated = true;
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-heading-hierarchy"] && nodeType === "TEXT" && !truncated) {
            try {
              var hlevel = lintGetHeadingLevel2(node2);
              if (hlevel > 0) {
                headingSequence.push({ level: hlevel, id: nodeId, name: nodeName });
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-reflow"] && !isPage && !isSection && !truncated) {
            try {
              if ((nodeType === "FRAME" || nodeType === "COMPONENT") && node2.children && node2.children.length >= 3) {
                var rlLayoutMode = "NONE";
                try {
                  rlLayoutMode = node2.layoutMode;
                } catch (e2) {
                }
                if (!rlLayoutMode || rlLayoutMode === "NONE") {
                  var hasAbsoluteChildren = false;
                  var childXs = [];
                  var childYs = [];
                  for (var rci = 0; rci < Math.min(node2.children.length, 10); rci++) {
                    try {
                      childXs.push(node2.children[rci].x);
                      childYs.push(node2.children[rci].y);
                    } catch (e2) {
                    }
                  }
                  if (childXs.length >= 3) {
                    var uniqueXs = [];
                    var uniqueYs = [];
                    for (var uxi = 0; uxi < childXs.length; uxi++) {
                      if (uniqueXs.indexOf(childXs[uxi]) === -1) uniqueXs.push(childXs[uxi]);
                      if (uniqueYs.indexOf(childYs[uxi]) === -1) uniqueYs.push(childYs[uxi]);
                    }
                    hasAbsoluteChildren = uniqueXs.length > 2 && uniqueYs.length > 2;
                  }
                  if (hasAbsoluteChildren) {
                    if (totalFindings < maxFindings) {
                      findings["wcag-reflow"].push({
                        id: nodeId,
                        name: nodeName,
                        childCount: node2.children.length,
                        suggestion: "Convert to auto-layout so content can reflow at different viewport sizes"
                      });
                      totalFindings++;
                    } else {
                      truncated = true;
                    }
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-reading-order"] && !isPage && !isSection && !truncated) {
            try {
              if ((nodeType === "FRAME" || nodeType === "COMPONENT" || nodeType === "INSTANCE") && node2.children && node2.children.length >= 2) {
                var roLayoutMode = "NONE";
                try {
                  roLayoutMode = node2.layoutMode;
                } catch (e2) {
                }
                if (!roLayoutMode || roLayoutMode === "NONE") {
                  var childPositions = [];
                  for (var roi = 0; roi < node2.children.length; roi++) {
                    try {
                      var roc = node2.children[roi];
                      if (roc.visible === false) continue;
                      var roHasContent = roc.type === "TEXT" || roc.type === "INSTANCE" || "findOne" in roc && !!roc.findOne(function(d) {
                        return d.type === "TEXT";
                      });
                      if (!roHasContent) continue;
                      childPositions.push({
                        index: childPositions.length,
                        y: roc.y,
                        x: roc.x,
                        name: roc.name
                      });
                    } catch (e2) {
                    }
                  }
                  if (childPositions.length >= 2) {
                    var visualOrder = childPositions.slice().sort(function(a, b2) {
                      if (Math.abs(a.y - b2.y) > 10) return a.y - b2.y;
                      return a.x - b2.x;
                    });
                    var orderMismatches = 0;
                    for (var omi = 0; omi < visualOrder.length; omi++) {
                      if (visualOrder[omi].index !== omi) {
                        orderMismatches++;
                      }
                    }
                    if (orderMismatches > childPositions.length * 0.3 && orderMismatches >= 2) {
                      if (totalFindings < maxFindings) {
                        findings["wcag-reading-order"].push({
                          id: nodeId,
                          name: nodeName,
                          childCount: childPositions.length,
                          mismatches: orderMismatches,
                          suggestion: "Reorder layers to match visual top-to-bottom, left-to-right reading order"
                        });
                        totalFindings++;
                      } else {
                        truncated = true;
                      }
                    }
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["wcag-disabled-no-context"] && nodeType === "COMPONENT_SET" && !truncated) {
            try {
              var csChildren = node2.children;
              if (csChildren) {
                for (var dci = 0; dci < csChildren.length && !truncated; dci++) {
                  var dcVariant = csChildren[dci];
                  try {
                    var dcName = dcVariant.name || "";
                    if (/(disabled|inactive)/i.test(dcName)) {
                      var hasContextChild = false;
                      try {
                        if (dcVariant.children) {
                          for (var dcci = 0; dcci < dcVariant.children.length; dcci++) {
                            var dcChild = dcVariant.children[dcci];
                            try {
                              var dcChildName = (dcChild.name || "").toLowerCase();
                              if (/tooltip|helper|hint|description|message|caption|note|info|why|reason/i.test(dcChildName)) {
                                hasContextChild = true;
                                break;
                              }
                              if (dcChild.children) {
                                for (var dcgci = 0; dcgci < dcChild.children.length; dcgci++) {
                                  var dcGrandchild = dcChild.children[dcgci];
                                  try {
                                    if (/tooltip|helper|hint|description|message/i.test(dcGrandchild.name || "")) {
                                      hasContextChild = true;
                                      break;
                                    }
                                  } catch (e2) {
                                  }
                                }
                                if (hasContextChild) break;
                              }
                            } catch (e2) {
                            }
                          }
                        }
                      } catch (e2) {
                      }
                      var hasDisabledAnnotation = false;
                      try {
                        var csDesc = (node2.description || "").toLowerCase();
                        if (/disabled[\s\S]*(tooltip|helper|hint|explain|reason)|aria-disabled|why[\s\S]*disabled/i.test(csDesc)) {
                          hasDisabledAnnotation = true;
                        }
                      } catch (e2) {
                      }
                      if (!hasContextChild && !hasDisabledAnnotation) {
                        if (totalFindings < maxFindings) {
                          findings["wcag-disabled-no-context"].push({
                            id: nodeId,
                            name: nodeName,
                            suggestion: "Add guidance to the component description on explaining a disabled state where the component is used (helper text, or a tooltip on an aria-disabled control)."
                          });
                          totalFindings++;
                        } else {
                          truncated = true;
                        }
                        break;
                      }
                    }
                  } catch (e2) {
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["token-misuse"] && !isPage && !isSection && !truncated) {
            try {
              var tmFills = node2.fills;
              if (tmFills && tmFills.length > 0) {
                for (var tmi = 0; tmi < tmFills.length; tmi++) {
                  var tmFill = tmFills[tmi];
                  if (tmFill.type === "SOLID" && tmFill.visible !== false) {
                    try {
                      if (tmFill.boundVariables && tmFill.boundVariables.color) {
                        var tmVarId = tmFill.boundVariables.color.id;
                        try {
                          var tmVar = figma.variables.getVariableById(tmVarId);
                          if (tmVar) {
                            var tmVarName = tmVar.name.toLowerCase();
                            var isBgToken = /^(bg|background|surface|fill)[\/-]/.test(tmVarName);
                            var isTextNode = nodeType === "TEXT";
                            if (isTextNode && isBgToken) {
                              if (totalFindings < maxFindings) {
                                findings["token-misuse"].push({
                                  id: nodeId,
                                  name: nodeName,
                                  variable: tmVar.name,
                                  usage: "text fill",
                                  expectedPrefix: "text/*, fg/*, foreground/*",
                                  suggestion: 'This text node uses a background/surface token ("' + tmVar.name + '") as its fill color. This is likely a misbound token \u2014 use a text/foreground token instead.'
                                });
                                totalFindings++;
                              } else {
                                truncated = true;
                              }
                            }
                            var isTextToken = /^(text|fg|foreground|font)[\/-]/.test(tmVarName);
                            var isContainerNode = nodeType === "FRAME" || nodeType === "COMPONENT" || nodeType === "INSTANCE" || nodeType === "RECTANGLE";
                            if (isContainerNode && isTextToken && !truncated) {
                              if (totalFindings < maxFindings) {
                                findings["token-misuse"].push({
                                  id: nodeId,
                                  name: nodeName,
                                  variable: tmVar.name,
                                  usage: "background fill",
                                  expectedPrefix: "bg/*, background/*, surface/*",
                                  suggestion: 'This container uses a text/foreground token ("' + tmVar.name + '") as its background fill. This is likely a misbound token \u2014 use a background/surface token instead.'
                                });
                                totalFindings++;
                              } else {
                                truncated = true;
                              }
                            }
                          }
                        } catch (e2) {
                        }
                      }
                    } catch (e2) {
                    }
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["hardcoded-color"] && !isPage && !isSection && !truncated) {
            try {
              var hcFills = node2.fills;
              if (hcFills && hcFills.length > 0) {
                var hasFillStyle = false;
                try {
                  hasFillStyle = node2.fillStyleId && node2.fillStyleId !== "";
                } catch (e2) {
                }
                if (!hasFillStyle) {
                  for (var hci = 0; hci < hcFills.length; hci++) {
                    var hcFill = hcFills[hci];
                    if (hcFill.type === "SOLID" && hcFill.visible !== false) {
                      var hasBoundVar = false;
                      try {
                        if (hcFill.boundVariables && hcFill.boundVariables.color) {
                          hasBoundVar = true;
                        }
                      } catch (e2) {
                      }
                      if (!hasBoundVar) {
                        if (totalFindings < maxFindings) {
                          findings["hardcoded-color"].push({
                            id: nodeId,
                            name: nodeName,
                            color: lintRgbToHex2(hcFill.color.r, hcFill.color.g, hcFill.color.b)
                          });
                          totalFindings++;
                        } else {
                          truncated = true;
                        }
                        break;
                      }
                    }
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["no-text-style"] && nodeType === "TEXT" && !truncated) {
            try {
              var hasTextStyle = node2.textStyleId && node2.textStyleId !== "";
              if (!hasTextStyle) {
                if (totalFindings < maxFindings) {
                  findings["no-text-style"].push({
                    id: nodeId,
                    name: nodeName
                  });
                  totalFindings++;
                } else {
                  truncated = true;
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["default-name"] && !isPage && !truncated) {
            try {
              if (defaultNameRegex.test(nodeName)) {
                if (totalFindings < maxFindings) {
                  findings["default-name"].push({
                    id: nodeId,
                    name: nodeName,
                    type: nodeType
                  });
                  totalFindings++;
                } else {
                  truncated = true;
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["detached-component"] && nodeType === "FRAME" && !truncated) {
            try {
              if (nodeName.indexOf("/") !== -1) {
                if (totalFindings < maxFindings) {
                  findings["detached-component"].push({
                    id: nodeId,
                    name: nodeName
                  });
                  totalFindings++;
                } else {
                  truncated = true;
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["no-autolayout"] && !isPage && !isSection && !truncated) {
            try {
              if (nodeType === "FRAME" || nodeType === "COMPONENT" || nodeType === "COMPONENT_SET") {
                var childCount = 0;
                try {
                  childCount = node2.children ? node2.children.length : 0;
                } catch (e2) {
                }
                if (childCount >= 2) {
                  var layoutMode = "NONE";
                  try {
                    layoutMode = node2.layoutMode;
                  } catch (e2) {
                  }
                  if (!layoutMode || layoutMode === "NONE") {
                    if (totalFindings < maxFindings) {
                      findings["no-autolayout"].push({
                        id: nodeId,
                        name: nodeName,
                        childCount
                      });
                      totalFindings++;
                    } else {
                      truncated = true;
                    }
                  }
                }
              }
            } catch (e2) {
            }
          }
          if (activeRuleSet["empty-container"] && !isPage && !isSection && !truncated) {
            try {
              if (nodeType === "FRAME") {
                var ec = 0;
                try {
                  ec = node2.children ? node2.children.length : 0;
                } catch (e2) {
                }
                if (ec === 0) {
                  if (totalFindings < maxFindings) {
                    findings["empty-container"].push({
                      id: nodeId,
                      name: nodeName
                    });
                    totalFindings++;
                  } else {
                    truncated = true;
                  }
                }
              }
            } catch (e2) {
            }
          }
          try {
            if (node2.children) {
              for (var ci3 = 0; ci3 < node2.children.length; ci3++) {
                if (truncated) break;
                walkNode2(node2.children[ci3], depth + 1);
              }
            }
          } catch (e2) {
          }
        };
        var lintLinearize = lintLinearize2, lintLuminance = lintLuminance2, lintContrastRatio = lintContrastRatio2, lintRgbToHex = lintRgbToHex2, lintPaintAlpha = lintPaintAlpha2, lintGetEffectiveBg = lintGetEffectiveBg2, lintIsLargeText = lintIsLargeText2, textRendersMultipleLines = textRendersMultipleLines2, textHasMultipleParagraphs = textHasMultipleParagraphs2, lintNameWords = lintNameWords2, lintIsInteractiveName = lintIsInteractiveName2, lintIsDisabledState = lintIsDisabledState2, lintIsControlNode = lintIsControlNode2, lintHasInteractiveAncestor = lintHasInteractiveAncestor2, lintGetNodeFillColor = lintGetNodeFillColor2, lintGetNodeStrokeColor = lintGetNodeStrokeColor2, lintHasNonColorIndicator = lintHasNonColorIndicator2, lintGetHeadingLevel = lintGetHeadingLevel2, walkNode = walkNode2;
        console.log("\u{1F309} [Desktop Bridge] Running design lint...");
        var allRuleIds = [
          "wcag-contrast",
          "wcag-text-size",
          "wcag-target-size",
          "wcag-line-height",
          "wcag-non-text-contrast",
          "wcag-color-only",
          "wcag-focus-indicator",
          "wcag-letter-spacing",
          "wcag-paragraph-spacing",
          "wcag-image-alt",
          "wcag-heading-hierarchy",
          "wcag-reflow",
          "wcag-reading-order",
          "wcag-disabled-no-context",
          "token-misuse",
          "hardcoded-color",
          "no-text-style",
          "default-name",
          "detached-component",
          "no-autolayout",
          "empty-container"
        ];
        var ruleGroups = {
          "all": allRuleIds,
          // 'wcag' = genuine WCAG conformance criteria only. Readability "best practice"
          // checks (text size, line/letter/paragraph spacing) live in 'best-practice' so a
          // conformance audit (rules: ['wcag']) is not polluted by non-normative hints.
          // In particular, WCAG 1.4.12 Text Spacing is a "support user overrides without
          // breaking" criterion — NOT a requirement to ship specific spacing values — so a
          // sub-1.5 line height is not a conformance failure (see 'best-practice' below).
          "wcag": [
            "wcag-contrast",
            "wcag-target-size",
            "wcag-non-text-contrast",
            "wcag-color-only",
            "wcag-focus-indicator",
            "wcag-image-alt",
            "wcag-heading-hierarchy",
            "wcag-reflow",
            "wcag-reading-order"
          ],
          // Readability best practices — useful hints, NOT WCAG conformance failures.
          // Opt in with rules: ['best-practice'] (or ['all']); excluded from the default set.
          // 'wcag-disabled-no-context' is a documentation hint for component sets: a
          // library variant can't know WHY a control is disabled (only the screen using it
          // can), and native `disabled` conforms to WCAG. So it's a best practice, not AA.
          "best-practice": [
            "wcag-text-size",
            "wcag-line-height",
            "wcag-letter-spacing",
            "wcag-paragraph-spacing",
            "wcag-disabled-no-context"
          ],
          "design-system": ["hardcoded-color", "no-text-style", "default-name", "detached-component", "token-misuse"],
          "layout": ["no-autolayout", "empty-container"]
        };
        var severityMap = {
          "wcag-contrast": "critical",
          "wcag-target-size": "critical",
          "wcag-non-text-contrast": "critical",
          "wcag-color-only": "critical",
          "wcag-focus-indicator": "critical",
          "wcag-text-size": "warning",
          "wcag-letter-spacing": "warning",
          "wcag-image-alt": "warning",
          "wcag-heading-hierarchy": "warning",
          "wcag-reflow": "warning",
          "wcag-reading-order": "warning",
          "wcag-disabled-no-context": "info",
          "wcag-line-height": "info",
          "wcag-paragraph-spacing": "info",
          "token-misuse": "warning",
          "hardcoded-color": "warning",
          "no-text-style": "warning",
          "default-name": "warning",
          "detached-component": "warning",
          "no-autolayout": "warning",
          "empty-container": "info"
        };
        var wcagLevelMap = {
          "wcag-contrast": "aa",
          // 1.4.3 Contrast (Minimum) — Level AA
          "wcag-target-size": "aa",
          // 2.5.8 Target Size (Minimum) — Level AA
          "wcag-non-text-contrast": "aa",
          // 1.4.11 Non-text Contrast — Level AA
          "wcag-color-only": "a",
          // 1.4.1 Use of Color — Level A
          "wcag-focus-indicator": "aa",
          // 2.4.7 Focus Visible — Level AA
          "wcag-text-size": "best-practice",
          // Not actually 1.4.4; 12px minimum is a readability best practice
          "wcag-line-height": "best-practice",
          // 1.4.12 is about supporting user overrides, not requiring specific values
          "wcag-letter-spacing": "best-practice",
          // Negative spacing actively harms readability
          "wcag-paragraph-spacing": "best-practice",
          // 1.4.12 is about supporting user overrides
          "wcag-image-alt": "a",
          // 1.1.1 Non-text Content — Level A
          "wcag-heading-hierarchy": "a",
          // 1.3.1 Info and Relationships — Level A
          "wcag-reflow": "aa",
          // 1.4.10 Reflow — Level AA
          "wcag-reading-order": "a",
          // 1.3.2 Meaningful Sequence — Level A
          "wcag-disabled-no-context": "best-practice",
          // documentation hint; native disabled conforms
          "token-misuse": "design-system",
          "hardcoded-color": "design-system",
          "no-text-style": "design-system",
          "default-name": "design-system",
          "detached-component": "design-system",
          "no-autolayout": "design-system",
          "empty-container": "design-system"
        };
        var ruleDescriptions = {
          "wcag-contrast": "Text does not meet WCAG AA contrast ratio (4.5:1 normal, 3:1 large text \u226524px or \u226518.5px bold). Best practice: always target 4.5:1, especially in dark mode.",
          "wcag-text-size": "Text size is below 12px \u2014 readability best practice. Note: WCAG 1.4.4 requires supporting 200% text-only zoom (use rem/em units), not a specific minimum size.",
          "wcag-target-size": "Interactive element is smaller than 24x24px minimum target size (WCAG 2.5.8)",
          "wcag-line-height": "Multi-line body text has line height below 1.5x font size \u2014 a readability best practice (only flagged on text that wraps to 2+ lines; single-line labels, buttons and headings are exempt). NOT a WCAG failure: 1.4.12 requires content to survive a user overriding line height to 1.5x without loss of content, which is verified in code, not by the default value in the design.",
          "wcag-non-text-contrast": "UI component or graphical object does not meet 3:1 contrast ratio against adjacent color. Also applies to borders and chart elements against adjacent elements (WCAG 1.4.11)",
          "wcag-color-only": "Information is conveyed only through color change (e.g., error state uses red border without an error message or icon). Color can supplement but must not be the sole indicator (WCAG 1.4.1)",
          "wcag-focus-indicator": "Interactive component is missing a focus/focused variant or the focus indicator is insufficient. A visible focus state is critical \u2014 without it, keyboard users cannot navigate the interface (WCAG 2.4.7)",
          "wcag-letter-spacing": "Negative letter spacing (tighter than default) harms readability \u2014 a best-practice hint, not a WCAG failure. WCAG 1.4.12 is about supporting user-overridden spacing without loss of content (verified in code), not the default tracking in the design.",
          "wcag-paragraph-spacing": "Multi-paragraph text has paragraph spacing below 2x font size \u2014 a readability best practice (only flagged when a text node has 2+ paragraphs). NOT a WCAG failure: 1.4.12 requires content to survive a user overriding paragraph spacing to 2x without loss of content, verified in code, not by the default value in the design.",
          "wcag-image-alt": "Image or image fill has no description annotation for alternative text. All images need alt text; decorative images should be explicitly marked as decorative. Graphs and charts also need long descriptions (e.g., a data table) (WCAG 1.1.1)",
          "wcag-heading-hierarchy": "Heading levels skip a level (e.g., H1 followed by H3). Use H1 through H6 sequentially without skipping levels (WCAG 1.3.1)",
          "wcag-reflow": "Frame uses fixed positioning without auto-layout. Content must support 400% zoom on 1280px viewport (equivalent to 320px minimum width) without horizontal scrolling or loss of content (WCAG 1.4.10)",
          "wcag-reading-order": "Visual position of elements does not match layer order. Keyboard navigation and screen reader order must follow a logical sequence (WCAG 1.3.2)",
          "wcag-disabled-no-context": "Component set has disabled variants but its description gives no guidance on telling users why a control is disabled (helper text or a tooltip where it is used). Best practice, not a WCAG failure.",
          "token-misuse": "Variable name prefix does not match its usage context (e.g., a bg/* token used as a text fill, or a text/* token used as a background). This may cause contrast issues and indicates a misbound token.",
          "hardcoded-color": "Fill color is not bound to a variable or style",
          "no-text-style": "Text node is not using a text style",
          "default-name": 'Node has a default Figma name (e.g., "Frame 1")',
          "detached-component": "Frame uses component naming convention but is not a component or instance",
          "no-autolayout": "Frame with multiple children does not use auto-layout",
          "empty-container": "Frame has no children"
        };
        var defaultNameRegex = /^(Frame|Rectangle|Ellipse|Line|Text|Group|Component|Instance|Vector|Polygon|Star|Section)(\s+\d+)?$/;
        var interactiveNameRegex = /\b(button|link|input|checkbox|radio|switch|toggle|tabs?|menu[- ]?item)s?\b/i;
        var lintDisabledValue = /^(disabled|inactive)$/i;
        var lintControlWordRegex = /\b(button|link|input|checkbox|radio|switch|toggle|tab|menu-item)\b/i;
        var lintGroupWordRegex = /\b(group|groups|bar|list|set|container|wrapper|form|toolbar|tabs|table|stack|row|column|section|panel)\b/i;
        var lintTargets = [];
        var lintTargetCandidates = [];
        var headingStyleRegex = /\bh(\d)\b|heading[\s-]*(\d)/i;
        var headingSequence = [];
        var requestedRules = msg.rules || ["wcag", "design-system", "layout"];
        var activeRuleSet = {};
        for (var ri = 0; ri < requestedRules.length; ri++) {
          var ruleOrGroup = requestedRules[ri];
          if (ruleGroups[ruleOrGroup]) {
            var groupRules = ruleGroups[ruleOrGroup];
            for (var gi = 0; gi < groupRules.length; gi++) {
              activeRuleSet[groupRules[gi]] = true;
            }
          } else if (severityMap[ruleOrGroup]) {
            activeRuleSet[ruleOrGroup] = true;
          }
        }
        var maxDepth = typeof msg.maxDepth === "number" ? msg.maxDepth : 10;
        var maxFindings = typeof msg.maxFindings === "number" ? msg.maxFindings : 100;
        var rootNode;
        if (msg.nodeId) {
          rootNode = await figma.getNodeByIdAsync(msg.nodeId);
          if (!rootNode) {
            throw new Error("Node not found: " + msg.nodeId);
          }
        } else {
          rootNode = figma.currentPage;
        }
        var paintStyleIds = {};
        var textStyleIds = {};
        var variableIds = {};
        if (activeRuleSet["hardcoded-color"] || activeRuleSet["no-text-style"]) {
          try {
            var paintStyles = await figma.getLocalPaintStylesAsync();
            for (var pi = 0; pi < paintStyles.length; pi++) {
              paintStyleIds[paintStyles[pi].id] = true;
            }
          } catch (e2) {
          }
          try {
            var textStyles = await figma.getLocalTextStylesAsync();
            for (var ti = 0; ti < textStyles.length; ti++) {
              textStyleIds[textStyles[ti].id] = true;
            }
          } catch (e2) {
          }
          try {
            var localVars = await figma.variables.getLocalVariablesAsync();
            for (var vi = 0; vi < localVars.length; vi++) {
              variableIds[localVars[vi].id] = true;
            }
          } catch (e2) {
          }
        }
        var findings = {};
        for (var ai = 0; ai < allRuleIds.length; ai++) {
          if (activeRuleSet[allRuleIds[ai]]) {
            findings[allRuleIds[ai]] = [];
          }
        }
        var totalFindings = 0;
        var nodesScanned = 0;
        var truncated = false;
        walkNode2(rootNode, 0);
        if (activeRuleSet["wcag-target-size"] && lintTargetCandidates.length) {
          var distToBox = function(cx, cy, b2) {
            var dx = Math.max(b2.x - cx, 0, cx - (b2.x + b2.width));
            var dy = Math.max(b2.y - cy, 0, cy - (b2.y + b2.height));
            return Math.sqrt(dx * dx + dy * dy);
          };
          for (var tci = 0; tci < lintTargetCandidates.length; tci++) {
            var cand = lintTargetCandidates[tci];
            var spaced = false;
            if (cand.box) {
              var ccx = cand.box.x + cand.box.width / 2, ccy = cand.box.y + cand.box.height / 2;
              spaced = true;
              for (var oti = 0; oti < lintTargets.length && spaced; oti++) {
                var ot = lintTargets[oti];
                if (ot.id === cand.id) continue;
                if (distToBox(ccx, ccy, ot.box) < 12) spaced = false;
              }
              for (var oci = 0; oci < lintTargetCandidates.length && spaced; oci++) {
                var oc = lintTargetCandidates[oci];
                if (oc.id === cand.id || !oc.box) continue;
                var ocx = oc.box.x + oc.box.width / 2, ocy = oc.box.y + oc.box.height / 2;
                if (Math.sqrt((ccx - ocx) * (ccx - ocx) + (ccy - ocy) * (ccy - ocy)) < 24) spaced = false;
              }
            }
            if (spaced) continue;
            if (totalFindings < maxFindings) {
              findings["wcag-target-size"].push({ id: cand.id, name: cand.name, width: cand.width, height: cand.height, note: "Under 24x24 and too close to another target for the spacing exception." });
              totalFindings++;
            } else {
              truncated = true;
              break;
            }
          }
        }
        if (activeRuleSet["wcag-heading-hierarchy"] && headingSequence.length >= 2 && !truncated) {
          var prevLevel = 0;
          for (var hi = 0; hi < headingSequence.length; hi++) {
            var h = headingSequence[hi];
            if (prevLevel > 0 && h.level > prevLevel + 1) {
              if (totalFindings < maxFindings) {
                findings["wcag-heading-hierarchy"].push({
                  id: h.id,
                  name: h.name,
                  level: h.level,
                  previousLevel: prevLevel,
                  suggestion: "Expected H" + (prevLevel + 1) + " but found H" + h.level + ". Do not skip heading levels."
                });
                totalFindings++;
              } else {
                truncated = true;
                break;
              }
            }
            prevLevel = h.level;
          }
        }
        var categories = [];
        var summaryObj = { critical: 0, warning: 0, info: 0, total: 0 };
        for (var rk = 0; rk < allRuleIds.length; rk++) {
          var ruleId = allRuleIds[rk];
          if (!findings[ruleId] || findings[ruleId].length === 0) continue;
          var sev = severityMap[ruleId];
          categories.push({
            rule: ruleId,
            severity: sev,
            wcagLevel: wcagLevelMap[ruleId] || null,
            count: findings[ruleId].length,
            description: ruleDescriptions[ruleId],
            nodes: findings[ruleId]
          });
          summaryObj[sev] = (summaryObj[sev] || 0) + findings[ruleId].length;
          summaryObj.total += findings[ruleId].length;
        }
        var responseData = {
          rootNodeId: rootNode.id,
          rootNodeName: rootNode.name,
          nodesScanned,
          categories,
          summary: summaryObj
        };
        if (truncated) {
          responseData.warning = "Showing first " + maxFindings + " findings...";
        }
        console.log("\u{1F309} [Desktop Bridge] Lint complete: " + summaryObj.total + " findings across " + nodesScanned + " nodes");
        figma.ui.postMessage({
          type: "LINT_DESIGN_RESULT",
          requestId: msg.requestId,
          success: true,
          data: responseData
        });
      } catch (error) {
        var errorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Lint design error:", errorMsg);
        figma.ui.postMessage({
          type: "LINT_DESIGN_RESULT",
          requestId: msg.requestId,
          success: false,
          error: errorMsg
        });
      }
    } else if (msg.type === "AUDIT_COMPONENT_ACCESSIBILITY") {
      try {
        let auditLinearize2 = function(c) {
          return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
        }, auditLuminance2 = function(r2, g2, b2) {
          return 0.2126 * auditLinearize2(r2) + 0.7152 * auditLinearize2(g2) + 0.0722 * auditLinearize2(b2);
        }, auditContrastRatio2 = function(r1, g1, b1, r2, g2, b2) {
          var l1 = auditLuminance2(r1, g1, b1);
          var l2 = auditLuminance2(r2, g2, b2);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        }, auditRgbToHex2 = function(r2, g2, b2) {
          var rr = Math.round(r2 * 255).toString(16);
          var gg = Math.round(g2 * 255).toString(16);
          var bb2 = Math.round(b2 * 255).toString(16);
          if (rr.length === 1) rr = "0" + rr;
          if (gg.length === 1) gg = "0" + gg;
          if (bb2.length === 1) bb2 = "0" + bb2;
          return "#" + rr.toUpperCase() + gg.toUpperCase() + bb2.toUpperCase();
        }, simulateColorBlind2 = function(r2, g2, b2, matrix2) {
          var nr = Math.max(0, Math.min(1, matrix2[0][0] * r2 + matrix2[0][1] * g2 + matrix2[0][2] * b2));
          var ng = Math.max(0, Math.min(1, matrix2[1][0] * r2 + matrix2[1][1] * g2 + matrix2[1][2] * b2));
          var nb = Math.max(0, Math.min(1, matrix2[2][0] * r2 + matrix2[2][1] * g2 + matrix2[2][2] * b2));
          return { r: nr, g: ng, b: nb };
        }, auditGetFillColor2 = function(node2) {
          try {
            var fills = node2.fills;
            if (fills && fills.length > 0) {
              for (var i2 = fills.length - 1; i2 >= 0; i2--) {
                if (fills[i2].type === "SOLID" && fills[i2].visible !== false) {
                  return { r: fills[i2].color.r, g: fills[i2].color.g, b: fills[i2].color.b };
                }
              }
            }
          } catch (e2) {
          }
          return null;
        }, auditGetStrokeColor2 = function(node2) {
          try {
            var strokes = node2.strokes;
            if (strokes && strokes.length > 0) {
              for (var i2 = strokes.length - 1; i2 >= 0; i2--) {
                if (strokes[i2].type === "SOLID" && strokes[i2].visible !== false) {
                  return { r: strokes[i2].color.r, g: strokes[i2].color.g, b: strokes[i2].color.b };
                }
              }
            }
          } catch (e2) {
          }
          return null;
        }, auditGetEffectiveBg2 = function(node2) {
          var current = node2.parent;
          while (current) {
            try {
              if (current.fills && current.fills.length > 0) {
                for (var fi2 = current.fills.length - 1; fi2 >= 0; fi2--) {
                  var fill2 = current.fills[fi2];
                  if (fill2.type === "SOLID" && fill2.visible !== false) {
                    return { r: fill2.color.r, g: fill2.color.g, b: fill2.color.b };
                  }
                }
              }
            } catch (e2) {
            }
            current = current.parent;
          }
          return { r: 1, g: 1, b: 1 };
        }, auditHasChildOfType2 = function(node2, types) {
          try {
            if (!node2.children) return false;
            for (var i2 = 0; i2 < node2.children.length; i2++) {
              var child2 = node2.children[i2];
              try {
                for (var t = 0; t < types.length; t++) {
                  if (child2.type === types[t]) return true;
                }
                if (child2.children) {
                  for (var j = 0; j < child2.children.length; j++) {
                    try {
                      for (var t2 = 0; t2 < types.length; t2++) {
                        if (child2.children[j].type === types[t2]) return true;
                      }
                    } catch (e2) {
                    }
                  }
                }
              } catch (e2) {
              }
            }
          } catch (e2) {
          }
          return false;
        }, auditCollectColorPairs2 = function(node2, pairs, depth) {
          if (depth > 5) return;
          try {
            if (node2.type === "TEXT") {
              var fills = node2.fills;
              if (fills && fills.length > 0) {
                for (var i2 = 0; i2 < fills.length; i2++) {
                  if (fills[i2].type === "SOLID" && fills[i2].visible !== false) {
                    var bg = auditGetEffectiveBg2(node2);
                    pairs.push({
                      fg: { r: fills[i2].color.r, g: fills[i2].color.g, b: fills[i2].color.b },
                      bg,
                      nodeName: node2.name,
                      nodeId: node2.id
                    });
                    break;
                  }
                }
              }
            }
            if (node2.children) {
              for (var ci3 = 0; ci3 < node2.children.length; ci3++) {
                auditCollectColorPairs2(node2.children[ci3], pairs, depth + 1);
              }
            }
          } catch (e2) {
          }
        };
        var auditLinearize = auditLinearize2, auditLuminance = auditLuminance2, auditContrastRatio = auditContrastRatio2, auditRgbToHex = auditRgbToHex2, simulateColorBlind = simulateColorBlind2, auditGetFillColor = auditGetFillColor2, auditGetStrokeColor = auditGetStrokeColor2, auditGetEffectiveBg = auditGetEffectiveBg2, auditHasChildOfType = auditHasChildOfType2, auditCollectColorPairs = auditCollectColorPairs2;
        console.log("\u{1F309} [Desktop Bridge] Running component accessibility audit...");
        var colorBlindMatrices = {
          protanopia: [
            [0.152286, 1.052583, -0.204868],
            [0.114503, 0.786281, 0.099216],
            [-3882e-6, -0.048116, 1.051998]
          ],
          deuteranopia: [
            [0.367322, 0.860646, -0.227968],
            [0.280085, 0.672501, 0.047413],
            [-0.01182, 0.04294, 0.968881]
          ],
          tritanopia: [
            [1.255528, -0.076749, -0.178779],
            [-0.078411, 0.930809, 0.147602],
            [4733e-6, 0.691367, 0.3039]
          ]
        };
        var targetNode;
        if (msg.nodeId) {
          targetNode = await figma.getNodeByIdAsync(msg.nodeId);
          if (!targetNode) {
            throw new Error("Node not found: " + msg.nodeId);
          }
        } else {
          var sel = figma.currentPage.selection;
          if (sel && sel.length === 1) {
            targetNode = sel[0];
          } else {
            throw new Error("No nodeId provided and no single node selected. Select a component set or provide a nodeId.");
          }
        }
        var componentSet = targetNode;
        if (targetNode.type === "COMPONENT" && targetNode.parent && targetNode.parent.type === "COMPONENT_SET") {
          componentSet = targetNode.parent;
        } else if (targetNode.type === "INSTANCE") {
          try {
            var mainComponent = await targetNode.getMainComponentAsync();
            if (mainComponent && mainComponent.parent && mainComponent.parent.type === "COMPONENT_SET") {
              componentSet = mainComponent.parent;
            } else if (mainComponent && mainComponent.type === "COMPONENT") {
              componentSet = mainComponent;
            }
          } catch (e2) {
          }
        }
        var isComponentSet = componentSet.type === "COMPONENT_SET";
        var isComponent = componentSet.type === "COMPONENT";
        if (!isComponentSet && !isComponent) {
          throw new Error('Node "' + componentSet.name + '" is type ' + componentSet.type + ". Expected COMPONENT_SET or COMPONENT.");
        }
        var variants = isComponentSet ? componentSet.children : [componentSet];
        var variantCount = variants.length;
        var interactiveNames = /^(button|link|input|checkbox|radio|switch|toggle|tab|select|slider|dropdown|menu-item|search|combobox|listbox)/i;
        var presentationalNames = /^(alert|badge|card|avatar|divider|skeleton|tooltip|tag|chip|banner|callout|notification|toast|icon|image|separator|progress|spinner|loader|breadcrumb|label|heading|paragraph|caption|stat|meter|indicator)/i;
        var variantAxes = {};
        var hasStateAxis = false;
        for (var vai = 0; vai < variants.length; vai++) {
          var vParts = variants[vai].name.split(",");
          for (var vpi = 0; vpi < vParts.length; vpi++) {
            var kv = vParts[vpi].trim().split("=");
            if (kv.length === 2) {
              var axisName = kv[0].trim().toLowerCase();
              var axisValue = kv[1].trim().toLowerCase();
              if (!variantAxes[axisName]) variantAxes[axisName] = [];
              if (variantAxes[axisName].indexOf(axisValue) === -1) {
                variantAxes[axisName].push(axisValue);
              }
              if (axisName === "state" && /(hover|focus|pressed|disabled|active)/i.test(axisValue)) {
                hasStateAxis = true;
              }
            }
          }
        }
        var componentName = componentSet.name || "";
        var isInteractive = interactiveNames.test(componentName) || hasStateAxis;
        var isPresentational = !isInteractive && (presentationalNames.test(componentName) || !hasStateAxis);
        if (!isInteractive && !isPresentational) {
          for (var ami = 0; ami < variants.length; ami++) {
            if (/(hover|focus|pressed|disabled)/i.test(variants[ami].name)) {
              isInteractive = true;
              break;
            }
          }
          if (!isInteractive) isPresentational = true;
        }
        var stateKeywords = {
          "default": /(default|rest|idle|normal|base)/i,
          "hover": /(hover|hovered)/i,
          "focus": /(focus|focused)/i,
          "disabled": /(disabled|inactive)/i,
          "error": /(error|invalid|danger)/i,
          "active": /(active|pressed|selected)/i,
          "loading": /(loading|spinner)/i
        };
        var coveredCount = 0;
        var totalStates = 0;
        var missingStates = [];
        var statesCovered = {};
        var statesFound = {};
        var coverageLabel = "";
        var variantAxisCoverage = null;
        if (isInteractive) {
          coverageLabel = "interactive-states";
          for (var sk in stateKeywords) {
            statesCovered[sk] = false;
            statesFound[sk] = null;
          }
          for (var vi = 0; vi < variants.length; vi++) {
            var vName = variants[vi].name;
            for (var sk2 in stateKeywords) {
              if (stateKeywords[sk2].test(vName)) {
                statesCovered[sk2] = true;
                if (!statesFound[sk2]) statesFound[sk2] = vName;
              }
            }
          }
          if (variantCount === 1 && !statesCovered["default"]) {
            statesCovered["default"] = true;
            statesFound["default"] = variants[0].name;
          }
          for (var sk3 in statesCovered) {
            totalStates++;
            if (statesCovered[sk3]) {
              coveredCount++;
            } else {
              missingStates.push(sk3);
            }
          }
        } else {
          coverageLabel = "variant-axes";
          var axisNames = [];
          var axisCounts = [];
          var expectedCombinations = 1;
          for (var axName in variantAxes) {
            axisNames.push(axName);
            axisCounts.push(variantAxes[axName].length);
            expectedCombinations *= variantAxes[axName].length;
          }
          var axisCoverageRatio = expectedCombinations > 0 ? Math.min(1, variantCount / expectedCombinations) : 1;
          coveredCount = variantCount;
          totalStates = expectedCombinations;
          variantAxisCoverage = {
            axes: variantAxes,
            axisCount: axisNames.length,
            expectedCombinations,
            actualVariants: variantCount,
            completeness: Math.round(axisCoverageRatio * 100) + "%"
          };
          if (variantCount < expectedCombinations) {
            missingStates.push(variantCount + "/" + expectedCombinations + " axis combinations present");
          }
        }
        var focusAnalysis = { hasVariant: false, hasVisibleIndicator: false, contrastRatio: null, details: "" };
        if (statesCovered["focus"] && isComponentSet) {
          focusAnalysis.hasVariant = true;
          for (var fvi = 0; fvi < variants.length; fvi++) {
            if (/(focus|focused)/i.test(variants[fvi].name)) {
              var focusNode = variants[fvi];
              var fStroke = auditGetStrokeColor2(focusNode);
              if (fStroke) {
                var fBg = auditGetEffectiveBg2(focusNode);
                var fRatio = auditContrastRatio2(fStroke.r, fStroke.g, fStroke.b, fBg.r, fBg.g, fBg.b);
                focusAnalysis.hasVisibleIndicator = true;
                focusAnalysis.contrastRatio = parseFloat(fRatio.toFixed(1));
                focusAnalysis.details = "Focus ring (stroke) with " + fRatio.toFixed(1) + ":1 contrast";
                break;
              }
              try {
                var effects = focusNode.effects;
                if (effects) {
                  for (var ei = 0; ei < effects.length; ei++) {
                    if (effects[ei].visible !== false && (effects[ei].type === "DROP_SHADOW" || effects[ei].type === "INNER_SHADOW")) {
                      focusAnalysis.hasVisibleIndicator = true;
                      focusAnalysis.details = "Focus indicator via " + effects[ei].type.toLowerCase().replace("_", " ");
                      break;
                    }
                  }
                }
              } catch (e2) {
              }
              if (!focusAnalysis.hasVisibleIndicator) {
                focusAnalysis.details = "Focus variant exists but no visible stroke or shadow detected";
              }
              break;
            }
          }
        } else if (!statesCovered["focus"]) {
          focusAnalysis.details = "No focus/focused variant found";
        }
        var colorDifferentiation = { issues: [], checked: 0 };
        if (isComponentSet) {
          var statusStates = ["error", "disabled", "active"];
          var defaultVariant = null;
          for (var dvi = 0; dvi < variants.length; dvi++) {
            if (/(default|rest|idle|normal|base)/i.test(variants[dvi].name) || dvi === 0) {
              defaultVariant = variants[dvi];
              break;
            }
          }
          for (var ssi = 0; ssi < statusStates.length; ssi++) {
            var stateName = statusStates[ssi];
            if (statesCovered[stateName]) {
              colorDifferentiation.checked++;
              for (var svi = 0; svi < variants.length; svi++) {
                if (stateKeywords[stateName].test(variants[svi].name)) {
                  var stateVariant = variants[svi];
                  var stateFill = auditGetFillColor2(stateVariant);
                  var defaultFill = defaultVariant ? auditGetFillColor2(defaultVariant) : null;
                  var hasIcon = auditHasChildOfType2(stateVariant, ["VECTOR", "BOOLEAN_OPERATION", "INSTANCE"]);
                  var hasStroke = auditGetStrokeColor2(stateVariant) !== null;
                  var colorDiffers = stateFill && defaultFill && (stateFill.r !== defaultFill.r || stateFill.g !== defaultFill.g || stateFill.b !== defaultFill.b);
                  if (colorDiffers && !hasIcon && !hasStroke) {
                    colorDifferentiation.issues.push({
                      variant: stateVariant.name,
                      state: stateName,
                      variantColor: stateFill ? auditRgbToHex2(stateFill.r, stateFill.g, stateFill.b) : null,
                      defaultColor: defaultFill ? auditRgbToHex2(defaultFill.r, defaultFill.g, defaultFill.b) : null,
                      suggestion: "Add icon, border, or text indicator beyond color"
                    });
                  }
                  break;
                }
              }
            }
          }
        }
        var targetSizeAnalysis = { minWidth: Infinity, minHeight: Infinity, variants: [], issues: [] };
        var minTarget = msg.targetSize || 24;
        for (var tvi = 0; tvi < variants.length; tvi++) {
          try {
            var tw = variants[tvi].width;
            var th = variants[tvi].height;
            if (typeof tw === "number" && typeof th === "number") {
              targetSizeAnalysis.variants.push({ name: variants[tvi].name, width: tw, height: th });
              if (tw < targetSizeAnalysis.minWidth) targetSizeAnalysis.minWidth = tw;
              if (th < targetSizeAnalysis.minHeight) targetSizeAnalysis.minHeight = th;
              if (isInteractive && (tw < minTarget || th < minTarget)) {
                targetSizeAnalysis.issues.push({
                  variant: variants[tvi].name,
                  width: tw,
                  height: th,
                  required: minTarget + "x" + minTarget
                });
              }
            }
          } catch (e2) {
          }
        }
        if (targetSizeAnalysis.minWidth === Infinity) targetSizeAnalysis.minWidth = null;
        if (targetSizeAnalysis.minHeight === Infinity) targetSizeAnalysis.minHeight = null;
        var annotations = { hasDescription: false, description: "", hasA11yNotes: false, a11yNotes: "" };
        try {
          var desc = componentSet.description || "";
          if (desc.trim().length > 0) {
            annotations.hasDescription = true;
            annotations.description = desc.substring(0, 200);
          }
          if (/aria|accessibility|a11y|screen.?reader|keyboard|role|tab.?order/i.test(desc)) {
            annotations.hasA11yNotes = true;
            var lines = desc.split("\n");
            var a11yLines = [];
            for (var ali = 0; ali < lines.length; ali++) {
              if (/aria|accessibility|a11y|screen.?reader|keyboard|role|tab.?order/i.test(lines[ali])) {
                a11yLines.push(lines[ali].trim());
              }
            }
            annotations.a11yNotes = a11yLines.join("; ").substring(0, 300);
          }
        } catch (e2) {
        }
        var colorBlindAnalysis = { simulations: [], issues: [] };
        var sampleVariant = defaultVariant || variants[0];
        var colorPairs = [];
        auditCollectColorPairs2(sampleVariant, colorPairs, 0);
        var compFill = auditGetFillColor2(sampleVariant);
        var compBg = auditGetEffectiveBg2(sampleVariant);
        if (compFill) {
          colorPairs.push({ fg: compFill, bg: compBg, nodeName: sampleVariant.name + " (fill)", nodeId: sampleVariant.id });
        }
        var cbTypes = ["protanopia", "deuteranopia", "tritanopia"];
        for (var cbi = 0; cbi < cbTypes.length; cbi++) {
          var cbType = cbTypes[cbi];
          var matrix = colorBlindMatrices[cbType];
          var failingPairs = [];
          for (var cpi = 0; cpi < Math.min(colorPairs.length, 20); cpi++) {
            var pair = colorPairs[cpi];
            var simFg = simulateColorBlind2(pair.fg.r, pair.fg.g, pair.fg.b, matrix);
            var simBg = simulateColorBlind2(pair.bg.r, pair.bg.g, pair.bg.b, matrix);
            var originalRatio = auditContrastRatio2(pair.fg.r, pair.fg.g, pair.fg.b, pair.bg.r, pair.bg.g, pair.bg.b);
            var simRatio = auditContrastRatio2(simFg.r, simFg.g, simFg.b, simBg.r, simBg.g, simBg.b);
            if (originalRatio >= 4.5 && simRatio < 4.5) {
              failingPairs.push({
                nodeName: pair.nodeName,
                originalRatio: parseFloat(originalRatio.toFixed(1)),
                simulatedRatio: parseFloat(simRatio.toFixed(1)),
                originalFg: auditRgbToHex2(pair.fg.r, pair.fg.g, pair.fg.b),
                simulatedFg: auditRgbToHex2(simFg.r, simFg.g, simFg.b)
              });
            }
            if (originalRatio >= 4.5 && simRatio >= 4.5 && simRatio / originalRatio < 0.7) {
              failingPairs.push({
                nodeName: pair.nodeName,
                originalRatio: parseFloat(originalRatio.toFixed(1)),
                simulatedRatio: parseFloat(simRatio.toFixed(1)),
                originalFg: auditRgbToHex2(pair.fg.r, pair.fg.g, pair.fg.b),
                simulatedFg: auditRgbToHex2(simFg.r, simFg.g, simFg.b),
                note: "Significant contrast reduction (>30%)"
              });
            }
          }
          colorBlindAnalysis.simulations.push({
            type: cbType,
            pairsChecked: Math.min(colorPairs.length, 20),
            issues: failingPairs.length,
            details: failingPairs
          });
          if (failingPairs.length > 0) {
            colorBlindAnalysis.issues.push(cbType + ": " + failingPairs.length + " color pair(s) lose sufficient contrast");
          }
        }
        var scores = {};
        scores.variantCoverage = totalStates > 0 ? Math.round(coveredCount / totalStates * 100) : 100;
        scores.focusIndicator = isPresentational ? 100 : !focusAnalysis.hasVariant ? 0 : !focusAnalysis.hasVisibleIndicator ? 50 : 100;
        scores.colorDifferentiation = colorDifferentiation.checked === 0 ? 100 : Math.max(0, Math.round((colorDifferentiation.checked - colorDifferentiation.issues.length) / colorDifferentiation.checked * 100));
        scores.targetSize = isPresentational ? 100 : targetSizeAnalysis.issues.length === 0 ? 100 : Math.max(0, Math.round((targetSizeAnalysis.variants.length - targetSizeAnalysis.issues.length) / Math.max(1, targetSizeAnalysis.variants.length) * 100));
        scores.annotations = annotations.hasA11yNotes ? 100 : annotations.hasDescription ? 50 : 0;
        var cbPassCount = 0;
        for (var cbsi = 0; cbsi < colorBlindAnalysis.simulations.length; cbsi++) {
          if (colorBlindAnalysis.simulations[cbsi].issues === 0) cbPassCount++;
        }
        scores.colorBlindSafety = colorBlindAnalysis.simulations.length > 0 ? Math.round(cbPassCount / colorBlindAnalysis.simulations.length * 100) : 100;
        var overall;
        if (isInteractive) {
          overall = Math.round(
            scores.variantCoverage * 0.2 + scores.focusIndicator * 0.2 + scores.colorDifferentiation * 0.15 + scores.targetSize * 0.15 + scores.annotations * 0.1 + scores.colorBlindSafety * 0.2
          );
        } else {
          overall = Math.round(
            scores.variantCoverage * 0.25 + scores.colorDifferentiation * 0.25 + scores.annotations * 0.15 + scores.colorBlindSafety * 0.25 + scores.targetSize * 0.1
          );
        }
        var coverageSection;
        if (isInteractive) {
          coverageSection = {
            mode: "interactive-states",
            found: statesFound,
            missing: missingStates,
            coverage: coveredCount + "/" + totalStates
          };
        } else {
          coverageSection = {
            mode: "variant-axes",
            axes: variantAxisCoverage,
            coverage: coveredCount + "/" + totalStates
          };
        }
        var auditResult = {
          component: {
            id: componentSet.id,
            name: componentSet.name,
            type: componentSet.type,
            variantCount,
            classification: isInteractive ? "interactive" : "presentational"
          },
          overallScore: overall,
          scores,
          variantCoverage: coverageSection,
          focusIndicator: isInteractive ? focusAnalysis : { notApplicable: true, details: "Focus indicators are not expected for presentational components" },
          colorDifferentiation,
          targetSize: isInteractive ? {
            minimum: minTarget + "x" + minTarget,
            smallest: targetSizeAnalysis.minWidth + "x" + targetSizeAnalysis.minHeight,
            issues: targetSizeAnalysis.issues
          } : { notApplicable: true, details: "Target size checks apply to interactive components (WCAG 2.5.8 is about tap targets)", smallest: targetSizeAnalysis.minWidth + "x" + targetSizeAnalysis.minHeight },
          annotations,
          colorBlindSimulation: colorBlindAnalysis,
          recommendations: []
        };
        if (isInteractive) {
          if (!focusAnalysis.hasVariant) {
            auditResult.recommendations.push({ priority: "high", area: "focus", message: "Add a focus/focused variant with a visible focus ring (WCAG 2.4.7)" });
          } else if (!focusAnalysis.hasVisibleIndicator) {
            auditResult.recommendations.push({ priority: "medium", area: "focus", message: "Focus variant exists but lacks visible indicator \u2014 add a border or shadow" });
          }
        }
        if (colorDifferentiation.issues.length > 0) {
          auditResult.recommendations.push({ priority: "high", area: "color", message: "Add non-color indicators (icons, borders, text) to " + colorDifferentiation.issues.length + " state variant(s) (WCAG 1.4.1)" });
        }
        if (targetSizeAnalysis.issues.length > 0) {
          auditResult.recommendations.push({ priority: "high", area: "target-size", message: targetSizeAnalysis.issues.length + " variant(s) below " + minTarget + "x" + minTarget + "px minimum target size (WCAG 2.5.8)" });
        }
        if (!annotations.hasDescription) {
          auditResult.recommendations.push({ priority: "medium", area: "documentation", message: "Add a component description with usage guidelines" });
        }
        if (!annotations.hasA11yNotes) {
          var a11yHint = isInteractive ? "Add accessibility notes (ARIA role, keyboard interactions, screen reader behavior)" : "Add accessibility notes (ARIA role, live region behavior, semantic usage)";
          auditResult.recommendations.push({ priority: "medium", area: "documentation", message: a11yHint });
        }
        if (colorBlindAnalysis.issues.length > 0) {
          auditResult.recommendations.push({ priority: "medium", area: "color-blind", message: colorBlindAnalysis.issues.join("; ") });
        }
        if (isInteractive) {
          for (var msi = 0; msi < missingStates.length; msi++) {
            var ms = missingStates[msi];
            if (ms === "focus" || ms === "disabled") {
              auditResult.recommendations.push({ priority: "medium", area: "states", message: 'Consider adding a "' + ms + '" variant for complete interactive state coverage' });
            }
          }
        } else if (variantAxisCoverage && variantCount < variantAxisCoverage.expectedCombinations) {
          auditResult.recommendations.push({ priority: "low", area: "coverage", message: variantCount + " of " + variantAxisCoverage.expectedCombinations + " axis combinations present \u2014 consider adding missing variants for completeness" });
        }
        console.log("\u{1F309} [Desktop Bridge] Component audit complete: score " + overall + '/100 for "' + componentSet.name + '"');
        figma.ui.postMessage({
          type: "AUDIT_COMPONENT_ACCESSIBILITY_RESULT",
          requestId: msg.requestId,
          success: true,
          data: auditResult
        });
      } catch (error) {
        var auditErrorMsg = error && error.message ? error.message : String(error);
        console.error("\u{1F309} [Desktop Bridge] Component accessibility audit error:", auditErrorMsg);
        figma.ui.postMessage({
          type: "AUDIT_COMPONENT_ACCESSIBILITY_RESULT",
          requestId: msg.requestId,
          success: false,
          error: auditErrorMsg
        });
      }
    } else if (msg.type === "CREATE_STICKY") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("CREATE_STICKY is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Creating sticky note");
        var sticky = figma.createSticky();
        await figma.loadFontAsync(sticky.text.fontName);
        sticky.text.characters = msg.text || "";
        if (typeof msg.x === "number") sticky.x = msg.x;
        if (typeof msg.y === "number") sticky.y = msg.y;
        if (msg.color) {
          var stickyColor = __stickyColors[msg.color.toUpperCase()];
          if (stickyColor) {
            sticky.fills = [{ type: "SOLID", color: stickyColor }];
          }
        }
        figma.ui.postMessage({
          type: "CREATE_STICKY_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: sticky.id, type: sticky.type, name: sticky.name, x: sticky.x, y: sticky.y }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create sticky error:", error);
        figma.ui.postMessage({
          type: "CREATE_STICKY_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_STICKIES") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("CREATE_STICKIES is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Batch creating sticky notes:", msg.stickies.length);
        var created = [];
        var failed = [];
        var stickyFontLoaded = false;
        for (var si = 0; si < msg.stickies.length; si++) {
          try {
            var spec = msg.stickies[si];
            var sticky = figma.createSticky();
            if (!stickyFontLoaded) {
              await figma.loadFontAsync(sticky.text.fontName);
              stickyFontLoaded = true;
            }
            sticky.text.characters = spec.text || "";
            if (typeof spec.x === "number") sticky.x = spec.x;
            if (typeof spec.y === "number") sticky.y = spec.y;
            if (spec.color) {
              var sc = __stickyColors[spec.color.toUpperCase()];
              if (sc) {
                sticky.fills = [{ type: "SOLID", color: sc }];
              }
            }
            created.push({ id: sticky.id, type: sticky.type, name: sticky.name, x: sticky.x, y: sticky.y });
          } catch (e2) {
            failed.push({ index: si, error: e2.message || String(e2) });
          }
        }
        figma.ui.postMessage({
          type: "CREATE_STICKIES_RESULT",
          requestId: msg.requestId,
          success: failed.length === 0,
          data: { created: created.length, failed: failed.length, results: created, errors: failed }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Batch create stickies error:", error);
        figma.ui.postMessage({
          type: "CREATE_STICKIES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_CONNECTOR") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("CREATE_CONNECTOR is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Creating connector");
        var connector = figma.createConnector();
        var startNode = await figma.getNodeByIdAsync(msg.startNodeId);
        var endNode = await figma.getNodeByIdAsync(msg.endNodeId);
        if (!startNode) throw new Error("Start node not found: " + msg.startNodeId);
        if (!endNode) throw new Error("End node not found: " + msg.endNodeId);
        connector.connectorStart = {
          endpointNodeId: msg.startNodeId,
          magnet: msg.startMagnet || "AUTO"
        };
        connector.connectorEnd = {
          endpointNodeId: msg.endNodeId,
          magnet: msg.endMagnet || "AUTO"
        };
        if (msg.label) {
          try {
            await figma.loadFontAsync(connector.text.fontName);
          } catch (e2) {
            await figma.loadFontAsync({ family: "Inter", style: "Medium" });
            connector.text.fontName = { family: "Inter", style: "Medium" };
          }
          connector.text.characters = msg.label;
        }
        figma.ui.postMessage({
          type: "CREATE_CONNECTOR_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: connector.id, type: connector.type, name: connector.name }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create connector error:", error);
        figma.ui.postMessage({
          type: "CREATE_CONNECTOR_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_SECTION") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("CREATE_SECTION is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Creating section");
        var section = figma.createSection();
        if (msg.name) section.name = msg.name;
        if (typeof msg.x === "number") section.x = msg.x;
        if (typeof msg.y === "number") section.y = msg.y;
        if (typeof msg.width === "number" && typeof msg.height === "number") {
          section.resizeWithoutConstraints(msg.width, msg.height);
        }
        if (msg.fillColor) {
          var scHex = msg.fillColor.replace("#", "");
          var scR = parseInt(scHex.substring(0, 2), 16) / 255;
          var scG = parseInt(scHex.substring(2, 4), 16) / 255;
          var scB = parseInt(scHex.substring(4, 6), 16) / 255;
          section.fills = [{ type: "SOLID", color: { r: scR, g: scG, b: scB } }];
        }
        figma.ui.postMessage({
          type: "CREATE_SECTION_RESULT",
          requestId: msg.requestId,
          success: true,
          data: {
            id: section.id,
            type: section.type,
            name: section.name,
            x: section.x,
            y: section.y,
            width: section.width,
            height: section.height
          }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create section error:", error);
        figma.ui.postMessage({
          type: "CREATE_SECTION_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_SHAPE_WITH_TEXT") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("CREATE_SHAPE_WITH_TEXT is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Creating shape with text");
        var shape = figma.createShapeWithText();
        if (msg.shapeType) {
          shape.shapeType = msg.shapeType;
        }
        if (typeof msg.x === "number") shape.x = msg.x;
        if (typeof msg.y === "number") shape.y = msg.y;
        if (typeof msg.width === "number" && typeof msg.height === "number") {
          shape.resize(msg.width, msg.height);
        } else if (typeof msg.width === "number") {
          shape.resize(msg.width, shape.height);
        } else if (typeof msg.height === "number") {
          shape.resize(shape.width, msg.height);
        }
        if (msg.fillColor) {
          var fHex = msg.fillColor.replace("#", "");
          var fR = parseInt(fHex.substring(0, 2), 16) / 255;
          var fG = parseInt(fHex.substring(2, 4), 16) / 255;
          var fB = parseInt(fHex.substring(4, 6), 16) / 255;
          shape.fills = [{ type: "SOLID", color: { r: fR, g: fG, b: fB } }];
        }
        if (msg.strokeColor) {
          var sHex = msg.strokeColor.replace("#", "");
          var sR = parseInt(sHex.substring(0, 2), 16) / 255;
          var sG = parseInt(sHex.substring(2, 4), 16) / 255;
          var sB = parseInt(sHex.substring(4, 6), 16) / 255;
          shape.strokes = [{ type: "SOLID", color: { r: sR, g: sG, b: sB } }];
          shape.strokeWeight = 1;
        }
        if (msg.strokeDashPattern) {
          var parts = msg.strokeDashPattern.split(",").map(function(p2) {
            return parseFloat(p2.trim());
          });
          shape.dashPattern = parts;
        }
        if (msg.text) {
          try {
            await figma.loadFontAsync(shape.text.fontName);
          } catch (e2) {
            await figma.loadFontAsync({ family: "Inter", style: "Medium" });
            shape.text.fontName = { family: "Inter", style: "Medium" };
          }
          shape.text.characters = msg.text;
          if (typeof msg.fontSize === "number") {
            shape.text.fontSize = msg.fontSize;
          }
        }
        figma.ui.postMessage({
          type: "CREATE_SHAPE_WITH_TEXT_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: shape.id, type: shape.type, name: shape.name, x: shape.x, y: shape.y, width: shape.width, height: shape.height }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create shape with text error:", error);
        figma.ui.postMessage({
          type: "CREATE_SHAPE_WITH_TEXT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_TABLE") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("CREATE_TABLE is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Creating table:", msg.rows, "x", msg.columns);
        var table = figma.createTable(msg.rows, msg.columns);
        if (typeof msg.x === "number") table.x = msg.x;
        if (typeof msg.y === "number") table.y = msg.y;
        if (msg.data && Array.isArray(msg.data)) {
          for (var row = 0; row < msg.data.length && row < msg.rows; row++) {
            for (var col = 0; col < msg.data[row].length && col < msg.columns; col++) {
              var cell = table.cellAt(row, col);
              if (cell && msg.data[row][col] != null) {
                await figma.loadFontAsync(cell.text.fontName);
                cell.text.characters = String(msg.data[row][col]);
              }
            }
          }
        }
        figma.ui.postMessage({
          type: "CREATE_TABLE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: table.id, type: table.type, name: table.name, rows: msg.rows, columns: msg.columns }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create table error:", error);
        figma.ui.postMessage({
          type: "CREATE_TABLE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_CODE_BLOCK") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("CREATE_CODE_BLOCK is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Creating code block");
        var codeBlock = figma.createCodeBlock();
        try {
          await figma.loadFontAsync({ family: "Source Code Pro", style: "Medium" });
        } catch (e2) {
          await figma.loadFontAsync({ family: "Inter", style: "Medium" });
        }
        if (msg.code) {
          codeBlock.code = msg.code;
        }
        if (msg.language) {
          codeBlock.codeLanguage = msg.language;
        }
        if (typeof msg.x === "number") codeBlock.x = msg.x;
        if (typeof msg.y === "number") codeBlock.y = msg.y;
        figma.ui.postMessage({
          type: "CREATE_CODE_BLOCK_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: codeBlock.id, type: codeBlock.type, name: codeBlock.name, x: codeBlock.x, y: codeBlock.y }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create code block error:", error);
        figma.ui.postMessage({
          type: "CREATE_CODE_BLOCK_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_BOARD_CONTENTS") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("GET_BOARD_CONTENTS is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Reading board contents");
        var maxNodes = msg.maxNodes || 500;
        var filterTypes = msg.nodeTypes || null;
        var figjamTypes = ["STICKY", "SHAPE_WITH_TEXT", "CONNECTOR", "TABLE", "CODE_BLOCK", "SECTION", "FRAME", "TEXT"];
        var allNodes = figma.currentPage.children;
        var results = [];
        var truncated = false;
        for (var ni = 0; ni < allNodes.length && results.length < maxNodes; ni++) {
          var node = allNodes[ni];
          if (filterTypes && filterTypes.indexOf(node.type) === -1) continue;
          if (!filterTypes && figjamTypes.indexOf(node.type) === -1) continue;
          var entry = {
            id: node.id,
            type: node.type,
            name: node.name,
            x: node.x,
            y: node.y,
            width: node.width,
            height: node.height
          };
          if (node.type === "STICKY") {
            entry.text = node.text ? node.text.characters : "";
            if (node.fills && node.fills.length > 0 && node.fills[0].color) {
              entry.color = node.fills[0].color;
            }
          } else if (node.type === "SHAPE_WITH_TEXT") {
            entry.text = node.text ? node.text.characters : "";
            entry.shapeType = node.shapeType || "ROUNDED_RECTANGLE";
          } else if (node.type === "CONNECTOR") {
            entry.connectorStart = node.connectorStart || null;
            entry.connectorEnd = node.connectorEnd || null;
            entry.text = node.text ? node.text.characters : "";
          } else if (node.type === "CODE_BLOCK") {
            entry.code = node.code || "";
            entry.codeLanguage = node.codeLanguage || "";
          } else if (node.type === "TABLE") {
            entry.numRows = node.numRows;
            entry.numColumns = node.numColumns;
            var cellData = [];
            var maxCellRows = Math.min(node.numRows, 10);
            for (var row = 0; row < maxCellRows; row++) {
              var rowData = [];
              for (var col = 0; col < node.numColumns; col++) {
                try {
                  var cell = node.cellAt(row, col);
                  rowData.push(cell && cell.text ? cell.text.characters : "");
                } catch (e2) {
                  rowData.push("");
                }
              }
              cellData.push(rowData);
            }
            entry.cellData = cellData;
            if (node.numRows > 10) entry.cellDataTruncated = true;
          } else if (node.type === "SECTION") {
            entry.childCount = node.children ? node.children.length : 0;
          } else if (node.type === "TEXT") {
            entry.text = node.characters || "";
          }
          results.push(entry);
        }
        if (results.length >= maxNodes) truncated = true;
        figma.ui.postMessage({
          type: "GET_BOARD_CONTENTS_RESULT",
          requestId: msg.requestId,
          success: true,
          data: {
            nodes: results,
            totalFound: results.length,
            truncated,
            page: figma.currentPage.name
          }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Get board contents error:", error);
        figma.ui.postMessage({
          type: "GET_BOARD_CONTENTS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_CONNECTIONS") {
      try {
        if (__editorType !== "figjam") {
          throw new Error("GET_CONNECTIONS is only available in FigJam files");
        }
        console.log("\u{1F309} [Desktop Bridge] Reading connection graph");
        var connectors = figma.currentPage.findAll(function(n2) {
          return n2.type === "CONNECTOR";
        });
        var edges = [];
        var nodeMap = {};
        for (var ci = 0; ci < connectors.length; ci++) {
          var conn = connectors[ci];
          var startId = conn.connectorStart ? conn.connectorStart.endpointNodeId : null;
          var endId = conn.connectorEnd ? conn.connectorEnd.endpointNodeId : null;
          var label = conn.text ? conn.text.characters : "";
          edges.push({
            connectorId: conn.id,
            startNodeId: startId,
            endNodeId: endId,
            label
          });
          if (startId && !nodeMap[startId]) {
            var startNode = await figma.getNodeByIdAsync(startId);
            if (startNode) {
              nodeMap[startId] = {
                id: startId,
                type: startNode.type,
                name: startNode.name,
                text: startNode.text ? startNode.text.characters : startNode.characters || ""
              };
            }
          }
          if (endId && !nodeMap[endId]) {
            var endNode = await figma.getNodeByIdAsync(endId);
            if (endNode) {
              nodeMap[endId] = {
                id: endId,
                type: endNode.type,
                name: endNode.name,
                text: endNode.text ? endNode.text.characters : endNode.characters || ""
              };
            }
          }
        }
        figma.ui.postMessage({
          type: "GET_CONNECTIONS_RESULT",
          requestId: msg.requestId,
          success: true,
          data: {
            edges,
            connectedNodes: nodeMap,
            totalConnectors: connectors.length,
            totalConnectedNodes: Object.keys(nodeMap).length
          }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Get connections error:", error);
        figma.ui.postMessage({
          type: "GET_CONNECTIONS_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "LIST_SLIDES") {
      try {
        if (__editorType !== "slides") {
          throw new Error("LIST_SLIDES is only available in Slides files");
        }
        console.log("\u{1F309} [Desktop Bridge] Listing slides");
        var grid = figma.getSlideGrid();
        var slides = [];
        for (var rowIdx = 0; rowIdx < grid.length; rowIdx++) {
          var row = grid[rowIdx];
          for (var colIdx = 0; colIdx < row.length; colIdx++) {
            var slide = row[colIdx];
            slides.push({
              id: slide.id,
              name: slide.name,
              row: rowIdx,
              col: colIdx,
              isSkippedSlide: slide.isSkippedSlide,
              childCount: slide.children ? slide.children.length : 0
            });
          }
        }
        figma.ui.postMessage({
          type: "LIST_SLIDES_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { slides, totalSlides: slides.length, totalRows: grid.length }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] List slides error:", error);
        figma.ui.postMessage({
          type: "LIST_SLIDES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_SLIDE_CONTENT") {
      try {
        let serializeNode2 = function(n2) {
          var result2 = { id: n2.id, type: n2.type, name: n2.name, x: n2.x, y: n2.y, width: n2.width, height: n2.height };
          if (n2.type === "TEXT") {
            result2.characters = n2.characters;
            result2.fontSize = n2.fontSize;
          }
          if (n2.children && n2.children.length > 0) {
            result2.children = [];
            for (var i2 = 0; i2 < n2.children.length; i2++) {
              result2.children.push(serializeNode2(n2.children[i2]));
            }
          }
          return result2;
        };
        var serializeNode = serializeNode2;
        if (__editorType !== "slides") {
          throw new Error("GET_SLIDE_CONTENT is only available in Slides files");
        }
        var slideNode = await figma.getNodeByIdAsync(msg.slideId);
        if (!slideNode || slideNode.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Getting slide content:", slideNode.name);
        figma.ui.postMessage({
          type: "GET_SLIDE_CONTENT_RESULT",
          requestId: msg.requestId,
          success: true,
          data: serializeNode2(slideNode)
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Get slide content error:", error);
        figma.ui.postMessage({
          type: "GET_SLIDE_CONTENT_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "CREATE_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("CREATE_SLIDE is only available in Slides files");
        }
        console.log("\u{1F309} [Desktop Bridge] Creating slide");
        var newSlide;
        if (typeof msg.row === "number" && typeof msg.col === "number") {
          newSlide = figma.createSlide({ row: msg.row, col: msg.col });
        } else {
          newSlide = figma.createSlide();
        }
        figma.ui.postMessage({
          type: "CREATE_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: newSlide.id, name: newSlide.name }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Create slide error:", error);
        figma.ui.postMessage({
          type: "CREATE_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "DELETE_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("DELETE_SLIDE is only available in Slides files");
        }
        var delSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!delSlide || delSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Deleting slide:", delSlide.name);
        var delName = delSlide.name;
        delSlide.remove();
        figma.ui.postMessage({
          type: "DELETE_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { deleted: msg.slideId, name: delName }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Delete slide error:", error);
        figma.ui.postMessage({
          type: "DELETE_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "DUPLICATE_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("DUPLICATE_SLIDE is only available in Slides files");
        }
        var srcSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!srcSlide || srcSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Duplicating slide:", srcSlide.name);
        var clone = srcSlide.clone();
        figma.ui.postMessage({
          type: "DUPLICATE_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { originalId: msg.slideId, newId: clone.id, name: clone.name }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Duplicate slide error:", error);
        figma.ui.postMessage({
          type: "DUPLICATE_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_SLIDE_GRID") {
      try {
        if (__editorType !== "slides") {
          throw new Error("GET_SLIDE_GRID is only available in Slides files");
        }
        console.log("\u{1F309} [Desktop Bridge] Getting slide grid");
        var slideGrid = figma.getSlideGrid();
        var gridData = [];
        for (var ri = 0; ri < slideGrid.length; ri++) {
          var gridRow = slideGrid[ri];
          var rowSlides = [];
          for (var ci = 0; ci < gridRow.length; ci++) {
            var gs = gridRow[ci];
            rowSlides.push({ id: gs.id, name: gs.name, col: ci, isSkippedSlide: gs.isSkippedSlide });
          }
          gridData.push({ rowIndex: ri, slides: rowSlides });
        }
        figma.ui.postMessage({
          type: "GET_SLIDE_GRID_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { grid: gridData, totalRows: gridData.length }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Get slide grid error:", error);
        figma.ui.postMessage({
          type: "GET_SLIDE_GRID_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "REORDER_SLIDES") {
      try {
        if (__editorType !== "slides") {
          throw new Error("REORDER_SLIDES is only available in Slides files");
        }
        console.log("\u{1F309} [Desktop Bridge] Reordering slides");
        var newGrid = msg.grid;
        var currentGrid = figma.getSlideGrid();
        var slideMap = {};
        for (var gri = 0; gri < currentGrid.length; gri++) {
          var grow = currentGrid[gri];
          for (var gci = 0; gci < grow.length; gci++) {
            slideMap[grow[gci].id] = grow[gci];
          }
        }
        var reorderedRows = [];
        for (var rri = 0; rri < newGrid.length; rri++) {
          var rowIds = newGrid[rri];
          var rowSlides = [];
          for (var cci = 0; cci < rowIds.length; cci++) {
            var slideRef = slideMap[rowIds[cci]];
            if (!slideRef) throw new Error("Slide not found in current grid: " + rowIds[cci]);
            rowSlides.push(slideRef);
          }
          reorderedRows.push(rowSlides);
        }
        figma.setSlideGrid(reorderedRows);
        figma.ui.postMessage({
          type: "REORDER_SLIDES_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { success: true, rows: reorderedRows.length }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Reorder slides error:", error);
        figma.ui.postMessage({
          type: "REORDER_SLIDES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "SET_SLIDE_TRANSITION") {
      try {
        if (__editorType !== "slides") {
          throw new Error("SET_SLIDE_TRANSITION is only available in Slides files");
        }
        var transSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!transSlide || transSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Setting slide transition:", transSlide.name);
        var transConfig = {
          style: msg.style,
          duration: msg.duration,
          curve: msg.curve,
          timing: { type: "ON_CLICK" }
        };
        if (msg.timing) {
          transConfig.timing = msg.timing;
        }
        transSlide.setSlideTransition(transConfig);
        figma.ui.postMessage({
          type: "SET_SLIDE_TRANSITION_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: transSlide.id, transition: transSlide.getSlideTransition() }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Set slide transition error:", error);
        figma.ui.postMessage({
          type: "SET_SLIDE_TRANSITION_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_SLIDE_TRANSITION") {
      try {
        if (__editorType !== "slides") {
          throw new Error("GET_SLIDE_TRANSITION is only available in Slides files");
        }
        var readTransSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!readTransSlide || readTransSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Getting slide transition:", readTransSlide.name);
        figma.ui.postMessage({
          type: "GET_SLIDE_TRANSITION_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: readTransSlide.id, transition: readTransSlide.getSlideTransition() }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Get slide transition error:", error);
        figma.ui.postMessage({
          type: "GET_SLIDE_TRANSITION_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "SET_SLIDES_VIEW_MODE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("SET_SLIDES_VIEW_MODE is only available in Slides files");
        }
        console.log("\u{1F309} [Desktop Bridge] Setting slides view mode:", msg.mode);
        figma.viewport.slidesView = msg.mode;
        figma.ui.postMessage({
          type: "SET_SLIDES_VIEW_MODE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { mode: figma.viewport.slidesView }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Set slides view mode error:", error);
        figma.ui.postMessage({
          type: "SET_SLIDES_VIEW_MODE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_FOCUSED_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("GET_FOCUSED_SLIDE is only available in Slides files");
        }
        console.log("\u{1F309} [Desktop Bridge] Getting focused slide");
        var focused = figma.currentPage.focusedSlide;
        var focusData = focused ? { id: focused.id, name: focused.name } : { focused: null };
        figma.ui.postMessage({
          type: "GET_FOCUSED_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: focusData
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Get focused slide error:", error);
        figma.ui.postMessage({
          type: "GET_FOCUSED_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "FOCUS_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("FOCUS_SLIDE is only available in Slides files");
        }
        var focusTarget = await figma.getNodeByIdAsync(msg.slideId);
        if (!focusTarget || focusTarget.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Focusing slide:", focusTarget.name);
        figma.viewport.slidesView = "single-slide";
        figma.currentPage.focusedSlide = focusTarget;
        figma.ui.postMessage({
          type: "FOCUS_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { focused: focusTarget.id, name: focusTarget.name }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Focus slide error:", error);
        figma.ui.postMessage({
          type: "FOCUS_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "SKIP_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("SKIP_SLIDE is only available in Slides files");
        }
        var skipSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!skipSlide || skipSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Toggling slide skip:", skipSlide.name, "\u2192", msg.skip);
        skipSlide.isSkippedSlide = !!msg.skip;
        figma.ui.postMessage({
          type: "SKIP_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: skipSlide.id, isSkippedSlide: skipSlide.isSkippedSlide }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Skip slide error:", error);
        figma.ui.postMessage({
          type: "SKIP_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "GET_TEXT_STYLES") {
      try {
        var textStyles = await figma.getLocalTextStylesAsync();
        var styles = [];
        for (var si = 0; si < textStyles.length; si++) {
          var style = textStyles[si];
          styles.push({
            id: style.id,
            name: style.name,
            description: style.description || "",
            fontSize: style.fontSize,
            fontFamily: style.fontName ? style.fontName.family : "unknown",
            fontStyle: style.fontName ? style.fontName.style : "unknown",
            letterSpacing: style.letterSpacing,
            lineHeight: style.lineHeight,
            textCase: style.textCase,
            textDecoration: style.textDecoration
          });
        }
        console.log("\u{1F309} [Desktop Bridge] Got " + styles.length + " text styles");
        figma.ui.postMessage({
          type: "GET_TEXT_STYLES_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { styles, count: styles.length }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Get text styles error:", error);
        figma.ui.postMessage({
          type: "GET_TEXT_STYLES_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "SET_SLIDE_BACKGROUND") {
      try {
        if (__editorType !== "slides") {
          throw new Error("SET_SLIDE_BACKGROUND is only available in Slides files");
        }
        var bgSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!bgSlide || bgSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Setting slide background:", bgSlide.name);
        var bgHex = (msg.color || "#CCCCCC").replace("#", "");
        var bgR = parseInt(bgHex.substring(0, 2), 16) / 255;
        var bgG = parseInt(bgHex.substring(2, 4), 16) / 255;
        var bgB = parseInt(bgHex.substring(4, 6), 16) / 255;
        var bgColor = { r: bgR, g: bgG, b: bgB };
        var existingBg = null;
        for (var ci = 0; ci < bgSlide.children.length; ci++) {
          var child = bgSlide.children[ci];
          if (child.type === "RECTANGLE" && child.name === "Background" && child.width === 1920 && child.height === 1080) {
            existingBg = child;
            break;
          }
        }
        if (existingBg) {
          existingBg.fills = [{ type: "SOLID", color: bgColor }];
        } else {
          var bgRect = figma.createRectangle();
          bgRect.name = "Background";
          bgRect.resize(1920, 1080);
          bgRect.x = 0;
          bgRect.y = 0;
          bgRect.fills = [{ type: "SOLID", color: bgColor }];
          bgSlide.appendChild(bgRect);
          bgSlide.insertChild(0, bgRect);
        }
        figma.ui.postMessage({
          type: "SET_SLIDE_BACKGROUND_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { slideId: bgSlide.id, color: msg.color, updated: !!existingBg }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Set slide background error:", error);
        figma.ui.postMessage({
          type: "SET_SLIDE_BACKGROUND_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "ADD_TEXT_TO_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("ADD_TEXT_TO_SLIDE is only available in Slides files");
        }
        var textSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!textSlide || textSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Adding text to slide:", textSlide.name);
        var textNode = figma.createText();
        var fontFamily = msg.fontFamily || "Inter";
        var fontStyle = msg.fontStyle || "Regular";
        var slideFont = await loadFontWithFallback(fontFamily, fontStyle);
        textNode.fontName = slideFont;
        textNode.characters = msg.text || "";
        textNode.fontSize = msg.fontSize || 24;
        textNode.x = typeof msg.x === "number" ? msg.x : 100;
        textNode.y = typeof msg.y === "number" ? msg.y : 100;
        if (msg.color) {
          var hex = msg.color.replace("#", "");
          var r = parseInt(hex.substring(0, 2), 16) / 255;
          var g = parseInt(hex.substring(2, 4), 16) / 255;
          var b = parseInt(hex.substring(4, 6), 16) / 255;
          textNode.fills = [{ type: "SOLID", color: { r, g, b } }];
        }
        if (msg.textAlign) {
          textNode.textAlignHorizontal = msg.textAlign;
        }
        if (msg.width) {
          textNode.resize(msg.width, textNode.height);
          textNode.textAutoResize = "HEIGHT";
        }
        if (typeof msg.lineHeight === "number") {
          textNode.lineHeight = { value: msg.lineHeight, unit: "PIXELS" };
        }
        if (typeof msg.letterSpacing === "number") {
          textNode.letterSpacing = { value: msg.letterSpacing, unit: "PIXELS" };
        }
        if (msg.textCase) {
          textNode.textCase = msg.textCase;
        }
        textSlide.appendChild(textNode);
        figma.ui.postMessage({
          type: "ADD_TEXT_TO_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: textNode.id, text: textNode.characters }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Add text to slide error:", error);
        figma.ui.postMessage({
          type: "ADD_TEXT_TO_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    } else if (msg.type === "ADD_SHAPE_TO_SLIDE") {
      try {
        if (__editorType !== "slides") {
          throw new Error("ADD_SHAPE_TO_SLIDE is only available in Slides files");
        }
        var shapeSlide = await figma.getNodeByIdAsync(msg.slideId);
        if (!shapeSlide || shapeSlide.type !== "SLIDE") {
          throw new Error("Node " + msg.slideId + " is not a SLIDE");
        }
        console.log("\u{1F309} [Desktop Bridge] Adding shape to slide:", shapeSlide.name);
        var shape;
        if (msg.shapeType === "ELLIPSE") {
          shape = figma.createEllipse();
        } else {
          shape = figma.createRectangle();
        }
        shape.x = typeof msg.x === "number" ? msg.x : 100;
        shape.y = typeof msg.y === "number" ? msg.y : 100;
        shape.resize(typeof msg.width === "number" ? msg.width : 200, typeof msg.height === "number" ? msg.height : 200);
        if (msg.color && typeof msg.color === "string") {
          var hex = msg.color.replace("#", "");
          if (/^[0-9a-fA-F]{6}$/.test(hex)) {
            shape.fills = [{
              type: "SOLID",
              color: {
                r: parseInt(hex.substring(0, 2), 16) / 255,
                g: parseInt(hex.substring(2, 4), 16) / 255,
                b: parseInt(hex.substring(4, 6), 16) / 255
              }
            }];
          }
        }
        shapeSlide.appendChild(shape);
        figma.ui.postMessage({
          type: "ADD_SHAPE_TO_SLIDE_RESULT",
          requestId: msg.requestId,
          success: true,
          data: { id: shape.id, type: shape.type }
        });
      } catch (error) {
        console.error("\u{1F309} [Desktop Bridge] Add shape to slide error:", error);
        figma.ui.postMessage({
          type: "ADD_SHAPE_TO_SLIDE_RESULT",
          requestId: msg.requestId,
          success: false,
          error: error.message || String(error)
        });
      }
    }
  };
  function getSelectionSnapshot() {
    var selection = figma.currentPage.selection;
    var selectedNodes = [];
    for (var i2 = 0; i2 < Math.min(selection.length, 50); i2++) {
      try {
        var node2 = selection[i2];
        selectedNodes.push({
          id: node2.id,
          name: node2.name,
          type: node2.type,
          width: node2.width,
          height: node2.height
        });
      } catch (e2) {
      }
    }
    return {
      nodes: selectedNodes,
      count: selection.length,
      page: figma.currentPage.name,
      timestamp: Date.now()
    };
  }
  figma.on("selectionchange", function() {
    figma.ui.postMessage({
      type: "SELECTION_CHANGE",
      data: getSelectionSnapshot()
    });
  });
  figma.loadAllPagesAsync().then(function() {
    figma.on("documentchange", function(event) {
      var hasStyleChanges = false;
      var hasNodeChanges = false;
      var changedNodeIds = [];
      var metadataChanges = [];
      for (var i2 = 0; i2 < event.documentChanges.length; i2++) {
        var change = event.documentChanges[i2];
        if (change.type === "STYLE_CREATE" || change.type === "STYLE_DELETE" || change.type === "STYLE_PROPERTY_CHANGE") {
          hasStyleChanges = true;
        } else if (change.type === "CREATE" || change.type === "DELETE" || change.type === "PROPERTY_CHANGE") {
          hasNodeChanges = true;
          if (change.id && changedNodeIds.length < 50) {
            changedNodeIds.push(change.id);
          }
        }
        if (change.type === "PROPERTY_CHANGE" && change.node && Array.isArray(change.properties)) {
          for (var p2 = 0; p2 < change.properties.length; p2++) {
            var prop2 = change.properties[p2];
            if (prop2 === "description" || prop2 === "descriptionMarkdown" || prop2 === "annotations") {
              try {
                var newValue2 = change.node[prop2];
                if (prop2 === "annotations" && Array.isArray(newValue2)) {
                  newValue2 = newValue2.map(function(a) {
                    return {
                      label: a.label || null,
                      labelMarkdown: a.labelMarkdown || null,
                      categoryId: a.categoryId || null,
                      properties: a.properties || []
                    };
                  });
                }
                metadataChanges.push({
                  node_id: change.node.id,
                  node_name: change.node.name || null,
                  node_type: change.node.type || null,
                  field: prop2 === "descriptionMarkdown" ? "description" : prop2,
                  new_value: newValue2,
                  timestamp: Date.now()
                });
              } catch (e2) {
              }
            }
          }
        }
      }
      if (metadataChanges.length > 0) {
        figma.ui.postMessage({
          type: "METADATA_CHANGE",
          data: { changes: metadataChanges }
        });
      }
      if (hasStyleChanges || hasNodeChanges) {
        figma.ui.postMessage({
          type: "DOCUMENT_CHANGE",
          data: {
            hasStyleChanges,
            hasNodeChanges,
            changedNodeIds,
            changeCount: event.documentChanges.length,
            timestamp: Date.now()
          }
        });
      }
    });
    figma.on("currentpagechange", function() {
      figma.ui.postMessage({
        type: "PAGE_CHANGE",
        data: {
          pageId: figma.currentPage.id,
          pageName: figma.currentPage.name,
          timestamp: Date.now()
        }
      });
    });
    console.log("\u{1F309} [Desktop Bridge] Document change and page listeners registered");
  }).catch(function(err) {
    console.warn("\u{1F309} [Desktop Bridge] Could not register event listeners:", err);
  });
  console.log("\u{1F309} [Desktop Bridge] Ready to handle component requests");
  console.log("\u{1F309} [Desktop Bridge] Plugin will stay open until manually closed");
}

// src/upstream-bridge.ts
var upstreamOnMessage = null;
var upstreamUi = {
  postMessage: (m) => figma.ui.postMessage({ type: "upstream:out", m }),
  resize: (width, height) => figma.ui.postMessage({ type: "upstream:resize", width, height }),
  get onmessage() {
    return upstreamOnMessage;
  },
  set onmessage(fn) {
    upstreamOnMessage = fn;
  },
  on: () => {
  },
  off: () => {
  },
  once: () => {
  },
  show: () => {
  },
  hide: () => {
  },
  close: () => {
  }
};
var upstreamFigma = new Proxy({}, {
  get(_t, key) {
    if (key === "showUI") return () => figma.ui.postMessage({ type: "upstream:reload" });
    if (key === "ui") return upstreamUi;
    const value2 = Reflect.get(figma, key, figma);
    return typeof value2 === "function" ? value2.bind(figma) : value2;
  },
  set(_t, key, value2) {
    return Reflect.set(figma, key, value2, figma);
  },
  has(_t, key) {
    return key in figma;
  }
});
function startUpstreamBridge() {
  runUpstreamBridge(upstreamFigma);
}
function deliverToUpstream(msg2) {
  void (upstreamOnMessage == null ? void 0 : upstreamOnMessage(msg2));
}

// src/token-align.ts
var DIMENSION_PROPS2 = /^(cornerRadius|topLeftRadius|topRightRadius|bottomLeftRadius|bottomRightRadius|itemSpacing|counterAxisSpacing|padding(Top|Right|Bottom|Left)|strokeWeight|strokeTopWeight|strokeBottomWeight|strokeLeftWeight|strokeRightWeight|width|height|minWidth|maxWidth)$/;
var TYPOGRAPHY_PROPS = /^(fontSize|lineHeight|letterSpacing|fontWeight|paragraphSpacing)$/;
var PAINT_PROPS2 = /^(fills|strokes)$/;
function classOf(property) {
  if (PAINT_PROPS2.test(property)) return "color";
  if (TYPOGRAPHY_PROPS.test(property)) return "typography";
  if (DIMENSION_PROPS2.test(property)) return "dimension";
  return null;
}
function scopeFor(property, nodeType) {
  if (property === "fills") {
    if (nodeType === "TEXT") return "TEXT_FILL";
    return ["FRAME", "COMPONENT", "COMPONENT_SET", "INSTANCE", "SECTION", "GROUP"].includes(nodeType) ? "FRAME_FILL" : "SHAPE_FILL";
  }
  if (property === "strokes") return "STROKE_COLOR";
  if (/[Rr]adius$/.test(property)) return "CORNER_RADIUS";
  if (/^stroke.*Weight$/.test(property)) return "STROKE_FLOAT";
  if (/^(itemSpacing|counterAxisSpacing|padding)/.test(property)) return "GAP";
  if (property === "fontSize") return "FONT_SIZE";
  if (property === "lineHeight") return "LINE_HEIGHT";
  if (property === "letterSpacing") return "LETTER_SPACING";
  if (property === "fontWeight") return "FONT_WEIGHT";
  return null;
}
var FILL_SCOPES = ["TEXT_FILL", "FRAME_FILL", "SHAPE_FILL"];
function scopeAllows(scopes, want) {
  if (!scopes || !scopes.length || scopes.includes("ALL_SCOPES")) return true;
  if (!want) return false;
  if (scopes.includes(want)) return true;
  return FILL_SCOPES.includes(want) && scopes.includes("ALL_FILLS");
}
var scoped = (c) => Boolean(c.scopes && c.scopes.length && !c.scopes.includes("ALL_SCOPES"));
function eligibleFamilies(property, nodeType) {
  if (PAINT_PROPS2.test(property)) {
    if (property === "strokes") return ["border", "color/border"];
    if (nodeType === "TEXT") return ["content", "color/content"];
    return ["background", "color/background", "surface", "color/surface"];
  }
  if (/[Rr]adius$/.test(property)) return ["border-radius", "radius", "corner-radius"];
  if (/^stroke.*Weight$/.test(property)) return ["border-width", "stroke-width"];
  if (/^(itemSpacing|counterAxisSpacing|padding)/.test(property)) return ["spacing", "gap", "padding"];
  if (property === "fontSize") return ["font-size", "typography/size"];
  if (property === "lineHeight") return ["line-height", "typography/line-height"];
  if (property === "letterSpacing") return ["letter-spacing", "typography/tracking"];
  if (property === "fontWeight") return ["font-weight"];
  return [];
}
function familyRank(tokenName, families) {
  const n2 = tokenName.toLowerCase();
  for (let i2 = 0; i2 < families.length; i2++) {
    const f = families[i2].toLowerCase();
    if (new RegExp(`(^|[/.])${f.replace(/[/.]/g, "[/.]")}([/.]|$)`).test(n2)) return i2;
  }
  return -1;
}
var clamp01 = (n2) => n2 < 0 ? 0 : n2 > 1 ? 1 : n2;
function composite(fg, bg = { r: 1, g: 1, b: 1 }) {
  var _a;
  const a = (_a = fg.a) != null ? _a : 1;
  if (a >= 1) return { r: fg.r, g: fg.g, b: fg.b, a: 1 };
  return {
    r: clamp01(fg.r * a + bg.r * (1 - a)),
    g: clamp01(fg.g * a + bg.g * (1 - a)),
    b: clamp01(fg.b * a + bg.b * (1 - a)),
    a: 1
  };
}
var srgbToLinear = (c) => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
function toLab(c) {
  const r2 = srgbToLinear(clamp01(c.r)), g2 = srgbToLinear(clamp01(c.g)), b2 = srgbToLinear(clamp01(c.b));
  const x = (r2 * 0.4124564 + g2 * 0.3575761 + b2 * 0.1804375) / 0.95047;
  const y = (r2 * 0.2126729 + g2 * 0.7151522 + b2 * 0.072175) / 1;
  const z = (r2 * 0.0193339 + g2 * 0.119192 + b2 * 0.9503041) / 1.08883;
  const f = (t) => t > 8856e-6 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const fx = f(x), fy = f(y), fz = f(z);
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
}
function deltaE(a, b2) {
  const [l1, a1, b1] = toLab(a), [l2, a2, b22] = toLab(b2);
  return Math.sqrt((l1 - l2) ** 2 + (a1 - a2) ** 2 + (b1 - b22) ** 2);
}
var DE_EXACT = 0.6;
var DE_NEAR = 3;
var DE_COMPOSITE = 5;
var SCALE_FACTORS = [1, 4 / 3, 3 / 4, 1.5, 2 / 3, 2, 0.5, 1.25, 0.8];
function detectScale(values, tokenValues, opts = {}) {
  var _a, _b;
  const minHits = (_a = opts.minHits) != null ? _a : 3;
  const tol = (_b = opts.tolerance) != null ? _b : 0.02;
  const hits = (factor) => values.filter((v2) => tokenValues.some((t) => Math.abs(v2 / factor - t) <= tol)).length;
  const base2 = hits(1);
  let best = null;
  for (const f of SCALE_FACTORS) {
    if (f === 1) continue;
    const n2 = hits(f);
    if (n2 >= minHits && n2 > base2 && (!best || n2 > best.explains)) best = { factor: f, explains: n2 };
  }
  return best ? __spreadProps(__spreadValues({}, best), { of: values.length }) : null;
}
var PX_EXACT = 0.02;
var PX_NEAR = 1.01;
function rank(candidates, families, want) {
  const anyScoped = candidates.some(scoped);
  const ranked = candidates.map((c) => {
    if (scoped(c)) return { c, r: scopeAllows(c.scopes, want) ? familyRank(c.name, families) >= 0 ? familyRank(c.name, families) : families.length : -1 };
    return { c, r: familyRank(c.name, families) };
  }).filter((x) => x.r >= 0).sort((a, b2) => a.r - b2.r);
  return { pool: ranked.map((x) => x.c), scopeless: !anyScoped };
}
function alignOne(obs, candidates, scale2 = null) {
  var _a, _b, _c, _d, _e, _f;
  const klass = classOf(obs.property);
  const base2 = __spreadProps(__spreadValues({}, obs), { klass: klass != null ? klass : "dimension", confidence: "none", autoApply: false });
  if (!klass) return __spreadProps(__spreadValues({}, base2), { reason: `no token family covers "${obs.property}"` });
  const families = eligibleFamilies(obs.property, obs.nodeType);
  const { pool, scopeless } = rank(candidates, families, scopeFor(obs.property, obs.nodeType));
  if (scopeless) base2.scopeless = true;
  if (!pool.length) return __spreadProps(__spreadValues({}, base2), { reason: `no ${(_a = families[0]) != null ? _a : "matching"} tokens to match against` });
  if (klass === "color") {
    const raw2 = obs.value;
    const colours = pool.filter((c) => c.resolvedType === "COLOR");
    const scored = colours.map((c) => ({ c, d: deltaE(raw2, c.value) })).sort((a, b2) => a.d - b2.d);
    const best = scored[0];
    if (best && best.d <= DE_EXACT && ((_b = raw2.a) != null ? _b : 1) >= 1) {
      const same = scored.filter((x) => x.d <= DE_EXACT);
      if (same.length > 1) {
        return __spreadProps(__spreadValues({}, base2), {
          confidence: "ambiguous",
          delta: best.d,
          alternatives: same.map((x) => x.c),
          reason: `${same.length} tokens resolve to this exact value`
        });
      }
      return __spreadProps(__spreadValues({}, base2), {
        confidence: "exact",
        match: best.c,
        delta: best.d,
        autoApply: true,
        reason: `identical to ${best.c.name}`
      });
    }
    if (((_c = raw2.a) != null ? _c : 1) < 1) {
      const flat = composite(raw2, obs.backdrop);
      const onFlat = colours.map((c) => ({ c, d: deltaE(flat, c.value) })).sort((a, b2) => a.d - b2.d);
      if (onFlat[0] && onFlat[0].d <= DE_COMPOSITE) {
        const ties = onFlat.filter((x) => x.d <= onFlat[0].d + 0.5);
        return __spreadProps(__spreadValues({}, base2), {
          confidence: "composite",
          match: onFlat[0].c,
          delta: onFlat[0].d,
          alternatives: ties.slice(1).map((t) => t.c),
          reason: `${Math.round(((_d = raw2.a) != null ? _d : 1) * 100)}% over ${obs.backdrop ? "its backdrop" : "white"} lands on ${onFlat[0].c.name} (\u0394E ${onFlat[0].d.toFixed(1)})`
        });
      }
      return __spreadProps(__spreadValues({}, base2), {
        confidence: "none",
        reason: `${Math.round(((_e = raw2.a) != null ? _e : 1) * 100)}% alpha, and the composite matches nothing`
      });
    }
    if (best && best.d <= DE_NEAR) {
      const ties = scored.filter((x) => x.d <= best.d + 0.5);
      if (ties.length > 1) {
        return __spreadProps(__spreadValues({}, base2), {
          confidence: "ambiguous",
          delta: best.d,
          alternatives: ties.map((t) => t.c),
          reason: `${ties.length} tokens are equally close`
        });
      }
      return __spreadProps(__spreadValues({}, base2), {
        confidence: "nearest",
        match: best.c,
        delta: best.d,
        reason: `closest is ${best.c.name} (\u0394E ${best.d.toFixed(1)})`
      });
    }
    return __spreadProps(__spreadValues({}, base2), { confidence: "none", delta: best == null ? void 0 : best.d, reason: "no token is close" });
  }
  const raw = obs.value;
  const numeric = pool.filter((c) => c.resolvedType === "FLOAT");
  const at = (v2) => numeric.map((c) => ({ c, d: Math.abs(v2 - c.value) })).sort((a, b2) => a.d - b2.d);
  const direct = at(raw);
  if (direct[0] && direct[0].d <= PX_EXACT) {
    return __spreadProps(__spreadValues({}, base2), {
      confidence: "exact",
      match: direct[0].c,
      delta: direct[0].d,
      autoApply: true,
      reason: `equals ${direct[0].c.name}`
    });
  }
  if (scale2 && scale2 !== 1) {
    const unscaled = at(raw / scale2);
    if (unscaled[0] && unscaled[0].d <= PX_EXACT) {
      return __spreadProps(__spreadValues({}, base2), {
        confidence: "scaled",
        match: unscaled[0].c,
        delta: unscaled[0].d,
        scale: scale2,
        autoApply: true,
        reason: `${round22(raw)} \xF7 ${round22(scale2)} = ${round22(raw / scale2)}, which is ${unscaled[0].c.name}`
      });
    }
  }
  if (direct[0] && direct[0].d <= PX_NEAR) {
    const ties = direct.filter((x) => x.d <= direct[0].d + 0.01);
    if (ties.length > 1) {
      return __spreadProps(__spreadValues({}, base2), {
        confidence: "ambiguous",
        delta: direct[0].d,
        alternatives: ties.map((t) => t.c),
        reason: `${ties.length} tokens are equally close`
      });
    }
    return __spreadProps(__spreadValues({}, base2), {
      confidence: "nearest",
      match: direct[0].c,
      delta: direct[0].d,
      reason: `${round22(raw)} is ${round22(direct[0].d)} off ${direct[0].c.name}`
    });
  }
  return __spreadProps(__spreadValues({}, base2), { confidence: "none", delta: (_f = direct[0]) == null ? void 0 : _f.d, reason: "no token is close" });
}
var round22 = (n2) => Math.round(n2 * 100) / 100;
function align(observations, candidates) {
  const dims = observations.filter((o) => classOf(o.property) === "dimension").map((o) => o.value);
  const tokenDims = candidates.filter((c) => c.resolvedType === "FLOAT" && familyRank(c.name, ["spacing", "border-radius", "radius", "border-width"]) >= 0).map((c) => c.value);
  const scale2 = dims.length && tokenDims.length ? detectScale(dims, tokenDims) : null;
  const findings2 = observations.map((o) => {
    var _a;
    return alignOne(o, candidates, (_a = scale2 == null ? void 0 : scale2.factor) != null ? _a : null);
  });
  const summary = { exact: 0, scaled: 0, composite: 0, nearest: 0, ambiguous: 0, none: 0 };
  for (const f of findings2) summary[f.confidence]++;
  return { findings: findings2, scale: scale2, summary };
}

// src/contract-build.ts
var TEXT_ELEMENTS = /^(p|span|h[1-6]|a|button|label|blockquote|cite|small|strong|em)$/;
var ROW_LAYERS = /actions|footer|attribution|row|meta|lockup|controls|nav/i;
var CSS_TO_FIGMA = {
  "background-color": ["fills"],
  background: ["fills"],
  color: ["fills"],
  padding: ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"],
  "padding-top": ["paddingTop"],
  "padding-right": ["paddingRight"],
  "padding-bottom": ["paddingBottom"],
  "padding-left": ["paddingLeft"],
  "padding-inline": ["paddingLeft", "paddingRight"],
  "padding-block": ["paddingTop", "paddingBottom"],
  gap: ["itemSpacing"],
  "row-gap": ["counterAxisSpacing"],
  "column-gap": ["itemSpacing"],
  "border-radius": ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"],
  "border-width": ["strokeWeight"],
  "border-color": ["strokes"],
  border: ["strokes"],
  width: ["width"],
  height: ["height"],
  "min-height": ["minHeight"],
  "min-width": ["minWidth"],
  "font-size": ["fontSize"],
  "line-height": ["lineHeight"],
  "letter-spacing": ["letterSpacing"],
  "font-family": ["fontFamily"],
  "font-weight": ["fontStyle"]
};
function combos2(axes) {
  let out = [{}];
  for (const a of axes) {
    const next = [];
    for (const c of out) for (const o of a.options) next.push(__spreadProps(__spreadValues({}, c), { [a.name]: o }));
    out = next;
  }
  return out.slice(0, 24);
}
var cleanName = (n2) => n2.replace(/^\./, "");
var toTitle = (n2) => cleanName(n2).replace(/[-_]/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());
async function buildSetFromPlan(plan) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  const report = { set: "", setId: "", variants: 0, layers: 0, boundVariables: 0, unresolvedVariables: [], stylesApplied: 0, stylesMissing: [], properties: 0, notes: [] };
  const fonts = [
    { family: "Adobe Clean", style: "Regular" },
    { family: "Adobe Clean", style: "Bold" },
    { family: "Adobe Clean Display", style: "Black" },
    { family: "Inter", style: "Regular" },
    { family: "Inter", style: "Bold" }
  ];
  const loaded = [];
  for (const f of fonts) {
    try {
      await figma.loadFontAsync(f);
      loaded.push(f);
    } catch (e2) {
    }
  }
  const fallbackFont = (_a = loaded.find((f) => f.family === "Inter" && f.style === "Regular")) != null ? _a : loaded[0];
  if (!fallbackFont) throw new Error("No font could be loaded (Adobe Clean or Inter)");
  const [variables2, styles2] = await Promise.all([figma.variables.getLocalVariablesAsync(), figma.getLocalTextStylesAsync()]);
  const byName = /* @__PURE__ */ new Map();
  for (const v2 of variables2) byName.set(v2.name, v2);
  const styleByName = /* @__PURE__ */ new Map();
  for (const st of styles2) {
    styleByName.set(st.name, st);
    styleByName.set((_b = st.name.split("/").pop()) != null ? _b : st.name, st);
  }
  const norm = (s) => s.toLowerCase().replace(/^s2a[/-]/, "").replace(/[^a-z0-9]/g, "");
  const byNorm = /* @__PURE__ */ new Map();
  for (const v2 of variables2) if (!byNorm.has(norm(v2.name))) byNorm.set(norm(v2.name), v2);
  const missingVars = /* @__PURE__ */ new Set();
  const findVar = (name) => {
    var _a2, _b2, _c2;
    const v2 = (_c2 = (_b2 = (_a2 = byName.get(name)) != null ? _a2 : byName.get(name.replace(/^s2a\//, ""))) != null ? _b2 : byNorm.get(norm(name))) != null ? _c2 : null;
    if (!v2) missingVars.add(name);
    return v2;
  };
  await figma.loadAllPagesAsync();
  const setsByName = /* @__PURE__ */ new Map();
  for (const n2 of figma.root.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] })) {
    if (n2.type === "COMPONENT" && ((_c = n2.parent) == null ? void 0 : _c.type) === "COMPONENT_SET") continue;
    const k2 = n2.name.replace(/\s*[—-]\s*v\d+$/i, "").toLowerCase();
    if (!setsByName.has(k2) || /v2$/i.test(n2.name)) setsByName.set(k2, n2);
  }
  const libraryDefault = (accepts) => {
    for (const a of accepts != null ? accepts : []) {
      const s = setsByName.get(a.toLowerCase());
      if (s) return s.type === "COMPONENT_SET" ? s.defaultVariant : s;
    }
    return null;
  };
  const slotAccepts = /* @__PURE__ */ new Map();
  const collectSlots = (l) => {
    if (l.slot) slotAccepts.set(cleanName(l.name), l.slot.accepts);
    for (const c of l.children) collectSlots(c);
  };
  collectSlots(plan.anatomy);
  const findStyle = (typographyName) => {
    var _a2, _b2, _c2;
    return (_c2 = (_b2 = styleByName.get(typographyName)) != null ? _b2 : styleByName.get((_a2 = typographyName.split("/").pop()) != null ? _a2 : "")) != null ? _c2 : null;
  };
  const stylePromises = [];
  const swapDefaults = /* @__PURE__ */ new Map();
  await Promise.all(plan.properties.filter((p2) => p2.type === "INSTANCE_SWAP" && typeof p2.defaultValue === "string" && p2.defaultValue).map(async (p2) => {
    const n2 = await figma.getNodeByIdAsync(String(p2.defaultValue));
    const comp = (n2 == null ? void 0 : n2.type) === "COMPONENT" ? n2 : (n2 == null ? void 0 : n2.type) === "COMPONENT_SET" ? n2.defaultVariant : null;
    if (comp) swapDefaults.set(p2.name, comp);
  }));
  for (const p2 of plan.properties) if (p2.type === "INSTANCE_SWAP" && !swapDefaults.has(p2.name)) {
    const target = [...slotAccepts.keys()].find((k2) => {
      var _a2, _b2;
      return ((_a2 = p2.layer) != null ? _a2 : "").split("/").some((seg) => cleanName(seg).toLowerCase() === k2) || k2 === ((_b2 = p2.forProp) != null ? _b2 : "").replace(/(Src|Source|Url)$/, "").toLowerCase();
    });
    const comp = libraryDefault(target ? slotAccepts.get(target) : void 0);
    if (comp) swapDefaults.set(p2.name, comp);
  }
  function bindPaint(node2, prop2, v2) {
    const paints = [...node2[prop2] || []];
    const base2 = paints[0] && paints[0].type === "SOLID" ? paints[0] : { type: "SOLID", color: { r: 0.5, g: 0.5, b: 0.5 } };
    const resolved = v2.resolveForConsumer(node2);
    const literal = resolved && typeof resolved.value === "object" && "r" in resolved.value ? resolved.value : null;
    const paint2 = figma.variables.setBoundVariableForPaint(__spreadValues(__spreadValues({}, base2), literal ? { color: { r: literal.r, g: literal.g, b: literal.b }, opacity: literal.a } : {}), "color", v2);
    node2[prop2] = [paint2];
    report.boundVariables++;
  }
  function bindLayer(node2, bindings) {
    for (const [cssProp, names] of Object.entries(bindings)) {
      const targets = CSS_TO_FIGMA[cssProp];
      if (!targets || !names.length) continue;
      const pick = (i2) => names.length === 1 ? names[0] : cssProp === "padding" && names.length === 2 ? i2 % 2 === 0 ? names[0] : names[1] : names[Math.min(i2, names.length - 1)];
      targets.forEach((field, i2) => {
        const v2 = findVar(pick(i2));
        if (!v2) return;
        try {
          if (field === "fills" || field === "strokes") {
            if (node2.type !== "TEXT" || field === "fills") bindPaint(node2, field, v2);
          } else if (field === "fontFamily" || field === "fontStyle" || field === "fontSize" || field === "lineHeight" || field === "letterSpacing") {
            if (node2.type === "TEXT") {
              node2.setBoundVariable(field, v2);
              report.boundVariables++;
            }
          } else {
            node2.setBoundVariable(field, v2);
            report.boundVariables++;
          }
        } catch (err) {
          report.notes.push(`${node2.name}.${field}: ${(err == null ? void 0 : err.message) || err}`);
        }
      });
    }
  }
  function buildLayer(layer, parent2, depth) {
    var _a2, _b2, _c2, _d2, _e2;
    const textLike = layer.element && TEXT_ELEMENTS.test(layer.element) || Boolean(layer.bindings["font-size"] || layer.bindings["font-family"]);
    const isText = textLike && !layer.children.length;
    const isImage = layer.element === "img" || /\b(img|image|picture|video)\b/i.test(cleanName(layer.name));
    let node2;
    if (textLike && layer.children.length) {
      const row2 = figma.createFrame();
      row2.name = layer.name;
      row2.fills = [];
      row2.layoutMode = "HORIZONTAL";
      row2.primaryAxisSizingMode = "AUTO";
      row2.counterAxisSizingMode = "AUTO";
      row2.counterAxisAlignItems = "CENTER";
      row2.itemSpacing = 8;
      parent2.appendChild(row2);
      buildLayer({ name: ".label", element: "span", bindings: layer.bindings, slot: null, children: [] }, row2, depth + 1);
      for (const child2 of layer.children) buildLayer(child2, row2, depth + 1);
      report.layers++;
      try {
        if (parent2.layoutMode !== "NONE") row2.layoutSizingHorizontal = parent2.layoutMode === "VERTICAL" ? "FILL" : "HUG";
      } catch (e2) {
      }
      return row2;
    }
    if (isText) {
      const t = figma.createText();
      t.name = layer.name;
      t.fontName = fallbackFont;
      t.characters = toTitle(layer.name);
      const sizeVar = (_a2 = layer.bindings["font-size"]) == null ? void 0 : _a2[0];
      const styleName = sizeVar ? sizeVar.replace("typography/font-size/", "typography/") : null;
      const style2 = styleName ? findStyle(styleName) : null;
      parent2.appendChild(t);
      if (style2) {
        stylePromises.push(t.setTextStyleIdAsync(style2.id).then(() => {
          report.stylesApplied++;
        }).catch(() => {
          report.stylesMissing.push(styleName);
        }));
      } else if (styleName) report.stylesMissing.push(styleName);
      t.textAutoResize = "HEIGHT";
      bindLayer(t, { color: (_b2 = layer.bindings.color) != null ? _b2 : [], fills: (_c2 = layer.bindings.fills) != null ? _c2 : [] });
      node2 = t;
    } else if (isImage) {
      const r2 = figma.createRectangle();
      r2.name = layer.name;
      r2.resize(320, 180);
      r2.fills = [{ type: "SOLID", color: { r: 0.85, g: 0.85, b: 0.85 } }];
      parent2.appendChild(r2);
      node2 = r2;
    } else if (layer.element === "hr" || /^(divider|rule|separator)$/i.test(cleanName(layer.name))) {
      const f = figma.createFrame();
      f.name = layer.name;
      f.fills = [];
      f.resize(320, 1);
      f.strokeWeight = 1;
      f.strokes = [{ type: "SOLID", color: { r: 0.8, g: 0.8, b: 0.8 } }];
      parent2.appendChild(f);
      bindLayer(f, layer.bindings);
      node2 = f;
    } else if (/^svg|^i$/.test((_d2 = layer.element) != null ? _d2 : "") || /icon|chevron|arrow|caret|glyph/i.test(cleanName(layer.name))) {
      const f = figma.createFrame();
      f.name = layer.name;
      f.resize(24, 24);
      f.fills = [{ type: "SOLID", color: { r: 0.6, g: 0.6, b: 0.6 } }];
      f.cornerRadius = 4;
      parent2.appendChild(f);
      bindLayer(f, layer.bindings);
      node2 = f;
      report.layers++;
      return node2;
    } else {
      const f = figma.createFrame();
      f.name = layer.name;
      f.fills = [];
      f.clipsContent = false;
      f.layoutMode = ROW_LAYERS.test(cleanName(layer.name)) ? "HORIZONTAL" : "VERTICAL";
      f.primaryAxisSizingMode = "AUTO";
      f.counterAxisSizingMode = "AUTO";
      f.itemSpacing = 8;
      parent2.appendChild(f);
      bindLayer(f, layer.bindings);
      if (layer.slot) {
        const comp = libraryDefault(layer.slot.accepts);
        if (comp) {
          const inst = comp.createInstance();
          inst.name = `[${layer.slot.name}]`;
          f.appendChild(inst);
          report.notes.push(`slot ${layer.slot.name}: filled with ${((_e2 = comp.parent) == null ? void 0 : _e2.type) === "COMPONENT_SET" ? comp.parent.name : comp.name}`);
        } else {
          const placeholder = figma.createFrame();
          placeholder.name = `[${layer.slot.name}: ${layer.slot.accepts.join(" | ")}]`;
          placeholder.resize(120, 40);
          placeholder.fills = [{ type: "SOLID", color: { r: 0.93, g: 0.93, b: 0.93 } }];
          placeholder.strokes = [{ type: "SOLID", color: { r: 0.6, g: 0.6, b: 0.6 } }];
          placeholder.dashPattern = [4, 4];
          f.appendChild(placeholder);
        }
        report.layers++;
      }
      for (const child2 of layer.children) buildLayer(child2, f, depth + 1);
      node2 = f;
    }
    report.layers++;
    try {
      if (parent2.layoutMode !== "NONE") node2.layoutSizingHorizontal = parent2.layoutMode === "VERTICAL" ? "FILL" : "HUG";
    } catch (e2) {
    }
    return node2;
  }
  const axes = plan.properties.filter((p2) => p2.type === "VARIANT").map((p2) => {
    var _a2;
    return { name: p2.name, options: (_a2 = p2.options) != null ? _a2 : [] };
  }).filter((a) => a.options.length);
  const variantProps = combos2(axes);
  const components2 = [];
  const page = figma.currentPage;
  for (const props2 of variantProps) {
    const c = figma.createComponent();
    c.name = axes.length ? Object.entries(props2).map(([k2, v2]) => `${k2}=${v2}`).join(", ") : plan.component;
    c.layoutMode = ROW_LAYERS.test(cleanName(plan.anatomy.name)) ? "HORIZONTAL" : "VERTICAL";
    c.primaryAxisSizingMode = "AUTO";
    c.counterAxisSizingMode = "FIXED";
    c.resize(480, 320);
    c.primaryAxisSizingMode = "AUTO";
    c.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
    c.itemSpacing = 8;
    page.appendChild(c);
    bindLayer(c, plan.anatomy.bindings);
    for (const child2 of plan.anatomy.children) buildLayer(child2, c, 1);
    report.layers++;
    components2.push(c);
  }
  let maxX2 = 0, minY2 = Infinity;
  for (const n2 of page.children) {
    if ("x" in n2 && "width" in n2) {
      maxX2 = Math.max(maxX2, n2.x + n2.width);
      minY2 = Math.min(minY2, n2.y);
    }
  }
  if (!isFinite(minY2)) minY2 = 0;
  const section2 = figma.createSection();
  section2.name = `Contracts / ${plan.component} (generated)`;
  page.appendChild(section2);
  section2.x = maxX2 + 200;
  section2.y = minY2;
  const set = components2.length > 1 ? figma.combineAsVariants(components2, section2) : (() => {
    section2.appendChild(components2[0]);
    return components2[0];
  })();
  set.name = `${plan.component} \u2014 generated`;
  if (set.type === "COMPONENT_SET") {
    let x = 20;
    for (const v2 of set.children) {
      v2.x = x;
      v2.y = 20;
      x += v2.width + 40;
    }
    set.layoutMode = "NONE";
    const w = x + 20, h2 = Math.max(...set.children.map((v2) => v2.height)) + 40;
    set.resizeWithoutConstraints(Math.max(w, 200), Math.max(h2, 100));
  }
  set.x = 40;
  set.y = 80;
  section2.resizeWithoutConstraints(set.width + 80, set.height + 120);
  const variantsList = set.type === "COMPONENT_SET" ? set.children : [set];
  const key = (s) => cleanName(s).toLowerCase().replace(/^\{|\}$/g, "");
  const findLayer = (root, prop2) => {
    var _a2, _b2;
    const fromPath = ((_a2 = prop2.layer) != null ? _a2 : "").split("/").map((s) => s.trim()).filter(Boolean).reverse();
    const fp = (_b2 = prop2.forProp) != null ? _b2 : "";
    const tail = fp.replace(/^show/i, "").replace(/^.*?([A-Z][a-z0-9]*)$/, "$1");
    const head = fp.replace(/[A-Z].*$/, "");
    const cands = [...fromPath, fp.replace(/^show/i, ""), tail, head, fp].map(key).filter(Boolean);
    const all = "findAll" in root ? root.findAll(() => true) : [];
    const want = prop2.type === "TEXT" ? (n2) => n2.type === "TEXT" || "findOne" in n2 && Boolean(n2.findOne((x) => x.type === "TEXT")) : () => true;
    for (const c of cands) {
      const hit = all.find((n2) => key(n2.name) === c && want(n2));
      if (hit) return hit;
    }
    for (const c of cands) {
      const hit = all.find((n2) => key(n2.name) === c);
      if (hit) return hit;
    }
    return null;
  };
  const insideInstance = (n2) => {
    let p2 = n2.parent;
    while (p2 && p2.type !== "COMPONENT" && p2.type !== "COMPONENT_SET" && p2.type !== "PAGE") {
      if (p2.type === "INSTANCE") return true;
      p2 = p2.parent;
    }
    return false;
  };
  const descend = (target, type) => target.type === type ? target : "findOne" in target ? target.findOne((n2) => n2.type === type) : null;
  for (const prop2 of plan.properties.filter((p2) => p2.type !== "VARIANT")) {
    const name = prop2.name.replace(/#\d+:\d+$/, "");
    try {
      const host = set;
      const swapDefault = prop2.type === "INSTANCE_SWAP" ? (_d = swapDefaults.get(prop2.name)) != null ? _d : null : null;
      if (prop2.type === "INSTANCE_SWAP" && !swapDefault) {
        report.notes.push(`property ${name}: no default component to swap (evidence default ${(_e = prop2.defaultValue) != null ? _e : "missing"} not found in this file); skipped`);
        continue;
      }
      const textDefault = String((_f = prop2.defaultValue) != null ? _f : "").replace(/^"|"$/g, "") || toTitle((_g = prop2.forProp) != null ? _g : name);
      const propKey2 = host.addComponentProperty(name, prop2.type, prop2.type === "BOOLEAN" ? prop2.defaultValue !== false : prop2.type === "TEXT" ? textDefault : swapDefault.id);
      report.properties++;
      for (const v2 of variantsList) {
        let target = findLayer(v2, prop2);
        if (!target) {
          report.notes.push(`property ${name}: no layer found to wire (looked for ${(_i = (_h = prop2.layer) != null ? _h : prop2.forProp) != null ? _i : name})`);
          continue;
        }
        if (prop2.type === "TEXT") {
          const text = descend(target, "TEXT");
          if (!text) {
            report.notes.push(`property ${name}: layer ${target.name} is a ${target.type} with no text inside; wire it by hand`);
            continue;
          }
          if (insideInstance(text)) {
            report.notes.push(`property ${name}: text lives inside the slotted instance; expose the instance's own text property (nested property) instead of a card-level one`);
            continue;
          }
          text.componentPropertyReferences = __spreadProps(__spreadValues({}, text.componentPropertyReferences || {}), { characters: propKey2 });
        } else if (prop2.type === "BOOLEAN") {
          target.componentPropertyReferences = __spreadProps(__spreadValues({}, target.componentPropertyReferences || {}), { visible: propKey2 });
        } else if (prop2.type === "INSTANCE_SWAP") {
          target = (_j = descend(target, "INSTANCE")) != null ? _j : target;
          if (target.type !== "INSTANCE") {
            const parent2 = target.parent;
            const inst = swapDefault.createInstance();
            inst.name = target.name;
            parent2.insertChild(parent2.children.indexOf(target), inst);
            try {
              if (parent2.layoutMode !== "NONE") inst.layoutSizingHorizontal = parent2.layoutMode === "VERTICAL" ? "FILL" : "HUG";
            } catch (e2) {
            }
            target.remove();
            target = inst;
          }
          target.componentPropertyReferences = __spreadProps(__spreadValues({}, target.componentPropertyReferences || {}), { mainComponent: propKey2 });
        }
      }
    } catch (err) {
      report.notes.push(`property ${name}: ${(err == null ? void 0 : err.message) || err}`);
    }
  }
  await Promise.all(stylePromises);
  report.set = set.name;
  report.setId = set.id;
  report.variants = variantsList.length;
  report.unresolvedVariables = [...missingVars];
  figma.currentPage.selection = [set];
  figma.viewport.scrollAndZoomIntoView([set]);
  return report;
}

// src/contract-normalize.ts
var CSS_TO_FIELD = {
  "background-color": ["fills"],
  background: ["fills"],
  color: ["fills"],
  padding: ["paddingTop", "paddingRight", "paddingBottom", "paddingLeft"],
  "padding-top": ["paddingTop"],
  "padding-right": ["paddingRight"],
  "padding-bottom": ["paddingBottom"],
  "padding-left": ["paddingLeft"],
  gap: ["itemSpacing"],
  "border-radius": ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"],
  "border-color": ["strokes"],
  "border-width": ["strokeWeight"],
  "font-size": ["fontSize"],
  "line-height": ["lineHeight"],
  "letter-spacing": ["letterSpacing"],
  "font-family": ["fontFamily"],
  "font-weight": ["fontStyle"]
};
var hex2 = (c) => "#" + [c.r, c.g, c.b].map((v2) => Math.round(v2 * 255).toString(16).padStart(2, "0")).join("") + ("a" in c && c.a !== void 0 && c.a < 1 ? Math.round(c.a * 100) + "%" : "");
var near = (a, b2, tol = 0.5) => Math.abs(a - b2) <= tol;
var colorNear = (a, b2) => {
  var _a, _b;
  return near(a.r, b2.r, 2 / 255) && near(a.g, b2.g, 2 / 255) && near(a.b, b2.b, 2 / 255) && near((_a = "a" in a ? a.a : 1) != null ? _a : 1, (_b = "a" in b2 ? b2.a : 1) != null ? _b : 1, 0.02);
};
function byPath(root, path) {
  var _a;
  const segs = path.replace(/^\//, "").split("/").filter(Boolean);
  let node2 = root;
  let i2 = 0;
  while (i2 < segs.length) {
    if (!("children" in node2)) return null;
    let hit = null, used = 0;
    for (let len = segs.length - i2; len >= 1 && !hit; len--) {
      const name = segs.slice(i2, i2 + len).join("/");
      hit = (_a = node2.children.find((c) => c.name === name)) != null ? _a : null;
      if (hit) used = len;
    }
    if (!hit) return null;
    node2 = hit;
    i2 += used;
  }
  return node2;
}
async function normalizeFromSource(plan, options2 = {}) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s;
  const adopt = Boolean(options2.adopt);
  const report = { set: "", setId: "", sourceId: (_b = (_a = plan.anchors) == null ? void 0 : _a.nodeId) != null ? _b : "", mode: adopt ? "adopt" : "normalize", variants: 0, layers: 0, boundVariables: 0, unresolvedVariables: [], stylesApplied: 0, stylesMissing: [], properties: 0, notes: [], renamed: [], drift: [], adopted: [], unmapped: [] };
  const src = ((_c = plan.anchors) == null ? void 0 : _c.nodeId) ? await figma.getNodeByIdAsync(plan.anchors.nodeId) : null;
  if (!src || !("clone" in src)) throw new Error(`anchor ${(_e = (_d = plan.anchors) == null ? void 0 : _d.nodeId) != null ? _e : "(none)"} is not in this file; use the dictionary scaffold instead`);
  const [variables2, styles2] = await Promise.all([figma.variables.getLocalVariablesAsync(), figma.getLocalTextStylesAsync()]);
  const norm = (s) => s.toLowerCase().replace(/^s2a[/-]/, "").replace(/[^a-z0-9]/g, "");
  const byName = /* @__PURE__ */ new Map(), byNorm = /* @__PURE__ */ new Map();
  for (const v2 of variables2) {
    byName.set(v2.name, v2);
    if (!byNorm.has(norm(v2.name))) byNorm.set(norm(v2.name), v2);
  }
  const findVar = (name) => {
    var _a2, _b2;
    const v2 = (_b2 = (_a2 = byName.get(name)) != null ? _a2 : byNorm.get(norm(name))) != null ? _b2 : null;
    if (!v2) report.unresolvedVariables.push(name);
    return v2;
  };
  const styleByName = /* @__PURE__ */ new Map();
  for (const st of styles2) {
    styleByName.set(st.name, st);
    styleByName.set((_f = st.name.split("/").pop()) != null ? _f : st.name, st);
  }
  const fontsNeeded = /* @__PURE__ */ new Set();
  const page = figma.currentPage;
  let maxX2 = 0, minY2 = Infinity;
  for (const n2 of page.children) {
    if ("x" in n2) {
      maxX2 = Math.max(maxX2, n2.x + n2.width);
      minY2 = Math.min(minY2, n2.y);
    }
  }
  if (!isFinite(minY2)) minY2 = 0;
  const section2 = figma.createSection();
  section2.name = `Contracts / ${plan.component} (${adopt ? "tokenized" : "normalized"})`;
  page.appendChild(section2);
  section2.x = maxX2 + 200;
  section2.y = minY2;
  const clone2 = src.clone();
  section2.appendChild(clone2);
  clone2.x = 40;
  clone2.y = 80;
  let host;
  if (clone2.type === "COMPONENT" || clone2.type === "COMPONENT_SET") host = clone2;
  else if (clone2.type === "FRAME" || clone2.type === "INSTANCE") host = figma.createComponentFromNode(clone2.type === "INSTANCE" ? await clone2.detachInstance() : clone2);
  else throw new Error(`cannot normalise a ${clone2.type}`);
  host.name = plan.component;
  section2.resizeWithoutConstraints(host.width + 80, host.height + 120);
  const variants2 = host.type === "COMPONENT_SET" ? [...host.children] : [host];
  const parts2 = [];
  const collect = (l, canonical) => {
    var _a2;
    if (l.source) parts2.push({ layer: l, canonical });
    for (const c of (_a2 = l.children) != null ? _a2 : []) collect(c, c.name);
  };
  for (const c of (_g = plan.anatomy.children) != null ? _g : []) collect(c, c.name);
  const mismatch = (entry2, bind) => {
    if (!adopt) {
      report.drift.push(entry2);
      return;
    }
    try {
      bind();
      report.boundVariables++;
      report.adopted.push(entry2);
    } catch (err) {
      report.notes.push(`${entry2.layer}.${entry2.property}: ${(err == null ? void 0 : err.message) || err}`);
      report.drift.push(entry2);
    }
  };
  const bindIfEqual = (target, layerName, bindings) => {
    let node2 = target;
    for (const [cssProp, names] of Object.entries(bindings)) {
      const fields = CSS_TO_FIELD[cssProp];
      if (!fields || !names.length) continue;
      fields.forEach((field, i2) => {
        var _a2, _b2, _c2;
        const v2 = findVar(names.length === 1 ? names[0] : cssProp === "padding" && names.length === 2 ? i2 % 2 === 0 ? names[0] : names[1] : names[Math.min(i2, names.length - 1)]);
        if (!v2) return;
        const resolved2 = v2.resolveForConsumer(node2);
        const val = resolved2 == null ? void 0 : resolved2.value;
        try {
          if (field === "fills" || field === "strokes") {
            let painted = node2;
            if (!(node2[field] || []).some((p2) => p2.type === "SOLID") && "findOne" in node2) {
              const glyph = node2.findOne((x) => (x.type === "VECTOR" || x.type === "BOOLEAN_OPERATION") && (x[field] || []).some((p2) => p2.type === "SOLID"));
              if (glyph) painted = glyph;
            }
            node2 = painted;
            const paints = node2[field] || [];
            const solid2 = paints.find((p2) => p2.type === "SOLID");
            if (!solid2) {
              report.drift.push({ layer: layerName, property: cssProp, drawn: paints.length ? paints[0].type.toLowerCase() : "none", token: v2.name, tokenValue: typeof val === "object" && val && "r" in val ? hex2(val) : String(val) });
              return;
            }
            const drawn = __spreadProps(__spreadValues({}, solid2.color), { a: (_a2 = solid2.opacity) != null ? _a2 : 1 });
            if (typeof val === "object" && val && "r" in val && colorNear(drawn, val)) {
              node2[field] = paints.map((p2) => p2 === solid2 ? figma.variables.setBoundVariableForPaint(solid2, "color", v2) : p2);
              report.boundVariables++;
            } else mismatch({ layer: layerName, property: cssProp, drawn: hex2(drawn), token: v2.name, tokenValue: typeof val === "object" && val && "r" in val ? hex2(val) : String(val) }, () => {
              const lit = val;
              node2[field] = paints.map((p2) => {
                var _a3;
                return p2 === solid2 ? figma.variables.setBoundVariableForPaint(__spreadProps(__spreadValues({}, solid2), { color: { r: lit.r, g: lit.g, b: lit.b }, opacity: (_a3 = lit.a) != null ? _a3 : 1 }), "color", v2) : p2;
              });
            });
          } else if (field === "fontFamily" || field === "fontStyle") {
            if (node2.type !== "TEXT") return;
            const fn = node2.fontName;
            const drawn = field === "fontFamily" ? fn.family : fn.style;
            if (String(val).toLowerCase() === String(drawn).toLowerCase()) {
              node2.setBoundVariable(field, v2);
              report.boundVariables++;
            } else mismatch({ layer: layerName, property: cssProp, drawn: String(drawn), token: v2.name, tokenValue: String(val) }, () => {
              node2.setBoundVariable(field, v2);
            });
          } else if (field === "fontSize" || field === "lineHeight" || field === "letterSpacing") {
            if (node2.type !== "TEXT") return;
            const t = node2;
            const drawn = field === "fontSize" ? t.fontSize : field === "lineHeight" ? (_b2 = t.lineHeight.value) != null ? _b2 : NaN : (_c2 = t.letterSpacing.value) != null ? _c2 : NaN;
            if (typeof val === "number" && near(drawn, val)) {
              t.setBoundVariable(field, v2);
              report.boundVariables++;
            } else mismatch({ layer: layerName, property: cssProp, drawn: String(Math.round(drawn * 100) / 100), token: v2.name, tokenValue: String(val) }, () => {
              t.setBoundVariable(field, v2);
            });
          } else {
            const drawn = node2[field];
            if (typeof drawn !== "number" || typeof val !== "number") {
              report.drift.push({ layer: layerName, property: cssProp, drawn: String(drawn), token: v2.name, tokenValue: String(val) });
              return;
            }
            if (near(drawn, val)) {
              node2.setBoundVariable(field, v2);
              report.boundVariables++;
            } else mismatch({ layer: layerName, property: cssProp, drawn: String(Math.round(drawn * 100) / 100), token: v2.name, tokenValue: String(val) }, () => {
              node2.setBoundVariable(field, v2);
            });
          }
        } catch (err) {
          report.notes.push(`${layerName}.${field}: ${(err == null ? void 0 : err.message) || err}`);
        }
      });
    }
  };
  const resolved = [];
  for (const variant2 of variants2) {
    const nodes = /* @__PURE__ */ new Map();
    for (const { layer, canonical } of parts2) {
      const n2 = byPath(variant2, layer.source);
      if (n2) nodes.set(canonical, n2);
      else report.unmapped.push(`${variant2 === host ? "" : variant2.name + " "}${layer.source} \u2192 ${canonical}`);
    }
    resolved.push({ variant: variant2, nodes });
  }
  const stripId = (n2) => n2.replace(/#\d+:\d+$/, "");
  const existingProps = new Set(Object.keys((_h = host.componentPropertyDefinitions) != null ? _h : {}));
  for (const prop2 of plan.properties.filter((p2) => p2.type !== "VARIANT")) {
    const name = stripId(prop2.name);
    if (existingProps.has(prop2.name)) {
      report.properties++;
      continue;
    }
    try {
      const targets = resolved.map((r2) => {
        var _a2, _b2;
        return { r: r2, node: prop2.layer ? (_b2 = byPath(r2.variant, prop2.layer)) != null ? _b2 : prop2.layer.startsWith(".") ? (_a2 = r2.nodes.get(prop2.layer.split("/").pop().replace(/^\./, ""))) != null ? _a2 : null : null : null };
      });
      const textNode2 = (n2) => !n2 ? null : n2.type === "TEXT" ? n2 : "findOne" in n2 ? n2.findOne((x) => x.type === "TEXT") : null;
      if (prop2.type === "TEXT") {
        const first = textNode2((_j = (_i = targets[0]) == null ? void 0 : _i.node) != null ? _j : null);
        if (!first) {
          report.notes.push(`property ${name}: no text layer at ${(_k = prop2.layer) != null ? _k : "(no layer)"}`);
          continue;
        }
        let p2 = first.parent;
        let inInstance = false;
        while (p2 && p2.type !== "COMPONENT" && p2.type !== "PAGE") {
          if (p2.type === "INSTANCE") {
            inInstance = true;
            break;
          }
          p2 = p2.parent;
        }
        if (inInstance) {
          report.notes.push(`property ${name}: text sits inside a nested instance; expose that instance's text property instead`);
          continue;
        }
        const key = host.addComponentProperty(name, "TEXT", first.characters || name);
        report.properties++;
        for (const t of targets) {
          const tn = textNode2(t.node);
          if (tn) tn.componentPropertyReferences = __spreadProps(__spreadValues({}, tn.componentPropertyReferences || {}), { characters: key });
        }
      } else if (prop2.type === "BOOLEAN") {
        if (!((_l = targets[0]) == null ? void 0 : _l.node)) {
          report.notes.push(`property ${name}: no layer at ${(_m = prop2.layer) != null ? _m : "(no layer)"}`);
          continue;
        }
        const key = host.addComponentProperty(name, "BOOLEAN", prop2.defaultValue !== false);
        report.properties++;
        for (const t of targets) if (t.node) t.node.componentPropertyReferences = __spreadProps(__spreadValues({}, t.node.componentPropertyReferences || {}), { visible: key });
      } else if (prop2.type === "INSTANCE_SWAP") {
        const inst = ((_n = targets[0]) == null ? void 0 : _n.node) && targets[0].node.type === "INSTANCE" ? targets[0].node : null;
        if (!inst) {
          report.notes.push(`property ${name}: ${(_o = prop2.layer) != null ? _o : "(no layer)"} is raw layers, not an instance; place a library instance there before it can swap`);
          continue;
        }
        const main = await inst.getMainComponentAsync();
        if (!main) {
          report.notes.push(`property ${name}: instance has no main component`);
          continue;
        }
        const key = host.addComponentProperty(name, "INSTANCE_SWAP", main.id);
        report.properties++;
        for (const t of targets) if (t.node && t.node.type === "INSTANCE") t.node.componentPropertyReferences = __spreadProps(__spreadValues({}, t.node.componentPropertyReferences || {}), { mainComponent: key });
      }
    } catch (err) {
      report.notes.push(`property ${name}: ${(err == null ? void 0 : err.message) || err}`);
    }
  }
  for (const { variant: variant2, nodes } of resolved) {
    if (variant2.type === "COMPONENT" && host.type === "COMPONENT") {
    }
    for (const { layer, canonical } of parts2) {
      const n2 = nodes.get(canonical);
      if (!n2) continue;
      if (n2.name !== canonical) {
        report.renamed.push({ from: n2.name, to: canonical });
        n2.name = canonical;
      }
      bindIfEqual(n2, canonical, layer.bindings);
      const sizeVar = (_p = layer.bindings["font-size"]) == null ? void 0 : _p[0];
      if (n2.type === "TEXT" && sizeVar) {
        const styleName = sizeVar.replace("typography/font-size/", "typography/");
        const st = (_s = (_r = styleByName.get(styleName)) != null ? _r : styleByName.get((_q = styleName.split("/").pop()) != null ? _q : "")) != null ? _s : null;
        const t = n2;
        const fn = t.fontName;
        const styleEntry = st ? { layer: canonical, property: "text-style", drawn: `${fn.family} ${fn.style} ${Math.round(t.fontSize)}`, token: st.name, tokenValue: `${st.fontName.family} ${st.fontName.style} ${st.fontSize}` } : null;
        if (st && st.fontName.family === fn.family && st.fontName.style === fn.style && near(st.fontSize, t.fontSize)) {
          fontsNeeded.add(JSON.stringify(fn));
          await figma.loadFontAsync(fn);
          await t.setTextStyleIdAsync(st.id);
          report.stylesApplied++;
        } else if (st && adopt) {
          await figma.loadFontAsync(fn);
          await figma.loadFontAsync(st.fontName);
          await t.setTextStyleIdAsync(st.id);
          report.stylesApplied++;
          report.adopted.push(styleEntry);
        } else if (st) report.drift.push(styleEntry);
        else report.stylesMissing.push(styleName);
      }
      report.layers++;
    }
    bindIfEqual(variant2, ".root", plan.anatomy.bindings);
  }
  report.set = host.name;
  report.setId = host.id;
  report.variants = variants2.length;
  report.unresolvedVariables = [...new Set(report.unresolvedVariables)];
  figma.currentPage.selection = [host];
  figma.viewport.scrollAndZoomIntoView([host]);
  return report;
}

// src/doc-check.ts
var CHAR_WIDTH = { 56: 27.5, 24: 11.9, 20: 8.42, 16: 6.74, 14: 5.9 };
var MAX_CHARS = 80;
var MAX_WIDTH = { 24: 640, 20: 640, 16: 500 };
var BODY_SIZES = [24, 20, 16];
var THEME_COLLECTION = "VariableCollectionId:6:17";
var srgb2 = (c) => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
var luminance = (c) => 0.2126 * srgb2(c.r) + 0.7152 * srgb2(c.g) + 0.0722 * srgb2(c.b);
var contrast = (a, b2) => {
  const [hi2, lo] = [luminance(a), luminance(b2)].sort((x, y) => y - x);
  return (hi2 + 0.05) / (lo + 0.05);
};
var solid = (node2) => {
  const fills = node2.fills;
  if (!Array.isArray(fills)) return null;
  const f = fills.find((p2) => p2.visible !== false && p2.type === "SOLID");
  return f ? f.color : null;
};
var surfaceOf = (node2, root) => {
  let n2 = node2.parent;
  while (n2 && n2 !== root.parent) {
    const c = solid(n2);
    if (c) return c;
    n2 = n2.parent;
  }
  return solid(root);
};
async function checkDocFrame(frame) {
  var _a, _b;
  const issues = [];
  const add = (level, code, message, nodeId) => issues.push({ level, code, message, nodeId });
  let themeName = null;
  try {
    const theme = await figma.variables.getVariableCollectionByIdAsync(THEME_COLLECTION);
    if (theme) {
      const modeId2 = frame.resolvedVariableModes[theme.id];
      themeName = (_b = (_a = theme.modes.find((m) => m.modeId === modeId2)) == null ? void 0 : _a.name) != null ? _b : null;
      if (themeName && themeName !== "Dark") {
        add("fail", "DOC_THEME_MODE", `theme resolves ${themeName}, not Dark \u2014 this frame will render black on black`, frame.id);
      }
    }
  } catch (e2) {
  }
  const texts = frame.findAll((n2) => n2.type === "TEXT");
  for (const t of texts) {
    const size = typeof t.fontSize === "number" ? t.fontSize : null;
    if (size === null) {
      add("warn", "DOC_MIXED_SIZE", `mixed font sizes in one node \u2014 "${t.characters.slice(0, 36)}\u2026"`, t.id);
      continue;
    }
    const cw = CHAR_WIDTH[size];
    if (!cw) {
      add("warn", "DOC_UNMEASURED_SIZE", `${size}px has no measured character width \u2014 measure it and add it to CHAR_WIDTH`, t.id);
      continue;
    }
    const lines2 = Math.max(1, Math.round(t.height / (size * 1.5)));
    const chars = lines2 === 1 ? t.characters.length : Math.round(t.width / cw);
    if (chars > MAX_CHARS) {
      add("fail", "DOC_MEASURE", `${size}px runs ${chars} characters \u2014 WCAG 1.4.8 caps a line at ${MAX_CHARS}`, t.id);
    }
    const lh = t.lineHeight;
    if (BODY_SIZES.includes(size)) {
      const ok = typeof lh === "object" && lh.unit === "PERCENT" && lh.value >= 150;
      if (!ok) {
        const shown = typeof lh === "object" && lh.unit === "PERCENT" ? `${lh.value}%` : typeof lh === "object" ? lh.unit : "mixed";
        add("fail", "DOC_LINE_HEIGHT", `${size}px line height is ${shown} \u2014 WCAG 1.4.8 wants at least 150%`, t.id);
      }
    }
    if (t.textAlignHorizontal === "JUSTIFIED") {
      add("fail", "DOC_JUSTIFIED", `justified text \u2014 WCAG 1.4.8 forbids it: "${t.characters.slice(0, 36)}\u2026"`, t.id);
    }
    const cap = MAX_WIDTH[size];
    if (cap && typeof t.maxWidth === "number" && t.maxWidth > cap) {
      add("warn", "DOC_MAXWIDTH", `${size}px maxWidth ${Math.round(t.maxWidth)} exceeds the ${cap} cap for that size`, t.id);
    }
    const ink = solid(t);
    const bg = surfaceOf(t, frame);
    if (ink && bg) {
      const r2 = contrast(ink, bg);
      const large = size >= 24;
      const aa = large ? 3 : 4.5;
      const aaa = large ? 4.5 : 7;
      if (r2 < aa) add("fail", "DOC_CONTRAST", `${size}px contrast ${r2.toFixed(2)}:1 \u2014 below WCAG AA (${aa}:1)`, t.id);
      else if (r2 < aaa) add("warn", "DOC_CONTRAST_AAA", `${size}px contrast ${r2.toFixed(2)}:1 \u2014 passes AA, below AAA (${aaa}:1)`, t.id);
    }
  }
  const unnamed = frame.findAll((n2) => /^(Frame|Group|Rectangle|Ellipse|Vector|Line) \d+$/.test(n2.name));
  for (const n2 of unnamed.slice(0, 8)) add("warn", "DOC_UNNAMED_LAYER", `unnamed layer "${n2.name}"`, n2.id);
  if (unnamed.length > 8) add("warn", "DOC_UNNAMED_LAYER", `\u2026and ${unnamed.length - 8} more unnamed layers`);
  const card = frame.children.find((c) => c.name === "Desktop");
  if (card) {
    const names = card.children.map((c) => c.name);
    for (let i2 = 0; i2 < names.length - 1; i2++) {
      if (names[i2] === "separator" && names[i2 + 1] === "separator") {
        add("warn", "DOC_DOUBLE_RULE", `two separators stacked at position ${i2}`, card.children[i2].id);
      }
    }
    if (names.length && names[0] !== "section") add("warn", "DOC_RHYTHM", `card starts with "${names[0]}", expected a section`);
    if (names.length && names[names.length - 1] !== "section") add("warn", "DOC_RHYTHM", `card ends with "${names[names.length - 1]}", expected a section`);
  }
  return { issues, textNodes: texts.length, theme: themeName };
}

// src/code.ts
var S2A_LIBRARY_NAME = "S2A / Foundations";
var S2A_COLLECTION_KEYS = /* @__PURE__ */ new Set([
  "0eea5cc0320ff548eeb8c5bf34f6ede103b0df06",
  // Primitives / Dimension / Static
  "23dfb9688d347020258cb5a8b587fd4c5c7287bc",
  // Primitives / Color / Theme
  "6c6b35ec4a5a89cf0598ba78e6c7482370d719ad",
  // Semantic / Dimension / Static
  "3659e0dcd09c2dca905bb94def94c5029e4d83ac",
  // Semantic / Color / Theme
  "ce424e312b8d55fff344955c7626321200e2bd3f",
  // Responsive / Container / Grid
  "d5b5966991929840c34a545607368bdf53922716",
  // Min-Max
  "385ccb572e36d571d2cf40d8310b862762468728"
  // Design Guides
]);
function isS2AToken(variableName, collectionName) {
  return /^s2a[\/.]/i.test(variableName.trim()) || /^s2a\b/i.test(collectionName.trim());
}
async function importS2ALibraryVariables() {
  try {
    const all = await figma.teamLibrary.getAvailableLibraryVariableCollectionsAsync();
    let mine = all.filter((c) => c.libraryName === S2A_LIBRARY_NAME);
    if (!mine.length) mine = all.filter((c) => S2A_COLLECTION_KEYS.has(c.key));
    if (!mine.length) mine = all.filter((c) => /^s2a\s*\//i.test(c.name));
    const out = [];
    for (const collection2 of mine) {
      try {
        const libVars = await figma.teamLibrary.getVariablesInLibraryCollectionAsync(collection2.key);
        const imported = await Promise.allSettled(libVars.map((v2) => figma.variables.importVariableByKeyAsync(v2.key)));
        for (const r2 of imported) if (r2.status === "fulfilled") out.push(r2.value);
      } catch (e2) {
      }
    }
    return out;
  } catch (e2) {
    return [];
  }
}
var PRIMITIVE_COLLECTION = /primitive|core|raw/i;
var PRIMITIVE_LEAF = /\/\d+(\.\d+)?$/;
async function tokenCandidates() {
  var _a, _b, _c, _d, _e;
  const local = await figma.variables.getLocalVariablesAsync();
  const library = await importS2ALibraryVariables();
  const byId = /* @__PURE__ */ new Map();
  for (const v2 of [...local, ...library]) byId.set(v2.id, v2);
  const collections2 = /* @__PURE__ */ new Map();
  const need = [...new Set([...byId.values()].map((v2) => v2.variableCollectionId))];
  const fetched = await Promise.all(need.map((id) => figma.variables.getVariableCollectionByIdAsync(id).catch(() => null)));
  need.forEach((id, i2) => {
    const c = fetched[i2];
    if (c) collections2.set(id, c);
  });
  const resolve = async (v2, modeId2, depth) => {
    var _a2, _b2, _c2, _d2, _e2, _f, _g, _h;
    const collection2 = collections2.get(v2.variableCollectionId);
    const raw = (_b2 = v2.valuesByMode[modeId2]) != null ? _b2 : v2.valuesByMode[(_a2 = collection2 == null ? void 0 : collection2.defaultModeId) != null ? _a2 : ""];
    const alias = raw;
    if (alias && typeof alias === "object" && alias.type === "VARIABLE_ALIAS") {
      if (depth > 8) return null;
      let target = byId.get(alias.id);
      if (!target) {
        target = (_c2 = await figma.variables.getVariableByIdAsync(alias.id).catch(() => null)) != null ? _c2 : void 0;
        if (target) byId.set(target.id, target);
      }
      if (!target) return null;
      let targetCollection = collections2.get(target.variableCollectionId);
      if (!targetCollection) {
        targetCollection = (_d2 = await figma.variables.getVariableCollectionByIdAsync(target.variableCollectionId).catch(() => null)) != null ? _d2 : void 0;
        if (targetCollection) collections2.set(targetCollection.id, targetCollection);
      }
      const wanted = (_e2 = collection2 == null ? void 0 : collection2.modes.find((m) => m.modeId === modeId2)) == null ? void 0 : _e2.name;
      const targetMode = (_h = (_g = (_f = targetCollection == null ? void 0 : targetCollection.modes.find((m) => m.name === wanted)) == null ? void 0 : _f.modeId) != null ? _g : targetCollection == null ? void 0 : targetCollection.defaultModeId) != null ? _h : modeId2;
      return resolve(target, targetMode, depth + 1);
    }
    return raw;
  };
  const candidates = [];
  let fromLibrary = 0;
  const libraryIds = new Set(library.map((v2) => v2.id));
  for (const v2 of byId.values()) {
    if (v2.resolvedType !== "COLOR" && v2.resolvedType !== "FLOAT") continue;
    const collection2 = collections2.get(v2.variableCollectionId);
    const collectionName = (_a = collection2 == null ? void 0 : collection2.name) != null ? _a : "";
    if (!isS2AToken(v2.name, collectionName)) continue;
    if (PRIMITIVE_COLLECTION.test(collectionName)) continue;
    if (PRIMITIVE_LEAF.test(v2.name)) continue;
    const defaultMode = (_c = (_b = collection2 == null ? void 0 : collection2.defaultModeId) != null ? _b : Object.keys(v2.valuesByMode)[0]) != null ? _c : "";
    const value2 = await resolve(v2, defaultMode, 0);
    if (v2.resolvedType === "COLOR" && (value2 == null || typeof value2 !== "object")) continue;
    if (v2.resolvedType === "FLOAT" && typeof value2 !== "number") continue;
    const other = (_d = collection2 == null ? void 0 : collection2.modes.find((m) => m.modeId !== defaultMode)) == null ? void 0 : _d.modeId;
    const darkValue = other ? await resolve(v2, other, 0) : null;
    candidates.push(__spreadValues({
      id: v2.id,
      name: v2.name,
      collection: collectionName,
      resolvedType: v2.resolvedType,
      value: value2,
      scopes: (_e = v2.scopes) != null ? _e : []
    }, darkValue != null ? { darkValue } : {}));
    if (libraryIds.has(v2.id)) fromLibrary++;
  }
  return { candidates, fromLibrary };
}
var DARK_VAR = {
  bgKnockout: "VariableID:6:18",
  bgSubtle: "VariableID:6:47",
  borderSubtle: "VariableID:6:22",
  cBodySubtle: "VariableID:2483:41396",
  cSubheading: "VariableID:2483:41397",
  cKnockout: "VariableID:6:81",
  collectionId: "VariableCollectionId:6:17"
};
function bfv(node2, v2) {
  const f = node2.fills;
  if (!f || f === figma.mixed || !f.length) return;
  const ps = [...f];
  ps[0] = figma.variables.setBoundVariableForPaint(ps[0], "color", v2);
  node2.fills = ps;
}
async function applyDarkStyle(sec, opts = {}) {
  const rebind = opts.rebindText !== false;
  const [vBg, , vBorder, vBody, vSub, vKo] = await Promise.all([
    figma.variables.getVariableByIdAsync(DARK_VAR.bgKnockout),
    figma.variables.getVariableByIdAsync(DARK_VAR.bgSubtle),
    figma.variables.getVariableByIdAsync(DARK_VAR.borderSubtle),
    figma.variables.getVariableByIdAsync(DARK_VAR.cBodySubtle),
    figma.variables.getVariableByIdAsync(DARK_VAR.cSubheading),
    figma.variables.getVariableByIdAsync(DARK_VAR.cKnockout)
  ]);
  const colls = await figma.variables.getLocalVariableCollectionsAsync();
  const coll = colls.find((c) => c.id === DARK_VAR.collectionId);
  const darkId = coll.modes.find((m) => m.name === "Dark").modeId;
  let bg = sec.children.find(
    (c) => c.type === "RECTANGLE" && c.x === 0 && c.y === 0 && c.height > 10
  );
  if (!bg) {
    bg = figma.createRectangle();
    bg.x = 0;
    bg.y = 0;
    sec.insertChild(0, bg);
  }
  bg.resize(sec.width, sec.height);
  bg.fills = [{ type: "SOLID", color: { r: 0.04, g: 0.04, b: 0.047 } }];
  if (vBg) bfv(bg, vBg);
  let frame = sec.children.find((c) => c.name === ".content" && c.type === "FRAME");
  if (!frame) {
    frame = figma.createFrame();
    frame.name = ".content";
    frame.fills = [];
    frame.clipsContent = false;
    frame.layoutMode = "NONE";
    sec.appendChild(frame);
    const others = [...sec.children].filter((c) => c !== bg && c !== frame);
    for (const n2 of others) frame.appendChild(n2);
  }
  frame.resize(sec.width, sec.height);
  frame.setExplicitVariableModeForCollection(coll, darkId);
  if (!rebind) return;
  for (const child2 of [...frame.children]) {
    if (child2.type === "RECTANGLE") {
      const r2 = child2;
      if (r2.height <= 2 && vBorder) bfv(r2, vBorder);
    } else if (child2.type === "TEXT") {
      const t = child2;
      const sz = typeof t.fontSize === "number" ? t.fontSize : 18;
      const st = typeof t.fontName === "object" && t.fontName !== figma.mixed ? (t.fontName.style || "").toLowerCase() : "";
      const bold = st.includes("bold") || st.includes("black");
      const v2 = sz >= 40 ? vKo : bold && sz >= 16 ? vSub : vBody;
      if (v2) bfv(t, v2);
    }
  }
}
function notifySelection() {
  const sel2 = figma.currentPage.selection;
  if (sel2.length === 0) {
    figma.ui.postMessage({ type: "selection-changed", setId: null, nodeId: null });
    return;
  }
  const first = sel2[0];
  const sectionNodes = sel2.filter((n2) => n2.type === "SECTION");
  figma.ui.postMessage({
    type: "selection-changed",
    setId: first.type === "COMPONENT_SET" || first.type === "COMPONENT" ? first.id : null,
    nodeId: first.id,
    nodeName: first.name,
    nodeType: first.type,
    fileKey: figma.fileKey || null,
    fileName: figma.root.name,
    width: "width" in first ? Math.round(first.width) : void 0,
    height: "height" in first ? Math.round(first.height) : void 0,
    variantCount: first.type === "COMPONENT_SET" ? first.children.length : first.type === "COMPONENT" ? 1 : void 0,
    allNodes: sel2.map((n2) => ({ id: n2.id, name: n2.name })),
    isSection: sectionNodes.length > 0,
    sectionCount: sectionNodes.length,
    sectionName: sectionNodes.length > 0 ? sectionNodes[0].name : null
  });
  if (first.type === "COMPONENT_SET") {
    const defs2 = first.componentPropertyDefinitions;
    const axes = Object.entries(defs2).map(([name, def]) => ({
      name,
      type: def.type,
      variantOptions: def.variantOptions
    }));
    figma.ui.postMessage({ type: "select:axes", setId: first.id, setName: first.name, axes });
  }
}
function parseVariantProps(name) {
  const props2 = {};
  for (const part of name.split(",")) {
    const eq = part.indexOf("=");
    if (eq !== -1) props2[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
  }
  return props2;
}
function parseMetaFence(desc2) {
  const out = {
    version: "",
    status: "",
    updated: "",
    changelog: "",
    goodToKnow: "",
    accessibility: "",
    description: "",
    hadFence: false
  };
  if (!desc2) return out;
  const lines2 = desc2.split("\n");
  let idx = 0;
  if (/s2a:meta/i.test(lines2[0] || "")) {
    out.hadFence = true;
    let end = 1;
    while (end < lines2.length && lines2[end].trim() !== "") end++;
    const changelog = [];
    let inChangelog = false;
    for (const line of lines2.slice(1, end)) {
      const kv2 = line.match(/^([A-Za-z][\w-]*)\s*:\s*(.*)$/);
      if (kv2 && !/^\s/.test(line)) {
        inChangelog = false;
        const k2 = kv2[1].toLowerCase();
        const v2 = kv2[2].trim();
        if (k2 === "version") out.version = v2;
        else if (k2 === "status") out.status = v2;
        else if (k2 === "updated") out.updated = v2;
        else if (k2 === "changelog") {
          inChangelog = true;
          if (v2) changelog.push(v2);
        }
      } else if (inChangelog) {
        changelog.push(line.trim());
      }
    }
    if (changelog.length) out.changelog = "changelog\n  " + changelog.join("\n  ");
    idx = end + 1;
  }
  const rest = lines2.slice(idx).join("\n").trim();
  const gtk = rest.match(/##\s*Good to know\s*\n([\s\S]*?)(?=\n##\s|$)/i);
  const a11y = rest.match(/##\s*Accessibility\s*\n([\s\S]*?)(?=\n##\s|$)/i);
  if (gtk) out.goodToKnow = gtk[1].trim();
  if (a11y) out.accessibility = a11y[1].trim();
  out.description = rest.split(/\n##\s/)[0].split(/\n\s*\n/)[0].trim();
  return out;
}
function pageOfNode(node2) {
  let p2 = node2;
  while (p2 && p2.type !== "PAGE") p2 = p2.parent;
  return p2 != null ? p2 : null;
}
function pickDefaultVariant2(variants2) {
  if (!variants2.length) return void 0;
  const DEFAULTISH = /* @__PURE__ */ new Set([
    "default",
    "resting",
    "standard",
    "md",
    "solid",
    "hug",
    "block",
    "horizontal",
    "on-light"
  ]);
  let best = variants2[0];
  let bestScore = -1;
  for (const v2 of variants2) {
    const score = Object.values(parseVariantProps(v2.name)).filter((x) => DEFAULTISH.has(x.toLowerCase())).length;
    if (score > bestScore) {
      best = v2;
      bestScore = score;
    }
  }
  return best;
}
function clearDocSlot(frame) {
  for (const c of [...frame.children]) c.remove();
}
function anatomyList(comp) {
  const lines2 = [];
  function walk(node2, depth) {
    if (node2 !== comp && (node2.name.startsWith(".") || node2.name.startsWith("["))) {
      lines2.push("  ".repeat(Math.max(0, depth - 1)) + node2.name);
    }
    if ("children" in node2 && depth < 4) {
      for (const c of node2.children) walk(c, depth + 1);
    }
  }
  walk(comp, 0);
  return lines2.length ? lines2.join("\n") : ".root";
}
function clusterPositions(vals2, tol) {
  const sorted = Array.from(new Set(vals2)).sort((a, b2) => a - b2);
  const reps = [];
  for (const v2 of sorted) if (!reps.some((r2) => Math.abs(r2 - v2) <= tol)) reps.push(v2);
  return reps;
}
function mkAxisLabel(chars, style2, size, colorVar) {
  const t = figma.createText();
  t.name = "axis-label";
  t.fontName = { family: "Adobe Clean", style: style2 };
  t.fontSize = size;
  t.characters = chars;
  t.textAutoResize = "WIDTH_AND_HEIGHT";
  t.fills = [{ type: "SOLID", color: { r: 0, g: 0, b: 0 } }];
  if (colorVar) bfv(t, colorVar);
  return t;
}
figma.on("selectionchange", notifySelection);
figma.on("currentpagechange", () => {
  figma.ui.postMessage({
    type: "page-changed",
    page: { id: figma.currentPage.id, name: figma.currentPage.name }
  });
});
var PLUGIN_VERSION2 = "0.2.1";
globalThis.S2A = {
  version: PLUGIN_VERSION2,
  /** Evidence for one node, exactly as the Extract button produces it. */
  extract: (node2) => {
    var _a;
    return extractEvidence({
      fileKey: (_a = figma.fileKey) != null ? _a : null,
      fileName: figma.root.name,
      pluginVersion: PLUGIN_VERSION2,
      getVariableByIdAsync: (id) => figma.variables.getVariableByIdAsync(id),
      getVariableCollectionByIdAsync: (id) => figma.variables.getVariableCollectionByIdAsync(id),
      getStyleByIdAsync: (id) => figma.getStyleByIdAsync(id)
    }, node2);
  },
  /** The two helpers a caller needs to hash and compare what it got. */
  hashableBody,
  canonicalJson
};
figma.showUI(__html__, { width: 320, height: 480, themeColors: true });
startUpstreamBridge();
function genAnonId() {
  const rnd = () => Math.floor(Math.random() * 4294967295).toString(16).padStart(8, "0");
  return (rnd() + rnd()).slice(0, 16);
}
figma.ui.onmessage = async (msg2) => {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _A, _B, _C, _D, _E, _F, _G, _H, _I, _J, _K, _L, _M, _N, _O, _P, _Q, _R, _S, _T;
  switch (msg2.type) {
    case "ui-ready":
      notifySelection();
      break;
    // Walk every component page and record what each published set is built
    // from. The plugin is the only thing that can read the file, so the
    // composition snapshot is refreshed from here rather than pasted in by hand.
    case "contract-scan-composition": {
      try {
        const GROUPS = {
          "\u{1F9E9} Atoms": "atom",
          "\u{1F9EC} Molecules": "molecule",
          "\u{1F9EB} Organisms": "organism",
          "\u{1F0CF} Cards": "card",
          "\u{1F9F1} Foundations ": "foundation",
          "\u{1F6E0}\uFE0F Tooling": "tooling",
          "\u{1F3E0} Internal": "internal",
          "\u{1F9ED} Exploration": "exploration",
          "\u{1F4D0} Templates": "template"
        };
        const groups = {};
        const pages = [];
        let current = null;
        for (const p2 of figma.root.children) {
          if (Object.prototype.hasOwnProperty.call(GROUPS, p2.name)) {
            current = GROUPS[p2.name];
            continue;
          }
          if (/^-+$/.test(p2.name.trim())) {
            current = null;
            continue;
          }
          if (!p2.name.startsWith("   \u21B3")) {
            current = null;
            continue;
          }
          if (!current) continue;
          groups[p2.name.replace("   \u21B3 ", "").trim()] = current;
          if (["atom", "molecule", "organism", "card"].includes(current)) pages.push(p2);
        }
        const composes = {};
        for (const page of pages) {
          await page.loadAsync();
          const units = page.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] }).filter((n2) => !(n2.type === "COMPONENT" && n2.parent && n2.parent.type === "COMPONENT_SET"));
          for (const u of units) {
            const kids = /* @__PURE__ */ new Set();
            for (const ins of u.findAllWithCriteria({ types: ["INSTANCE"] })) {
              const m = await ins.getMainComponentAsync();
              if (!m) continue;
              const set = m.parent && m.parent.type === "COMPONENT_SET" ? m.parent : m;
              if (set.id === u.id) continue;
              kids.add(set.name.replace(/^\u{1F6AB}\s*/u, ""));
            }
            composes[u.name.replace(/^\u{1F6AB}\s*/u, "")] = [...kids];
          }
        }
        figma.ui.postMessage({ type: "contract:composition", composes, groups, fileKey: (_a = figma.fileKey) != null ? _a : null });
      } catch (err) {
        figma.ui.postMessage({ type: "contract:composition", error: (err == null ? void 0 : err.message) || String(err) });
      }
      break;
    }
    // Provision the anonymous telemetry id (and opt-out flag) for the UI.
    case "telemetry:init": {
      let anonId = await figma.clientStorage.getAsync("telemetry-anon-id");
      if (!anonId) {
        anonId = genAnonId();
        await figma.clientStorage.setAsync("telemetry-anon-id", anonId);
      }
      const optOut = await figma.clientStorage.getAsync("telemetry-opt-out") === true;
      figma.ui.postMessage({ type: "telemetry:config", anonId, optOut });
      break;
    }
    // GitHub PAT for the Token Release feature — persisted in clientStorage
    // (local to this user's Figma install; never written into the document).
    case "gh-token:get": {
      const token = (_b = await figma.clientStorage.getAsync("gh-token")) != null ? _b : "";
      figma.ui.postMessage({ type: "gh-token:value", token });
      break;
    }
    // Contract sync endpoint: localhost:9410 in development, the relay when
    // published. Per user, never in the document. The relay key is optional.
    case "contract-endpoint:get": {
      const endpoint = await figma.clientStorage.getAsync("contract-endpoint") || "http://localhost:9410";
      const relayKey = await figma.clientStorage.getAsync("contract-relay-key") || "";
      figma.ui.postMessage({ type: "contract-endpoint:value", endpoint, relayKey });
      break;
    }
    case "contract-endpoint:set": {
      const endpoint = (msg2.endpoint || "").trim();
      const relayKey = (msg2.relayKey || "").trim();
      if (endpoint) await figma.clientStorage.setAsync("contract-endpoint", endpoint);
      else await figma.clientStorage.deleteAsync("contract-endpoint");
      if (relayKey) await figma.clientStorage.setAsync("contract-relay-key", relayKey);
      else await figma.clientStorage.deleteAsync("contract-relay-key");
      break;
    }
    case "gh-token:set": {
      const token = msg2.token || "";
      if (token) await figma.clientStorage.setAsync("gh-token", token);
      else await figma.clientStorage.deleteAsync("gh-token");
      break;
    }
    // Gather the Figma context the Request tab attaches to an intake issue:
    // the requester, the selected node, the file/page, and the first S2A token
    // bound to that node (if any). Sent on demand — the UI asks when the Request
    // tab opens and again on each selection change while it's active.
    case "request:capture": {
      let user = null;
      try {
        user = (_d = (_c = figma.currentUser) == null ? void 0 : _c.name) != null ? _d : null;
      } catch (e2) {
      }
      const sel2 = (_e = figma.currentPage.selection[0]) != null ? _e : null;
      let tokenName = "";
      if (sel2) {
        try {
          const bv = (_f = sel2.boundVariables) != null ? _f : {};
          let firstId = "";
          for (const k2 of Object.keys(bv)) {
            const val = bv[k2];
            if (!val) continue;
            const id = Array.isArray(val) ? ((_g = val.find((v2) => v2 == null ? void 0 : v2.id)) != null ? _g : {}).id : val == null ? void 0 : val.id;
            if (id) {
              firstId = id;
              break;
            }
          }
          if (firstId) {
            const v2 = await figma.variables.getVariableByIdAsync(firstId);
            if (v2) tokenName = v2.name;
          }
        } catch (e2) {
        }
      }
      let fileName = "";
      let fileKey = null;
      let page = "";
      try {
        fileName = figma.root.name;
      } catch (e2) {
      }
      try {
        fileKey = (_h = figma.fileKey) != null ? _h : null;
      } catch (e2) {
      }
      try {
        page = figma.currentPage.name;
      } catch (e2) {
      }
      figma.ui.postMessage({
        type: "request:context",
        user,
        node: sel2 ? { id: sel2.id, name: sel2.name, type: sel2.type } : null,
        fileKey,
        fileName,
        page,
        tokenName
      });
      break;
    }
    case "select:apply-filter": {
      let parseProps2 = function(name) {
        const props2 = {};
        for (const part of name.split(",")) {
          const eq = part.indexOf("=");
          if (eq !== -1) props2[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
        }
        return props2;
      };
      var parseProps = parseProps2;
      const setNode = await figma.getNodeByIdAsync(msg2.setId);
      if (!setNode || setNode.type !== "COMPONENT_SET") {
        figma.notify("Component set not found \u2014 click into it and try again");
        break;
      }
      const filter = msg2.filter || {};
      const variants2 = setNode.children;
      const axes = Object.keys(filter);
      const matched = variants2.filter((v2) => {
        if (axes.length === 0) return true;
        const props2 = parseProps2(v2.name);
        return axes.every((axis2) => {
          const allowed = filter[axis2];
          return !allowed || allowed.length === 0 || allowed.includes(props2[axis2]);
        });
      });
      figma.currentPage.selection = matched;
      if (matched.length > 0) figma.viewport.scrollAndZoomIntoView(matched);
      figma.ui.postMessage({
        type: "select:result",
        message: `Selected ${matched.length} of ${variants2.length} variants`
      });
      break;
    }
    case "notify": {
      figma.notify(msg2.message);
      break;
    }
    // Build a component set from a contract's figma.plan.json (see contract-build.ts).
    // Export a node as PNG and hand it to the sync server through the UI
    // (see ui.ts contract:artifact). { nodeId, name, scale? } → file on disk.
    case "contract:export": {
      try {
        const node2 = await figma.getNodeByIdAsync(String(msg2.nodeId));
        if (!node2 || !("exportAsync" in node2)) throw new Error(`node ${msg2.nodeId} not exportable`);
        const bytes2 = await node2.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: Number(msg2.scale) || 1 } });
        figma.ui.postMessage({ type: "contract:artifact", name: String(msg2.name || `${node2.name}.png`), b64: figma.base64Encode(bytes2) });
      } catch (err) {
        figma.ui.postMessage({ type: "contract:artifact:saved", name: msg2.name, error: (err == null ? void 0 : err.message) || String(err) });
      }
      break;
    }
    case "contract:build-set": {
      try {
        const plan = msg2.plan;
        const anchored = ((_i = plan == null ? void 0 : plan.anchors) == null ? void 0 : _i.nodeId) ? await figma.getNodeByIdAsync(plan.anchors.nodeId) : null;
        const report = anchored && "clone" in anchored ? await normalizeFromSource(plan, { adopt: Boolean(msg2.adopt) }) : await buildSetFromPlan(plan);
        const drift = (_k = (_j = report.drift) == null ? void 0 : _j.length) != null ? _k : 0;
        figma.notify(`Built ${report.set}: ${report.variants} variant${report.variants === 1 ? "" : "s"}, ${report.layers} layers${drift ? `, ${drift} token drift` : ""}`);
        figma.ui.postMessage({ type: "contract:build-set:done", report });
      } catch (err) {
        figma.ui.postMessage({ type: "contract:build-set:done", error: ((err == null ? void 0 : err.message) || String(err)) + ((err == null ? void 0 : err.stack) ? " @ " + ((_l = String(err.stack).split("\n")[1]) == null ? void 0 : _l.trim()) : "") });
      }
      break;
    }
    // Contract evidence: a deterministic walk of the selected component set
    // (or the set behind a selected variant / instance). No judgment here; the
    // UI hashes and publishes the result to the sync server.
    case "contract:extract": {
      const startedAt = Date.now();
      try {
        let node2 = msg2.setId ? await figma.getNodeByIdAsync(msg2.setId) : (_m = figma.currentPage.selection[0]) != null ? _m : null;
        if (node2 && node2.type === "INSTANCE") node2 = await node2.getMainComponentAsync();
        const EXTRACTABLE = ["COMPONENT_SET", "COMPONENT", "FRAME", "SECTION", "GROUP"];
        if (!node2 || !EXTRACTABLE.includes(node2.type)) {
          figma.ui.postMessage({ type: "contract:evidence", error: "Select a component set, a variant, an instance, or a frame to extract as a candidate" });
          break;
        }
        const candidateName = (msg2.name || "").trim();
        const isFrameLike = node2.type === "FRAME" || node2.type === "SECTION" || node2.type === "GROUP";
        if (candidateName && isFrameLike && msg2.rename) node2.name = candidateName;
        const evidence = await extractEvidence({
          fileKey: (_n = figma.fileKey) != null ? _n : null,
          fileName: figma.root.name,
          pluginVersion: PLUGIN_VERSION2,
          getVariableByIdAsync: (id) => figma.variables.getVariableByIdAsync(id),
          getVariableCollectionByIdAsync: (id) => figma.variables.getVariableCollectionByIdAsync(id),
          getStyleByIdAsync: (id) => figma.getStyleByIdAsync(id)
        }, node2);
        if (candidateName && isFrameLike) {
          evidence.set.layerName = msg2.rename ? candidateName : node2.name;
          evidence.set.name = candidateName;
        }
        figma.ui.postMessage({
          type: "contract:evidence",
          evidence,
          hashInput: hashableBody(evidence),
          canonical: canonicalJson(evidence),
          durationMs: Date.now() - startedAt
        });
      } catch (err) {
        figma.ui.postMessage({ type: "contract:evidence", error: ((err == null ? void 0 : err.message) || String(err)) + ((err == null ? void 0 : err.stack) ? " @ " + ((_o = String(err.stack).split("\n")[1]) == null ? void 0 : _o.trim()) : "") });
      }
      break;
    }
    case "contract-align": {
      const startedAt = Date.now();
      try {
        let node2 = msg2.setId ? await figma.getNodeByIdAsync(msg2.setId) : (_p = figma.currentPage.selection[0]) != null ? _p : null;
        if (node2 && node2.type === "INSTANCE") node2 = await node2.getMainComponentAsync();
        const ALIGNABLE = ["COMPONENT_SET", "COMPONENT", "FRAME", "SECTION", "GROUP"];
        if (!node2 || !ALIGNABLE.includes(node2.type)) {
          figma.ui.postMessage({ type: "contract:align", error: "Select a frame, a component or a component set to align" });
          break;
        }
        const evidence = await extractEvidence({
          fileKey: (_q = figma.fileKey) != null ? _q : null,
          fileName: figma.root.name,
          pluginVersion: PLUGIN_VERSION2,
          getVariableByIdAsync: (id) => figma.variables.getVariableByIdAsync(id),
          getVariableCollectionByIdAsync: (id) => figma.variables.getVariableCollectionByIdAsync(id),
          getStyleByIdAsync: (id) => figma.getStyleByIdAsync(id)
        }, node2);
        const { candidates, fromLibrary } = await tokenCandidates();
        if (!candidates.length) {
          figma.ui.postMessage({ type: "contract:align", error: "No S2A variables are reachable from this file. Enable the S2A / Foundations library here, then try again." });
          break;
        }
        const seen = /* @__PURE__ */ new Set();
        const observations = [];
        for (const u of (_r = evidence.unboundValues) != null ? _r : []) {
          const key = `${u.nodeId}:${u.property}`;
          if (seen.has(key)) continue;
          seen.add(key);
          observations.push({
            node: u.node,
            nodeId: u.nodeId,
            nodeType: u.nodeType,
            property: u.property,
            value: u.value,
            backdrop: u.backdrop,
            source: "hardcoded"
          });
        }
        const vars = evidence.variables;
        for (const b2 of evidence.bindings) {
          if (!b2.variable) continue;
          const v2 = vars[b2.variable];
          if (!v2 || isS2AToken(v2.name, v2.collection)) continue;
          const key = `${b2.nodeId}:${b2.property}`;
          if (seen.has(key)) continue;
          const resolved = Object.values((_s = v2.resolved) != null ? _s : {})[0];
          if (resolved == null || typeof resolved !== "number" && typeof resolved !== "object") continue;
          seen.add(key);
          observations.push({
            node: b2.node,
            nodeId: b2.nodeId,
            nodeType: b2.nodeType,
            property: b2.property,
            value: resolved,
            source: "wrong-library",
            currentBinding: v2.name
          });
        }
        const result2 = align(observations, candidates);
        const foreign = result2.findings.filter((f) => f.source === "wrong-library").length;
        figma.ui.postMessage({
          type: "contract:align",
          target: { id: node2.id, name: evidence.set.name, type: node2.type },
          bound: evidence.counts.bindings,
          candidates: candidates.length,
          fromLibrary,
          scopeless: result2.findings.some((f) => f.scopeless),
          foreign,
          scale: result2.scale,
          summary: result2.summary,
          findings: result2.findings,
          durationMs: Date.now() - startedAt
        });
      } catch (err) {
        figma.ui.postMessage({ type: "contract:align", error: (err == null ? void 0 : err.message) || String(err) });
      }
      break;
    }
    case "format-section": {
      const sections = figma.currentPage.selection.filter(
        (n2) => n2.type === "SECTION"
      );
      if (sections.length === 0) {
        figma.notify("Select a section first");
        figma.ui.postMessage({ type: "format-section:done", count: 0 });
        break;
      }
      let styled = 0;
      for (const section2 of sections) {
        try {
          await applyDarkStyle(section2);
          styled++;
        } catch (e2) {
        }
      }
      const note = styled === 1 ? "Section styled" : `${styled} sections styled`;
      figma.notify(note);
      figma.ui.postMessage({ type: "format-section:done", count: styled });
      break;
    }
    case "resize-for-view": {
      const w = msg2.width || 320;
      const h2 = msg2.height || 480;
      figma.ui.resize(w, h2);
      break;
    }
    case "annotate:apply": {
      let bvLabel2 = function(bv, key) {
        var _a2, _b2;
        const val = bv[key];
        if (!val) return "";
        const id = Array.isArray(val) ? ((_a2 = val.find((v2) => v2 == null ? void 0 : v2.id)) != null ? _a2 : {}).id : val == null ? void 0 : val.id;
        return id ? (_b2 = varNames.get(id)) != null ? _b2 : "" : "";
      };
      var bvLabel = bvLabel2;
      const categories2 = new Set((_t = msg2.categories) != null ? _t : []);
      const selection = figma.currentPage.selection;
      if (!selection.length) {
        figma.ui.postMessage({ type: "annotate:result", error: "No selection" });
        break;
      }
      const rootSet = new Set(selection);
      const allNodes2 = [];
      for (const sel2 of selection) {
        allNodes2.push(sel2);
        if ("findAll" in sel2) allNodes2.push(...sel2.findAll(() => true));
      }
      const varIdSet = /* @__PURE__ */ new Set();
      for (const n2 of allNodes2) {
        const bv = (_u = n2.boundVariables) != null ? _u : {};
        for (const key of Object.keys(bv)) {
          const val = bv[key];
          if (!val) continue;
          if (Array.isArray(val)) val.forEach((v2) => {
            if (v2 == null ? void 0 : v2.id) varIdSet.add(v2.id);
          });
          else if (val == null ? void 0 : val.id) varIdSet.add(val.id);
        }
      }
      const varNames = /* @__PURE__ */ new Map();
      await Promise.all([...varIdSet].map(async (id) => {
        try {
          const v2 = await figma.variables.getVariableByIdAsync(id);
          if (v2) varNames.set(id, "--" + v2.name.replace(/\//g, "-"));
        } catch (e2) {
        }
      }));
      let annotated = 0;
      for (const n2 of allNodes2) {
        const bv = (_v = n2.boundVariables) != null ? _v : {};
        const anns = [];
        const pdVar = (_x = (_w = n2.getPluginData) == null ? void 0 : _w.call(n2, "s2aTokenVar")) != null ? _x : "";
        const pdProp = (_z = (_y = n2.getPluginData) == null ? void 0 : _y.call(n2, "s2aTokenProp")) != null ? _z : "";
        if (categories2.has("color-fg") && n2.type === "TEXT") {
          if (((_B = (_A = bv.fills) == null ? void 0 : _A.length) != null ? _B : 0) > 0) {
            anns.push({ label: bvLabel2(bv, "fills") || "color-fg", properties: [{ type: "fills" }] });
          } else if (pdVar && pdProp === "fills") {
            anns.push({ label: pdVar, properties: [{ type: "fills" }] });
          }
        }
        if (categories2.has("color-bg") && n2.type !== "TEXT") {
          if (((_D = (_C = bv.fills) == null ? void 0 : _C.length) != null ? _D : 0) > 0) {
            anns.push({ label: bvLabel2(bv, "fills") || "color-bg", properties: [{ type: "fills" }] });
          } else if (pdVar && pdProp === "fills") {
            anns.push({ label: pdVar, properties: [{ type: "fills" }] });
          }
        }
        if (categories2.has("spacing")) {
          const padKeys = ["paddingTop", "paddingBottom", "paddingLeft", "paddingRight"];
          const boundPad = padKeys.filter((k2) => bv[k2]);
          if (boundPad.length) {
            const lbl = bvLabel2(bv, boundPad[0]);
            anns.push({ label: lbl || "padding", properties: [{ type: "padding" }] });
          }
          if (bv.itemSpacing) {
            const lbl = bvLabel2(bv, "itemSpacing");
            anns.push({ label: lbl || "gap", properties: [{ type: "itemSpacing" }] });
          }
          if (pdVar && pdProp === "spacing") {
            anns.push({ label: pdVar, properties: [{ type: "width" }] });
          }
        }
        if (categories2.has("shape")) {
          const radiusKey = ["topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius", "cornerRadius"].find((k2) => bv[k2]);
          if (radiusKey) {
            anns.push({ label: bvLabel2(bv, radiusKey) || "border-radius", properties: [{ type: "cornerRadius" }] });
          } else if (pdVar && pdProp === "cornerRadius") {
            anns.push({ label: pdVar, properties: [{ type: "cornerRadius" }] });
          }
          if (bv.strokeWeight) {
            anns.push({ label: bvLabel2(bv, "strokeWeight") || "border-width", properties: [{ type: "strokeWeight" }] });
          } else if (pdVar && pdProp === "strokeWeight") {
            anns.push({ label: pdVar, properties: [{ type: "strokeWeight" }] });
          }
        }
        if (categories2.has("typography") && n2.type === "TEXT") {
          const tp = [];
          if (((_F = (_E = bv.fontFamily) == null ? void 0 : _E.length) != null ? _F : 0) > 0) tp.push({ type: "fontFamily" });
          if (((_H = (_G = bv.fontSize) == null ? void 0 : _G.length) != null ? _H : 0) > 0) tp.push({ type: "fontSize" });
          if (((_J = (_I = bv.lineHeight) == null ? void 0 : _I.length) != null ? _J : 0) > 0) tp.push({ type: "lineHeight" });
          if (((_L = (_K = bv.letterSpacing) == null ? void 0 : _K.length) != null ? _L : 0) > 0) tp.push({ type: "letterSpacing" });
          if (tp.length) {
            const lbl = bvLabel2(bv, "fontSize") || bvLabel2(bv, "fontFamily") || "typography";
            anns.push({ label: lbl, properties: tp });
          }
          if (((_N = (_M = bv.fontStyle) == null ? void 0 : _M.length) != null ? _N : 0) > 0) {
            const lbl = bvLabel2(bv, "fontStyle");
            anns.push({ label: lbl || "font-weight", properties: [{ type: "fontWeight" }] });
          }
        }
        if (categories2.has("blur")) {
          const isBlurNode = pdProp === "blur" || pdProp === "width" && n2.name === ".blur-swatch";
          if (pdVar && isBlurNode) {
            anns.push({ label: pdVar, properties: [] });
          }
        }
        if (categories2.has("opacity")) {
          const isOpacityNode = pdProp === "opacity" || n2.name === ".opacity-swatch";
          if (pdVar && isOpacityNode) {
            anns.push({ label: pdVar, properties: [] });
          }
        }
        if (categories2.has("sizing") && rootSet.has(n2) && ["INSTANCE", "COMPONENT", "COMPONENT_SET"].includes(n2.type))
          anns.push({ label: n2.name.replace(/^\./, ""), properties: [{ type: "width" }, { type: "height" }] });
        if (anns.length > 0) {
          try {
            n2.annotations = anns;
            annotated++;
          } catch (e2) {
          }
        }
      }
      figma.ui.postMessage({ type: "annotate:result", annotated });
      break;
    }
    case "annotate:clear": {
      const clearSel = figma.currentPage.selection;
      const all = [];
      for (const sel2 of clearSel) {
        all.push(sel2);
        if ("findAll" in sel2) all.push(...sel2.findAll(() => true));
      }
      let cleared = 0;
      for (const n2 of all) {
        try {
          if (((_O = n2.annotations) == null ? void 0 : _O.length) > 0) {
            n2.annotations = [];
            cleared++;
          }
        } catch (e2) {
        }
      }
      figma.ui.postMessage({ type: "annotate:cleared", cleared });
      break;
    }
    // Southleft's Desktop Bridge: a message from its window, for its handler.
    case "upstream:in":
      deliverToUpstream(msg2.m);
      break;
    case "studio:swap-targets": {
      try {
        let node2 = await figma.getNodeByIdAsync(msg2.setId);
        if (node2 && node2.type === "COMPONENT" && ((_P = node2.parent) == null ? void 0 : _P.type) === "COMPONENT_SET") node2 = node2.parent;
        if (!node2 || node2.type !== "COMPONENT_SET" && node2.type !== "COMPONENT") {
          figma.ui.postMessage({ type: "studio:swap-targets-result", targets: {} });
          break;
        }
        const defs2 = (_Q = node2.componentPropertyDefinitions) != null ? _Q : {};
        const setNameOf = (n2) => !n2 ? null : n2.parent && n2.parent.type === "COMPONENT_SET" ? n2.parent.name : n2.name;
        const targets = {};
        for (const [prop2, def] of Object.entries(defs2)) {
          if (def.type !== "INSTANCE_SWAP") continue;
          const found2 = [];
          const seen = /* @__PURE__ */ new Set();
          const add = (role, name) => {
            if (name && !seen.has(name)) {
              seen.add(name);
              found2.push({ role, name });
            }
          };
          const dv = def.defaultValue;
          if (dv) {
            try {
              add("default", setNameOf(await figma.getNodeByIdAsync(dv)));
            } catch (e2) {
            }
          }
          for (const pv of (_R = def.preferredValues) != null ? _R : []) {
            try {
              const imported = pv.type === "COMPONENT_SET" ? await figma.importComponentSetByKeyAsync(pv.key) : await figma.importComponentByKeyAsync(pv.key);
              add("preferred", setNameOf(imported));
            } catch (e2) {
            }
          }
          targets[prop2] = found2;
        }
        figma.ui.postMessage({ type: "studio:swap-targets-result", targets });
      } catch (e2) {
        figma.ui.postMessage({ type: "studio:swap-targets-result", targets: {}, error: e2.message || String(e2) });
      }
      break;
    }
    case "docs:reveal": {
      const node2 = await figma.getNodeByIdAsync(msg2.nodeId);
      if (!node2 || !("visible" in node2)) {
        figma.notify("That layer is gone \u2014 re-run the check");
        break;
      }
      const page = (() => {
        let n2 = node2;
        while (n2 && n2.type !== "PAGE") n2 = n2.parent;
        return n2;
      })();
      if (page && page !== figma.currentPage) await figma.setCurrentPageAsync(page);
      figma.currentPage.selection = [node2];
      figma.viewport.scrollAndZoomIntoView([node2]);
      break;
    }
    case "docs:check": {
      try {
        const node2 = await figma.getNodeByIdAsync(msg2.nodeId);
        if (!node2 || node2.type !== "FRAME") {
          figma.ui.postMessage({ type: "docs:check-result", error: "Select a documentation frame" });
          break;
        }
        const { issues, textNodes, theme } = await checkDocFrame(node2);
        figma.ui.postMessage({
          type: "docs:check-result",
          name: node2.name,
          textNodes,
          theme,
          fails: issues.filter((i2) => i2.level === "fail").length,
          warns: issues.filter((i2) => i2.level === "warn").length,
          issues
        });
      } catch (e2) {
        figma.ui.postMessage({ type: "docs:check-result", error: e2.message || String(e2) });
      }
      break;
    }
    case "doc:generate": {
      try {
        const setId = msg2.setId;
        let node2 = await figma.getNodeByIdAsync(setId);
        if (node2 && node2.type === "COMPONENT" && node2.parent && node2.parent.type === "COMPONENT_SET") {
          node2 = node2.parent;
        }
        if (!node2 || node2.type !== "COMPONENT_SET" && node2.type !== "COMPONENT") {
          figma.ui.postMessage({ type: "doc:result", error: "Select a component or component set first" });
          break;
        }
        const isSingle = node2.type === "COMPONENT";
        const set = node2;
        await Promise.all([
          figma.loadFontAsync({ family: "Adobe Clean Display", style: "Bold" }),
          figma.loadFontAsync({ family: "Adobe Clean", style: "Regular" }),
          figma.loadFontAsync({ family: "Adobe Clean", style: "Bold" })
        ]);
        await figma.loadAllPagesAsync();
        const tplPage = figma.root.children.find((p2) => p2.name === "\u{1F4D0} Templates");
        const template = tplPage == null ? void 0 : tplPage.children.find((c) => c.name === "Doc Template");
        if (!template) {
          figma.ui.postMessage({ type: "doc:result", error: 'Template not found \u2014 add "Doc Template" to the "\u{1F4D0} Templates" page' });
          break;
        }
        const bColls = await figma.variables.getLocalVariableCollectionsAsync();
        const themeColl = bColls.find((c) => c.id === "VariableCollectionId:6:17");
        const darkModeId = (_S = themeColl == null ? void 0 : themeColl.modes.find((m) => m.name === "Dark")) == null ? void 0 : _S.modeId;
        const [cLabel, cCaption, cBody] = await Promise.all([
          figma.variables.getVariableByIdAsync("VariableID:2483:41392"),
          // content/label
          figma.variables.getVariableByIdAsync("VariableID:2483:41395"),
          // content/caption
          figma.variables.getVariableByIdAsync("VariableID:2483:41396")
          // content/body-subtle
        ]);
        const meta = parseMetaFence(set.description || "");
        const doc = template.clone();
        doc.name = `${set.name} \xB7 Docs`;
        const container = set.parent;
        container.appendChild(doc);
        doc.x = set.x + set.width + 200;
        doc.y = set.y;
        const find = (name) => doc.findOne((n2) => n2.name === name);
        async function setText(name, value2) {
          const t = find(name);
          if (!t || t.type !== "TEXT" || value2 == null) return;
          const tn = t;
          const fonts = tn.getRangeAllFontNames(0, Math.max(1, tn.characters.length));
          for (const f of fonts) await figma.loadFontAsync(f);
          tn.characters = value2;
        }
        await setText("@hero-name", set.name);
        await setText("@hero-desc", meta.description || "One-line description of what this component is and when to use it.");
        await setText("@version", meta.version || "0.0.0");
        await setText("@status", meta.status || "active");
        await setText("@updated", meta.updated ? `updated ${meta.updated}` : "updated \u2014");
        await setText("@changelog", meta.changelog || "changelog\n  \u2014");
        if (meta.goodToKnow) await setText("@good-to-know", meta.goodToKnow);
        if (meta.accessibility) await setText("@accessibility", meta.accessibility);
        const variants2 = isSingle ? [node2] : set.children.filter((c) => c.type === "COMPONENT");
        const defaultVariant2 = pickDefaultVariant2(variants2);
        const heroSlot = find("@slot-hero");
        if (heroSlot && defaultVariant2) {
          clearDocSlot(heroSlot);
          heroSlot.clipsContent = false;
          heroSlot.paddingTop = 20;
          heroSlot.paddingBottom = 20;
          heroSlot.counterAxisSizingMode = "AUTO";
          heroSlot.appendChild(defaultVariant2.createInstance());
        }
        if (defaultVariant2) await setText("@anatomy", anatomyList(defaultVariant2));
        const propsSlot = find("@properties");
        if (propsSlot) {
          clearDocSlot(propsSlot);
          propsSlot.strokes = [];
          propsSlot.dashPattern = [];
          propsSlot.fills = [];
          propsSlot.layoutMode = "VERTICAL";
          propsSlot.primaryAxisAlignItems = "MIN";
          propsSlot.counterAxisAlignItems = "MIN";
          propsSlot.itemSpacing = 8;
          propsSlot.paddingTop = 0;
          propsSlot.paddingBottom = 0;
          propsSlot.paddingLeft = 0;
          propsSlot.paddingRight = 0;
          for (const [rawName, def] of Object.entries(set.componentPropertyDefinitions)) {
            const nm = rawName.split("#")[0];
            const opts = def.variantOptions;
            const line = `${nm}  \xB7  ${String(def.type).toLowerCase()}` + (opts ? "  \xB7  " + opts.join(" / ") : "");
            const t = figma.createText();
            t.fontName = { family: "Adobe Clean", style: "Regular" };
            t.fontSize = 14;
            t.characters = line;
            t.textAutoResize = "HEIGHT";
            propsSlot.appendChild(t);
            t.layoutSizingHorizontal = "FILL";
            if (cBody) bfv(t, cBody);
          }
          propsSlot.primaryAxisSizingMode = "AUTO";
        }
        const gridSlot = find("@slot-all-variants");
        if (gridSlot && variants2.length) {
          clearDocSlot(gridSlot);
          gridSlot.strokes = [];
          gridSlot.dashPattern = [];
          gridSlot.fills = [];
          gridSlot.layoutMode = "NONE";
          gridSlot.clipsContent = false;
          const items = variants2.map((v2) => ({
            v: v2,
            props: parseVariantProps(v2.name),
            nx: 0,
            ny: 0,
            w: Math.round(v2.width),
            h: Math.round(v2.height),
            rx: Math.round(v2.x),
            ry: Math.round(v2.y)
          }));
          const minX2 = Math.min(...items.map((i2) => i2.rx));
          const minY2 = Math.min(...items.map((i2) => i2.ry));
          for (const it of items) {
            it.nx = it.rx - minX2;
            it.ny = it.ry - minY2;
          }
          const propNames = Array.from(new Set(items.flatMap((i2) => Object.keys(i2.props))));
          const varying = propNames.filter((p2) => new Set(items.map((i2) => i2.props[p2])).size > 1);
          const yReps = clusterPositions(items.map((i2) => i2.ny), 6);
          const rowOf = (ny) => {
            var _a2;
            return (_a2 = yReps.find((y) => Math.abs(y - ny) <= 6)) != null ? _a2 : ny;
          };
          const rowProps = varying.filter(
            (p2) => yReps.every((y) => new Set(items.filter((i2) => rowOf(i2.ny) === y).map((i2) => i2.props[p2])).size === 1)
          );
          const colProps = varying.filter((p2) => !rowProps.includes(p2));
          const GUTTER_Y = 34;
          const rowLabels = [];
          for (const y of yReps) {
            const rep = items.find((i2) => rowOf(i2.ny) === y);
            const txt = rowProps.map((p2) => rep.props[p2]).filter(Boolean).join(" \xB7 ");
            if (!txt) continue;
            const t = mkAxisLabel(txt, "Bold", 12, cLabel);
            gridSlot.appendChild(t);
            rowLabels.push({ t, y, h: rep.h });
          }
          const maxLW = rowLabels.length ? Math.max(...rowLabels.map((r2) => r2.t.width)) : 0;
          const GUTTER_X = Math.max(56, Math.round(maxLW) + 24);
          let maxRight = 0, maxBottom = 0;
          for (const it of items) {
            const inst = it.v.createInstance();
            gridSlot.appendChild(inst);
            inst.x = GUTTER_X + it.nx;
            inst.y = GUTTER_Y + it.ny;
            maxRight = Math.max(maxRight, inst.x + it.w);
            maxBottom = Math.max(maxBottom, inst.y + it.h);
          }
          for (const r2 of rowLabels) {
            r2.t.x = GUTTER_X - 16 - r2.t.width;
            r2.t.y = GUTTER_Y + r2.y + Math.round(r2.h / 2) - Math.round(r2.t.height / 2);
          }
          const topY = Math.min(...yReps);
          const topRow = items.filter((i2) => rowOf(i2.ny) === topY).sort((a, b2) => a.nx - b2.nx);
          for (const it of topRow) {
            const txt = colProps.map((p2) => it.props[p2]).filter(Boolean).join(" \xB7 ");
            if (!txt) continue;
            const t = mkAxisLabel(txt, "Regular", 11, cCaption);
            gridSlot.appendChild(t);
            t.x = GUTTER_X + it.nx;
            t.y = GUTTER_Y - 22;
          }
          gridSlot.resize(Math.max(maxRight + 24, gridSlot.width), maxBottom + 24);
        }
        const slotsRow = doc.findOne((n2) => n2.name === "row: slots");
        if (slotsRow) {
          let usesSlots = false;
          try {
            usesSlots = !!((_T = variants2[0]) == null ? void 0 : _T.findOne((n2) => n2.type === "SLOT"));
          } catch (e2) {
          }
          slotsRow.visible = usesSlots;
        }
        const darkSlot = find("@slot-dark-preview");
        if (darkSlot && gridSlot) {
          clearDocSlot(darkSlot);
          darkSlot.strokes = [];
          darkSlot.dashPattern = [];
          darkSlot.fills = [];
          darkSlot.layoutMode = "NONE";
          darkSlot.clipsContent = false;
          const gclone = gridSlot.clone();
          darkSlot.appendChild(gclone);
          gclone.x = 0;
          gclone.y = 0;
          if (themeColl && darkModeId) gclone.setExplicitVariableModeForCollection(themeColl, darkModeId);
          darkSlot.resize(Math.max(darkSlot.width, gclone.width), gclone.height + 8);
        }
        for (const child2 of doc.children) {
          if (child2.type === "FRAME") {
            const f = child2;
            if (f.layoutMode === "VERTICAL") f.primaryAxisSizingMode = "AUTO";
            else if (f.layoutMode === "HORIZONTAL") f.counterAxisSizingMode = "AUTO";
          }
        }
        doc.primaryAxisSizingMode = "AUTO";
        const page = pageOfNode(set);
        if (page && page !== figma.currentPage) await figma.setCurrentPageAsync(page);
        figma.currentPage.selection = [doc];
        figma.viewport.scrollAndZoomIntoView([doc]);
        figma.ui.postMessage({
          type: "doc:result",
          nodeId: doc.id,
          variantCount: variants2.length,
          warning: meta.hadFence ? void 0 : "No s2a:meta fence in the set description \u2014 used placeholders for version / changelog / prose"
        });
      } catch (e2) {
        figma.ui.postMessage({ type: "doc:result", error: e2.message || String(e2) });
      }
      break;
    }
  }
};
