import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const result = await build({
  absWorkingDir: root,
  entryPoints: ['client/src/index.jsx'],
  bundle: true,
  write: false,
  format: 'cjs',
  platform: 'browser',
  target: ['chrome110'],
  jsxFactory: 'h',
  jsxFragment: 'Fragment',
  external: ['react', 'react-dom', '@deepseek-ai/dsh-client-ui-primitives/client'],
  loader: { '.css': 'text' },
  minify: false,
  legalComments: 'none',
  logLevel: 'warning',
});

const bundled = result.outputFiles[0].text;
const wrapped = [
  "window.__ModuleLoader__.load({",
  "  id: '@local/dsh-whiteboard',",
  '  factory(require) {',
  '    var module = { exports: {} };',
  '    var exports = module.exports;',
  bundled,
  '    return module.exports;',
  '  },',
  '});',
  '',
].join('\n');

await writeFile(resolve(root, 'client.js'), wrapped, 'utf8');
process.stdout.write(`Built client.js (${Buffer.byteLength(wrapped)} bytes)\n`);
