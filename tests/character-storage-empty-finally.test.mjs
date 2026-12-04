import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('character storage contains no empty finally blocks', async () => {
  const source = await readFile(new URL('../characters-html/js/storage.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /finally\s*\{\s*\}/);
  assert.equal((source.match(/\btry\s*\{/g) || []).length, 0);
});
