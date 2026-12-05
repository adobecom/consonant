// node-url.ts — `node:url` for the browser. The pipeline's renderers compute their own folder
// from import.meta.url at load time (upstream.mjs); in the browser that is an http URL, and the
// path it yields is only ever handed to the fs shim, which refuses it by name.
export const fileURLToPath = (u: string | URL): string => new URL(String(u)).pathname;
export const pathToFileURL = (p: string): URL => new URL(`file://${p}`);
export default { fileURLToPath, pathToFileURL };
