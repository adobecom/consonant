// node-path.ts — `node:path` for the browser. join/dirname/resolve are pure
// string functions and safe to provide for real; the engine only ever joins
// paths it is about to hand to fs, which the fs shim refuses anyway.
export const join = (...parts: string[]): string => parts.filter(Boolean).join("/").replace(/\/+/g, "/");
export const resolve = (...parts: string[]): string => join(...parts);
export const dirname = (p: string): string => p.replace(/\/[^/]*$/, "") || "/";
export const basename = (p: string): string => p.replace(/^.*\//, "");
export const sep = "/";
// The upstream renderer (packages/spec-dictionary/lib/renderers/upstream.mjs) writes import paths
// relative to the file it emits; the same string arithmetic works here.
export const relative = (from: string, to: string): string => {
  const a = from.split("/").filter(Boolean), b = to.split("/").filter(Boolean);
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return [...Array(a.length - i).fill(".."), ...b.slice(i)].join("/");
};
export default { join, resolve, dirname, basename, relative, sep };
