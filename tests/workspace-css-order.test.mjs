import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const stylesheets = [...html.matchAll(/<link[^>]+href=["']([^"']+\.css(?:\?[^"']*)?)["'][^>]*>/g)]
  .map(match => match[1])
  .filter(path => path.includes('/workspace/styles/'));

test('workspace stylesheets load once in the documented numeric cascade order', async () => {
  const expected = Array.from({ length: 12 }, (_, index) => './src/workspace/styles/' + String(index + 1).padStart(2, '0'));
  const actual = stylesheets.map(path => path.replace(/\.css(?:\?.*)?$/, ''));
  assert.deepEqual(actual, expected);
  assert.equal(new Set(stylesheets).size, stylesheets.length, 'No se deben cargar hojas duplicadas.');
  for (const path of stylesheets) {
    await stat(new URL('../' + path.replace(/^\.\//, ''), import.meta.url));
  }
});
