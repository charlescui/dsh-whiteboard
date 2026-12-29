import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const clientDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'client', 'src');

test('every client JSX module declares the classic runtime identifiers it uses', () => {
  const files = readdirSync(clientDir).filter(name => name.endsWith('.jsx'));
  assert.ok(files.length > 0);
  for (const file of files) {
    const source = readFileSync(join(clientDir, file), 'utf8');
    const usesFragment = /<>|<\/>/.test(source);
    const importsFragment = /import\s*\{[^}]*\bFragment\b[^}]*\}\s*from\s*['"]react['"]/.test(source);
    if (usesFragment) {
      // The client bundle is built with jsxFactory=h / jsxFragment=Fragment.
      // A JSX fragment compiles to h(Fragment, ...), so an unimported Fragment
      // fails only at render time in the browser (and DSH then abdicates the slot).
      assert.ok(
        importsFragment,
        `${file} uses a JSX fragment but does not import Fragment from react`,
      );
    }
    if (/<[A-Za-z]/.test(source) || usesFragment) {
      assert.match(
        source,
        /import\s*\{[^}]*\bcreateElement\s+as\s+h\b[^}]*\}\s*from\s*['"]react['"]/,
        `${file} renders JSX without importing createElement as h`,
      );
    }
  }
});
