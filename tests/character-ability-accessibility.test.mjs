import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const start = source.indexOf('function renderAbilities() {');
const end = source.indexOf('\nfunction ', start + 10);
const render = source.slice(start, end);

test('all ability score methods expose names to assistive technology', () => {
  assert.ok(render.includes('aria-label="Puntuación de \'+ability'));
  assert.ok(render.includes('aria-label="Restar 1 a \'+ability'));
  assert.ok(render.includes('aria-label="Sumar 1 a \'+ability'));
  assert.ok(render.includes('aria-label="Tirar 4d6 para \'+ability'));
  assert.ok(render.includes('aria-labelledby="\'+labelId'));
});
