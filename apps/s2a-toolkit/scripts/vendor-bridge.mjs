#!/usr/bin/env node
// Copies Southleft's Desktop Bridge plugin (shipped inside figma-console-mcp) into
// src/vendor/desktop-bridge/, so the toolkit runs the same bridge the MCP server is
// written against: every command, the change events, the handshake and its window.
// Re-run after bumping figma-console-mcp:  npm run vendor:bridge
//
//   upstream-code.js   their code.js, wrapped as a function the toolkit calls with a
//                      shimmed `figma` (see src/upstream-bridge.ts). Not edited.
//   ui-html.js         their ui.html, base64, so no byte of it can end our <script>.
//   VERSION.json       which package and plugin version this copy came from.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '../src/vendor/desktop-bridge');
const pkgDir = process.argv[2]
  ?? dirname(createRequire(join(HERE, '../../../package.json')).resolve('figma-console-mcp/package.json'));
const pkg = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
const code = readFileSync(join(pkgDir, 'figma-desktop-bridge/code.js'), 'utf8');
const html = readFileSync(join(pkgDir, 'figma-desktop-bridge/ui.html'), 'utf8');
const pluginVersion = /var PLUGIN_VERSION = '([^']+)'/.exec(code)?.[1] ?? 'unknown';

const banner = `// Vendored from figma-console-mcp ${pkg.version} (figma-desktop-bridge, plugin ${pluginVersion}).\n// Do not edit; re-run: npm run vendor:bridge\n`;
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'upstream-code.js'),
  `${banner}/* eslint-disable */\n// @ts-nocheck\nexport function runUpstreamBridge(figma) {\n${code}\n}\n`);
writeFileSync(join(OUT, 'ui-html.js'), `${banner}export default ${JSON.stringify(Buffer.from(html).toString('base64'))};\n`);
writeFileSync(join(OUT, 'VERSION.json'), JSON.stringify({ package: pkg.version, plugin: pluginVersion }, null, 2) + '\n');
console.log(`Vendored Desktop Bridge: figma-console-mcp ${pkg.version}, plugin ${pluginVersion}`);
