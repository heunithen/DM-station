import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../characters-html/js/app.js', import.meta.url), 'utf8');
const start = source.indexOf('function renderAbilities() {');
const end = source.indexOf('\nfunction ', start + 10);
const render = source.slice(start, end);

test('all ability score methods expose names to assistive technology', () => {
  assert.match(render, /id="\'+controlId\+'" aria-label="Puntuación de \'+ability/);
  assert.match(render, /aria-label="Restar 1 a \'+ability/);
  assert.match(render, /aria-label="Sumar 1 a \'+ability/);
  assert.match(render, /aria-label="Tirar 4d6 para \'+ability/);
  assert.match(render, /aria-labelledby="\'+labelId\+'/);
});
