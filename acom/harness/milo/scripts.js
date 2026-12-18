// A consumer site's scripts.js, as small as Milo allows: point at Milo's libs, load the C2
// foundation's styles, and let Milo load the page. Milo itself is served untouched from
// context/milo/libs (the submodule). Blocks Milo does not know resolve to /blocks/<name>/ here.

const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = `${document.querySelector('meta[name="acom-libs"]')?.content ?? '/libs'}/c2/styles/styles.css`;
document.head.append(link);

// A drop-in page (meta acom-libs) gets Milo's libs with our blocks under Milo's names; see serve-milo.mjs.
// Milo is loaded from that one root, so every module shares one config.
const miloLibs = document.querySelector('meta[name="acom-libs"]')?.content ?? '/libs';
const { loadArea, setConfig } = await import(`${miloLibs}/utils/utils.js`);
setConfig({ codeRoot: '', miloLibs, contentRoot: '', locales: { '': { ietf: 'en-US', tk: 'hah7vzn.css' } } });
await loadArea();
