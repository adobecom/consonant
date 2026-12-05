// A consumer site's scripts.js, as small as Milo allows: point at Milo's libs, load the C2
// foundation's styles, and let Milo load the page. Milo itself is served untouched from
// context/milo/libs (the submodule). Blocks Milo does not know resolve to /blocks/<name>/ here.
import { loadArea, setConfig } from '/libs/utils/utils.js';

const link = document.createElement('link');
link.rel = 'stylesheet';
link.href = '/libs/c2/styles/styles.css';
document.head.append(link);

setConfig({ codeRoot: '', miloLibs: '/libs', contentRoot: '', locales: { '': { ietf: 'en-US', tk: 'hah7vzn.css' } } });
await loadArea();
