import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('Vampire Familiar appears once and retains both source references', async () => {
  const monsters = JSON.parse(await readFile(new URL('../src/tools-data/monsters.json', import.meta.url), 'utf8'));
  const matches = monsters.filter(monster => monster.name === 'Vampire Familiar');
  assert.equal(matches.length, 1);
  assert.deepEqual(matches[0].sourceReferences, [
    { pdfPage: 8, printedPage: 5 },
    { pdfPage: 317, printedPage: 314 }
  ]);
  assert.equal(matches[0].cr, '3 (XP 700; PB +2)');
});

test('the character creator no longer registers a second monster catalog', async () => {
  const catalogModule = await readFile(new URL('../characters-html/js/data-catalog.js', import.meta.url), 'utf8');
  assert.ok(!catalogModule.includes("monsters: new URL('monsters.json'"));
});

test('no quedan copias de monstruos no utilizadas en las rutas del creador', async () => {
  await assert.rejects(readFile(new URL('../characters/src/monsters.json', import.meta.url)), { code: 'ENOENT' });
  await assert.rejects(readFile(new URL('../characters-html/data/monsters.json', import.meta.url)), { code: 'ENOENT' });
});
