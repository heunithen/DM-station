import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/workspace/workspace-tools.js', import.meta.url), 'utf8');
const helper = source.match(/function cloneEncounterItems\(items\)\{[\s\S]*?\n\}/)?.[0];
if (!helper) throw new Error('cloneEncounterItems helper not found');
const cloneItems = vm.runInNewContext('(' + helper + ')', { structuredClone });

test('editing a loaded encounter does not mutate the saved encounter', () => {
  const saved = [{ monster: { name: 'Goblin', stats: { hp: 7 } }, quantity: 2 }];
  const draft = cloneItems(saved);
  draft[0].quantity = 4;
  draft[0].monster.stats.hp = 1;
  assert.equal(saved[0].quantity, 2);
  assert.equal(saved[0].monster.stats.hp, 7);
});
