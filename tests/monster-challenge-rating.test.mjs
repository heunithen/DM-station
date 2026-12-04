import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/tools-data/encounter-rules.js', import.meta.url), 'utf8');
const [workspaceMonsters, creatorMonsters] = await Promise.all([
  readFile(new URL('../src/tools-data/monsters.json', import.meta.url), 'utf8').then(JSON.parse),
  readFile(new URL('../characters/src/monsters.json', import.meta.url), 'utf8').then(JSON.parse)
]);
const modules = {};
vm.runInNewContext(source, {
  window: { DMWorkspaceCore: { registerModule: (name, module) => { modules[name] = module; } } },
  Math, Map, Set, Array, Number, Object
});
const api = modules.encounterRules.getApi();
const expected = new Map([
  ['Arch-hag', { cr: '21', xp: 33000 }],
  ['Centaur Warden', { cr: '7', xp: 2900 }],
  ['Violet Fungus Necrohulk', { cr: '7', xp: 2900 }]
]);

test('monsters with challenge ratings embedded in statBlock are available to encounter rules', () => {
  for (const catalog of [workspaceMonsters, creatorMonsters]) {
    for (const [name, values] of expected) {
      const monster = catalog.find(row => row.name === name);
      assert.ok(monster, name + ' must exist in the catalog');
      assert.equal(api.crValue(monster), values.cr, name + ' challenge rating');
      assert.equal(api.monsterXp(monster), values.xp, name + ' XP');
    }
  }
});
