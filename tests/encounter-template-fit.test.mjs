import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';

const source = await readFile(new URL('../src/tools-data/encounter-rules.js', import.meta.url), 'utf8');
const modules = {};
vm.runInNewContext(source, {
  window: { DMWorkspaceCore: { registerModule: (name, module) => { modules[name] = module; } } },
  Math, Map, Set, Array, Number, Object
});
const api = modules.encounterRules.getApi();
const pool = xp => xp.map((value, index) => ({ xp: value, monster: { name: 'Creature ' + index, cr: ({100:'1/2',200:'1',450:'2',700:'3'})[value] } }));

test('solo template selects the closest affordable boss', () => {
  const result = api.createEncounterFromTemplate(pool([200, 450, 700]), 1000, 'solo', () => 0);
  assert.ok(result.encounter);
  assert.equal(result.encounter.spent, 700);
  assert.ok(result.encounter.spent <= 1030);
});

test('duo and trio templates select compositions closest to budget without exceeding tolerance', () => {
  const duo = api.createEncounterFromTemplate(pool([200, 450, 700]), 900, 'duo', () => 0);
  const trio = api.createEncounterFromTemplate(pool([200, 450, 700]), 850, 'trio', () => 0);
  assert.ok(duo.encounter);
  assert.ok(trio.encounter);
  assert.equal(duo.encounter.spent, 900);
  assert.equal(trio.encounter.spent, 850);
});
